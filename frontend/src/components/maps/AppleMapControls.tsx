"use client";

/**
 * Apple Maps–style floating controls overlay for Google Maps.
 *
 * Renders frosted-glass buttons for:
 *  - Compass (rotation reset)
 *  - 2D / 3D tilt toggle
 *  - Map type toggle (roadmap / satellite / hybrid)
 *  - My Location (GPS)
 *
 * Drop this as a sibling inside the map container's parent div.
 */

import { useCallback, useEffect, useState } from "react";
import { Compass, Locate, Map, Maximize2 } from "lucide-react";
import {
  APPLE_STYLE_LIGHT,
  APPLE_STYLE_DARK,
  APPLE_STYLE_SATELLITE,
} from "@/lib/apple-maps-style";

type Props = {
  map: google.maps.Map | null;
  onLocate?: () => void;
  /** Hide certain buttons */
  hide?: ("compass" | "tilt" | "mapType" | "locate")[];
  className?: string;
};

const glass =
  "backdrop-blur-xl bg-white/70 dark:bg-black/50 border border-white/30 dark:border-white/10 shadow-lg";

export default function AppleMapControls({
  map,
  onLocate,
  hide = [],
  className = "",
}: Props) {
  const [mapType, setMapType] = useState<string>("roadmap");
  const [is3D, setIs3D] = useState(true);
  const [heading, setHeading] = useState(0);

  // Sync state from map
  useEffect(() => {
    if (!map) return;
    const listeners: google.maps.MapsEventListener[] = [];
    listeners.push(
      map.addListener("maptypeid_changed", () => {
        setMapType(map.getMapTypeId() || "roadmap");
      }),
    );
    listeners.push(
      map.addListener("tilt_changed", () => {
        setIs3D((map.getTilt() ?? 0) > 0);
      }),
    );
    listeners.push(
      map.addListener("heading_changed", () => {
        setHeading(map.getHeading() ?? 0);
      }),
    );
    setMapType(map.getMapTypeId() || "roadmap");
    setIs3D((map.getTilt() ?? 0) > 0);
    setHeading(map.getHeading() ?? 0);
    return () => listeners.forEach((l) => google.maps.event.removeListener(l));
  }, [map]);

  const toggleMapType = useCallback(() => {
    if (!map) return;
    const current = map.getMapTypeId();
    const isDark =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-color-scheme: dark)").matches;

    if (current === "roadmap") {
      map.setMapTypeId("hybrid");
      map.setOptions({ styles: APPLE_STYLE_SATELLITE });
    } else {
      map.setMapTypeId("roadmap");
      map.setOptions({ styles: isDark ? APPLE_STYLE_DARK : APPLE_STYLE_LIGHT });
    }
  }, [map]);

  const toggleTilt = useCallback(() => {
    if (!map) return;
    const tilt = map.getTilt() ?? 0;
    map.setTilt(tilt > 0 ? 0 : 45);
  }, [map]);

  const resetCompass = useCallback(() => {
    if (!map) return;
    map.setHeading(0);
    map.setTilt(45);
  }, [map]);

  const show = (key: string) => !hide.includes(key as never);

  return (
    <div
      className={`absolute right-3 top-3 z-20 flex flex-col gap-2 ${className}`}
    >
      {/* Compass */}
      {show("compass") && (
        <button
          onClick={resetCompass}
          className={`${glass} rounded-full w-10 h-10 flex items-center justify-center transition-transform active:scale-90`}
          title="Reset north"
        >
          <Compass
            size={20}
            className="text-gray-700 dark:text-gray-200 transition-transform"
            style={{ transform: `rotate(${-heading}deg)` }}
          />
        </button>
      )}

      {/* 2D / 3D */}
      {show("tilt") && (
        <button
          onClick={toggleTilt}
          className={`${glass} rounded-full w-10 h-10 flex items-center justify-center transition-transform active:scale-90`}
          title={is3D ? "Switch to 2D" : "Switch to 3D"}
        >
          <span className="text-xs font-bold text-gray-700 dark:text-gray-200 select-none">
            {is3D ? "2D" : "3D"}
          </span>
        </button>
      )}

      {/* Map type */}
      {show("mapType") && (
        <button
          onClick={toggleMapType}
          className={`${glass} rounded-full w-10 h-10 flex items-center justify-center transition-transform active:scale-90`}
          title={mapType === "roadmap" ? "Satellite" : "Map"}
        >
          {mapType === "roadmap" ? (
            <Maximize2 size={18} className="text-gray-700 dark:text-gray-200" />
          ) : (
            <Map size={18} className="text-gray-700 dark:text-gray-200" />
          )}
        </button>
      )}

      {/* Locate me */}
      {show("locate") && onLocate && (
        <button
          onClick={onLocate}
          className={`${glass} rounded-full w-10 h-10 flex items-center justify-center transition-transform active:scale-90`}
          title="My location"
        >
          <Locate size={18} className="text-blue-500" />
        </button>
      )}
    </div>
  );
}
