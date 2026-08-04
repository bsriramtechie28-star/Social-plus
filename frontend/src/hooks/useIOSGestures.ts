"use client";

import { useEffect, useRef, type RefObject } from "react";
import {
  bindTouchGestures,
  type TouchGestureCallbacks,
  type TouchGestureOptions,
} from "@/lib/touch";

/**
 * React hook that binds iOS-style touch gestures to a ref'd element.
 *
 * Usage:
 *   const ref = useRef<HTMLDivElement>(null);
 *   useIOSGestures(ref, {
 *     onSwipeLeft: () => router.push("/next"),
 *     onSwipeRight: () => router.back(),
 *     onLongPress: (e) => openContextMenu(e),
 *   });
 */
export function useIOSGestures<T extends HTMLElement>(
  ref: RefObject<T | null>,
  callbacks: TouchGestureCallbacks,
  options?: TouchGestureOptions,
) {
  // Keep callbacks in a ref so we don't rebind on every render
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Proxy callbacks through refs to avoid stale closures
    const proxy: TouchGestureCallbacks = {
      onSwipe: (e) => callbacksRef.current.onSwipe?.(e),
      onSwipeLeft: (e) => callbacksRef.current.onSwipeLeft?.(e),
      onSwipeRight: (e) => callbacksRef.current.onSwipeRight?.(e),
      onSwipeUp: (e) => callbacksRef.current.onSwipeUp?.(e),
      onSwipeDown: (e) => callbacksRef.current.onSwipeDown?.(e),
      onPinch: (e) => callbacksRef.current.onPinch?.(e),
      onPinchEnd: (e) => callbacksRef.current.onPinchEnd?.(e),
      onPan: (e) => callbacksRef.current.onPan?.(e),
      onPanEnd: (e) => callbacksRef.current.onPanEnd?.(e),
      onLongPress: (e) => callbacksRef.current.onLongPress?.(e),
      onTapStart: () => callbacksRef.current.onTapStart?.(),
      onTapEnd: () => callbacksRef.current.onTapEnd?.(),
    };

    return bindTouchGestures(el, proxy, optionsRef.current);
  }, [ref]);
}

export default useIOSGestures;
