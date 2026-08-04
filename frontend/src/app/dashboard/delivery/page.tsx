"use client";

/* eslint-disable @typescript-eslint/no-namespace */
declare global {
  interface Window {
    google?: typeof google;
  }
}

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import createGlobe from "cobe";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Loader2,
  LocateFixed,
  Map,
  MapPin,
  Navigation,
  Rocket,
  Send,
  Sparkles,
  Sun,
  Thermometer,
  Truck,
  Wind,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  EMPTY_DELIVERY_PROFILE,
  getDeliveryDestination,
  loadDeliveryProfile,
  saveDeliveryProfile,
  type DeliveryProfile,
} from "@/lib/delivery-profile";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import {
  loadGoogleMaps,
  appleMapOptions,
  appleMarkerIcon,
  flyTo,
} from "@/lib/apple-maps-style";
import AppleMapControls from "@/components/maps/AppleMapControls";

/* ── Google Places Autocomplete (uses shared loader) ── */
const loadGMaps = loadGoogleMaps;

function useAddressAutocomplete(
  inputRef: React.RefObject<HTMLInputElement | null>,
  onPlaceSelected: (fields: Partial<DeliveryProfile>) => void,
  onCoordinatesSelected?: (coords: { lat: number; lng: number }, label?: string) => void,
) {
  const acRef = useRef<google.maps.places.Autocomplete | null>(null);
  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try { await loadGMaps(); } catch { return; }
      let input = inputRef.current;
      if (!input) {
        for (let i = 0; i < 10 && !cancelled; i++) {
          await new Promise((r) => setTimeout(r, 200));
          input = inputRef.current;
          if (input) break;
        }
      }
      if (cancelled || !input || !window.google?.maps?.places || acRef.current) return;
      const ac = new google.maps.places.Autocomplete(input, {
        types: ["geocode"],
        fields: ["address_components", "formatted_address", "geometry", "name"],
      });
      ac.addListener("place_changed", () => {
        const place = ac.getPlace();
        if (!place.address_components) return;
        let streetNumber = "", route = "", city = "", state = "", postalCode = "", country = "";
        let sublocality = "", postalTown = "", adminLevel2 = "", neighborhood = "", premise = "";
        for (const c of place.address_components) {
          const types = c.types;
          if (types.includes("street_number")) streetNumber = c.long_name;
          if (types.includes("route")) route = c.long_name;
          if (types.includes("premise")) premise = c.long_name;
          if (types.includes("locality")) city = c.long_name;
          if (types.includes("postal_town")) postalTown = c.long_name;
          if (types.includes("sublocality_level_1") || types.includes("sublocality")) sublocality = c.long_name;
          if (types.includes("neighborhood")) neighborhood = c.long_name;
          if (types.includes("administrative_area_level_1")) state = c.short_name;
          if (types.includes("administrative_area_level_2")) adminLevel2 = c.long_name;
          if (types.includes("postal_code") || types.includes("postal_code_prefix")) postalCode = c.long_name;
          if (types.includes("country")) country = c.long_name;
        }
        // Build street address — handle international formats
        let line1 = `${streetNumber} ${route}`.trim();
        if (!line1 && premise) line1 = `${premise} ${route}`.trim();
        if (!line1 && place.name) line1 = place.name;
        if (!line1) line1 = place.formatted_address?.split(",")[0]?.trim() || "";
        // City fallback chain: locality → postal_town (UK) → admin_level_2 (India, etc.) → sublocality → neighborhood
        if (!city) city = postalTown || adminLevel2 || sublocality || neighborhood;
        onPlaceSelected({
          line1,
          city,
          state,
          postal_code: postalCode,
          country: country || "",
        });
        if (place.geometry?.location && onCoordinatesSelected) {
          onCoordinatesSelected(
            { lat: place.geometry.location.lat(), lng: place.geometry.location.lng() },
            place.formatted_address || place.name || line1,
          );
        }
      });
      acRef.current = ac;
    };
    init();
    return () => { cancelled = true; };
  }, [inputRef, onCoordinatesSelected, onPlaceSelected]);
}

function buildFullAddress(profile: DeliveryProfile) {
  return [profile.line1, profile.line2, profile.city, profile.state, profile.postal_code, profile.country]
    .filter(Boolean)
    .join(", ");
}

/* ── Geocode an address string to lat/lng ── */
async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  if (!address.trim()) return null;
  try {
    await loadGMaps();
  } catch {
    return null;
  }
  if (!window.google?.maps) return null;
  const geocoder = new google.maps.Geocoder();
  return new Promise((resolve) => {
    geocoder.geocode({ address }, (results, status) => {
      if (status !== "OK" || !results?.length) { resolve(null); return; }
      const loc = results[0].geometry.location;
      resolve({ lat: loc.lat(), lng: loc.lng() });
    });
  });
}

