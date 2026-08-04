"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { registerAppHistoryEntry } from "@/lib/app-history";

export default function AppHistoryTracker() {
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const path = pathname ? `${pathname}${search}` : null;

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const sync = () => {
      setSearch(window.location.search ?? "");
    };

    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("pageshow", sync);

    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [pathname]);

  useEffect(() => {
    if (!path) return;
    registerAppHistoryEntry(path);
  }, [path]);

  return null;
}
