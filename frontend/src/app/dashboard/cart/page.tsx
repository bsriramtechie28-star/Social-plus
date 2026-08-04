"use client";

/* eslint-disable @typescript-eslint/no-namespace */
declare global {
  interface Window {
    google?: typeof google;
  }
}

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Minus, Plus, ShoppingCart, Loader2, ChevronDown, ChevronUp,
  BookOpen, Users, Lock, CreditCard, Truck, MapPin, Package, Sparkles, Star, Pencil,
  X, Navigation, Map,
} from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { api } from "@/lib/api";
import {
  getShippingFields,
  loadDeliveryProfile,
} from "@/lib/delivery-profile";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import type { CartItem } from "@/lib/types";
import {
  loadGoogleMaps,
  appleMapOptions,
  appleMarkerIcon,
  flyTo,
} from "@/lib/apple-maps-style";
import AppleMapControls from "@/components/maps/AppleMapControls";

const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || "";
const stripePromise = STRIPE_PUBLISHABLE_KEY ? loadStripe(STRIPE_PUBLISHABLE_KEY) : null;
const ORDERS_BACK_KEY = "socialplus.ordersReturnTo";

interface ShippingForm {
  full_name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

interface Book {
  id: number;
  title: string;
  author: string;
  price_cents: number;
  cover_url?: string;
  sector: string;
  rating?: number;
  delivery_type: string;
}


const EMPTY_SHIPPING: ShippingForm = {
  full_name: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "US",
};

const SECTOR_AUDIENCES: Record<string, string> = {
  technology: "Ideal for software developers, engineers, and CS students looking to write better code.",
  "ai-ml": "Best for data scientists, ML engineers, and researchers working with AI systems.",
  "data-science": "Perfect for analysts, data scientists, and anyone working with data-driven decisions.",
  "web-development": "Great for frontend/backend developers and full-stack engineers building web apps.",
  "mobile-development": "Suited for mobile app developers building iOS, Android, or cross-platform apps.",
  "cloud-computing": "Essential for DevOps engineers, cloud architects, and infrastructure teams.",
  cybersecurity: "Valuable for security analysts, penetration testers, and IT security professionals.",
  blockchain: "For developers and entrepreneurs interested in decentralized technologies and crypto.",
  "game-development": "Designed for game developers, designers, and interactive media creators.",
  "business-finance": "Recommended for entrepreneurs, investors, and business professionals.",
  marketing: "Useful for marketers, growth hackers, and product managers driving user acquisition.",
  "design-ux": "Perfect for UI/UX designers, product designers, and anyone crafting user experiences.",
  psychology: "Insightful for anyone interested in human behavior, decision-making, and the mind.",
  "health-medicine": "Valuable for healthcare professionals, students, and health-conscious readers.",
  science: "Great for science enthusiasts, students, and curious minds exploring the natural world.",
  mathematics: "For math students, educators, and anyone who loves problem-solving and logic.",
  engineering: "Essential reading for engineers, inventors, and those passionate about how things work.",
  "law-policy": "Recommended for law students, policy makers, and civic-minded readers.",
  education: "Perfect for teachers, students, and lifelong learners seeking better learning strategies.",
  literature: "For aspiring writers, literature lovers, and anyone who wants to master the craft.",
  environment: "Important for environmentalists, activists, and anyone concerned about our planet.",
  "space-astronomy": "Fascinating for space enthusiasts, astronomers, and anyone who looks up at the stars.",
  "real-estate": "Essential for real estate investors, agents, and anyone building wealth through property.",
  "food-nutrition": "Great for home cooks, nutritionists, and anyone passionate about healthy eating.",
  "fitness-sports": "For athletes, fitness enthusiasts, and anyone pursuing peak physical performance.",
  "music-audio": "Perfect for musicians, audio engineers, and music lovers deepening their craft.",
  photography: "Suited for photographers at all levels looking to improve their visual storytelling.",
  "travel-culture": "For travelers, adventurers, and anyone exploring the world through stories.",
  "self-help": "Helpful for anyone seeking personal growth, productivity, and a better mindset.",
  "product-management": "Essential for product managers, startup founders, and tech leaders building products.",
};

/* ── Google Maps (shared loader) ── */
const loadGoogleMapsScript = loadGoogleMaps;

/* ── Parse address components from a Google place result ── */
function parseAddressComponents(
  components: google.maps.GeocoderAddressComponent[],
  formattedAddress?: string | null,
  name?: string | null,
): Partial<ShippingForm> {
  let streetNumber = "";
  let route = "";
  let city = "";
  let state = "";
  let postalCode = "";
  let country = "";
  let sublocality = "";
  let neighborhood = "";
  let postalTown = "";
  let adminLevel2 = "";
  let premise = "";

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

  // Build address line — handle international formats (premise for India, etc.)
  let line1 = `${streetNumber} ${route}`.trim();
  if (!line1 && premise) line1 = `${premise} ${route}`.trim();
  if (!line1 && name) line1 = name;
  if (!line1) line1 = formattedAddress?.split(",")[0]?.trim() || "";

  // City fallback: locality → postal_town (UK) → admin_level_2 (India, etc.) → sublocality → neighborhood
  if (!city) city = postalTown || adminLevel2 || sublocality || neighborhood;

  // Add nearby landmark info to line2 if we have a neighborhood/sublocality and it's not already in line1
  let line2Hint = "";
  if (neighborhood && !line1.includes(neighborhood)) line2Hint = `Near ${neighborhood}`;
  else if (sublocality && !line1.includes(sublocality) && sublocality !== city) line2Hint = `Near ${sublocality}`;

  return {
    line1,
    ...(line2Hint ? { line2: line2Hint } : {}),
    city,
    state,
    postal_code: postalCode,
    country: country || undefined,
  };
}

/* ── Reverse geocode lat/lng to address ── */
async function reverseGeocode(lat: number, lng: number): Promise<Partial<ShippingForm> & { nearbyLandmark?: string }> {
  if (!window.google?.maps) return {};
  const geocoder = new google.maps.Geocoder();

  return new Promise((resolve) => {
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status !== "OK" || !results?.length) {
        resolve({ line1: `${lat.toFixed(6)}, ${lng.toFixed(6)}` });
        return;
      }

      // First result is most precise
      const best = results[0];
      const parsed = parseAddressComponents(best.address_components, best.formatted_address);

      // Find a nearby landmark or area name from less-precise results
      let nearbyLandmark = "";
      for (const r of results) {
        if (r.types.includes("neighborhood") || r.types.includes("sublocality") ||
            r.types.includes("point_of_interest") || r.types.includes("establishment")) {
          const name = r.formatted_address?.split(",")[0]?.trim() || "";
          if (name && name !== parsed.line1) {
            nearbyLandmark = name;
            break;
          }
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

/* ── Fetch nearby notable places around a lat/lng ── */
async function fetchNearbyPlaces(lat: number, lng: number): Promise<string[]> {
  if (!window.google?.maps?.places) return [];
  const service = new google.maps.places.PlacesService(document.createElement("div"));
  return new Promise((resolve) => {
    service.nearbySearch(
      {
        location: { lat, lng },
        rankBy: google.maps.places.RankBy.DISTANCE,
        type: "point_of_interest",
      },
      (results, status) => {
        if (status !== google.maps.places.PlacesServiceStatus.OK || !results) {
          resolve([]);
          return;
        }
        // Return top 5 unique named places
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

/* ── Map Picker Modal ── */
function MapPickerModal({
  open,
  onClose,
  onLocationPicked,
}: {
  open: boolean;
  onClose: () => void;
  onLocationPicked: (fields: Partial<ShippingForm>) => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const searchBoxRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [pickedAddress, setPickedAddress] = useState<(Partial<ShippingForm> & { nearbyLandmark?: string }) | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<string[]>([]);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [gettingCurrentLocation, setGettingCurrentLocation] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Helper: place or move marker and reverse geocode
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
          reverseGeocode(pos.lat(), pos.lng()),
          fetchNearbyPlaces(pos.lat(), pos.lng()),
        ]);
        setPickedAddress(result);
        setNearbyPlaces(nearby);
        setLoadingLocation(false);
      });
    }

    setLoadingLocation(true);
    const [result, nearby] = await Promise.all([
      reverseGeocode(lat, lng),
      fetchNearbyPlaces(lat, lng),
    ]);
    setPickedAddress(result);
    setNearbyPlaces(nearby);
    setLoadingLocation(false);
  }, []);

  useEffect(() => {
    if (!open || !mapContainerRef.current || mapRef.current) return;

    const initMap = async () => {
      try {
        await loadGoogleMapsScript();
      } catch {
        return;
      }
      if (!window.google?.maps || !mapContainerRef.current) return;

      const map = new google.maps.Map(
        mapContainerRef.current,
        appleMapOptions({ mapTypeId: "hybrid" }),
      );

      mapRef.current = map;

      // Click to drop pin
      map.addListener("click", async (e: google.maps.MapMouseEvent) => {
        if (!e.latLng) return;
        await placeMarkerAndGeocode(e.latLng, map);
      });

      // Attach search autocomplete to the input
      if (searchInputRef.current && !searchBoxRef.current) {
        const ac = new google.maps.places.Autocomplete(searchInputRef.current, {
          types: ["geocode", "establishment"],
          fields: ["geometry", "formatted_address", "address_components", "name"],
        });
        ac.addListener("place_changed", async () => {
          const place = ac.getPlace();
          if (place.geometry?.location) {
            // Smooth animated zoom to location
            animateToLocation(map, place.geometry.location, place.geometry.viewport ? 16 : 18);
            await placeMarkerAndGeocode(place.geometry.location, map);
          }
        });
        searchBoxRef.current = ac;
      }
    };

    initMap();
  }, [open, placeMarkerAndGeocode]);

  // Manual search fallback: if user types and presses Enter without selecting from dropdown
  const handleSearchKeyDown = useCallback(async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    const query = searchQuery.trim();
    if (!query || !window.google?.maps || !mapRef.current) return;

    // Small delay to let Google Autocomplete handle it first
    await new Promise((r) => setTimeout(r, 200));

    // If autocomplete already handled it (marker exists near the search), skip
    if (markerRef.current) {
      const pos = markerRef.current.getPosition();
      if (pos) return; // already placed by autocomplete
    }

    // Manual geocode
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: query }, async (results, status) => {
      if (status !== "OK" || !results?.length || !mapRef.current) return;
      const loc = results[0].geometry.location;
      animateToLocation(mapRef.current, loc, 16);
      await placeMarkerAndGeocode(loc, mapRef.current);
    });
  }, [searchQuery, placeMarkerAndGeocode]);

  // Reset when modal closes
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
      <div className="w-[92vw] max-w-3xl bg-[#12121e] border border-white/[0.1] rounded-2xl overflow-hidden shadow-2xl flex flex-col" style={{ height: "92vh" }}>
        {/* Header + Search (compact) */}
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

        {/* Map — takes all available space */}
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

        {/* Bottom panel — always visible, scrollable content */}
        <div className="px-4 py-2.5 space-y-2 border-t border-white/[0.08] flex-shrink-0 overflow-y-auto" style={{ maxHeight: "40%" }}>
          {/* Loading */}
          {loadingLocation && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-white/[0.03] border border-white/[0.06]">
              <Loader2 size={14} className="animate-spin text-purple-400" />
              <span className="text-sm text-gray-400">Finding address...</span>
            </div>
          )}

