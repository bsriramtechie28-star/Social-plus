"use client";

import { type ReactNode, useEffect } from "react";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import { IOS_SPRING_BOUNCY } from "@/lib/touch";
import { X } from "lucide-react";

interface IOSSheetProps {
  children: ReactNode;
  /** Whether the sheet is open */
  open: boolean;
  /** Called when user dismisses (swipe-down or tap backdrop) */
  onClose: () => void;
  /** Title shown in the sheet header */
  title?: string;
  /** Height: "auto" | "half" | "full". Default: "auto" */
  height?: "auto" | "half" | "full";
  className?: string;
}

const HEIGHT_CLASS = {
  auto: "max-h-[85vh]",
  half: "h-[50vh]",
  full: "h-[92vh]",
};

/**
 * iOS-style bottom sheet with swipe-to-dismiss.
 * Slides up from bottom, can be dragged down to close.
 */
export function IOSSheet({
  children,
  open,
  onClose,
  title,
  height = "auto",
  className = "",
}: IOSSheetProps) {
  // Lock body scroll when open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    // Dismiss if dragged down far enough or with velocity
    if (info.offset.y > 100 || info.velocity.y > 300) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={IOS_SPRING_BOUNCY}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={0.1}
            onDragEnd={handleDragEnd}
            className={`fixed inset-x-0 bottom-0 z-[81] overflow-hidden rounded-t-3xl border-t border-white/10 bg-[#0c0f1a]/95 shadow-[0_-20px_60px_rgba(0,0,0,0.5)] backdrop-blur-2xl ${HEIGHT_CLASS[height]} ${className}`}
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1.5 w-10 rounded-full bg-white/20" />
            </div>

            {/* Header */}
            {title && (
              <div className="flex items-center justify-between border-b border-white/[0.06] px-5 pb-3">
                <h3 className="text-lg font-semibold text-white">{title}</h3>
                <button
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-gray-300 transition hover:bg-white/15"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {/* Content */}
            <div className="overflow-y-auto overscroll-contain" style={{ maxHeight: "calc(100% - 60px)" }}>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
