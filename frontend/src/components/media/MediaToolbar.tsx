"use client";

import { X } from "lucide-react";

interface MediaToolbarProps {
  onRemove: () => void;
}

export default function MediaToolbar({ onRemove }: MediaToolbarProps) {
  return (
    <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        className="w-7 h-7 rounded-full flex items-center justify-center bg-black/80 backdrop-blur-sm border border-white/10 shadow-xl text-gray-400 hover:text-red-400 hover:bg-red-500/15 transition-all"
        title="Remove"
      >
        <X size={14} />
      </button>
    </div>
  );
}
