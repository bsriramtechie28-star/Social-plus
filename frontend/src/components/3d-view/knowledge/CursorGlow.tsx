"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function CursorGlow() {
  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);

  const x = useSpring(rawX, { stiffness: 80, damping: 20, mass: 0.8 });
  const y = useSpring(rawY, { stiffness: 80, damping: 20, mass: 0.8 });

  useEffect(() => {
    const move = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [rawX, rawY]);

  return (
    <motion.div
      className="pointer-events-none fixed z-0"
      style={{
        left: x,
        top: y,
        translateX: "-50%",
        translateY: "-50%",
        width: 600,
        height: 600,
        background: "radial-gradient(circle, rgba(99,179,255,0.07) 0%, rgba(99,120,255,0.04) 30%, transparent 70%)",
        borderRadius: "50%",
      }}
    />
  );
}
