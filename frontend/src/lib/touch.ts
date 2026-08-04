/**
 * iOS-feel Touch Gesture System
 *
 * Provides iPhone-like touch interactions:
 * - Swipe detection with velocity & direction
 * - Pinch-to-zoom with momentum
 * - Long-press with haptic-style callback
 * - Momentum / inertia tracking
 * - Rubber-band overscroll physics
 */

/* ── Types ── */

export type SwipeDirection = "left" | "right" | "up" | "down";

export interface SwipeEvent {
  direction: SwipeDirection;
  velocity: number;       // px/ms
  distance: number;       // px
  deltaX: number;
  deltaY: number;
  duration: number;       // ms
}

export interface PinchEvent {
  scale: number;          // multiplier from start (1 = no change)
  centerX: number;
  centerY: number;
}

export interface PanEvent {
  deltaX: number;
  deltaY: number;
  velocityX: number;      // px/ms
  velocityY: number;
  offsetX: number;        // cumulative from gesture start
  offsetY: number;
}

export interface LongPressEvent {
  clientX: number;
  clientY: number;
  target: EventTarget | null;
}

export interface TouchGestureCallbacks {
  onSwipe?: (event: SwipeEvent) => void;
  onSwipeLeft?: (event: SwipeEvent) => void;
  onSwipeRight?: (event: SwipeEvent) => void;
  onSwipeUp?: (event: SwipeEvent) => void;
  onSwipeDown?: (event: SwipeEvent) => void;
  onPinch?: (event: PinchEvent) => void;
  onPinchEnd?: (event: PinchEvent) => void;
  onPan?: (event: PanEvent) => void;
  onPanEnd?: (event: PanEvent) => void;
  onLongPress?: (event: LongPressEvent) => void;
  onTapStart?: () => void;
  onTapEnd?: () => void;
}

export interface TouchGestureOptions {
  /** Minimum distance (px) to register a swipe. Default: 30 */
  swipeThreshold?: number;
  /** Minimum velocity (px/ms) to register a swipe. Default: 0.2 */
  swipeVelocityThreshold?: number;
  /** Duration (ms) to trigger long-press. Default: 500 */
  longPressDuration?: number;
  /** Enable pinch gestures. Default: true */
  enablePinch?: boolean;
  /** Enable pan tracking. Default: false */
  enablePan?: boolean;
  /** Passive event listeners (better scroll perf). Default: true unless pan enabled */
  passive?: boolean;
}

/* ── Internal state ── */

interface TouchState {
  startX: number;
  startY: number;
  startTime: number;
  lastX: number;
  lastY: number;
  lastTime: number;
  startDistance: number;  // for pinch
  active: boolean;
  longPressTimer: ReturnType<typeof setTimeout> | null;
  longPressFired: boolean;
}

/* ── Math helpers ── */

function getTouchDistance(a: Touch, b: Touch): number {
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
}

function getTouchCenter(a: Touch, b: Touch): { x: number; y: number } {
  return {
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
  };
}

/* ── Rubber-band physics (for overscroll) ── */

/**
 * Apply iOS-style rubber-band resistance.
 * `offset` is how far past the boundary, `limit` is the max rubber-band distance.
 */
export function rubberBand(offset: number, limit: number = 200): number {
  const sign = offset < 0 ? -1 : 1;
  const abs = Math.abs(offset);
  // Asymptotic formula matching iOS behavior
  return sign * limit * (1 - Math.exp(-abs / limit));
}

/**
 * iOS-style decay (momentum scroll).
 * Returns final resting position given current velocity.
 */
export function decayTarget(
  current: number,
  velocity: number,
  deceleration: number = 0.998,
): number {
  const kFriction = 1 - deceleration;
  return current + velocity / kFriction;
}

/* ── Spring physics constants (matching iOS UIKit) ── */

/** iOS default spring: slightly underdamped, fast settle */
export const IOS_SPRING = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
  mass: 1,
};

/** iOS keyboard/sheet spring: bouncier */
export const IOS_SPRING_BOUNCY = {
  type: "spring" as const,
  stiffness: 400,
  damping: 25,
  mass: 0.8,
};

/** iOS gentle spring: for large movements */
export const IOS_SPRING_GENTLE = {
  type: "spring" as const,
  stiffness: 200,
  damping: 28,
  mass: 1.2,
};

/** iOS snappy spring: for small UI feedback */
export const IOS_SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 500,
  damping: 35,
  mass: 0.6,
};

/* ── Bind gestures to an element ── */

