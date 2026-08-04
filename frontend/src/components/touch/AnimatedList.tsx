"use client";

import { type ReactNode } from "react";
import { motion, type Variants } from "framer-motion";
import { IOS_SPRING } from "@/lib/touch";

/* ── Staggered list container ── */

interface AnimatedListProps {
  children: ReactNode;
  /** Delay between each child animation. Default: 0.04 (fast, like iOS) */
  staggerDelay?: number;
  className?: string;
}

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

/**
 * Wrap a list of <AnimatedListItem> children.
 * Items stagger in with iOS-style spring animation.
 */
export function AnimatedList({
  children,
  staggerDelay = 0.04,
  className = "",
}: AnimatedListProps) {
  return (
    <motion.div
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.02,
          },
        },
      }}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── Individual list item ── */

interface AnimatedListItemProps {
  children: ReactNode;
  className?: string;
  /** Animation direction. Default: "up" */
  from?: "up" | "down" | "left" | "right" | "scale";
}

const ITEM_VARIANTS: Record<string, Variants> = {
  up: {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  },
  down: {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0 },
  },
  left: {
    hidden: { opacity: 0, x: 30 },
    visible: { opacity: 1, x: 0 },
  },
  right: {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0 },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.85 },
    visible: { opacity: 1, scale: 1 },
  },
};

export function AnimatedListItem({
  children,
  className = "",
  from = "up",
}: AnimatedListItemProps) {
  return (
    <motion.div
      variants={ITEM_VARIANTS[from]}
      transition={IOS_SPRING}
      className={className}
    >
      {children}
    </motion.div>
  );
}
