"use client";

import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { IOS_SPRING_SNAPPY } from "@/lib/touch";

interface TouchableScaleProps {
  children: ReactNode;
  /** Scale when pressed. Default 0.97 (subtle like iOS) */
  scale?: number;
  /** Extra className */
  className?: string;
  /** Click handler */
  onClick?: () => void;
  /** Disable the effect */
  disabled?: boolean;
  /** HTML element to render as */
  as?: "div" | "button" | "a" | "li";
}

/**
 * iPhone-style tap feedback: element scales down slightly on press,
 * springs back on release. Uses framer-motion for 60fps spring animation.
 */
export function TouchableScale({
  children,
  scale = 0.97,
  className = "",
  onClick,
  disabled = false,
  as = "div",
}: TouchableScaleProps) {
  const Component = motion.create(as);

  return (
    <Component
      className={className}
      onClick={disabled ? undefined : onClick}
      whileTap={disabled ? undefined : { scale }}
      whileHover={disabled ? undefined : { scale: 1.01 }}
      transition={IOS_SPRING_SNAPPY}
      style={{ cursor: disabled ? "default" : onClick ? "pointer" : undefined }}
    >
      {children}
    </Component>
  );
}