          {/* Picked address + nearby landmarks */}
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

              {/* Notable nearby places for shipping clarity */}
              {nearbyPlaces.length > 0 && (
                <div className="pt-1.5 border-t border-white/[0.06]">
                  <p className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">Nearby landmarks (for delivery reference)</p>
                  <div className="flex flex-wrap gap-1.5">
                    {nearbyPlaces.map((name) => (
                      <span key={name} className="px-2 py-0.5 text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/15 rounded-full">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Fixed button bar — always visible at bottom */}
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

/* ── Google Places Address Autocomplete (uses native widget) ── */
function useAddressAutocomplete(
  inputRef: React.RefObject<HTMLInputElement | null>,
  onPlaceSelected: (fields: Partial<ShippingForm>) => void,
) {
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        await loadGoogleMapsScript();
      } catch (err) {
        console.error("[AddressAutocomplete] Failed to load Google Maps:", err);
        return;
      }

      if (cancelled) return;

      // Wait for ref to be attached (input may render after effect)
      const waitForInput = (): HTMLInputElement | null => inputRef.current;
      let input = waitForInput();
      if (!input) {
        // Retry a few times with short delays
        for (let i = 0; i < 10 && !cancelled; i++) {
          await new Promise((r) => setTimeout(r, 200));
          input = waitForInput();
          if (input) break;
        }
      }
      if (cancelled || !input || !window.google?.maps?.places) {
        console.warn("[AddressAutocomplete] Could not init:", { cancelled, hasInput: !!input, hasPlaces: !!window.google?.maps?.places });
        return;
      }

      // Avoid double-init
      if (autocompleteRef.current) return;

      console.log("[AddressAutocomplete] Initializing Google Places Autocomplete on input");
      const ac = new google.maps.places.Autocomplete(input, {
        types: ["geocode"],
        fields: ["address_components", "formatted_address", "geometry", "name"],
      });

      ac.addListener("place_changed", () => {
        const place = ac.getPlace();
        if (!place.address_components) return;
        onPlaceSelected(parseAddressComponents(place.address_components, place.formatted_address, place.name));
      });

      autocompleteRef.current = ac;
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [inputRef, onPlaceSelected]);
}

/* ── Hide Stripe badge globally ── */
function useHideStripeBadge() {
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      /* Only hide the tiny branding/metrics surfaces. Never hide interactive payment frames. */
      iframe[src*="js.stripe.com/v3/fingerprinted/img/"],
      iframe[name^="__privateStripeMetricsController"] {
        display: none !important;
      }
    `;
    document.head.appendChild(style);

    const hide = () => {
      // Stripe badge is rendered as: body > div (position:fixed, bottom/right) > div > iframe
      // Find and hide any element that has stripe.com links or stripe branding
      document.querySelectorAll("body > div").forEach((div) => {
        const el = div as HTMLElement;
        const computed = window.getComputedStyle(el);
        // Skip our Next.js root
        if (el.id === "__next" || el.id === "portal" || el.getAttribute("data-nextjs-scroll-focus-boundary") !== null) return;
        // Check if it's a fixed/absolute positioned element (badge-like)
        if (computed.position === "fixed" || computed.position === "absolute") {
          const html = el.innerHTML || "";
          if (html.includes("stripe.com") || html.includes("stripe >") || html.includes("Stripe")) {
            el.style.display = "none";
            return;
          }
          // Check for small iframe containers (Stripe badge is typically small)
          const iframes = el.querySelectorAll("iframe");
          iframes.forEach((iframe) => {
            const src = iframe.src || "";
            const name = iframe.name || "";
            if (src.includes("stripe.com") || name.includes("Stripe") || name.includes("privateStripe")) {
              el.style.display = "none";
            }
          });
        }
      });

      // Also catch any stray anchors
      document.querySelectorAll('a[href*="stripe.com"]').forEach((a) => {
        const el = a as HTMLElement;
        const computed = window.getComputedStyle(el);
        if (computed.position === "fixed" || computed.position === "absolute") {
          el.style.display = "none";
        }
        // If parent is small fixed div, hide parent
        const parent = el.parentElement;
        if (parent && parent !== document.body) {
          const parentComputed = window.getComputedStyle(parent);
          if (parentComputed.position === "fixed" || parentComputed.position === "absolute") {
            parent.style.display = "none";
          }
        }
      });
    };

    // Run multiple times as Stripe loads asynchronously
    hide();
    const t1 = setTimeout(hide, 500);
    const t2 = setTimeout(hide, 1500);
    const t3 = setTimeout(hide, 3000);
    const interval = setInterval(hide, 2000);
    const observer = new MutationObserver(hide);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearInterval(interval);
      observer.disconnect();
      style.remove();
    };
  }, []);
}

/* ── Stripe Payment Form ── */
function PaymentForm({ orderId }: { orderId: number }) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);
    setError(null);

    window.sessionStorage.setItem(
      ORDERS_BACK_KEY,
      `${window.location.pathname}${window.location.search}${window.location.hash}`
    );

    const { error: submitError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/dashboard/orders?success=1&order=${orderId}`,
      },
    });