/* ── Fetch weather from Open-Meteo (free, no key needed) ── */
interface WeatherInfo {
  temp: number;
  description: string;
  windSpeed: number;
  isDay: boolean;
}
async function fetchWeather(lat: number, lng: number): Promise<WeatherInfo | null> {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,wind_speed_10m,weather_code,is_day&timezone=auto`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const data = await res.json();
    const current = data.current;
    const code = current.weather_code as number;
    // WMO weather codes → description
    const wmoMap: Record<number, string> = {
      0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
      45: "Foggy", 48: "Rime fog", 51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
      61: "Light rain", 63: "Rain", 65: "Heavy rain", 71: "Light snow", 73: "Snow", 75: "Heavy snow",
      80: "Light showers", 81: "Showers", 82: "Heavy showers", 95: "Thunderstorm",
    };
    return {
      temp: Math.round(current.temperature_2m),
      description: wmoMap[code] || "Unknown",
      windSpeed: Math.round(current.wind_speed_10m),
      isDay: current.is_day === 1,
    };
  } catch {
    return null;
  }
}

/* ── Fetch nearby famous places ── */
async function fetchNearbyPlaces(lat: number, lng: number): Promise<string[]> {
  try {
    await loadGMaps();
  } catch {
    return [];
  }
  if (!window.google?.maps?.places) return [];
  const service = new google.maps.places.PlacesService(document.createElement("div"));
  return new Promise((resolve) => {
    service.nearbySearch(
      { location: { lat, lng }, rankBy: google.maps.places.RankBy.DISTANCE, type: "point_of_interest" },
      (results, status) => {
        if (status !== google.maps.places.PlacesServiceStatus.OK || !results) { resolve([]); return; }
        const names: string[] = [];
        for (const r of results) {
          if (r.name && !names.includes(r.name)) {
            names.push(r.name);
            if (names.length >= 5) break;
          }
        }
        resolve(names);
      },
    );
  });
}

/* ── Reverse geocode lat/lng to address fields ── */
function parseDeliveryAddressComponents(
  components: google.maps.GeocoderAddressComponent[],
  formattedAddress?: string | null,
  name?: string | null,
): Partial<DeliveryProfile> & { nearbyLandmark?: string } {
  let streetNumber = "", route = "", city = "", state = "", postalCode = "", country = "";
  let sublocality = "", neighborhood = "", postalTown = "", adminLevel2 = "", premise = "";

  for (const comp of components) {
    const types = comp.types;
    if (types.includes("street_number")) streetNumber = comp.long_name;
    if (types.includes("route")) route = comp.long_name;
    if (types.includes("premise")) premise = comp.long_name;
    if (types.includes("locality")) city = comp.long_name;
    if (types.includes("postal_town")) postalTown = comp.long_name;
    if (types.includes("sublocality_level_1") || types.includes("sublocality")) sublocality = comp.long_name;
    if (types.includes("neighborhood")) neighborhood = comp.long_name;
    if (types.includes("administrative_area_level_1")) state = comp.short_name;
    if (types.includes("administrative_area_level_2")) adminLevel2 = comp.long_name;
    if (types.includes("postal_code") || types.includes("postal_code_prefix")) postalCode = comp.long_name;
    if (types.includes("country")) country = comp.long_name;
  }

  let line1 = `${streetNumber} ${route}`.trim();
  if (!line1 && premise) line1 = `${premise} ${route}`.trim();
  if (!line1 && name) line1 = name;
  if (!line1) line1 = formattedAddress?.split(",")[0]?.trim() || "";
  if (!city) city = postalTown || adminLevel2 || sublocality || neighborhood;

  return { line1, city, state, postal_code: postalCode, country: country || "" };
}

async function reverseGeocodeDelivery(lat: number, lng: number): Promise<Partial<DeliveryProfile> & { nearbyLandmark?: string }> {
  if (!window.google?.maps) return {};
  const geocoder = new google.maps.Geocoder();
  return new Promise((resolve) => {
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status !== "OK" || !results?.length) {
        resolve({ line1: `${lat.toFixed(6)}, ${lng.toFixed(6)}` });
        return;
      }
      const best = results[0];
      const parsed = parseDeliveryAddressComponents(best.address_components, best.formatted_address);
      let nearbyLandmark = "";
      for (const r of results) {
        if (r.types.includes("neighborhood") || r.types.includes("sublocality") ||
            r.types.includes("point_of_interest") || r.types.includes("establishment")) {
          const n = r.formatted_address?.split(",")[0]?.trim() || "";
          if (n && n !== parsed.line1) { nearbyLandmark = n; break; }
        }
      }
      resolve({ ...parsed, nearbyLandmark });
    });
  });
}

/* ── Smooth animated zoom (Apple-style fly-to) ── */
function animateToLocation(map: google.maps.Map, location: google.maps.LatLng, targetZoom: number) {
  flyTo(map, { lat: location.lat(), lng: location.lng() }, targetZoom);
}

/* ── Map Picker Modal for Delivery Page ── */
function DeliveryMapPickerModal({
  open,
  onClose,
  onLocationPicked,
}: {
  open: boolean;
  onClose: () => void;
  onLocationPicked: (fields: Partial<DeliveryProfile>) => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const searchBoxRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [pickedAddress, setPickedAddress] = useState<(Partial<DeliveryProfile> & { nearbyLandmark?: string }) | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<string[]>([]);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [gettingCurrentLocation, setGettingCurrentLocation] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const placeMarkerAndGeocode = useCallback(async (latLng: google.maps.LatLng, map: google.maps.Map) => {
    const lat = latLng.lat();
    const lng = latLng.lng();

    if (markerRef.current) {
      markerRef.current.setPosition(latLng);
    } else {
      markerRef.current = new google.maps.Marker({
        position: latLng,
        map,
        draggable: true,
        animation: google.maps.Animation.DROP,
        icon: appleMarkerIcon("red"),
      });
      markerRef.current.addListener("dragend", async () => {
        const pos = markerRef.current?.getPosition();
        if (!pos || !mapRef.current) return;
        setLoadingLocation(true);
        const [result, nearby] = await Promise.all([
          reverseGeocodeDelivery(pos.lat(), pos.lng()),
          fetchNearbyPlaces(pos.lat(), pos.lng()),
        ]);
        setPickedAddress(result);
        setNearbyPlaces(nearby);
        setLoadingLocation(false);
      });
    }

    setLoadingLocation(true);
    const [result, nearby] = await Promise.all([
      reverseGeocodeDelivery(lat, lng),
      fetchNearbyPlaces(lat, lng),
    ]);
    setPickedAddress(result);
    setNearbyPlaces(nearby);
    setLoadingLocation(false);
  }, []);

  useEffect(() => {
    if (!open || !mapContainerRef.current || mapRef.current) return;

    const initMap = async () => {
      try { await loadGMaps(); } catch { return; }
      if (!window.google?.maps || !mapContainerRef.current) return;

      const map = new google.maps.Map(
        mapContainerRef.current,
        appleMapOptions({ mapTypeId: "hybrid" }),
      );
      mapRef.current = map;

      map.addListener("click", async (e: google.maps.MapMouseEvent) => {
        if (!e.latLng) return;
        await placeMarkerAndGeocode(e.latLng, map);
      });

      if (searchInputRef.current && !searchBoxRef.current) {
        const ac = new google.maps.places.Autocomplete(searchInputRef.current, {
          types: ["geocode", "establishment"],
          fields: ["geometry", "formatted_address", "address_components", "name"],
        });
        ac.addListener("place_changed", async () => {
          const place = ac.getPlace();
          if (place.geometry?.location) {
            animateToLocation(map, place.geometry.location, place.geometry.viewport ? 16 : 18);
            await placeMarkerAndGeocode(place.geometry.location, map);
          }
        });
        searchBoxRef.current = ac;
      }
    };
    initMap();
  }, [open, placeMarkerAndGeocode]);

  const handleSearchKeyDown = useCallback(async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    const query = searchQuery.trim();
    if (!query || !window.google?.maps || !mapRef.current) return;
    await new Promise((r) => setTimeout(r, 200));
    if (markerRef.current?.getPosition()) return;
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: query }, async (results, status) => {
      if (status !== "OK" || !results?.length || !mapRef.current) return;
      const loc = results[0].geometry.location;
      animateToLocation(mapRef.current, loc, 16);
      await placeMarkerAndGeocode(loc, mapRef.current);
    });
  }, [searchQuery, placeMarkerAndGeocode]);

  useEffect(() => {
    if (!open) {
      setPickedAddress(null);
      setNearbyPlaces([]);
      setSearchQuery("");
      markerRef.current = null;
      mapRef.current = null;
      searchBoxRef.current = null;
    }
  }, [open]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setGettingCurrentLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const latLng = new google.maps.LatLng(lat, lng);
        if (mapRef.current) {
          animateToLocation(mapRef.current, latLng, 17);
          await placeMarkerAndGeocode(latLng, mapRef.current);
        }
        setGettingCurrentLocation(false);
      },
      () => setGettingCurrentLocation(false),
      { enableHighAccuracy: true },
    );
  };

  const handleConfirm = () => {
    if (!pickedAddress) return;
    const { nearbyLandmark, ...fields } = pickedAddress;
    if (nearbyLandmark && !fields.line2) {
      fields.line2 = `Near ${nearbyLandmark}`;
    }
    onLocationPicked(fields);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="gmap-hide-ui w-[92vw] max-w-3xl bg-[#12121e] border border-white/[0.1] rounded-2xl overflow-hidden shadow-2xl flex flex-col" style={{ height: "92vh" }}>
        <style>{`
          .gmap-hide-ui .gm-style-cc,
          .gmap-hide-ui .gmnoprint:not([class*="gm-bundled"]),
          .gmap-hide-ui a[href*="maps.google.com"],
          .gmap-hide-ui a[href*="google.com/maps"],
          .gmap-hide-ui .gm-style > div > div:last-child { display: none !important; }
          .gmap-hide-ui .gm-style iframe + div { display: none !important; }
        `}</style>
        {/* Header + Search */}
        <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/[0.08] flex-shrink-0">
          <Map size={16} className="text-purple-400 flex-shrink-0" />
          <div className="relative flex-1">
            <MapPin size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search city, ZIP, area or landmark..."
              className="w-full pl-8 pr-3 py-2 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 text-sm"
              autoComplete="off"
            />
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/[0.06] rounded-lg transition-colors flex-shrink-0">
            <X size={16} className="text-gray-400" />
          </button>
        </div>

        {/* Map */}
        <div className="relative w-full flex-1 min-h-0">
          <div ref={mapContainerRef} className="w-full h-full" />
          <AppleMapControls
            map={mapRef.current}
            onLocate={() => {
              if (!navigator.geolocation || !mapRef.current) return;
              navigator.geolocation.getCurrentPosition((pos) => {
                const loc = new google.maps.LatLng(pos.coords.latitude, pos.coords.longitude);
                flyTo(mapRef.current!, { lat: pos.coords.latitude, lng: pos.coords.longitude }, 18);
                placeMarkerAndGeocode(loc, mapRef.current!);
              });
            }}
          />
        </div>

        {/* Bottom panel */}
        <div className="px-4 py-2.5 space-y-2 border-t border-white/[0.08] flex-shrink-0 overflow-y-auto" style={{ maxHeight: "40%" }}>
          {loadingLocation && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-white/[0.03] border border-white/[0.06]">
              <Loader2 size={14} className="animate-spin text-purple-400" />
              <span className="text-sm text-gray-400">Finding address...</span>
            </div>
          )}

          {pickedAddress && !loadingLocation && (
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.06] space-y-2">
              <div className="space-y-0.5">
                <p className="text-sm text-white font-medium">{pickedAddress.line1}</p>
                {pickedAddress.line2 && <p className="text-xs text-gray-400">{pickedAddress.line2}</p>}
                <p className="text-xs text-gray-400">
                  {[pickedAddress.city, pickedAddress.state, pickedAddress.postal_code].filter(Boolean).join(", ")}
                </p>
                {pickedAddress.country && <p className="text-xs text-gray-400">{pickedAddress.country}</p>}
              </div>

              {pickedAddress.nearbyLandmark && (
                <p className="text-xs text-purple-400">
                  <MapPin size={10} className="inline mr-1" />
                  Nearby area: {pickedAddress.nearbyLandmark}
                </p>
              )}

              {nearbyPlaces.length > 0 && (
                <div className="pt-1.5 border-t border-white/[0.06]">
                  <p className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">Nearby landmarks</p>
                  <div className="flex flex-wrap gap-1.5">
                    {nearbyPlaces.map((n) => (
                      <span key={n} className="px-2 py-0.5 text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/15 rounded-full">
                        {n}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Button bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/[0.08] flex-shrink-0 bg-[#12121e]">
          <button
            onClick={handleUseCurrentLocation}
            disabled={gettingCurrentLocation}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-lg hover:bg-blue-500/15 transition-colors disabled:opacity-50"
          >
            {gettingCurrentLocation ? <Loader2 size={12} className="animate-spin" /> : <Navigation size={12} />}
            My Location
          </button>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-sm text-gray-400 hover:text-white border border-white/[0.1] rounded-lg hover:bg-white/[0.06] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={!pickedAddress || loadingLocation}
              className="px-4 py-1.5 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Use This Address
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Country dial codes ── */
const COUNTRY_CODES = [
  { code: "+1", iso: "US", name: "United States", flag: "\u{1F1FA}\u{1F1F8}", lat: 39.8, lng: -98.5, zoom: 4 },
  { code: "+1", iso: "CA", name: "Canada", flag: "\u{1F1E8}\u{1F1E6}", lat: 56.1, lng: -106.3, zoom: 3 },
  { code: "+44", iso: "GB", name: "United Kingdom", flag: "\u{1F1EC}\u{1F1E7}", lat: 54.0, lng: -2.0, zoom: 5 },
  { code: "+91", iso: "IN", name: "India", flag: "\u{1F1EE}\u{1F1F3}", lat: 20.6, lng: 78.9, zoom: 4 },
  { code: "+61", iso: "AU", name: "Australia", flag: "\u{1F1E6}\u{1F1FA}", lat: -25.3, lng: 133.8, zoom: 4 },
  { code: "+49", iso: "DE", name: "Germany", flag: "\u{1F1E9}\u{1F1EA}", lat: 51.2, lng: 10.4, zoom: 5 },
  { code: "+33", iso: "FR", name: "France", flag: "\u{1F1EB}\u{1F1F7}", lat: 46.2, lng: 2.2, zoom: 5 },
  { code: "+81", iso: "JP", name: "Japan", flag: "\u{1F1EF}\u{1F1F5}", lat: 36.2, lng: 138.3, zoom: 5 },
  { code: "+86", iso: "CN", name: "China", flag: "\u{1F1E8}\u{1F1F3}", lat: 35.9, lng: 104.2, zoom: 4 },
  { code: "+82", iso: "KR", name: "South Korea", flag: "\u{1F1F0}\u{1F1F7}", lat: 35.9, lng: 127.8, zoom: 6 },
  { code: "+55", iso: "BR", name: "Brazil", flag: "\u{1F1E7}\u{1F1F7}", lat: -14.2, lng: -51.9, zoom: 4 },
  { code: "+52", iso: "MX", name: "Mexico", flag: "\u{1F1F2}\u{1F1FD}", lat: 23.6, lng: -102.5, zoom: 5 },
  { code: "+234", iso: "NG", name: "Nigeria", flag: "\u{1F1F3}\u{1F1EC}", lat: 9.1, lng: 8.7, zoom: 5 },
  { code: "+27", iso: "ZA", name: "South Africa", flag: "\u{1F1FF}\u{1F1E6}", lat: -30.6, lng: 22.9, zoom: 5 },
  { code: "+971", iso: "AE", name: "UAE", flag: "\u{1F1E6}\u{1F1EA}", lat: 23.4, lng: 53.8, zoom: 6 },
  { code: "+966", iso: "SA", name: "Saudi Arabia", flag: "\u{1F1F8}\u{1F1E6}", lat: 23.9, lng: 45.1, zoom: 5 },
  { code: "+65", iso: "SG", name: "Singapore", flag: "\u{1F1F8}\u{1F1EC}", lat: 1.35, lng: 103.8, zoom: 10 },
  { code: "+60", iso: "MY", name: "Malaysia", flag: "\u{1F1F2}\u{1F1FE}", lat: 4.2, lng: 101.9, zoom: 5 },
  { code: "+63", iso: "PH", name: "Philippines", flag: "\u{1F1F5}\u{1F1ED}", lat: 12.9, lng: 121.8, zoom: 5 },
  { code: "+62", iso: "ID", name: "Indonesia", flag: "\u{1F1EE}\u{1F1E9}", lat: -0.8, lng: 113.9, zoom: 4 },
  { code: "+92", iso: "PK", name: "Pakistan", flag: "\u{1F1F5}\u{1F1F0}", lat: 30.4, lng: 69.3, zoom: 5 },
  { code: "+880", iso: "BD", name: "Bangladesh", flag: "\u{1F1E7}\u{1F1E9}", lat: 23.7, lng: 90.4, zoom: 6 },
  { code: "+94", iso: "LK", name: "Sri Lanka", flag: "\u{1F1F1}\u{1F1F0}", lat: 7.9, lng: 80.8, zoom: 7 },
  { code: "+977", iso: "NP", name: "Nepal", flag: "\u{1F1F3}\u{1F1F5}", lat: 28.4, lng: 84.1, zoom: 6 },
  { code: "+39", iso: "IT", name: "Italy", flag: "\u{1F1EE}\u{1F1F9}", lat: 41.9, lng: 12.6, zoom: 5 },
  { code: "+34", iso: "ES", name: "Spain", flag: "\u{1F1EA}\u{1F1F8}", lat: 40.5, lng: -3.7, zoom: 5 },
  { code: "+31", iso: "NL", name: "Netherlands", flag: "\u{1F1F3}\u{1F1F1}", lat: 52.1, lng: 5.3, zoom: 7 },
  { code: "+46", iso: "SE", name: "Sweden", flag: "\u{1F1F8}\u{1F1EA}", lat: 60.1, lng: 18.6, zoom: 4 },
  { code: "+47", iso: "NO", name: "Norway", flag: "\u{1F1F3}\u{1F1F4}", lat: 60.5, lng: 8.5, zoom: 4 },
  { code: "+45", iso: "DK", name: "Denmark", flag: "\u{1F1E9}\u{1F1F0}", lat: 56.3, lng: 9.5, zoom: 6 },
  { code: "+358", iso: "FI", name: "Finland", flag: "\u{1F1EB}\u{1F1EE}", lat: 61.9, lng: 25.7, zoom: 4 },
  { code: "+48", iso: "PL", name: "Poland", flag: "\u{1F1F5}\u{1F1F1}", lat: 51.9, lng: 19.1, zoom: 5 },
  { code: "+41", iso: "CH", name: "Switzerland", flag: "\u{1F1E8}\u{1F1ED}", lat: 46.8, lng: 8.2, zoom: 7 },
  { code: "+43", iso: "AT", name: "Austria", flag: "\u{1F1E6}\u{1F1F9}", lat: 47.5, lng: 14.6, zoom: 6 },
  { code: "+32", iso: "BE", name: "Belgium", flag: "\u{1F1E7}\u{1F1EA}", lat: 50.5, lng: 4.5, zoom: 7 },
  { code: "+351", iso: "PT", name: "Portugal", flag: "\u{1F1F5}\u{1F1F9}", lat: 39.4, lng: -8.2, zoom: 6 },
  { code: "+353", iso: "IE", name: "Ireland", flag: "\u{1F1EE}\u{1F1EA}", lat: 53.1, lng: -7.7, zoom: 6 },
  { code: "+64", iso: "NZ", name: "New Zealand", flag: "\u{1F1F3}\u{1F1FF}", lat: -40.9, lng: 174.9, zoom: 5 },
  { code: "+7", iso: "RU", name: "Russia", flag: "\u{1F1F7}\u{1F1FA}", lat: 61.5, lng: 105.3, zoom: 3 },
  { code: "+380", iso: "UA", name: "Ukraine", flag: "\u{1F1FA}\u{1F1E6}", lat: 48.4, lng: 31.2, zoom: 5 },
  { code: "+90", iso: "TR", name: "Turkey", flag: "\u{1F1F9}\u{1F1F7}", lat: 38.9, lng: 35.2, zoom: 5 },
  { code: "+20", iso: "EG", name: "Egypt", flag: "\u{1F1EA}\u{1F1EC}", lat: 26.8, lng: 30.8, zoom: 5 },
  { code: "+254", iso: "KE", name: "Kenya", flag: "\u{1F1F0}\u{1F1EA}", lat: -0.02, lng: 37.9, zoom: 5 },
  { code: "+233", iso: "GH", name: "Ghana", flag: "\u{1F1EC}\u{1F1ED}", lat: 7.9, lng: -1.0, zoom: 6 },
  { code: "+66", iso: "TH", name: "Thailand", flag: "\u{1F1F9}\u{1F1ED}", lat: 15.9, lng: 100.9, zoom: 5 },
  { code: "+84", iso: "VN", name: "Vietnam", flag: "\u{1F1FB}\u{1F1F3}", lat: 14.1, lng: 108.3, zoom: 5 },
  { code: "+852", iso: "HK", name: "Hong Kong", flag: "\u{1F1ED}\u{1F1F0}", lat: 22.4, lng: 114.1, zoom: 10 },
  { code: "+886", iso: "TW", name: "Taiwan", flag: "\u{1F1F9}\u{1F1FC}", lat: 23.7, lng: 121.0, zoom: 7 },
  { code: "+972", iso: "IL", name: "Israel", flag: "\u{1F1EE}\u{1F1F1}", lat: 31.0, lng: 34.9, zoom: 7 },
  { code: "+56", iso: "CL", name: "Chile", flag: "\u{1F1E8}\u{1F1F1}", lat: -35.7, lng: -71.5, zoom: 4 },
  { code: "+54", iso: "AR", name: "Argentina", flag: "\u{1F1E6}\u{1F1F7}", lat: -38.4, lng: -63.6, zoom: 4 },
  { code: "+57", iso: "CO", name: "Colombia", flag: "\u{1F1E8}\u{1F1F4}", lat: 4.6, lng: -74.3, zoom: 5 },
  { code: "+51", iso: "PE", name: "Peru", flag: "\u{1F1F5}\u{1F1EA}", lat: -9.2, lng: -75.0, zoom: 5 },
];

/** Detect which country code entry matches digits typed so far */
function detectCountryFromDigits(digits: string): typeof COUNTRY_CODES[number] | null {
  if (!digits || digits.length < 1) return null;
  // Try longest prefix first (3→2→1 digit codes)
  for (const len of [4, 3, 2, 1]) {
    const prefix = digits.slice(0, len);
    const match = COUNTRY_CODES.find((c) => c.code === `+${prefix}`);
    if (match) return match;
  }
  return null;
}

/* ── Phone carrier detection ── */
interface CarrierInfo {
  carrier: string;
  type: string;
  country: string;
  flag?: string;
  badge?: string;
  confidence?: "high" | "medium" | "low";
  note?: string;
}

function normalizeCountryHint(countryHint?: string) {
  const value = (countryHint || "").trim().toLowerCase();
  if (!value) return "";
  if (value === "us" || value === "usa" || value.includes("united states") || value.includes("america")) return "us";
  if (value === "ca" || value.includes("canada")) return "ca";
  if (value === "in" || value.includes("india")) return "in";
  if (value === "uk" || value === "gb" || value.includes("united kingdom") || value.includes("great britain")) return "uk";
  if (value === "au" || value.includes("australia")) return "au";
  return value;
}

function detectCarrier(phone: string, countryHint?: string): CarrierInfo | null {
  const digits = phone.replace(/\D/g, "");
  const normalizedCountry = normalizeCountryHint(countryHint);
  if (digits.length < 7) return null;

  let candidateDigits = digits;
  if (normalizedCountry === "in" && digits.length === 10) candidateDigits = `91${digits}`;
  if (normalizedCountry === "uk" && digits.length === 11 && digits.startsWith("0")) candidateDigits = `44${digits.slice(1)}`;
  if (normalizedCountry === "au" && digits.length === 10 && digits.startsWith("0")) candidateDigits = `61${digits.slice(1)}`;
  if ((normalizedCountry === "us" || normalizedCountry === "ca") && digits.length === 10) candidateDigits = `1${digits}`;

  const buildCarrierInfo = (
    carrier: string,
    country: string,
    badge: string,
    confidence: CarrierInfo["confidence"],
    note: string,
  ): CarrierInfo => ({
    carrier,
    type: "Mobile",
    country,
    badge,
    confidence,
    note,
  });

  if (candidateDigits.startsWith("91") && (candidateDigits.length === 12 || candidateDigits.length === 13)) {
    const sub = candidateDigits.slice(2, 6);
    const n = parseInt(sub, 10);
    const indiaNote = "Likely carrier from number block. Mobile number portability can change the live network.";
    if (n >= 7000 && n <= 7099) return buildCarrierInfo("Idea/Vi", "India", "IN", "medium", indiaNote);
    if (n >= 7200 && n <= 7299) return buildCarrierInfo("Airtel", "India", "IN", "medium", indiaNote);
    if (n >= 8000 && n <= 8099) return buildCarrierInfo("BSNL", "India", "IN", "medium", indiaNote);
    if (n >= 8100 && n <= 8199) return buildCarrierInfo("Vodafone/Vi", "India", "IN", "medium", indiaNote);
    if (n >= 8600 && n <= 8699) return buildCarrierInfo("Jio", "India", "IN", "medium", indiaNote);
    if (n >= 9000 && n <= 9099) return buildCarrierInfo("Airtel", "India", "IN", "medium", indiaNote);
    if (n >= 9800 && n <= 9899) return buildCarrierInfo("Airtel", "India", "IN", "medium", indiaNote);
    if (n >= 6300 && n <= 6399) return buildCarrierInfo("Jio", "India", "IN", "medium", indiaNote);
    if (n >= 7300 && n <= 7399) return buildCarrierInfo("Jio", "India", "IN", "medium", indiaNote);
    if (n >= 8900 && n <= 8999) return buildCarrierInfo("Jio", "India", "IN", "medium", indiaNote);
    return buildCarrierInfo("Indian Mobile", "India", "IN", "low", indiaNote);
  }

  if (candidateDigits.startsWith("44") && candidateDigits.length >= 12) {
    return buildCarrierInfo(
      "UK Mobile",
      "United Kingdom",
      "UK",
      "low",
      "Country was detected from the dial code, but the exact carrier is not reliable without a live lookup.",
    );
  }

  if (candidateDigits.startsWith("61") && candidateDigits.length >= 11) {
    return buildCarrierInfo(
      "AU Mobile",
      "Australia",
      "AU",
      "low",
      "Country was detected from the dial code, but the exact carrier is not reliable without a live lookup.",
    );
  }

  // Detect country + carrier from prefix
  // US numbers: +1 or starts with 1 (10-11 digits)
  if (
    (candidateDigits.startsWith("1") && candidateDigits.length === 11) ||
    (!candidateDigits.startsWith("1") && candidateDigits.length === 10)
  ) {
    const num = candidateDigits.startsWith("1") ? candidateDigits.slice(1) : candidateDigits;
    const npa = parseInt(num.slice(0, 3));
    // Common US carrier NPA ranges (approximate, due to number portability)
    const vzwNpas = [201,202,203,206,207,208,209,210,212,213,214,215,216,218,219,224,225,228,229,231,234,239,240,248,251,252,253,254,256,260,262,267,269,270,276,278,281,301,302,303,304,305,307,308,310,312,313,314,315,316,317,318,319,320,321,323,325,330,331,332,334,336,337,339,346,347,351,352,360,361,385,386,401,402,404,405,406,407,408,409,410,412,413,414,415,417,419,423,424,425,430,432,434,435,440,442,443,469,470,475,478,479,480,484,501,502,503,504,505,507,508,509,510,512,513,515,516,517,518,520,530,531,534,539,540,541,551,559,561,562,563,567,570,571,573,574,575,580,585,586];
    const attNpas = [205,256,334,251,907,480,520,602,623,928,479,501,870,209,213,310,323,408,415,510,530,559,562,619,626,650,661,707,714,760,805,818,831,858,909,916,925,949,303,719,720,970,203,860,302,239,305,321,352,386,407,561,727,772,813,850,863,904,941,954,229,404,470,678,706,770,808,208,217,309,312,618,630,708,773,815,847];
    if (vzwNpas.includes(npa)) return { carrier: "Verizon", type: "Mobile", country: "US", flag: "🇺🇸" };
    if (attNpas.includes(npa)) return { carrier: "AT&T", type: "Mobile", country: "US", flag: "🇺🇸" };
    // Default for US
    return { carrier: "US Mobile", type: "Mobile", country: "US", flag: "🇺🇸" };
  }

  // India: +91 (12-13 digits with country code)
  if (digits.startsWith("91") && (digits.length === 12 || digits.length === 13)) {
    const sub = digits.slice(2, 6);
    const n = parseInt(sub);
    if (n >= 7000 && n <= 7099) return { carrier: "Idea/Vi", type: "Mobile", country: "India", flag: "🇮🇳" };
    if (n >= 7200 && n <= 7299) return { carrier: "Airtel", type: "Mobile", country: "India", flag: "🇮🇳" };
    if (n >= 8000 && n <= 8099) return { carrier: "BSNL", type: "Mobile", country: "India", flag: "🇮🇳" };
    if (n >= 8100 && n <= 8199) return { carrier: "Vodafone/Vi", type: "Mobile", country: "India", flag: "🇮🇳" };
    if (n >= 8600 && n <= 8699) return { carrier: "Jio", type: "Mobile", country: "India", flag: "🇮🇳" };
    if (n >= 9000 && n <= 9099) return { carrier: "Airtel", type: "Mobile", country: "India", flag: "🇮🇳" };
    if (n >= 9800 && n <= 9899) return { carrier: "Airtel", type: "Mobile", country: "India", flag: "🇮🇳" };
    if (n >= 6300 && n <= 6399) return { carrier: "Jio", type: "Mobile", country: "India", flag: "🇮🇳" };
    if (n >= 7300 && n <= 7399) return { carrier: "Jio", type: "Mobile", country: "India", flag: "🇮🇳" };
    if (n >= 8900 && n <= 8999) return { carrier: "Jio", type: "Mobile", country: "India", flag: "🇮🇳" };
    return { carrier: "Indian Mobile", type: "Mobile", country: "India", flag: "🇮🇳" };
  }

  // UK: +44
  if (digits.startsWith("44") && digits.length >= 12) {
    return { carrier: "UK Mobile", type: "Mobile", country: "UK", flag: "🇬🇧" };
  }

  // Canada: +1 (same as US format but specific NPAs)
  // Australia: +61
  if (digits.startsWith("61") && digits.length >= 11) {
    return { carrier: "AU Mobile", type: "Mobile", country: "Australia", flag: "🇦🇺" };
  }

  // Generic international
  const countryPrefixes: Record<string, { country: string; flag: string }> = {
    "49": { country: "Germany", flag: "🇩🇪" }, "33": { country: "France", flag: "🇫🇷" },
    "81": { country: "Japan", flag: "🇯🇵" }, "86": { country: "China", flag: "🇨🇳" },
    "82": { country: "South Korea", flag: "🇰🇷" }, "55": { country: "Brazil", flag: "🇧🇷" },
    "52": { country: "Mexico", flag: "🇲🇽" }, "234": { country: "Nigeria", flag: "🇳🇬" },
    "971": { country: "UAE", flag: "🇦🇪" }, "966": { country: "Saudi Arabia", flag: "🇸🇦" },
    "65": { country: "Singapore", flag: "🇸🇬" }, "60": { country: "Malaysia", flag: "🇲🇾" },
    "63": { country: "Philippines", flag: "🇵🇭" }, "62": { country: "Indonesia", flag: "🇮🇩" },
    "92": { country: "Pakistan", flag: "🇵🇰" }, "880": { country: "Bangladesh", flag: "🇧🇩" },
    "94": { country: "Sri Lanka", flag: "🇱🇰" }, "977": { country: "Nepal", flag: "🇳🇵" },
  };
  for (const [prefix, info] of Object.entries(countryPrefixes)) {
    if (digits.startsWith(prefix)) {
      return { carrier: `${info.country} Mobile`, type: "Mobile", country: info.country, flag: info.flag };
    }
  }

  return null;
}

/* ── Interactive Globe component ── */
function shortestAngleDelta(current: number, target: number) {
  let delta = target - current;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

function clampGlobeTheta(theta: number) {
  return Math.max(-1.15, Math.min(1.15, theta));
}

function easeOutCubic(progress: number) {
  return 1 - Math.pow(1 - progress, 3);
}

function getGlobeFocus(lat: number, lng: number) {
  return {
    phi: -((lng * Math.PI) / 180) - Math.PI / 2,
    theta: (lat * Math.PI) / 180,
  };
}

function DeliveryGlobe({
  lat,
  lng,
  locating,
  flightToken,
  theme = "violet",
  showMarker = true,
  interactive = true,
  className,
}: {
  lat: number;
  lng: number;
  locating: boolean;
  flightToken: number;
  theme?: "violet" | "emerald" | "cosmos";
  showMarker?: boolean;
  interactive?: boolean;
  className?: string;
}) {
  const hasInitialLocation = lat !== 0 || lng !== 0;
  const initialFocus = hasInitialLocation ? getGlobeFocus(lat, lng) : { phi: 0, theta: 0.3 };
  const shouldLaunchOnMount = flightToken > 0 && hasInitialLocation;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerInteracting = useRef<number | null>(null);
  const pointerInteractionMovement = useRef(0);
  const phiRef = useRef(shouldLaunchOnMount ? initialFocus.phi + Math.PI * 0.94 : initialFocus.phi);
  const targetPhiRef = useRef(initialFocus.phi);
  const thetaRef = useRef(shouldLaunchOnMount ? clampGlobeTheta(initialFocus.theta - 0.72) : initialFocus.theta);
  const targetThetaRef = useRef(initialFocus.theta);
  const hasLocationRef = useRef(hasInitialLocation);
  const markerLatRef = useRef(lat);
  const markerLngRef = useRef(lng);
  const widthRef = useRef(0);
  const flightRef = useRef({
    active: shouldLaunchOnMount,
    startedAt: shouldLaunchOnMount ? performance.now() : 0,
    durationMs: 1850,
    startPhi: shouldLaunchOnMount ? initialFocus.phi + Math.PI * 0.94 : initialFocus.phi,
    endPhi: initialFocus.phi,
    startTheta: shouldLaunchOnMount ? clampGlobeTheta(initialFocus.theta - 0.72) : initialFocus.theta,
    endTheta: initialFocus.theta,
  });

  // Update target focus when lat/lng changes
  useEffect(() => {
    if (lat === 0 && lng === 0) {
      hasLocationRef.current = false;
      flightRef.current.active = false;
      return;
    }
    hasLocationRef.current = true;
    markerLatRef.current = lat;
    markerLngRef.current = lng;
    pointerInteractionMovement.current = 0;
    const focus = getGlobeFocus(lat, lng);
    targetPhiRef.current = focus.phi;
    targetThetaRef.current = focus.theta;
  }, [lat, lng]);

  // Create globe once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onResize = () => {
      if (canvas) widthRef.current = canvas.offsetWidth;
    };
    onResize();
    window.addEventListener("resize", onResize);

    const palette = theme === "emerald"
      ? {
        baseColor: [0.03, 0.16, 0.08] as [number, number, number],
        markerColor: [0.36, 0.95, 0.52] as [number, number, number],
        glowColor: [0.12, 0.72, 0.38] as [number, number, number],
        dark: 1,
        diffuse: 3,
        mapBrightness: 2.5,
        mapSamples: 24000,
      }
      : theme === "cosmos"
        ? {
          baseColor: [0.06, 0.02, 0.18] as [number, number, number],
          markerColor: [1, 0.45, 0.2] as [number, number, number],
          glowColor: [0.4, 0.1, 0.7] as [number, number, number],
          dark: 1,
          diffuse: 2.2,
          mapBrightness: 4,
          mapSamples: 32000,
        }
        : {
          baseColor: [0.15, 0.1, 0.35] as [number, number, number],
          markerColor: [0.6, 0.3, 1] as [number, number, number],
          glowColor: [0.3, 0.15, 0.6] as [number, number, number],
          dark: 1,
          diffuse: 3,
          mapBrightness: 2.5,
          mapSamples: 24000,
        };

    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: widthRef.current * 2,
      height: widthRef.current * 2,
      phi: 0,
      theta: 0.3,
      dark: palette.dark,
      diffuse: palette.diffuse,
      mapSamples: palette.mapSamples,
      mapBrightness: palette.mapBrightness,
      baseColor: palette.baseColor,
      markerColor: palette.markerColor,
      glowColor: palette.glowColor,
      markers: [],
      onRender: (state) => {
        const flight = flightRef.current;
        if (flight.active) {
          const elapsed = performance.now() - flight.startedAt;
          const progress = Math.min(elapsed / flight.durationMs, 1);
          const eased = easeOutCubic(progress);
          phiRef.current = flight.startPhi + (flight.endPhi - flight.startPhi) * eased;
          thetaRef.current = flight.startTheta + (flight.endTheta - flight.startTheta) * eased;

          if (progress >= 1) {
            flight.active = false;
            phiRef.current = flight.endPhi;
            thetaRef.current = flight.endTheta;
          }
        } else if (hasLocationRef.current) {
          const dPhi = shortestAngleDelta(phiRef.current, targetPhiRef.current);
          const dTheta = targetThetaRef.current - thetaRef.current;
          phiRef.current += dPhi * 0.14;
          thetaRef.current += dTheta * 0.14;

          if (Math.abs(dPhi) < 0.0015) phiRef.current = targetPhiRef.current;
          if (Math.abs(dTheta) < 0.0015) thetaRef.current = targetThetaRef.current;
        } else {
          phiRef.current += 0.005;
        }

        state.phi = phiRef.current + pointerInteractionMovement.current * 0.0025;
        state.theta = thetaRef.current;
        state.width = widthRef.current * 2;
        state.height = widthRef.current * 2;
        state.markers = hasLocationRef.current && showMarker
          ? [{
            location: [markerLatRef.current, markerLngRef.current],
            size: locating || flight.active ? 0.18 : 0.13,
          }]
          : [];
      },
    });

    return () => {
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, [showMarker, theme]); // Only recreate when the palette changes

  return (
    <div className="relative flex items-center justify-center">
      <canvas
        ref={canvasRef}
        className={className || `w-full aspect-square max-w-[320px] ${interactive ? "cursor-grab" : "cursor-default"}`}
        style={{ contain: "layout paint size" }}
        onPointerDown={interactive ? (e) => {
          pointerInteracting.current = e.clientX - pointerInteractionMovement.current;
          (e.target as HTMLCanvasElement).style.cursor = "grabbing";
        } : undefined}
        onPointerUp={interactive ? (e) => {
          pointerInteracting.current = null;
          (e.target as HTMLCanvasElement).style.cursor = "grab";
        } : undefined}
        onPointerOut={interactive ? (e) => {
          pointerInteracting.current = null;
          (e.target as HTMLCanvasElement).style.cursor = "grab";
        } : undefined}
        onMouseMove={interactive ? (e) => {
          if (pointerInteracting.current !== null) {
            const delta = e.clientX - pointerInteracting.current;
            pointerInteractionMovement.current = delta;
          }
        } : undefined}
      />
      {locating && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-24 w-24 animate-ping rounded-full border border-purple-400/30" />
        </div>
      )}
    </div>
  );
}

function DeliveryLaunchPreview({
  destination,
  address,
  coords,
  loading,
  countryFlag,
  countryName,
  countryIso,
}: {
  destination: string;
  address: string;
  coords: { lat: number; lng: number } | null;
  loading: boolean;
  countryFlag?: string;
  countryName?: string;
  countryIso?: string;
}) {
  const stars = [
    { top: "8%", left: "9%", size: 1.5, opacity: 0.45 },
    { top: "14%", left: "19%", size: 1, opacity: 0.3 },
    { top: "11%", left: "31%", size: 1.5, opacity: 0.5 },
    { top: "17%", left: "43%", size: 1, opacity: 0.24 },
    { top: "9%", left: "57%", size: 1.5, opacity: 0.38 },
    { top: "15%", left: "72%", size: 1, opacity: 0.28 },
    { top: "13%", left: "83%", size: 1.5, opacity: 0.42 },
    { top: "24%", left: "13%", size: 1, opacity: 0.24 },
    { top: "27%", left: "66%", size: 1, opacity: 0.28 },
    { top: "33%", left: "79%", size: 1.5, opacity: 0.34 },
    { top: "63%", left: "17%", size: 1, opacity: 0.24 },
    { top: "70%", left: "28%", size: 1.5, opacity: 0.3 },
    { top: "66%", left: "56%", size: 1, opacity: 0.2 },
    { top: "74%", left: "81%", size: 1.5, opacity: 0.32 },
  ];

  const globeCoords = coords || { lat: 33, lng: -84 };
  const globeKey = coords
    ? `draft-earth-${globeCoords.lat.toFixed(4)}-${globeCoords.lng.toFixed(4)}`
    : "draft-earth-idle";

  return (
    <div className="ios-card relative overflow-hidden rounded-[28px] border border-purple-500/15 bg-[#040212] shadow-[0_22px_60px_rgba(0,0,0,0.58)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,_rgba(139,92,246,0.14),_transparent_28%),radial-gradient(circle_at_70%_85%,_rgba(236,72,153,0.08),_transparent_24%),linear-gradient(180deg,rgba(4,2,18,0),rgba(4,2,18,0.5)_50%,rgba(4,2,18,0.92)_100%)]" />
      {stars.map((star, index) => (
        <span
          key={`launch-star-${index}`}
          className="absolute rounded-full"
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
            background: index % 3 === 0 ? "#c4b5fd" : index % 3 === 1 ? "#e9d5ff" : "#fff",
            boxShadow: `0 0 ${star.size * 8}px ${index % 3 === 0 ? "rgba(167,139,250,0.5)" : "rgba(255,255,255,0.3)"}`,
          }}
        />
      ))}
      <div className="absolute left-6 top-6 z-10 inline-flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-500/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-purple-200">
        Cosmic Route Preview
      </div>
      {(countryIso || countryFlag) && (
        <div className="absolute right-6 top-6 z-10 flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-500/10 px-3 py-1.5">
          {countryIso && (
            <img src={`https://flagcdn.com/w40/${countryIso.toLowerCase()}.png`} alt={countryName || countryIso} className="h-5 w-auto rounded-sm shadow" />
          )}
          {countryIso && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-200">{countryIso}</span>
          )}
          {countryName && (
            <span className="text-[11px] text-purple-300/70">{countryName}</span>
          )}
        </div>
      )}
      <div className="relative px-6 pb-8 pt-20">
        <div className="mx-auto flex max-w-[560px] flex-col items-center">
          <div className="relative flex h-[480px] w-full items-center justify-center overflow-hidden rounded-[30px]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,_rgba(88,28,135,0.18),_transparent_42%)]" />
            <div className="absolute top-4 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,_rgba(139,92,246,0.16),_rgba(88,28,135,0.06)_42%,_transparent_70%)] blur-2xl" />
            <div className="absolute top-4 h-[440px] w-[440px] rounded-full border border-purple-400/10 shadow-[0_0_48px_rgba(139,92,246,0.2)]" />
            <DeliveryGlobe
              key={globeKey}
              lat={globeCoords.lat}
              lng={globeCoords.lng}
              locating={loading}
              flightToken={coords ? 1 : 0}
              theme="cosmos"
              showMarker={Boolean(coords)}
              interactive={true}
              className="h-[440px] w-[440px] cursor-grab"
            />
            {coords && (
              <div className="pointer-events-none absolute h-5 w-5 rounded-full border-[3px] border-white bg-orange-500 shadow-[0_0_26px_rgba(249,115,22,0.7)]" />
            )}
          </div>
          <p className="mt-2 text-center text-sm font-semibold text-purple-50">
            {destination}
          </p>
          <p className="mt-2 max-w-[470px] text-center text-xs leading-6 text-purple-200/60">
            {address}
          </p>
          <p className="mt-3 text-center text-[11px] uppercase tracking-[0.22em] text-purple-300/70">
            {loading ? "Navigating through the cosmos..." : "Save to launch into the destination orbit"}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Country Border Satellite Map ── */
