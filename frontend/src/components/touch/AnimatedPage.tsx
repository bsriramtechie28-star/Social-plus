"use client";

import { type ReactNode } from "react";
import { motion, type Variants } from "framer-motion";
import { IOS_SPRING_GENTLE } from "@/lib/touch";

type PageTransition = "slide" | "fade" | "slideUp" | "zoom";

interface AnimatedPageProps {
  children: ReactNode;
  /** Transition style. Default: "fade" */
  transition?: PageTransition;
  className?: string;
}

const PAGE_VARIANTS: Record<PageTransition, Variants> = {
  slide: {
    initial: { x: "30%", opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: "-30%", opacity: 0 },
  },
  fade: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
  },
  slideUp: {
    initial: { y: "15%", opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: "-10%", opacity: 0 },
  },
  zoom: {
    initial: { scale: 0.92, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 1.05, opacity: 0 },
  },
};

/**
 * Wrap a page's content to get iOS-style enter/exit transitions.
 * Uses spring physics for natural deceleration.
 */
export function AnimatedPage({
  children,
  transition = "fade",
  className = "",
}: AnimatedPageProps) {
  const variants = PAGE_VARIANTS[transition];

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={IOS_SPRING_GENTLE}
      className={className}
    >
      {children}
    </motion.div>
  );
}
