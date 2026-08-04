"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

interface SortableMediaItemProps {
  id: string | number;
  children: ReactNode;
  className?: string;
  showHandle?: boolean;
  disabled?: boolean;
}

export default function SortableMediaItem({
  id,
  children,
  className = "",
  showHandle = true,
  disabled = false,
}: SortableMediaItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({ id, disabled });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    touchAction: disabled ? undefined : "none",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative ${isDragging ? "opacity-50 scale-95 z-50" : ""} ${
        isOver && !isDragging ? "ring-2 ring-purple-500/60 scale-[1.02]" : ""
      } ${className}`}
      {...attributes}
      {...listeners}
    >
      {showHandle && !disabled && (
        <div className="absolute top-2 left-2 z-20 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing">
          <GripVertical size={14} className="text-white" />
        </div>
      )}
      {children}
    </div>
  );
}