    if (submitError) {
      setError(submitError.message || "Payment failed");
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement options={{ layout: "tabs" }} />

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || paying}
        className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 transition-all"
      >
        {paying ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />}
        {paying ? "Processing..." : "Pay Now"}
      </button>
    </form>
  );
}

/* ── Cart Item Expanded Details with Reviews ── */
function CartItemDetails({
  item,
  sectorLabel,
  reviews,
  onLoadReviews,
}: {
  item: CartItem;
  sectorLabel: string;
  reviews?: { avg_rating: number | null; review_count: number; purchase_count: number; reviews: { id: number; username: string; rating: number; comment: string | null; created_at: string }[] };
  onLoadReviews: () => void;
}) {
  useEffect(() => { onLoadReviews(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="mt-4 p-4 rounded-lg bg-white/[0.02] border border-white/[0.06] space-y-3">
      {item.book.description && (
        <div className="flex gap-2">
          <BookOpen size={14} className="text-purple-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-gray-400 leading-relaxed">{item.book.description}</p>
        </div>
      )}
      <div className="flex gap-2">
        <Users size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-gray-400 leading-relaxed">
          {SECTOR_AUDIENCES[item.book.sector] || "A great addition to your library."}
        </p>
      </div>
      <div className="flex items-center gap-3 text-xs text-gray-500">
        <span className="px-2 py-0.5 rounded-full bg-white/[0.06] capitalize">{sectorLabel}</span>
      </div>

      {/* Stats badges */}
      {reviews && (
        <div className="flex flex-wrap gap-2 pt-1">
          <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/20 bg-purple-500/10 px-2.5 py-1 text-[11px] text-purple-300">
            <Users size={11} /> {reviews.purchase_count} bought
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-2.5 py-1 text-[11px] text-yellow-300">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={10} className={i <= Math.round(reviews.avg_rating || 0) ? "text-yellow-400 fill-yellow-400" : "text-gray-600"} />
            ))}
            <span className="ml-0.5">{reviews.avg_rating ?? "N/A"}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[11px] text-blue-300">
            {reviews.review_count} review{reviews.review_count !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Reviews from other buyers */}
      {reviews && reviews.reviews.length > 0 && (
        <div className="border-t border-white/[0.04] pt-3">
          <p className="text-xs font-medium text-gray-400 mb-2">What buyers are saying</p>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {reviews.reviews.slice(0, 5).map((review) => (
              <div key={review.id} className="rounded-lg bg-white/[0.03] border border-white/[0.04] p-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-300">{review.username}</span>
                    <span className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} size={10} className={i <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"} />
                      ))}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-600">
                    {new Date(review.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
                {review.comment && <p className="text-xs text-gray-500 leading-4">{review.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {reviews && reviews.reviews.length === 0 && (
        <p className="text-[11px] text-gray-600 italic pt-1">No reviews yet. Be the first to review after purchasing!</p>
      )}
    </div>
  );
}

/* ── Main Page ── */
export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Shipping
  const [hasPhysical, setHasPhysical] = useState(false);
  const [shipping, setShipping] = useState<ShippingForm>(EMPTY_SHIPPING);

  // Payment
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Recommendations
  const [recommendations, setRecommendations] = useState<Book[]>([]);
  const [addingRecId, setAddingRecId] = useState<number | null>(null);

  // Book reviews in cart
  const [cartBookReviews, setCartBookReviews] = useState<Record<number, { avg_rating: number | null; review_count: number; purchase_count: number; reviews: { id: number; username: string; rating: number; comment: string | null; created_at: string }[] }>>({});

  const fetchCart = useCallback(() => {
    api.get<CartItem[]>("/cart/")
      .then((data) => {
        setItems(data);
        const physical = data.some(
          (ci) => ci.book.delivery_type === "physical" || ci.book.delivery_type === "both"
        );
        setHasPhysical(physical);

        // Fetch recommendations based on cart sectors
        const sectors = [...new Set(data.map((ci) => ci.book.sector))];
        const cartBookIds = new Set(data.map((ci) => ci.book.id));
        if (sectors.length > 0) {
          // Fetch books from the same sectors
          Promise.all(sectors.map((s) => api.get<Book[]>(`/books/?sector=${s}&limit=10`).catch(() => [] as Book[])))
            .then((results) => {
              const allBooks = results.flat();
              // Filter out books already in cart, then pick top rated
              const filtered = allBooks
                .filter((b) => !cartBookIds.has(b.id))
                .sort((a, b) => (b.rating || 0) - (a.rating || 0));
              // Deduplicate and take up to 6
              const seen = new Set<number>();
              const unique: Book[] = [];
              for (const b of filtered) {
                if (!seen.has(b.id)) {
                  seen.add(b.id);
                  unique.push(b);
                  if (unique.length >= 6) break;
                }
              }
              setRecommendations(unique);
            });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const stored = loadDeliveryProfile();
    if (stored) setShipping(getShippingFields(stored));
    fetchCart();
  }, [fetchCart]);

  const updateQty = async (itemId: number, quantity: number) => {
    if (quantity < 1) {
      await api.delete(`/cart/${itemId}`);
    } else {
      await api.put(`/cart/${itemId}`, { quantity });
    }
    setClientSecret(null);
    setOrderId(null);
    fetchCart();
  };

  const removeItem = async (itemId: number) => {
    try { await api.delete(`/cart/${itemId}`); } catch {}
    setClientSecret(null);
    setOrderId(null);
    fetchCart();
  };

  const addRecToCart = async (bookId: number) => {
    setAddingRecId(bookId);
    try {
      await api.post("/cart/", { book_id: bookId, quantity: 1 });
      setClientSecret(null);
      setOrderId(null);
      fetchCart();
    } catch {}
    setAddingRecId(null);
  };

  const total = items.reduce((sum, i) => sum + i.book.price_cents * i.quantity, 0);
  const shippingFee = hasPhysical ? 599 : 0;
  const grandTotal = total + shippingFee;

  const startCheckout = (shippingAddress: ShippingForm | null) => {
    if (!stripePromise) {
      setCheckoutError("Payment is unavailable because the Stripe publishable key is missing.");
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError(null);
    const body = shippingAddress
      ? { shipping_address: { ...shippingAddress, line2: shippingAddress.line2 || undefined } }
      : {};

    api.post<{ client_secret: string; order_id: number }>("/orders/checkout", body)
      .then((res) => {
        setClientSecret(res.client_secret);
        setOrderId(res.order_id);
      })
      .catch((err) => {
        setCheckoutError(err.message || "Failed to create checkout session");
      })
      .finally(() => setCheckoutLoading(false));
  };

  const handleProceed = () => {
    const hasDeliveryAddress = Boolean(
      shipping.full_name && shipping.line1 && shipping.city && shipping.state && shipping.postal_code
    );

    if (hasPhysical && !hasDeliveryAddress) {
      setCheckoutError("Please add your delivery address from the Deliver to card before checkout.");
      return;
    }

    setCheckoutError(null);
    startCheckout(hasPhysical ? shipping : null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#0a0a12]/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <AppBackButton
            fallbackHref="/dashboard/books"
            className="rounded-lg p-2 transition-colors hover:bg-white/[0.06]"
            iconClassName="text-gray-400"
          />
          <div className="flex items-center gap-3">
            <ShoppingCart size={20} className="text-purple-400" />
            <h1 className="text-xl font-bold">Shopping Cart</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="animate-spin text-purple-500" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingCart size={48} className="text-gray-700 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-400 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Browse our book catalog and add some books!</p>
            <Link
              href="/dashboard/books"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold text-white hover:from-purple-500 hover:to-blue-500 transition-all"
            >
              Browse Books
            </Link>
          </div>
        ) : (
          /* ══ Two-column layout ══ */
          <div className="flex flex-col lg:flex-row gap-8">

            {/* ── LEFT COLUMN ── */}
            <div className="flex-1 min-w-0">
              {/* Cart header */}
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-lg font-bold text-white">Shopping Cart</h2>
                <span className="text-sm text-gray-500">{items.length} item{items.length !== 1 ? "s" : ""}</span>
              </div>
              <div className="text-right text-xs text-gray-500 mb-4">Price</div>
              <div className="border-t border-white/[0.06]" />

              {/* Cart items */}
              <div className="divide-y divide-white/[0.06]">
                {items.map((item) => {
                  const coverUrl = item.book.cover_url || `https://covers.openlibrary.org/b/isbn/${item.book.isbn}-L.jpg`;
                  const price = (item.book.price_cents / 100).toFixed(2);
                  const isExpanded = expandedId === item.id;
                  const sectorLabel = item.book.sector.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
                  const deliveryLabel = item.book.delivery_type === "both" ? "Digital + Physical" : item.book.delivery_type === "physical" ? "Physical" : "Digital";

                  return (
                    <div key={item.id} className="py-5">
                      <div className="flex gap-5">
                        {/* Cover */}
                        <div className="flex-shrink-0 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : item.id)}>
                          <div className="w-[110px] h-[140px] rounded-lg overflow-hidden bg-[#1a1a28]">
                            <img
                              src={coverUrl}
                              alt={item.book.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const t = e.target as HTMLImageElement;
                                t.style.display = "none";
                                t.parentElement!.classList.add("flex", "items-center", "justify-center", "p-3", "bg-gradient-to-br", "from-purple-900/40", "to-blue-900/40");
                                const s = document.createElement("span");
                                s.className = "text-center text-[10px] text-gray-300 font-semibold leading-tight";
                                s.textContent = item.book.title;
                                t.parentElement!.appendChild(s);
                              }}
                            />
                          </div>
                        </div>

                        {/* Book info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <h3 className="font-semibold text-white text-base leading-snug">{item.book.title}</h3>
                              <p className="text-sm text-gray-500 mt-0.5">by {item.book.author}</p>

                              <div className="flex items-center gap-3 mt-2">
                                <span className="text-xs text-green-400 font-medium">In Stock</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                                  item.book.delivery_type === "digital"
                                    ? "text-blue-400 bg-blue-500/10 border-blue-500/20"
                                    : item.book.delivery_type === "physical"
                                    ? "text-orange-400 bg-orange-500/10 border-orange-500/20"
                                    : "text-purple-400 bg-purple-500/10 border-purple-500/20"
                                }`}>
                                  {deliveryLabel}
                                </span>
                                {item.book.rating && (
                                  <span className="text-xs text-yellow-500">★ {item.book.rating}</span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 mt-2">
                                <Package size={12} className="text-gray-500" />
                                <span className="text-xs text-gray-500">
                                  {item.book.delivery_type === "digital"
                                    ? "Instant digital delivery"
                                    : item.book.delivery_type === "physical"
                                    ? "Ships within 3-5 business days"
                                    : "Digital instant + Physical ships 3-5 days"}
                                </span>
                              </div>

                              {/* Qty + Actions */}
                              <div className="flex items-center gap-4 mt-3">
                                <div className="flex items-center border border-white/[0.1] rounded-lg overflow-hidden">
                                  <button onClick={() => updateQty(item.id, item.quantity - 1)} className="px-2.5 py-1.5 bg-white/[0.04] hover:bg-white/[0.1] transition-colors text-gray-400">
                                    <Minus size={12} />
                                  </button>
                                  <span className="px-4 py-1.5 text-sm font-medium bg-white/[0.02] min-w-[40px] text-center">
                                    {item.quantity}
                                  </span>
                                  <button onClick={() => updateQty(item.id, item.quantity + 1)} className="px-2.5 py-1.5 bg-white/[0.04] hover:bg-white/[0.1] transition-colors text-gray-400">
                                    <Plus size={12} />
                                  </button>
                                </div>

                                <div className="w-px h-5 bg-white/[0.08]" />
                                <button onClick={() => removeItem(item.id)} className="text-xs text-purple-400 hover:text-purple-300 transition-colors font-medium">
                                  Delete
                                </button>
                                <div className="w-px h-5 bg-white/[0.08]" />
                                <button
                                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                                  className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors font-medium"
                                >
                                  Details {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                </button>
                              </div>
                            </div>

                            {/* Price */}
                            <div className="text-right flex-shrink-0">
                              <span className="text-lg font-bold text-white">${price}</span>
                            </div>
                          </div>

                          {/* Expandable details */}
                          {isExpanded && (
                            <CartItemDetails
                              item={item}
                              sectorLabel={sectorLabel}
                              reviews={cartBookReviews[item.book.id]}
                              onLoadReviews={() => {
                                if (!cartBookReviews[item.book.id]) {
                                  fetch(
                                    `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/books/${item.book.id}/stats`
                                  )
                                    .then((r) => r.json())
                                    .then((stats) => setCartBookReviews((prev) => ({ ...prev, [item.book.id]: stats })))
                                    .catch(() => {});
                                }
                              }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Subtotal */}
              <div className="border-t border-white/[0.06] pt-4 text-right">
                <span className="text-gray-400">Subtotal ({items.length} item{items.length !== 1 ? "s" : ""}): </span>
                <span className="text-lg font-bold text-white">${(total / 100).toFixed(2)}</span>
              </div>

              {/* ── Recommendations ── */}
              {recommendations.length > 0 && (
                <div className="mt-8 border-t border-white/[0.06] pt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles size={16} className="text-yellow-400" />
                    <h2 className="text-lg font-bold text-white">Customers who bought these also enjoyed</h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {recommendations.map((book) => {
                      const coverUrl = book.cover_url?.trim() || null;
                      const sectorLabel = book.sector.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
                      return (
                        <div key={book.id} className="ios-card rounded-xl bg-white/[0.03] border border-white/[0.06] overflow-hidden hover:border-purple-500/30 transition-colors group">
                          {/* Cover */}
                          <div className="w-full h-[160px] bg-[#1a1a28] overflow-hidden">
                            {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={book.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                const t = e.target as HTMLImageElement;
                                t.style.display = "none";
                                t.parentElement!.classList.add("flex", "items-center", "justify-center", "p-4", "bg-gradient-to-br", "from-purple-900/30", "to-blue-900/30");
                                const s = document.createElement("span");
                                s.className = "text-center text-[10px] text-gray-300 font-semibold leading-tight";
                                s.textContent = book.title;
                                t.parentElement!.appendChild(s);
                              }}
                            />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-900/30 to-blue-900/30 p-4">
                                <span className="text-center text-[10px] font-semibold leading-tight text-gray-300">{book.title}</span>
                              </div>
                            )}
                          </div>
                          <div className="p-3">
                            <h4 className="text-sm font-semibold text-white truncate">{book.title}</h4>
                            <p className="text-xs text-gray-500 mt-0.5 truncate">{book.author}</p>
                            <div className="flex items-center gap-2 mt-1.5">
                              {book.rating && (
                                <div className="flex items-center gap-0.5">
                                  <Star size={10} className="text-yellow-500 fill-yellow-500" />
                                  <span className="text-[10px] text-yellow-500 font-medium">{book.rating}</span>
                                </div>
                              )}
                              <span className="text-[10px] text-gray-600">{sectorLabel}</span>
                            </div>
                            <div className="flex items-center justify-between mt-2.5">
                              <span className="text-sm font-bold text-white">${(book.price_cents / 100).toFixed(2)}</span>
                              <button
                                onClick={() => addRecToCart(book.id)}
                                disabled={addingRecId === book.id}
                                className="px-3 py-1.5 text-[11px] font-medium rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white transition-all disabled:opacity-50"
                              >
                                {addingRecId === book.id ? "Adding..." : "Add to Cart"}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* ── RIGHT COLUMN: Sticky Sidebar ── */}
            <div className="w-full lg:w-[340px] flex-shrink-0">
              <div className="lg:sticky lg:top-24 space-y-4">
                {/* Order summary */}
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-5">
                  {!clientSecret && !checkoutLoading && (
                    <button
                      onClick={handleProceed}
                      className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-xl font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 transition-all mb-5"
                    >
                      <Lock size={16} />
                      Proceed to Checkout
                    </button>
                  )}

                  {checkoutLoading && (
                    <div className="flex flex-col items-center gap-2 py-3 mb-5">
                      <Loader2 size={24} className="animate-spin text-purple-500" />
                      <p className="text-gray-500 text-xs">Preparing payment...</p>
                    </div>
                  )}

                  {checkoutError && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs mb-4">
                      {checkoutError}
                    </div>
                  )}

                  <div className="space-y-2.5 text-sm">
                    <h3 className="font-semibold text-gray-300 text-sm">Order Summary</h3>
                    <div className="flex justify-between text-gray-400">
                      <span>Items ({items.length}):</span>
                      <span>${(total / 100).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Shipping:</span>
                      {hasPhysical
                        ? <span>$5.99</span>
                        : <span className="text-green-400">FREE</span>
                      }
                    </div>
                    <div className="border-t border-white/[0.06] pt-2.5 flex justify-between">
                      <span className="font-bold text-white text-lg">Total:</span>
                      <span className="font-bold text-white text-lg">${(grandTotal / 100).toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Delivery note */}
                  <div className="mt-4 p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                    <div className="flex items-start gap-2">
                      <Package size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                      <div>
                        {items.some((i) => i.book.delivery_type === "digital" || i.book.delivery_type === "both") && (
                          <p className="text-[11px] text-green-400">Digital books: Instant access after payment</p>
                        )}
                        {hasPhysical && (
                          <p className="text-[11px] text-green-400 mt-0.5">Physical books: Ships in 3-5 business days</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery address in sidebar */}
                {(hasPhysical || shipping.full_name || shipping.line1) && (
                  <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-green-400" />
                        <h3 className="font-semibold text-white text-sm">Deliver to</h3>
                      </div>
                      <Link
                        href="/dashboard/delivery"
                        className="flex items-center gap-1 text-[11px] text-purple-400 hover:text-purple-300 font-medium transition-colors"
                      >
                        <Pencil size={10} />
                        {shipping.full_name || shipping.line1 ? "Change" : "Add"}
                      </Link>
                    </div>
                    {shipping.full_name && shipping.line1 ? (
                      <div className="text-xs text-gray-400 space-y-0.5">
                        <p className="font-medium text-gray-300">{shipping.full_name}</p>
                        <p>{shipping.line1}{shipping.line2 ? `, ${shipping.line2}` : ""}</p>
                        <p>{shipping.city}, {shipping.state} {shipping.postal_code}</p>
                      </div>
                    ) : (
                      <p className="text-xs leading-5 text-gray-400">
                        Add your delivery address in the delivery page before checking out physical books.
                      </p>
                    )}
                  </div>
                )}

                {/* Payment (after Proceed) */}
                {clientSecret && orderId && !checkoutLoading && stripePromise && (
                  <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <CreditCard size={16} className="text-purple-400" />
                      <h3 className="font-semibold text-white text-sm">Payment</h3>
                    </div>
                    <Elements
                      stripe={stripePromise}
                      options={{
                        clientSecret,
                        appearance: {
                          theme: "night",
                          variables: {
                            colorPrimary: "#8b5cf6",
                            colorBackground: "#0a0a12",
                            colorText: "#e5e7eb",
                            colorDanger: "#ef4444",
                            fontFamily: "inherit",
                            borderRadius: "12px",
                          },
                        },
                      }}
                    >
                      <PaymentForm orderId={orderId} />
                    </Elements>
                  </div>
                )}

                {clientSecret && orderId && !checkoutLoading && !stripePromise && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-sm text-red-300">
                    Stripe is not configured in the frontend right now. Add `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` and reload the app.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