function CountryBorderMap({
  iso,
  lat,
  lng,
  zoom,
  countryName,
  countryFlag,
}: {
  iso: string;
  lat: number;
  lng: number;
  zoom: number;
  countryName: string;
  countryFlag: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const [borderLoading, setBorderLoading] = useState(true);
  const [isGlobeView, setIsGlobeView] = useState(false);
  const prevIsoRef = useRef("");

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try { await loadGMaps(); } catch { return; }
      if (cancelled || !containerRef.current || !window.google?.maps) return;

      if (mapRef.current && prevIsoRef.current === iso) {
        mapRef.current.panTo({ lat, lng });
        mapRef.current.setZoom(zoom);
        return;
      }
      prevIsoRef.current = iso;
      setBorderLoading(true);
      setIsGlobeView(false);

      const map = new google.maps.Map(containerRef.current, {
        center: { lat, lng },
        zoom: zoom + 1,
        mapTypeId: "roadmap",
        disableDefaultUI: true,
        keyboardShortcuts: false,
        gestureHandling: "greedy",
        scrollwheel: true,
        minZoom: 2,
        tilt: 0,
        backgroundColor: "#040212",
        styles: [
          { elementType: "geometry", stylers: [{ color: "#0a0520" }] },
          { elementType: "labels", stylers: [{ visibility: "off" }] },
          // All country borders visible (subtle)
          { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#6d28d9" }, { weight: 1 }, { visibility: "on" }] },
          { featureType: "administrative.country", elementType: "labels", stylers: [{ visibility: "on" }] },
          { featureType: "administrative.country", elementType: "labels.text.fill", stylers: [{ color: "#c4b5fd" }] },
          { featureType: "administrative.country", elementType: "labels.text.stroke", stylers: [{ color: "#0a0520" }, { weight: 3 }] },
          // State/province borders for all countries
          { featureType: "administrative.province", elementType: "geometry.stroke", stylers: [{ color: "#7c3aed" }, { weight: 1 }, { visibility: "on" }] },
          { featureType: "administrative.province", elementType: "labels", stylers: [{ visibility: "on" }] },
          { featureType: "administrative.province", elementType: "labels.text.fill", stylers: [{ color: "#a78bfa" }] },
          { featureType: "administrative.province", elementType: "labels.text.stroke", stylers: [{ color: "#0a0520" }, { weight: 2 }] },
          // City/locality borders when zoomed in
          { featureType: "administrative.locality", elementType: "geometry.stroke", stylers: [{ color: "#5b21b6" }, { weight: 0.8 }, { visibility: "on" }] },
          { featureType: "administrative.locality", elementType: "labels", stylers: [{ visibility: "on" }] },
          { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#8b5cf6" }] },
          { featureType: "administrative.locality", elementType: "labels.text.stroke", stylers: [{ color: "#0a0520" }, { weight: 2 }] },
          // Neighborhood level when very zoomed in
          { featureType: "administrative.neighborhood", elementType: "labels", stylers: [{ visibility: "on" }] },
          { featureType: "administrative.neighborhood", elementType: "labels.text.fill", stylers: [{ color: "#7c3aed" }] },
          { featureType: "administrative.neighborhood", elementType: "labels.text.stroke", stylers: [{ color: "#0a0520" }, { weight: 2 }] },
          { featureType: "administrative.land_parcel", elementType: "geometry.stroke", stylers: [{ color: "#4c1d95" }, { weight: 0.5 }, { visibility: "on" }] },
          { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#0f0830" }] },
          { featureType: "water", elementType: "geometry", stylers: [{ color: "#040212" }] },
          { featureType: "road", stylers: [{ visibility: "off" }] },
          { featureType: "poi", stylers: [{ visibility: "off" }] },
          { featureType: "transit", stylers: [{ visibility: "off" }] },
        ],
      });
      mapRef.current = map;

      // Track zoom to toggle globe vs flat view
      map.addListener("zoom_changed", () => {
        const z = map.getZoom() || zoom;
        setIsGlobeView(z <= 3);
      });

      // Fetch country border GeoJSON from Nominatim
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?country=${iso.toLowerCase()}&polygon_geojson=1&format=geojson&limit=1&polygon_threshold=0.01`,
        );
        if (!res.ok || cancelled) { setBorderLoading(false); return; }
        const geojson = await res.json();
        if (cancelled) return;

        // Add border to map
        map.data.addGeoJson(geojson);
        map.data.setStyle({
          fillColor: "#a855f7",
          fillOpacity: 0.3,
          strokeColor: "#e9d5ff",
          strokeWeight: 2.5,
          strokeOpacity: 1,
        });
      } catch {
        // Border fetch failed — satellite view still shows
      }
      setBorderLoading(false);
    };
    init();
    return () => { cancelled = true; };
  }, [iso, lat, lng, zoom]);

  return (
    <div className="relative bg-[#040212] rounded-[28px] border border-purple-500/15 shadow-[0_22px_60px_rgba(0,0,0,0.58)] overflow-hidden">
      <style>{`
        .country-border-map .gm-style-cc,
        .country-border-map .gmnoprint,
        .country-border-map a[href*="maps.google.com"],
        .country-border-map a[href*="google.com/maps"],
        .country-border-map .gm-style > div > div:last-child { display: none !important; }
        .country-border-map .gm-style iframe + div { display: none !important; }
      `}</style>
      {/* Country flag & name badge */}
      <div className="absolute left-4 top-4 z-30 flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-500/10 px-4 py-2 backdrop-blur-md">
        <img src={`https://flagcdn.com/w40/${iso.toLowerCase()}.png`} alt={countryName} className="h-5 w-auto rounded-sm shadow" />
        <span className="text-sm font-bold text-purple-100">{countryName}</span>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-300/60">{iso}</span>
      </div>
      {/* Fixed-size map — clip-path transitions to circle on zoom out */}
      <div className="country-border-map relative" style={{ height: 420 }}>
        {borderLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#040212]/80">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={28} className="animate-spin text-purple-400" />
              <p className="text-xs text-purple-200/70">Loading borders...</p>
            </div>
          </div>
        )}
        <div
          ref={containerRef}
          className="transition-[clip-path] duration-700 ease-in-out"
          style={{
            width: "100%",
            height: 420,
            clipPath: isGlobeView ? "circle(45% at 50% 50%)" : "inset(0)",
          }}
        />
        {/* 3D globe shading — only in globe view */}
        {isGlobeView && (
          <>
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-700"
              style={{
                clipPath: "circle(45% at 50% 50%)",
                background: "radial-gradient(circle at 38% 35%, transparent 30%, rgba(4,2,18,0.25) 50%, rgba(4,2,18,0.65) 72%, rgba(4,2,18,0.95) 100%)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                clipPath: "circle(45% at 50% 50%)",
                background: "radial-gradient(circle at 32% 28%, rgba(167,139,250,0.08), transparent 40%)",
              }}
            />
            {/* Ring border around the globe */}
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="rounded-full border border-purple-400/20 shadow-[0_0_48px_rgba(139,92,246,0.2)]" style={{ width: "90%", height: "90%" }} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function wrapLongitude(lng: number) {
  return ((((lng + 180) % 360) + 360) % 360) - 180;
}

function DeliveryMapPreview({
  lat,
  lng,
  locating,
  flightToken,
  label,
  onPinDrop,
  onReturnToSaved,
}: {
  lat: number;
  lng: number;
  locating: boolean;
  flightToken: number;
  label?: string;
  onPinDrop?: (fields: Partial<DeliveryProfile>) => void;
  onReturnToSaved?: () => void;
}) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastFlightTokenRef = useRef(0);
  const timeoutIdsRef = useRef<number[]>([]);
  const idleListenerRef = useRef<google.maps.MapsEventListener | null>(null);
  const activeCoordsRef = useRef<{ lat: number; lng: number } | null>(null);
  const savedCoordsRef = useRef<{ lat: number; lng: number } | null>(null);
  const onPinDropRef = useRef(onPinDrop);
  onPinDropRef.current = onPinDrop;
  const [showRecenter, setShowRecenter] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);

  const clearFlight = useCallback(() => {
    timeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    timeoutIdsRef.current = [];
  }, []);

  const syncRecenterVisibility = useCallback(() => {
    const map = mapRef.current;
    const coords = activeCoordsRef.current;
    if (!map || !coords) {
      setShowRecenter(false);
      return;
    }

    const center = map.getCenter();
    if (!center) {
      setShowRecenter(false);
      return;
    }

    const zoom = map.getZoom() ?? 0;
    const latDelta = Math.abs(center.lat() - coords.lat);
    const lngDelta = Math.abs(center.lng() - coords.lng);
    setShowRecenter(latDelta > 0.0007 || lngDelta > 0.0007 || zoom < 17);
  }, []);

  const returnToDestination = useCallback(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    const coords = savedCoordsRef.current;
    if (!map || !marker || !coords || !window.google?.maps) return;

    clearFlight();
    activeCoordsRef.current = coords;
    marker.setVisible(true);
    marker.setPosition(coords);
    marker.setAnimation(google.maps.Animation.DROP);
    map.panTo(coords);
    map.setZoom(19);
    setShowRecenter(false);

    // Restore the saved address in the form
    if (onReturnToSaved) onReturnToSaved();
  }, [clearFlight, onReturnToSaved]);

  const startFlight = useCallback(
    (coords: { lat: number; lng: number }) => {
      if (!mapRef.current || !markerRef.current || !window.google?.maps) return;
      clearFlight();

      const map = mapRef.current;
      const marker = markerRef.current;
      const launchCenter = {
        lat: Math.max(-70, Math.min(70, coords.lat + 24)),
        lng: wrapLongitude(coords.lng - 58),
      };
      const midCenter = {
        lat: (launchCenter.lat + coords.lat) / 2,
        lng: wrapLongitude((launchCenter.lng + coords.lng) / 2),
      };

      marker.setVisible(true);
      marker.setPosition(coords);
      marker.setAnimation(google.maps.Animation.DROP);

      map.setCenter(launchCenter);
      map.setZoom(3);

      [
        { delay: 220, center: midCenter, zoom: 6 },
        { delay: 620, center: coords, zoom: 10 },
        { delay: 1040, center: coords, zoom: 14 },
        { delay: 1480, center: coords, zoom: 17 },
        { delay: 1820, center: coords, zoom: 19 },
      ].forEach((step) => {
        const timeoutId = window.setTimeout(() => {
          map.panTo(step.center);
          map.setZoom(step.zoom);
        }, step.delay);
        timeoutIdsRef.current.push(timeoutId);
      });
    },
    [clearFlight],
  );

  useEffect(() => {
    let cancelled = false;

    const initMap = async () => {
      try {
        await loadGMaps();
      } catch {
        return;
      }

      if (cancelled || !containerRef.current || !window.google?.maps) return;

      if (!mapRef.current) {
        mapRef.current = new google.maps.Map(
          containerRef.current,
          appleMapOptions({
            center: { lat: 20, lng: 0 },
            zoom: 1,
            mapTypeId: "hybrid",
            backgroundColor: "#0b1126",
          }),
        );
      }

      if (mapRef.current && !idleListenerRef.current) {
        idleListenerRef.current = mapRef.current.addListener("idle", syncRecenterVisibility);
      }

      // Click-to-pin: reverse geocode and update delivery form
      if (mapRef.current && !mapRef.current.get("_pinClickAdded")) {
        mapRef.current.set("_pinClickAdded", true);
        const handlePinClick = async (e: google.maps.MapMouseEvent) => {
          if (!e.latLng || !mapRef.current || !onPinDropRef.current) return;
          const clickLat = e.latLng.lat();
          const clickLng = e.latLng.lng();

          if (markerRef.current) {
            markerRef.current.setPosition(e.latLng);
            markerRef.current.setVisible(true);
            markerRef.current.setAnimation(google.maps.Animation.DROP);
          }

          activeCoordsRef.current = { lat: clickLat, lng: clickLng };
          setPinLoading(true);
          const result = await reverseGeocodeDelivery(clickLat, clickLng);
          setPinLoading(false);
          if (onPinDropRef.current) {
            const { nearbyLandmark, ...fields } = result;
            if (nearbyLandmark && !fields.line2) fields.line2 = `Near ${nearbyLandmark}`;
            onPinDropRef.current(fields);
          }
        };
        mapRef.current.addListener("click", handlePinClick);
        mapRef.current.addListener("dblclick", handlePinClick);
      }

      if (!markerRef.current && mapRef.current) {
        markerRef.current = new google.maps.Marker({
          map: mapRef.current,
          position: { lat, lng },
          visible: false,
          draggable: true,
          title: label || "Delivery destination",
          icon: appleMarkerIcon("blue"),
        });
        // Drag-end also updates the form
        markerRef.current.addListener("dragend", async () => {
          const pos = markerRef.current?.getPosition();
          if (!pos || !onPinDropRef.current) return;
          activeCoordsRef.current = { lat: pos.lat(), lng: pos.lng() };
          setPinLoading(true);
          const result = await reverseGeocodeDelivery(pos.lat(), pos.lng());
          setPinLoading(false);
          if (onPinDropRef.current) {
            const { nearbyLandmark, ...fields } = result;
            if (nearbyLandmark && !fields.line2) fields.line2 = `Near ${nearbyLandmark}`;
            onPinDropRef.current(fields);
          }
        });
      }

      if (!mapRef.current || !markerRef.current) return;

      const hasCoords = lat !== 0 || lng !== 0;
      if (!hasCoords) {
        clearFlight();
        activeCoordsRef.current = null;
        setShowRecenter(false);
        markerRef.current.setVisible(false);
        mapRef.current.setCenter({ lat: 20, lng: 0 });
        mapRef.current.setZoom(1);
        return;
      }

      const coords = { lat, lng };
      activeCoordsRef.current = coords;
      markerRef.current.setVisible(true);
      markerRef.current.setPosition(coords);
      markerRef.current.setTitle(label || "Delivery destination");

      if (flightToken > lastFlightTokenRef.current) {
        lastFlightTokenRef.current = flightToken;
        // Only save as "home" destination on a real save/flight
        savedCoordsRef.current = coords;
        startFlight(coords);
        return;
      }

      clearFlight();
      // First render with saved coords — treat as the saved destination
      if (!savedCoordsRef.current) savedCoordsRef.current = coords;
      mapRef.current.setCenter(coords);
      mapRef.current.setZoom(locating ? 16 : 18);
      setShowRecenter(false);
    };

    void initMap();

    return () => {
      cancelled = true;
      clearFlight();
      idleListenerRef.current?.remove();
      idleListenerRef.current = null;
    };
  }, [lat, lng, locating, flightToken, label, startFlight, clearFlight, syncRecenterVisibility]);

  return (
    <div className="ios-card gmap-hide-ui relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1126]/80 shadow-[0_18px_60px_rgba(0,0,0,0.35)]">
      <style>{`
        .gmap-hide-ui .gm-style-cc,
        .gmap-hide-ui .gmnoprint,
        .gmap-hide-ui a[href*="maps.google.com"],
        .gmap-hide-ui a[href*="google.com/maps"],
        .gmap-hide-ui .gm-style > div > div:last-child { display: none !important; }
        .gmap-hide-ui .gm-style iframe + div { display: none !important; }
      `}</style>
      <div
        ref={containerRef}
        className="h-[360px] w-full"
        onPointerDown={clearFlight}
        onWheel={clearFlight}
        onDoubleClick={clearFlight}
        onTouchStart={clearFlight}
      />
      <AppleMapControls
        map={mapRef.current}
        hide={["locate"]}
        className="!top-4 !right-4"
      />
      {locating && (
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(168,85,247,0.16),_transparent_52%)]" />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0b1126]/70 to-transparent" />
      {showRecenter && (
        <button
          type="button"
          onClick={returnToDestination}
          className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-[#08101f]/90 px-3 py-2 text-xs font-medium text-cyan-200 shadow-[0_10px_24px_rgba(0,0,0,0.25)] transition hover:border-cyan-300/40 hover:bg-[#0d1830]"
        >
          <LocateFixed size={14} />
          Return to destination
        </button>
      )}
      {pinLoading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-full border border-purple-400/20 bg-[#08101f]/90 px-3 py-2 text-xs text-purple-200 shadow-lg">
            Finding address...
          </div>
        </div>
      )}
      {pinLoading && !locating && (
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-purple-400/20 bg-[#08101f]/85 px-3 py-1 text-[11px] font-medium text-purple-200 shadow-[0_10px_24px_rgba(0,0,0,0.25)]">
          Resolving pin...
        </div>
      )}
    </div>
  );
}

export default function DeliveryPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<DeliveryProfile>(EMPTY_DELIVERY_PROFILE);
  const [previewProfile, setPreviewProfile] = useState<DeliveryProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [rocketLaunching, setRocketLaunching] = useState(false);
  const addressInputRef = useRef<HTMLInputElement>(null);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [selectedDialCode, setSelectedDialCode] = useState("+1");
  const [selectedDialIso, setSelectedDialIso] = useState("US");
  const [showDialDropdown, setShowDialDropdown] = useState(false);
  const [dialSearch, setDialSearch] = useState("");
  const dialDropdownRef = useRef<HTMLDivElement>(null);
  const savedProfileRef = useRef<DeliveryProfile | null>(null);

  // Globe / location state
  const [globeCoords, setGlobeCoords] = useState<{ lat: number; lng: number }>({ lat: 0, lng: 0 });
  const [locatingGlobe, setLocatingGlobe] = useState(false);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<string[]>([]);
  const [carrierInfo, setCarrierInfo] = useState<CarrierInfo | null>(null);
  const [resolvedPreviewLabel, setResolvedPreviewLabel] = useState("");
  const [globeFlightToken, setGlobeFlightToken] = useState(0);
  const [draftPreviewCoords, setDraftPreviewCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [draftPreviewLoading, setDraftPreviewLoading] = useState(false);
  const previewRequestRef = useRef(0);
  const draftPreviewRequestRef = useRef(0);

  // Detect carrier when phone number changes
  useEffect(() => {
    const info = detectCarrier(profile.phone_number, profile.country);
    setCarrierInfo(info);
  }, [profile.phone_number, profile.country]);

  // Auto-detect country code when phone number starts with + or has digits
  useEffect(() => {
    const phone = profile.phone_number.trim();
    if (!phone) return;
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 2) return;
    const detected = detectCountryFromDigits(digits);
    if (detected && detected.code !== selectedDialCode) {
      setSelectedDialCode(detected.code);
      setSelectedDialIso(detected.iso);
    }
  }, [profile.phone_number, selectedDialCode]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dialDropdownRef.current && !dialDropdownRef.current.contains(e.target as Node)) {
        setShowDialDropdown(false);
        setDialSearch("");
      }
    };
    if (showDialDropdown) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showDialDropdown]);

  const selectedCountry = COUNTRY_CODES.find((c) => c.code === selectedDialCode && c.iso === selectedDialIso) || COUNTRY_CODES.find((c) => c.code === selectedDialCode) || COUNTRY_CODES[0];
  const filteredDialCodes = dialSearch
    ? COUNTRY_CODES.filter((c) =>
        c.name.toLowerCase().includes(dialSearch.toLowerCase()) ||
        c.code.includes(dialSearch) ||
        c.iso.toLowerCase().includes(dialSearch.toLowerCase())
      )
    : COUNTRY_CODES;

  const handleDialCodeSelect = (entry: typeof COUNTRY_CODES[number]) => {
    setSelectedDialCode(entry.code);
    setSelectedDialIso(entry.iso);
    setShowDialDropdown(false);
    setDialSearch("");

    setProfile((prev) => {
      // Build new phone number — keep only the local digits
      const phone = prev.phone_number.trim();
      const digits = phone.replace(/\D/g, "");
      // Strip old country code digits if present
      const oldDetected = detectCountryFromDigits(digits);
      let localDigits = digits;
      if (oldDetected) {
        const oldCodeDigits = oldDetected.code.replace("+", "");
        if (digits.startsWith(oldCodeDigits)) localDigits = digits.slice(oldCodeDigits.length);
      }
      const newPhone = localDigits ? `${entry.code} ${localDigits}` : entry.code;

      // Always clear address fields when switching country
      const countryChanged = prev.country !== entry.name;
      return {
        ...prev,
        phone_number: newPhone,
        country: entry.name,
        ...(countryChanged ? {
          line1: "",
          line2: "",
          city: "",
          state: "",
          postal_code: "",
        } : {}),
      };
    });

    // Reset globe/preview when country changes
    setGlobeCoords({ lat: 0, lng: 0 });
    setPreviewProfile(null);
    setWeather(null);
    setNearbyPlaces([]);
    setResolvedPreviewLabel("");
  };

  const updatePreviewFromCoordinates = useCallback(
    async (
      coords: { lat: number; lng: number },
      label?: string,
      options?: { triggerFlight?: boolean; profileSnapshot?: DeliveryProfile | null },
    ) => {
      const requestId = previewRequestRef.current + 1;
      previewRequestRef.current = requestId;
      setLocatingGlobe(true);
      setGlobeCoords(coords);
      if (label) setResolvedPreviewLabel(label);
      if (typeof options?.profileSnapshot !== "undefined") {
        setPreviewProfile(options.profileSnapshot);
      }
      if (options?.triggerFlight) {
        setGlobeFlightToken((current) => current + 1);
      }

      const [nextWeather, nextNearbyPlaces] = await Promise.all([
        fetchWeather(coords.lat, coords.lng),
        fetchNearbyPlaces(coords.lat, coords.lng),
      ]);

      if (previewRequestRef.current !== requestId) return;
      setWeather(nextWeather);
      setNearbyPlaces(nextNearbyPlaces);
      setLocatingGlobe(false);
    },
    [],
  );

  const handleAutocompletePick = useCallback((fields: Partial<DeliveryProfile>) => {
    setProfile((prev) => ({ ...prev, ...fields }));
  }, []);
  useAddressAutocomplete(addressInputRef, handleAutocompletePick);

  const handleMapPickerPick = useCallback((fields: Partial<DeliveryProfile>) => {
    setProfile((prev) => {
      const updated = { ...prev, ...fields };
      // Also sync the preview so the map stays visible (no draft→globe flip)
      setPreviewProfile(updated);
      return updated;
    });
  }, []);

  // Geocode address when it changes → update globe, weather, nearby
  const hydrateSavedPreview = useCallback(
    async (nextProfile: DeliveryProfile | null) => {
      if (nextProfile) savedProfileRef.current = { ...nextProfile };
      const address = nextProfile ? buildFullAddress(nextProfile) : "";
      if (!address || address.length < 5) {
        setPreviewProfile(nextProfile);
        setGlobeCoords({ lat: 0, lng: 0 });
        setLocatingGlobe(false);
        setResolvedPreviewLabel("");
        setWeather(null);
        setNearbyPlaces([]);
        return;
      }

      const coords = await geocodeAddress(address);
      if (coords) {
        await updatePreviewFromCoordinates(coords, address, { profileSnapshot: nextProfile });
        return;
      }

      setPreviewProfile(nextProfile);
      setLocatingGlobe(false);
    },
    [updatePreviewFromCoordinates],
  );

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }

    if (!user) return;

    const stored = loadDeliveryProfile();
    if (stored) {
      setProfile(stored);
      void hydrateSavedPreview(stored);
      return;
    }

    setProfile((current) => ({
      ...current,
      full_name: user.display_name || user.email.split("@")[0] || "",
      phone_number: user.phone_number || "",
      country: current.country || "US",
    }));
    setPreviewProfile(null);
    setGlobeCoords({ lat: 0, lng: 0 });
    setLocatingGlobe(false);
    setResolvedPreviewLabel("");
    setWeather(null);
    setNearbyPlaces([]);
  }, [authLoading, hydrateSavedPreview, router, user]);

  useEffect(() => {
    if (!saved) return;
    const timeout = window.setTimeout(() => setSaved(false), 2400);
    return () => window.clearTimeout(timeout);
  }, [saved]);

  const liveDestination = getDeliveryDestination(profile);
  const previewDestination = getDeliveryDestination(previewProfile);
  const liveAddress = buildFullAddress(profile);
  const previewAddress = previewProfile ? buildFullAddress(previewProfile) : "";
  const hasDraftLaunchPreview = liveAddress.length >= 5 && liveAddress !== previewAddress;
  const hasCountryBorderView = hasDraftLaunchPreview && !profile.line1.trim() && !profile.city.trim() && profile.country.trim().length > 0;

  useEffect(() => {
    if (!hasDraftLaunchPreview) {
      setDraftPreviewCoords(null);
      setDraftPreviewLoading(false);
      return;
    }

    const requestId = draftPreviewRequestRef.current + 1;
    draftPreviewRequestRef.current = requestId;
    setDraftPreviewLoading(true);

    const timeout = window.setTimeout(async () => {
      const coords = await geocodeAddress(liveAddress);
      if (draftPreviewRequestRef.current !== requestId) return;
      setDraftPreviewCoords(coords);
      setDraftPreviewLoading(false);
    }, 320);

    return () => window.clearTimeout(timeout);
  }, [hasDraftLaunchPreview, liveAddress]);

  const updateField = <K extends keyof DeliveryProfile>(key: K, value: DeliveryProfile[K]) => {
    setProfile((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const savedProfile = { ...profile };
    const fullAddress = buildFullAddress(savedProfile);

    saveDeliveryProfile(savedProfile);
    savedProfileRef.current = savedProfile;

    if (fullAddress.length >= 5) {
      setLocatingGlobe(true);
      const coords = await geocodeAddress(fullAddress);
      if (coords) {
        await updatePreviewFromCoordinates(coords, fullAddress, {
          triggerFlight: true,
          profileSnapshot: savedProfile,
        });
      } else {
        setPreviewProfile(savedProfile);
        setLocatingGlobe(false);
      }
    } else {
      setPreviewProfile(savedProfile);
    }

    setSaved(true);
    setSaving(false);
    setRocketLaunching(true);
    setTimeout(() => setRocketLaunching(false), 3000);
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#050816] text-white flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-purple-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#050816] text-white relative">
      {/* ═══ SPACE STATION VIEWPORT — Immersive Deep Space ═══ */}
      <div className="pointer-events-none absolute inset-0 z-0 hidden">
        {/* Deep space base */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_15%,rgba(124,58,237,0.22),transparent_32%),radial-gradient(ellipse_at_80%_20%,rgba(34,211,238,0.14),transparent_28%),radial-gradient(ellipse_at_50%_50%,rgba(15,23,42,0.3),transparent_60%),linear-gradient(180deg,#020408_0%,#050a18_30%,#06102a_60%,#040610_100%)]" />

        {/* Hundreds of stars via box-shadow on tiny elements */}
        <div className="absolute top-0 left-0 w-[1px] h-[1px] rounded-full bg-white" style={{ boxShadow: "142px 82px 0 0 rgba(255,255,255,0.9), 290px 145px 0 0 rgba(255,255,255,0.7), 430px 62px 0 0 rgba(255,255,255,0.8), 580px 230px 0 0 rgba(255,255,255,0.6), 72px 320px 0 0 rgba(255,255,255,0.7), 820px 180px 0 0 rgba(255,255,255,0.5), 960px 90px 0 0 rgba(255,255,255,0.8), 1100px 310px 0 0 rgba(255,255,255,0.6), 200px 420px 0 0 rgba(255,255,255,0.5), 1250px 150px 0 0 rgba(255,255,255,0.7), 350px 540px 0 0 rgba(255,255,255,0.4), 1380px 280px 0 0 rgba(255,255,255,0.6), 510px 400px 0 0 rgba(255,255,255,0.8), 680px 520px 0 0 rgba(255,255,255,0.5), 1050px 440px 0 0 rgba(255,255,255,0.7), 170px 600px 0 0 rgba(255,255,255,0.6), 890px 350px 0 0 rgba(255,255,255,0.4), 1200px 500px 0 0 rgba(255,255,255,0.5), 40px 480px 0 0 rgba(255,255,255,0.7), 760px 680px 0 0 rgba(255,255,255,0.6), 1320px 420px 0 0 rgba(255,255,255,0.8), 460px 750px 0 0 rgba(255,255,255,0.5), 1080px 620px 0 0 rgba(255,255,255,0.7), 240px 800px 0 0 rgba(255,255,255,0.4), 620px 870px 0 0 rgba(255,255,255,0.6), 980px 760px 0 0 rgba(255,255,255,0.5), 1400px 600px 0 0 rgba(255,255,255,0.7), 100px 900px 0 0 rgba(255,255,255,0.8), 540px 960px 0 0 rgba(255,255,255,0.4), 1180px 850px 0 0 rgba(255,255,255,0.6), 330px 1020px 0 0 rgba(255,255,255,0.5), 770px 1080px 0 0 rgba(255,255,255,0.7), 380px 190px 0 0 rgba(255,255,255,0.3), 1050px 50px 0 0 rgba(255,255,255,0.6), 680px 130px 0 0 rgba(255,255,255,0.4), 90px 200px 0 0 rgba(255,255,255,0.7), 1300px 80px 0 0 rgba(255,255,255,0.5)" }} />
        {/* Second star layer — slightly larger */}
        <div className="absolute top-0 left-0 w-[2px] h-[2px] rounded-full bg-white" style={{ boxShadow: "310px 55px 0 0 rgba(167,139,250,0.8), 720px 190px 0 0 rgba(103,232,249,0.7), 1150px 120px 0 0 rgba(255,255,255,0.9), 480px 350px 0 0 rgba(167,139,250,0.6), 850px 460px 0 0 rgba(103,232,249,0.5), 110px 550px 0 0 rgba(255,255,255,0.7), 1280px 340px 0 0 rgba(167,139,250,0.5), 550px 610px 0 0 rgba(103,232,249,0.6), 960px 270px 0 0 rgba(255,255,255,0.8), 210px 730px 0 0 rgba(167,139,250,0.4), 1090px 580px 0 0 rgba(103,232,249,0.7), 400px 880px 0 0 rgba(255,255,255,0.5), 740px 950px 0 0 rgba(167,139,250,0.6), 1320px 700px 0 0 rgba(103,232,249,0.4)" }} />

        {/* Nebula clouds */}
        <div className="absolute left-[5%] top-[5%] h-[500px] w-[500px] rounded-full bg-purple-700/[0.08] blur-[100px]" />
        <div className="absolute right-[0%] top-[10%] h-[400px] w-[400px] rounded-full bg-cyan-600/[0.06] blur-[80px]" />
        <div className="absolute left-[40%] top-[30%] h-[600px] w-[300px] rounded-full bg-indigo-800/[0.05] blur-[120px]" style={{ transform: "rotate(-30deg)" }} />
        <div className="absolute right-[20%] bottom-[10%] h-[350px] w-[350px] rounded-full bg-blue-900/[0.07] blur-[90px]" />

        {/* ── Station viewport frame — metallic border like looking through a window ── */}
        {/* Top edge */}
        <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-[rgba(120,140,170,0.35)] to-transparent" />
        <div className="absolute inset-x-0 top-[3px] h-[1px] bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />
        {/* Bottom edge */}
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-transparent via-[rgba(120,140,170,0.35)] to-transparent" />
        <div className="absolute inset-x-0 bottom-[3px] h-[1px] bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />
        {/* Left edge */}
        <div className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-transparent via-[rgba(120,140,170,0.3)] to-transparent" />
        {/* Right edge */}
        <div className="absolute inset-y-0 right-0 w-[3px] bg-gradient-to-b from-transparent via-[rgba(120,140,170,0.3)] to-transparent" />

        {/* Corner bolts / rivets */}
        <div className="absolute top-3 left-3 h-2 w-2 rounded-full bg-[rgba(140,160,190,0.3)] shadow-[0_0_4px_rgba(103,232,249,0.2)]" />
        <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-[rgba(140,160,190,0.3)] shadow-[0_0_4px_rgba(103,232,249,0.2)]" />
        <div className="absolute bottom-3 left-3 h-2 w-2 rounded-full bg-[rgba(140,160,190,0.3)] shadow-[0_0_4px_rgba(103,232,249,0.2)]" />
        <div className="absolute bottom-3 right-3 h-2 w-2 rounded-full bg-[rgba(140,160,190,0.3)] shadow-[0_0_4px_rgba(103,232,249,0.2)]" />

        {/* ── HUD overlay elements ── */}
        {/* Scanning line */}
        <div className="station-scan-line" />

        {/* Top-left HUD readout */}
        <div className="absolute top-6 left-6 holo-flicker">
          <div className="text-[10px] font-mono tracking-[0.2em] text-cyan-400/40 uppercase">Station Dock 7-B</div>
          <div className="mt-1 text-[9px] font-mono text-cyan-400/25">Cargo Bay Active // Delivery Ready</div>
          <div className="mt-0.5 h-[1px] w-20 bg-gradient-to-r from-cyan-400/30 to-transparent" />
        </div>

        {/* Top-right HUD readout */}
        <div className="absolute top-6 right-6 text-right holo-flicker" style={{ animationDelay: "1.2s" }}>
          <div className="text-[10px] font-mono tracking-[0.2em] text-purple-400/40 uppercase">Nav System Online</div>
          <div className="mt-1 text-[9px] font-mono text-purple-400/25">Hyperspace Route Calculated</div>
          <div className="mt-0.5 ml-auto h-[1px] w-20 bg-gradient-to-l from-purple-400/30 to-transparent" />
        </div>

        {/* Station warning lights along edges */}
        <div className="absolute top-1/4 left-[2px] h-1.5 w-1.5 rounded-full bg-cyan-400/50 station-light" />
        <div className="absolute top-1/2 left-[2px] h-1.5 w-1.5 rounded-full bg-cyan-400/50 station-light-slow" />
        <div className="absolute top-3/4 left-[2px] h-1.5 w-1.5 rounded-full bg-cyan-400/50 station-light-fast" />
        <div className="absolute top-1/4 right-[2px] h-1.5 w-1.5 rounded-full bg-purple-400/50 station-light" />
        <div className="absolute top-1/2 right-[2px] h-1.5 w-1.5 rounded-full bg-purple-400/50 station-light-slow" />
        <div className="absolute top-3/4 right-[2px] h-1.5 w-1.5 rounded-full bg-purple-400/50 station-light-fast" />

        {/* Ambient glow overlay */}
        <div className="absolute inset-0 cargo-bay-glow" />

        {/* Vignette for depth */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.5)_100%)]" />
      </div>

      {/* ═══ ROCKET ON LAUNCHPAD — always visible behind glass panels ═══ */}
      {!rocketLaunching && (
        <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden hidden">
          {/* Planet / Earth curve at bottom */}
          <div className="absolute -bottom-[200px] left-1/2 -translate-x-1/2 w-[160%] h-[400px] rounded-[50%] bg-[radial-gradient(ellipse_at_50%_0%,rgba(30,64,175,0.25),rgba(6,182,212,0.12)_30%,rgba(2,6,20,0.9)_70%)] shadow-[0_-40px_120px_rgba(34,211,238,0.08)]" />
          <div className="absolute -bottom-[200px] left-1/2 -translate-x-1/2 w-[160%] h-[400px] rounded-[50%] border-t border-cyan-400/[0.08]" />
          {/* Atmosphere glow line */}
          <div className="absolute bottom-[18%] left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300/15 to-transparent" style={{ filter: "blur(4px)" }} />

          {/* === Rocket Scene (right side, visible behind form) === */}
          <div className="absolute bottom-[12%] right-[12%] lg:right-[18%] w-[180px] sm:w-[220px]">
            {/* Launch pad platform — metallic */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[250%] h-[8px]">
              <div className="w-full h-full bg-gradient-to-r from-transparent via-[rgba(100,120,150,0.25)] to-transparent rounded-full" />
              <div className="absolute inset-x-[20%] top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />
            </div>
            {/* Pad glow */}
            <div className="absolute -bottom-[10px] left-1/2 -translate-x-1/2 w-[200%] h-[50px] bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.08),transparent_70%)]" style={{ filter: "blur(15px)" }} />
            {/* Support tower / gantry (left of rocket) */}
            <div className="absolute bottom-0 left-[8px] w-[4px] h-[250px] bg-gradient-to-t from-[rgba(80,90,110,0.3)] via-[rgba(80,90,110,0.2)] to-transparent">
              <div className="absolute top-[30%] left-0 w-[30px] h-[2px] bg-gradient-to-r from-[rgba(80,90,110,0.3)] to-transparent" />
              <div className="absolute top-[50%] left-0 w-[25px] h-[2px] bg-gradient-to-r from-[rgba(80,90,110,0.25)] to-transparent" />
              <div className="absolute top-[70%] left-0 w-[20px] h-[2px] bg-gradient-to-r from-[rgba(80,90,110,0.2)] to-transparent" />
            </div>

            {/* Rocket */}
            <div className="relative mx-auto" style={{ width: "52px" }}>
              {/* Nose cone */}
              <div className="mx-auto" style={{ width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderBottom: "48px solid rgba(220,230,245,0.9)", filter: "drop-shadow(0 -6px 16px rgba(255,255,255,0.15))" }} />
              {/* Payload section — window */}
              <div className="relative w-full h-[36px] bg-gradient-to-b from-[rgba(220,230,245,0.9)] to-[rgba(210,220,240,0.85)]">
                <div className="absolute top-[8px] left-1/2 -translate-x-1/2 w-[12px] h-[12px] rounded-full bg-[rgba(30,60,120,0.6)] border border-[rgba(180,200,230,0.4)] shadow-[inset_0_0_6px_rgba(34,211,238,0.3)]" />
              </div>
              {/* Upper body */}
              <div className="w-full h-[60px] bg-gradient-to-b from-[rgba(210,220,240,0.85)] via-[rgba(195,205,225,0.75)] to-[rgba(180,190,210,0.65)] shadow-[3px_0_12px_rgba(0,0,0,0.15),-3px_0_12px_rgba(0,0,0,0.15)]" />
              {/* Color band — blue/cyan stripe */}
              <div className="w-full h-[28px] bg-gradient-to-b from-[rgba(59,130,246,0.75)] via-[rgba(34,211,238,0.65)] to-[rgba(99,102,241,0.55)] shadow-[0_0_24px_rgba(59,130,246,0.12)]" />
              {/* Lower body */}
              <div className="w-full h-[50px] bg-gradient-to-b from-[rgba(180,190,210,0.6)] via-[rgba(150,160,180,0.5)] to-[rgba(120,130,150,0.4)]" />
              {/* Fins */}
              <div className="relative h-[32px]" style={{ width: "90px", marginLeft: "-19px" }}>
                <div className="absolute left-0 bottom-0 w-[24px] h-full bg-gradient-to-t from-[rgba(79,92,131,0.6)] to-transparent" style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }} />
                <div className="absolute right-0 bottom-0 w-[24px] h-full bg-gradient-to-t from-[rgba(79,92,131,0.6)] to-transparent" style={{ clipPath: "polygon(0 0, 0 100%, 100% 100%)" }} />
                <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[52px] h-full bg-gradient-to-b from-[rgba(120,130,150,0.4)] to-[rgba(100,110,130,0.3)]" />
              </div>
              {/* Engine nozzles — 3 bells */}
              <div className="flex justify-center gap-[3px]">
                <div className="w-[12px] h-[10px] bg-gradient-to-b from-[rgba(70,75,90,0.6)] to-[rgba(50,55,70,0.4)] rounded-b-[6px]" />
                <div className="w-[16px] h-[14px] bg-gradient-to-b from-[rgba(70,75,90,0.6)] to-[rgba(50,55,70,0.4)] rounded-b-[8px]" />
                <div className="w-[12px] h-[10px] bg-gradient-to-b from-[rgba(70,75,90,0.6)] to-[rgba(50,55,70,0.4)] rounded-b-[6px]" />
              </div>
              {/* Idle flame */}
              <div className="mx-auto w-[28px] h-[40px] bg-gradient-to-b from-[rgba(255,200,50,0.8)] via-[rgba(255,140,30,0.5)] to-transparent rounded-b-full" style={{ filter: "blur(3px)", animation: "flame-flicker 1.8s ease-in-out infinite" }} />
              <div className="mx-auto w-[12px] h-[25px] -mt-[35px] bg-gradient-to-b from-white/80 via-[rgba(255,220,100,0.5)] to-transparent rounded-b-full" style={{ filter: "blur(1px)" }} />
            </div>

            {/* Exhaust steam/vapor */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[200px] h-[40px] bg-[radial-gradient(ellipse_at_center,rgba(200,220,255,0.05),transparent_60%)]" style={{ filter: "blur(10px)" }} />
          </div>

          {/* Distant ships with engine glows */}
          <div className="absolute top-[12%] right-[6%]">
            <div className="w-[50px] h-[18px] rounded-[40%] bg-gradient-to-r from-slate-500/15 via-white/20 to-slate-400/10" style={{ transform: "rotate(-12deg)" }} />
            <div className="absolute -right-[6px] top-[7px] w-[8px] h-[4px] rounded-full bg-cyan-400/30 shadow-[0_0_10px_rgba(34,211,238,0.3)]" style={{ filter: "blur(1px)" }} />
          </div>
          <div className="absolute top-[28%] left-[3%]">
            <div className="w-[35px] h-[12px] rounded-[40%] bg-gradient-to-r from-slate-400/10 via-white/12 to-slate-400/6" style={{ transform: "rotate(6deg)" }} />
            <div className="absolute -right-[4px] top-[4px] w-[6px] h-[3px] rounded-full bg-purple-400/25 shadow-[0_0_8px_rgba(168,85,247,0.25)]" style={{ filter: "blur(1px)" }} />
          </div>
          <div className="absolute top-[45%] right-[22%]">
            <div className="w-[25px] h-[8px] rounded-[40%] bg-gradient-to-r from-white/8 to-white/3" style={{ transform: "rotate(-5deg)" }} />
            <div className="absolute -right-[3px] top-[2px] w-[4px] h-[2px] rounded-full bg-cyan-400/15" style={{ filter: "blur(1px)" }} />
          </div>

          {/* Space station structure in distance (upper left) */}
          <div className="absolute top-[8%] left-[15%] opacity-30">
            {/* Central hub */}
            <div className="w-[60px] h-[20px] rounded-lg bg-gradient-to-r from-[rgba(80,90,120,0.4)] via-[rgba(120,130,160,0.3)] to-[rgba(80,90,120,0.4)] border border-white/[0.06]" />
            {/* Solar panel left */}
            <div className="absolute top-[2px] -left-[30px] w-[28px] h-[16px] bg-gradient-to-r from-indigo-900/30 to-indigo-800/20 border border-indigo-400/10">
              <div className="absolute inset-x-0 top-1/2 h-[1px] bg-indigo-400/15" />
              <div className="absolute inset-y-0 left-1/2 w-[1px] bg-indigo-400/15" />
            </div>
            {/* Solar panel right */}
            <div className="absolute top-[2px] -right-[30px] w-[28px] h-[16px] bg-gradient-to-l from-indigo-900/30 to-indigo-800/20 border border-indigo-400/10">
              <div className="absolute inset-x-0 top-1/2 h-[1px] bg-indigo-400/15" />
              <div className="absolute inset-y-0 left-1/2 w-[1px] bg-indigo-400/15" />
            </div>
            {/* Tiny lights */}
            <div className="absolute top-[4px] left-[12px] h-[3px] w-[3px] rounded-full bg-red-400/60 station-light-fast" />
            <div className="absolute top-[4px] right-[12px] h-[3px] w-[3px] rounded-full bg-green-400/50 station-light-slow" />
          </div>

          {/* Floating space debris */}
          <div className="absolute top-[35%] left-[10%] w-[6px] h-[4px] bg-slate-500/15 rounded-sm space-debris" style={{ "--debris-dur": "22s", "--debris-delay": "0s" } as React.CSSProperties} />
          <div className="absolute top-[55%] right-[10%] w-[4px] h-[3px] bg-slate-500/10 rounded-sm space-debris" style={{ "--debris-dur": "28s", "--debris-delay": "5s" } as React.CSSProperties} />
          <div className="absolute top-[20%] left-[60%] w-[3px] h-[2px] bg-slate-500/12 rounded-sm space-debris" style={{ "--debris-dur": "35s", "--debris-delay": "12s" } as React.CSSProperties} />
        </div>
      )}

      {/* ═══ LAUNCH ANIMATION — rocket flies to deliver ═══ */}
      {rocketLaunching && (
        <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden hidden">
          {/* Screen flash */}
          <div className="absolute inset-0 star-warp bg-[radial-gradient(circle_at_50%_85%,rgba(255,200,50,0.3),rgba(34,211,238,0.1)_40%,transparent_65%)]" />
          {/* Cargo craft */}
          <div className="delivery-rocket">🚀</div>
          <div className="delivery-exhaust" />
          <div className="delivery-flash" />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AppBackButton
            fallbackHref="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-gray-200 transition hover:bg-white/[0.08]"
          >
            <ArrowLeft size={16} />
            Back to previous page
          </AppBackButton>

          <Link
            href="/dashboard/cart"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:from-purple-500 hover:to-blue-500"
          >
            Continue to checkout
            <Truck size={16} />
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] animate-ios-fade-in">
          <div className="ios-card relative overflow-hidden rounded-[32px] border border-white/[0.08] bg-white/[0.03] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.4)] backdrop-blur-2xl sm:p-8">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-purple-500 via-cyan-400 to-blue-500" />

            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.28em] text-cyan-200">
                <Send size={13} />
                Delivery Mission
              </div>
              <h1 className="mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl">
                Launch every order to the right doorstep.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                Save the delivery details once here, and we&apos;ll preload them during checkout so books can ship without sending you through generic profile settings.
              </p>
              <p className="mt-3 text-xs uppercase tracking-[0.24em] text-slate-400">
                Form destination: {liveDestination.primary}
              </p>
            </div>

            <form onSubmit={handleSave} className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-white">Recipient Name</label>
                <input
                  type="text"
                  value={profile.full_name}
                  onChange={(event) => updateField("full_name", event.target.value)}
                  placeholder="Full name for deliveries"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-white">Phone Number</label>
                <div className="flex gap-2">
                  {/* Country code selector */}
                  <div className="relative" ref={dialDropdownRef}>
                    <button
                      type="button"
                      onClick={() => { setShowDialDropdown(!showDialDropdown); setDialSearch(""); }}
                      className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-3 text-sm text-white outline-none transition hover:border-purple-400/30 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20 min-w-[100px]"
                    >
                      <img src={`https://flagcdn.com/w40/${selectedCountry.iso.toLowerCase()}.png`} alt={selectedCountry.name} className="h-4 w-auto rounded-sm" />
                      <span className="text-slate-300">{selectedCountry.code}</span>
                      <ChevronDown size={12} className="text-slate-500 ml-auto" />
                    </button>

                    {showDialDropdown && (
                      <div className="absolute left-0 top-full z-50 mt-1 w-72 max-h-64 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1228] shadow-2xl">
                        <div className="p-2 border-b border-white/[0.06]">
                          <input
                            type="text"
                            value={dialSearch}
                            onChange={(e) => setDialSearch(e.target.value)}
                            placeholder="Search country..."
                            className="w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-purple-400/40"
                            autoFocus
                          />
                        </div>
                        <div className="overflow-y-auto max-h-48">
                          {filteredDialCodes.map((entry) => (
                            <button
                              key={`${entry.iso}-${entry.code}`}
                              type="button"
                              onClick={() => handleDialCodeSelect(entry)}
                              className={`flex w-full items-center gap-3 px-3 py-2 text-sm transition hover:bg-white/[0.06] ${
                                entry.code === selectedDialCode && entry.iso === selectedCountry.iso
                                  ? "bg-purple-500/10 text-purple-200"
                                  : "text-slate-300"
                              }`}
                            >
                              <img src={`https://flagcdn.com/w40/${entry.iso.toLowerCase()}.png`} alt={entry.name} className="h-4 w-auto rounded-sm" />
                              <span className="flex-1 text-left">{entry.name}</span>
                              <span className="text-xs text-slate-500">{entry.code}</span>
                            </button>
                          ))}
                          {filteredDialCodes.length === 0 && (
                            <p className="px-3 py-3 text-xs text-slate-500 text-center">No countries found</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Phone number input */}
                  <input
                    type="tel"
                    value={profile.phone_number}
                    onChange={(event) => updateField("phone_number", event.target.value)}
                    placeholder="555 555 5555"
                    className="flex-1 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>

              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-white">Country</label>
                <input
                  type="text"
                  value={profile.country || ""}
                  onChange={(event) => updateField("country", event.target.value)}
                  placeholder="United States"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <div className="mb-2 flex items-center justify-between">
                  <label className="block text-sm font-medium text-white">Street Address</label>
                  <button
                    type="button"
                    onClick={() => setShowMapPicker(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/20 bg-purple-500/10 px-3 py-1 text-[11px] font-medium text-purple-200 transition hover:bg-purple-500/20"
                  >
                    <MapPin size={11} />
                    Pick on Map
                  </button>
                </div>
                <input
                  ref={addressInputRef}
                  type="text"
                  value={profile.line1}
                  onChange={(event) => updateField("line1", event.target.value)}
                  placeholder="Start typing address..."
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20"
                  required
                  autoComplete="off"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-white">Apartment, Suite, or Landmark</label>
                <input
                  type="text"
                  value={profile.line2}
                  onChange={(event) => updateField("line2", event.target.value)}
                  placeholder="Optional landmark or unit number"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white">City</label>
                <input
                  type="text"
                  value={profile.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  placeholder="City"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white">State / Region</label>
                <input
                  type="text"
                  value={profile.state}
                  onChange={(event) => updateField("state", event.target.value)}
                  placeholder="State"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-white">Postal Code</label>
                <input
                  type="text"
                  value={profile.postal_code}
                  onChange={(event) => updateField("postal_code", event.target.value)}
                  placeholder="ZIP / Postal code"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-white">Delivery Notes</label>
                <textarea
                  value={profile.delivery_notes}
                  onChange={(event) => updateField("delivery_notes", event.target.value)}
                  placeholder="Gate code, safe drop spot, or any special instructions"
                  rows={4}
                  className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:from-purple-500 hover:to-blue-500 disabled:opacity-60"
                >
                  {saving ? "Launching..." : rocketLaunching ? "🚀 Launched!" : "Launch delivery details"}
                  {!saving && !rocketLaunching && <Rocket size={16} />}
                  {saving && <Loader2 size={16} className="animate-spin" />}
                </button>

                {saved && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-200">
                    <CheckCircle2 size={14} />
                    Delivery profile updated
                  </span>
                )}
              </div>
            </form>
          </div>

          <div className="space-y-6">
            {/* Globe + Destination */}
            <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.05] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.3)] backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.28em] text-purple-300">Destination Preview</p>
              <h2 className="mt-2 text-2xl font-bold text-white">
                {hasDraftLaunchPreview ? liveDestination.primary : previewDestination.primary}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                {hasDraftLaunchPreview ? "Unsaved route ready for launch" : previewDestination.secondary}
              </p>

              {/* Country border map, launch globe, or zoomed map preview */}
              <div className="mt-4">
                {hasCountryBorderView ? (
                  <CountryBorderMap
                    iso={selectedCountry.iso}
                    lat={selectedCountry.lat}
                    lng={selectedCountry.lng}
                    zoom={selectedCountry.zoom}
                    countryName={selectedCountry.name}
                    countryFlag={selectedCountry.flag}
                  />
                ) : hasDraftLaunchPreview ? (
                  <DeliveryLaunchPreview
                    destination={liveDestination.primary}
                    address={liveAddress}
                    coords={draftPreviewCoords}
                    loading={draftPreviewLoading}
                    countryFlag={selectedCountry.flag}
                    countryName={selectedCountry.name}
                    countryIso={selectedCountry.iso}
                  />
                ) : (
                  <DeliveryMapPreview
                    lat={globeCoords.lat}
                    lng={globeCoords.lng}
                    locating={locatingGlobe}
                    flightToken={globeFlightToken}
                    label={resolvedPreviewLabel}
                    onPinDrop={handleMapPickerPick}
                    onReturnToSaved={() => {
                      if (savedProfileRef.current) {
                        setProfile(savedProfileRef.current);
                        setPreviewProfile(savedProfileRef.current);
                      }
                    }}
                  />
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {hasDraftLaunchPreview ? (
                  <>
                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium text-emerald-200">
                      <Send size={12} />
                      Launch route primed
                    </span>
                    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300">
                      {liveAddress}
                    </span>
                  </>
                ) : (globeCoords.lat !== 0 || globeCoords.lng !== 0) ? (
                  <>
                    <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[11px] font-medium text-cyan-200">
                      <MapPin size={12} />
                      {locatingGlobe ? "Locking destination" : "Destination locked"}
                    </span>
                    {resolvedPreviewLabel && (
                      <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300">
                        {resolvedPreviewLabel}
                      </span>
                    )}
                    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-400">
                      {globeCoords.lat.toFixed(4)}, {globeCoords.lng.toFixed(4)}
                    </span>
                  </>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-400">
                    Enter the address, then press save to launch the zoomed map to that delivery destination.
                  </span>
                )}
              </div>

              {/* Weather card */}
              {!hasDraftLaunchPreview && weather && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-[#0b1126]/80 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    {weather.isDay ? <Sun size={14} className="text-yellow-400" /> : <Cloud size={14} className="text-blue-300" />}
                    <p className="text-xs uppercase tracking-wider text-gray-400">Current Weather</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Thermometer size={16} className="text-orange-400" />
                      <span className="text-lg font-bold text-white">{weather.temp}°C</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wind size={14} className="text-cyan-300" />
                      <span className="text-sm text-slate-300">{weather.windSpeed} km/h</span>
                    </div>
                    <span className="text-sm text-slate-300">{weather.description}</span>
                  </div>
                </div>
              )}

              {/* Nearby famous places */}
              {!hasDraftLaunchPreview && nearbyPlaces.length > 0 && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-[#0b1126]/80 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin size={14} className="text-purple-400" />
                    <p className="text-xs uppercase tracking-wider text-gray-400">Nearby Landmarks</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {nearbyPlaces.map((name) => (
                      <span key={name} className="px-2.5 py-1 text-xs bg-purple-500/10 text-purple-200 border border-purple-500/15 rounded-full">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Landing zone address */}
              <div className="mt-4 rounded-2xl border border-white/10 bg-[#0b1126]/80 p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-full bg-blue-500/15 p-2 text-blue-200">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Landing Zone</p>
                    <p className="mt-1 text-sm text-slate-300">
                      {hasDraftLaunchPreview
                        ? `${profile.full_name || "Recipient"}, ${profile.line1}${profile.line2 ? `, ${profile.line2}` : ""}, ${profile.city}, ${profile.state} ${profile.postal_code}`
                        : previewProfile?.line1
                        ? `${previewProfile.full_name || "Recipient"}, ${previewProfile.line1}${previewProfile.line2 ? `, ${previewProfile.line2}` : ""}, ${previewProfile.city}, ${previewProfile.state} ${previewProfile.postal_code}`
                        : "Enter the address, then press save to watch the map zoom into that delivery location."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Why this flow is better */}
            <div className="rounded-[32px] border border-white/10 bg-white/[0.05] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.3)] backdrop-blur-xl">
              <div className="flex items-center gap-2 text-purple-300">
                <Sparkles size={16} />
                <p className="text-xs uppercase tracking-[0.28em]">Why this flow is better</p>
              </div>
              <div className="mt-5 space-y-4 text-sm text-slate-300">
                <div>
                  <p className="font-semibold text-white">Delivery details are separate from your public profile.</p>
                  <p className="mt-1">Address, phone, and drop instructions stay focused on shipping instead of being mixed with social profile editing.</p>
                </div>
                <div>
                  <p className="font-semibold text-white">Checkout becomes faster.</p>
                  <p className="mt-1">Saved destination data preloads when physical books are in the cart, so you don&apos;t keep retyping the same address.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DeliveryMapPickerModal
        open={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onLocationPicked={handleMapPickerPick}
      />
    </div>
  );
}