export function bindTouchGestures(
  element: HTMLElement,
  callbacks: TouchGestureCallbacks,
  options: TouchGestureOptions = {},
): () => void {
  const {
    swipeThreshold = 30,
    swipeVelocityThreshold = 0.2,
    longPressDuration = 500,
    enablePinch = true,
    enablePan = false,
    passive = !enablePan,
  } = options;

  const state: TouchState = {
    startX: 0,
    startY: 0,
    startTime: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    startDistance: 0,
    active: false,
    longPressTimer: null,
    longPressFired: false,
  };

  function clearLongPress() {
    if (state.longPressTimer !== null) {
      clearTimeout(state.longPressTimer);
      state.longPressTimer = null;
    }
  }

  function onTouchStart(e: TouchEvent) {
    const touch = e.touches[0];
    if (!touch) return;

    state.startX = touch.clientX;
    state.startY = touch.clientY;
    state.lastX = touch.clientX;
    state.lastY = touch.clientY;
    state.startTime = Date.now();
    state.lastTime = Date.now();
    state.active = true;
    state.longPressFired = false;

    callbacks.onTapStart?.();

    // Long-press detection
    if (callbacks.onLongPress) {
      clearLongPress();
      state.longPressTimer = setTimeout(() => {
        if (!state.active) return;
        state.longPressFired = true;
        callbacks.onLongPress?.({
          clientX: state.lastX,
          clientY: state.lastY,
          target: e.target,
        });
        // Haptic feedback if available
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate(10);
        }
      }, longPressDuration);
    }

    // Pinch start
    if (enablePinch && e.touches.length === 2) {
      state.startDistance = getTouchDistance(e.touches[0], e.touches[1]);
      clearLongPress();
    }
  }

  function onTouchMove(e: TouchEvent) {
    if (!state.active) return;

    const now = Date.now();

    // Pinch
    if (enablePinch && e.touches.length === 2 && state.startDistance > 0) {
      const currentDistance = getTouchDistance(e.touches[0], e.touches[1]);
      const center = getTouchCenter(e.touches[0], e.touches[1]);
      callbacks.onPinch?.({
        scale: currentDistance / state.startDistance,
        centerX: center.x,
        centerY: center.y,
      });
      clearLongPress();
      return;
    }

    const touch = e.touches[0];
    if (!touch) return;

    const deltaX = touch.clientX - state.lastX;
    const deltaY = touch.clientY - state.lastY;
    const dt = Math.max(1, now - state.lastTime);

    // Cancel long-press if finger moved too much
    const totalDist = Math.hypot(touch.clientX - state.startX, touch.clientY - state.startY);
    if (totalDist > 10) {
      clearLongPress();
    }

    // Pan tracking
    if (enablePan && callbacks.onPan) {
      if (!passive) e.preventDefault();
      callbacks.onPan({
        deltaX,
        deltaY,
        velocityX: deltaX / dt,
        velocityY: deltaY / dt,
        offsetX: touch.clientX - state.startX,
        offsetY: touch.clientY - state.startY,
      });
    }

    state.lastX = touch.clientX;
    state.lastY = touch.clientY;
    state.lastTime = now;
  }

  function onTouchEnd(e: TouchEvent) {
    if (!state.active) return;
    state.active = false;
    clearLongPress();

    callbacks.onTapEnd?.();

    if (state.longPressFired) return;

    const now = Date.now();
    const dx = state.lastX - state.startX;
    const dy = state.lastY - state.startY;
    const dist = Math.hypot(dx, dy);
    const duration = Math.max(1, now - state.startTime);
    const velocity = dist / duration;

    // Pinch end
    if (enablePinch && state.startDistance > 0 && e.touches.length === 0 && e.changedTouches.length >= 1) {
      // Estimate final scale from last known position
      callbacks.onPinchEnd?.({
        scale: 1, // caller should track this from onPinch
        centerX: state.lastX,
        centerY: state.lastY,
      });
      state.startDistance = 0;
    }

    // Pan end
    if (enablePan && callbacks.onPanEnd) {
      const dt = Math.max(1, now - state.lastTime);
      callbacks.onPanEnd({
        deltaX: 0,
        deltaY: 0,
        velocityX: (state.lastX - state.startX) / duration,
        velocityY: (state.lastY - state.startY) / duration,
        offsetX: dx,
        offsetY: dy,
      });
    }

    // Swipe detection
    if (dist >= swipeThreshold && velocity >= swipeVelocityThreshold) {
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      let direction: SwipeDirection;

      if (absDx > absDy) {
        direction = dx > 0 ? "right" : "left";
      } else {
        direction = dy > 0 ? "down" : "up";
      }

      const swipeEvent: SwipeEvent = {
        direction,
        velocity,
        distance: dist,
        deltaX: dx,
        deltaY: dy,
        duration,
      };

      callbacks.onSwipe?.(swipeEvent);

      switch (direction) {
        case "left": callbacks.onSwipeLeft?.(swipeEvent); break;
        case "right": callbacks.onSwipeRight?.(swipeEvent); break;
        case "up": callbacks.onSwipeUp?.(swipeEvent); break;
        case "down": callbacks.onSwipeDown?.(swipeEvent); break;
      }
    }
  }

  function onTouchCancel() {
    state.active = false;
    clearLongPress();
    callbacks.onTapEnd?.();
  }

  const listenerOptions = { passive } as AddEventListenerOptions;
  element.addEventListener("touchstart", onTouchStart, listenerOptions);
  element.addEventListener("touchmove", onTouchMove, listenerOptions);
  element.addEventListener("touchend", onTouchEnd, listenerOptions);
  element.addEventListener("touchcancel", onTouchCancel, listenerOptions);

  // Cleanup
  return () => {
    clearLongPress();
    element.removeEventListener("touchstart", onTouchStart);
    element.removeEventListener("touchmove", onTouchMove);
    element.removeEventListener("touchend", onTouchEnd);
    element.removeEventListener("touchcancel", onTouchCancel);
  };
}
