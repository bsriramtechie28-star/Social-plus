/**
 * Apple Maps–inspired styling for Google Maps JS API.
 *
 * Provides:
 *  1. JSON map styles that mimic Apple Maps' muted, clean aesthetic
 *  2. A shared, deduped Google Maps script loader with IntersectionObserver lazy-init
 *  3. Smooth "fly-to" camera animation (ease-in-out)
 *  4. Custom Apple-style SVG marker factory
 *  5. Static Maps URL builder for OG / social previews
 */

/* ────────────────────────────── 1. MAP STYLES ────────────────────────────── */

/** Light / default Apple Maps style (roadmap mode). */
export const APPLE_STYLE_LIGHT: google.maps.MapTypeStyle[] = [
  // ── Global ──
  { elementType: "geometry", stylers: [{ color: "#f5f5f7" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4a4a4a" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#ffffff" }, { weight: 3 }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },

  // ── Water ──
  { featureType: "water", elementType: "geometry.fill", stylers: [{ color: "#c6e4f0" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#7eafc4" }] },

  // ── Landscape ──
  { featureType: "landscape.natural", elementType: "geometry.fill", stylers: [{ color: "#e8e8e8" }] },
  { featureType: "landscape.man_made", elementType: "geometry.fill", stylers: [{ color: "#eeeeee" }] },

  // ── Parks ──
  { featureType: "poi.park", elementType: "geometry.fill", stylers: [{ color: "#c8e6c0" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#5a8a50" }] },

  // ── Other POI (hide for clean look) ──
  { featureType: "poi.business", stylers: [{ visibility: "off" }] },
  { featureType: "poi.government", stylers: [{ visibility: "off" }] },
  { featureType: "poi.medical", stylers: [{ visibility: "off" }] },
  { featureType: "poi.school", stylers: [{ visibility: "simplified" }] },
  { featureType: "poi.sports_complex", stylers: [{ visibility: "simplified" }] },

  // ── Roads ──
  { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#ffffff" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#dcdcdc" }, { weight: 1 }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#6b6b6b" }] },
  { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#ffd666" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#e6be4d" }, { weight: 1 }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#5c5020" }] },
  { featureType: "road.arterial", elementType: "geometry.fill", stylers: [{ color: "#f0f0f0" }] },
  { featureType: "road.local", elementType: "labels", stylers: [{ visibility: "simplified" }] },

  // ── Transit ──
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#dfe5ea" }] },
  { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#5e7a8e" }] },

  // ── Administrative ──
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#c8c8c8" }, { weight: 1 }] },
  { featureType: "administrative.country", elementType: "labels.text.fill", stylers: [{ color: "#888888" }] },
  { featureType: "administrative.province", elementType: "labels.text.fill", stylers: [{ color: "#999999" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#333333" }] },

  // ── Buildings ──
  { featureType: "landscape.man_made", elementType: "geometry.stroke", stylers: [{ visibility: "off" }] },
];

/** Dark mode Apple Maps style. */
export const APPLE_STYLE_DARK: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1c1c1e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#a0a0a5" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1c1c1e" }, { weight: 3 }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },

  { featureType: "water", elementType: "geometry.fill", stylers: [{ color: "#0e2a3a" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#3a7ca5" }] },

  { featureType: "landscape.natural", elementType: "geometry.fill", stylers: [{ color: "#2c2c2e" }] },
  { featureType: "landscape.man_made", elementType: "geometry.fill", stylers: [{ color: "#232326" }] },

  { featureType: "poi.park", elementType: "geometry.fill", stylers: [{ color: "#1a3320" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#4a9e40" }] },
  { featureType: "poi.business", stylers: [{ visibility: "off" }] },
  { featureType: "poi.government", stylers: [{ visibility: "off" }] },
  { featureType: "poi.medical", stylers: [{ visibility: "off" }] },
  { featureType: "poi.school", stylers: [{ visibility: "simplified" }] },

  { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#38383a" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#2c2c2e" }, { weight: 1 }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#8e8e93" }] },
  { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#4a4530" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#5a5530" }, { weight: 1 }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#c8b560" }] },
  { featureType: "road.local", elementType: "labels", stylers: [{ visibility: "simplified" }] },

  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2c2c2e" }] },
  { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#6a8ea0" }] },

  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#3a3a3c" }, { weight: 1 }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d1d1d6" }] },
  { featureType: "landscape.man_made", elementType: "geometry.stroke", stylers: [{ visibility: "off" }] },
];

/** Satellite/hybrid overlay: just clean up labels for Apple look. */
export const APPLE_STYLE_SATELLITE: google.maps.MapTypeStyle[] = [
  { elementType: "labels.text.stroke", stylers: [{ color: "#000000" }, { weight: 4 }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#ffffff" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "poi.business", stylers: [{ visibility: "off" }] },
  { featureType: "poi.government", stylers: [{ visibility: "off" }] },
  { featureType: "poi.medical", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#f0f0f0" }] },
  { featureType: "road", elementType: "labels.text.stroke", stylers: [{ color: "#000000" }, { weight: 5 }] },
  { featureType: "administrative", elementType: "labels.text.fill", stylers: [{ color: "#e0e0e0" }] },
];

/* ────────────────────────────── 2. SCRIPT LOADER ────────────────────────── */

let _loadPromise: Promise<void> | null = null;

/**
 * Single shared Google Maps script loader. Deduplicates across all pages.
 * Loads places + geometry libraries.
 */
export async function loadGoogleMaps(): Promise<void> {
  if (typeof window === "undefined") return;
  if (window.google?.maps?.places) return;
  if (_loadPromise) return _loadPromise;

  let apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  if (!apiKey) {
    try {
      const res = await fetch("/api/google-maps-key", { cache: "no-store" });
      const data = await res.json();
      apiKey = data.apiKey || "";
    } catch {
      /* route unavailable */
    }
  }
  if (!apiKey) return Promise.reject(new Error("No Google Maps API key"));

  _loadPromise = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => {
      _loadPromise = null;
      reject(new Error("Failed to load Google Maps"));
    };
    document.head.appendChild(s);
  });
  return _loadPromise;
}

/**
 * Lazy-initialise a map only when the container enters the viewport.
 * Returns a cleanup function.
 */
export function lazyInitMap(
  container: HTMLElement,
  initFn: () => void,
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    initFn();
    return () => {};
  }
  const obs = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        obs.disconnect();
        initFn();
      }
    },
    { rootMargin: "200px" },
  );
  obs.observe(container);
  return () => obs.disconnect();
}

/* ────────────────────────────── 3. CAMERA ANIMATION ─────────────────────── */

/** Easing: ease-in-out cubic */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Smoothly animate the camera from current view to target location + zoom.
 * Mimics Apple Maps' kinetic fly-to animation.
 */
export function flyTo(
  map: google.maps.Map,
  target: { lat: number; lng: number },
  targetZoom: number,
  durationMs = 1200,
): Promise<void> {
  return new Promise((resolve) => {
    const startCenter = map.getCenter();
    const startZoom = map.getZoom() ?? 5;
    if (!startCenter) {
      map.setCenter(target);
      map.setZoom(targetZoom);
      resolve();
      return;
    }

    const startLat = startCenter.lat();
    const startLng = startCenter.lng();
    const dLat = target.lat - startLat;
    const dLng = target.lng - startLng;
    const dZoom = targetZoom - startZoom;

    // For long distances, zoom out first then zoom in (Apple-style fly)
    const distance = Math.sqrt(dLat * dLat + dLng * dLng);
    const shouldFlyThrough = distance > 2;
    const minZoom = shouldFlyThrough ? Math.min(startZoom, targetZoom, 4) : Math.min(startZoom, targetZoom);

    const startTime = performance.now();

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const t = easeInOutCubic(progress);

      const lat = startLat + dLat * t;
      const lng = startLng + dLng * t;
      map.moveCamera({ center: { lat, lng } });

      // Zoom: dip to minZoom at midpoint, then rise to targetZoom
      if (shouldFlyThrough) {
        const zoomDip = minZoom - startZoom;
        const zoomRise = targetZoom - minZoom;
        if (t < 0.5) {
          map.moveCamera({ zoom: startZoom + zoomDip * (t * 2) });
        } else {
          map.moveCamera({ zoom: minZoom + zoomRise * ((t - 0.5) * 2) });
        }
      } else {
        map.moveCamera({ zoom: startZoom + dZoom * t });
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        map.moveCamera({ center: target, zoom: targetZoom, tilt: 45 });
        resolve();
      }
    }

    requestAnimationFrame(step);
  });
}

/* ────────────────────────────── 4. CUSTOM MARKERS ───────────────────────── */

/** Colour presets for markers */
export type MarkerColor = "red" | "blue" | "green" | "purple" | "orange";

const MARKER_COLORS: Record<MarkerColor, { fill: string; stroke: string; gradient: string }> = {
  red:    { fill: "#ff3b30", stroke: "#cc2f26", gradient: "#ff6961" },
  blue:   { fill: "#007aff", stroke: "#005ec4", gradient: "#4da3ff" },
  green:  { fill: "#34c759", stroke: "#28a745", gradient: "#6ddf8a" },
  purple: { fill: "#af52de", stroke: "#8b3fb3", gradient: "#c77deb" },
  orange: { fill: "#ff9500", stroke: "#cc7700", gradient: "#ffb340" },
};

/**
 * Create an Apple Maps-style pin marker SVG as a data URI.
 * Rounded teardrop shape with gradient and shadow.
 */
export function appleMarkerIcon(
  color: MarkerColor = "red",
  size = 40,
): google.maps.Icon {
  const c = MARKER_COLORS[color];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${Math.round(size * 1.4)}" viewBox="0 0 40 56">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c.gradient}"/>
        <stop offset="100%" stop-color="${c.fill}"/>
      </linearGradient>
      <filter id="s" x="-20%" y="-10%" width="140%" height="130%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#00000040"/>
      </filter>
    </defs>
    <path filter="url(#s)" d="M20 52 C20 52 4 32 4 18 A16 16 0 1 1 36 18 C36 32 20 52 20 52Z" fill="url(#g)" stroke="${c.stroke}" stroke-width="1.5"/>
    <circle cx="20" cy="18" r="7" fill="white" opacity="0.95"/>
  </svg>`;

  return {
    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
    scaledSize: new google.maps.Size(size, Math.round(size * 1.4)),
    anchor: new google.maps.Point(size / 2, Math.round(size * 1.4)),
  };
}

/**
 * Create a pulsing "current location" dot (like Apple's blue dot).
 */
export function appleLocationDotIcon(size = 22): google.maps.Icon {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size * 2}" height="${size * 2}" viewBox="0 0 44 44">
    <circle cx="22" cy="22" r="20" fill="#007aff" opacity="0.15">
      <animate attributeName="r" values="14;20;14" dur="2s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.25;0.08;0.25" dur="2s" repeatCount="indefinite"/>
    </circle>
    <circle cx="22" cy="22" r="8" fill="#007aff" stroke="white" stroke-width="2.5"/>
  </svg>`;

  return {
    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
    scaledSize: new google.maps.Size(size * 2, size * 2),
    anchor: new google.maps.Point(size, size),
  };
}

/* ────────────────────────── 5. DEFAULT MAP OPTIONS ──────────────────────── */

/**
 * Base map options that give an Apple Maps feel.
 * Merge with your own center / zoom / overrides.
 */
export function appleMapOptions(
  overrides: Partial<google.maps.MapOptions> = {},
): google.maps.MapOptions {
  const isDark =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches;

  const mapTypeId = overrides.mapTypeId || "roadmap";
  let styles: google.maps.MapTypeStyle[];
  if (mapTypeId === "satellite" || mapTypeId === "hybrid") {
    styles = APPLE_STYLE_SATELLITE;
  } else {
    styles = isDark ? APPLE_STYLE_DARK : APPLE_STYLE_LIGHT;
  }

  return {
    center: { lat: 20.5937, lng: 78.9629 },
    zoom: 3,
    mapTypeId,
    styles,
    gestureHandling: "greedy",
    scrollwheel: true,
    zoomControl: false,       // We render custom Apple-style controls
    mapTypeControl: false,    // replaced with custom toggle
    streetViewControl: false,
    fullscreenControl: false,
    keyboardShortcuts: false,
    tilt: 45,
    clickableIcons: false,
    backgroundColor: isDark ? "#1c1c1e" : "#f5f5f7",
    ...overrides,
  };
}

/* ────────────────────── 6. STATIC MAP (SOCIAL PREVIEW) ──────────────────── */

/**
 * Build a Google Static Maps URL for OG image / social share previews.
 * Returns a URL string — no JS bundle needed for rendering.
 */
export function staticMapUrl(opts: {
  lat: number;
  lng: number;
  zoom?: number;
  width?: number;
  height?: number;
  markerColor?: string;
  apiKey: string;
}): string {
  const { lat, lng, zoom = 15, width = 1200, height = 630, markerColor = "red", apiKey } = opts;
  const style = [
    "feature:poi|visibility:off",
    "feature:road|element:geometry|color:0xffffff",
    "feature:road|element:geometry.stroke|color:0xdcdcdc",
    "feature:water|element:geometry|color:0xc6e4f0",
    "feature:landscape|element:geometry|color:0xf5f5f7",
    "element:labels.icon|visibility:off",
  ]
    .map((s) => `&style=${encodeURIComponent(s)}`)
    .join("");

  return (
    `https://maps.googleapis.com/maps/api/staticmap` +
    `?center=${lat},${lng}` +
    `&zoom=${zoom}` +
    `&size=${width}x${height}` +
    `&scale=2` +
    `&maptype=roadmap` +
    `&markers=color:${markerColor}|${lat},${lng}` +
    style +
    `&key=${apiKey}`
  );
}
