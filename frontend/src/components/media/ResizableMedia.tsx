"use client";

import type { ReactNode } from "react";

interface ResizableMediaProps {
  children: ReactNode;
  minWidth?: number;
  className?: string;
  onAddMedia?: () => void;
}

export default function ResizableMedia(props: ResizableMediaProps) {
  const { children, className = "" } = props;

  return (
    <div className="flex">
      <div className={`relative flex-1 ${className}`}>
        {children}
      </div>
    </div>
  );
}
