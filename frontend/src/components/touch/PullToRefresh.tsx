"use client";

import { type ReactNode, useRef, useState, useCallback } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { Loader2 } from "lucide-react";
import { IOS_SPRING_BOUNCY, rubberBand } from "@/lib/touch";

interface PullToRefreshProps {
  children: ReactNode;
  /** Async function called on pull-to-refresh. Spinner shows until it resolves. */
  onRefresh: () => Promise<void>;
  /** Pull distance to trigger refresh. Default: 80 */
  threshold?: number;
  className?: string;
  disabled?: boolean;
}

/**
 * iOS-style pull-to-refresh with rubber-band overscroll physics.
 * Wrap scrollable content — pulls down beyond top to trigger refresh.
 */
export function PullToRefresh({
  children,
  onRefresh,
  threshold = 80,
  className = "",
  disabled = false,
}: PullToRefreshProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const [refreshing, setRefreshing] = useState(false);
  const [pulling, setPulling] = useState(false);
  const startYRef = useRef(0);
  const isAtTopRef = useRef(true);

  // Spinner opacity and rotation based on pull distance
  const spinnerOpacity = useTransform(y, [0, threshold * 0.5, threshold], [0, 0.5, 1]);
  const spinnerRotation = useTransform(y, [0, threshold], [0, 360]);
  const spinnerScale = useTransform(y, [0, threshold * 0.8, threshold], [0.3, 0.8, 1]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (disabled || refreshing) return;
    const container = containerRef.current;
    isAtTopRef.current = container ? container.scrollTop <= 0 : true;
    startYRef.current = e.touches[0]?.clientY ?? 0;
  }, [disabled, refreshing]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (disabled || refreshing || !isAtTopRef.current) return;
    const currentY = e.touches[0]?.clientY ?? 0;
    const delta = currentY - startYRef.current;

    if (delta > 0) {
      setPulling(true);
      // Apply rubber-band resistance
      y.set(rubberBand(delta, threshold * 2.5));
    }
  }, [disabled, refreshing, threshold, y]);

  const handleTouchEnd = useCallback(async () => {
    if (disabled || !pulling) return;
    setPulling(false);

    if (y.get() >= threshold && !refreshing) {
      // Trigger refresh — hold at threshold position
      setRefreshing(true);
      y.set(threshold * 0.6);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        y.set(0);
      }
    } else {
      y.set(0);
    }
  }, [disabled, onRefresh, pulling, refreshing, threshold, y]);

  return (
    <div className={`relative ${className}`}>
      {/* Pull indicator */}
      <motion.div
        className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex items-center justify-center"
        style={{
          height: y,
          opacity: spinnerOpacity,
        }}
      >
        <motion.div
          style={{
            rotate: refreshing ? undefined : spinnerRotation,
            scale: spinnerScale,
          }}
          animate={refreshing ? { rotate: 360 } : undefined}
          transition={refreshing ? { repeat: Infinity, duration: 0.8, ease: "linear" } : IOS_SPRING_BOUNCY}
        >
          <Loader2 size={24} className="text-purple-400" />
        </motion.div>
      </motion.div>

      {/* Content */}
      <motion.div
        ref={containerRef}
        style={{ y }}
        transition={pulling ? { type: "tween", duration: 0 } : IOS_SPRING_BOUNCY}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
