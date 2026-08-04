"use client";

import { type ReactNode, useRef, useState } from "react";
import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { IOS_SPRING, IOS_SPRING_BOUNCY } from "@/lib/touch";

interface SwipeableCardProps {
  children: ReactNode;
  /** Called when swiped past threshold. Return true to dismiss. */
  onSwipeLeft?: () => boolean | void;
  onSwipeRight?: () => boolean | void;
  /** Content revealed behind the card on swipe (e.g., delete button) */
  leftReveal?: ReactNode;
  rightReveal?: ReactNode;
  /** Distance needed to trigger action. Default 120 */
  threshold?: number;
  className?: string;
  disabled?: boolean;
}

/**
 * iOS-style swipeable card with rubber-band resistance and
 * reveal actions (like iOS mail swipe-to-delete).
 */
export function SwipeableCard({
  children,
  onSwipeLeft,
  onSwipeRight,
  leftReveal,
  rightReveal,
  threshold = 120,
  className = "",
  disabled = false,
}: SwipeableCardProps) {
  const x = useMotionValue(0);
  const [dismissed, setDismissed] = useState(false);

  // Opacity of reveal layers based on swipe distance
  const leftRevealOpacity = useTransform(x, [-threshold, -20], [1, 0]);
  const rightRevealOpacity = useTransform(x, [20, threshold], [0, 1]);

  // Rubber-band resistance beyond threshold
  const rubberBandX = useTransform(x, (latest) => {
    if (Math.abs(latest) <= threshold) return latest;
    const excess = Math.abs(latest) - threshold;
    const dampened = threshold + excess * 0.3;
    return latest > 0 ? dampened : -dampened;
  });

  // Slight rotation for natural feel
  const rotate = useTransform(rubberBandX, [-200, 0, 200], [-3, 0, 3]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const offset = info.offset.x;
    const velocity = info.velocity.x;

    // Swipe left
    if ((offset < -threshold || velocity < -500) && onSwipeLeft) {
      const shouldDismiss = onSwipeLeft();
      if (shouldDismiss) {
        setDismissed(true);
        return;
      }
    }

    // Swipe right
    if ((offset > threshold || velocity > 500) && onSwipeRight) {
      const shouldDismiss = onSwipeRight();
      if (shouldDismiss) {
        setDismissed(true);
        return;
      }
    }

    // Snap back
    x.set(0);
  };

  if (dismissed) {
    return (
      <motion.div
        initial={{ height: "auto", opacity: 1 }}
        animate={{ height: 0, opacity: 0, marginTop: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
        transition={{ ...IOS_SPRING, duration: 0.3 }}
        className="overflow-hidden"
      />
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Reveal layers behind the card */}
      {leftReveal && (
        <motion.div
          className="absolute inset-y-0 right-0 flex items-center justify-end pr-4"
          style={{ opacity: leftRevealOpacity }}
        >
          {leftReveal}
        </motion.div>
      )}
      {rightReveal && (
        <motion.div
          className="absolute inset-y-0 left-0 flex items-center justify-start pl-4"
          style={{ opacity: rightRevealOpacity }}
        >
          {rightReveal}
        </motion.div>
      )}

      {/* Swipeable card */}
      <motion.div
        style={{ x: rubberBandX, rotate }}
        drag={disabled ? false : "x"}
        dragElastic={0.15}
        dragConstraints={{ left: 0, right: 0 }}
        dragSnapToOrigin
        onDragEnd={handleDragEnd}
        whileTap={{ scale: 0.99 }}
        transition={IOS_SPRING_BOUNCY}
        className="relative z-10 touch-pan-y"
      >
        {children}
      </motion.div>
    </div>
  );
}
