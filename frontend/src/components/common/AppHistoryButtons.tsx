"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  canNavigateBackward,
  canNavigateForward,
  getCurrentAppPath,
  getPreviousHistoryIndexForPath,
  normalizeAppPath,
  readAppHistoryState,
} from "@/lib/app-history";

type AppBackButtonProps = {
  fallbackHref: string;
  preferredHref?: string | null;
  className?: string;
  iconClassName?: string;
  size?: number;
  title?: string;
  ariaLabel?: string;
  children?: ReactNode;
};

type AppForwardButtonProps = {
  fallbackHref?: string;
  className?: string;
  iconClassName?: string;
  disabledClassName?: string;
  size?: number;
  title?: string;
  ariaLabel?: string;
  children?: ReactNode;
};

function useCurrentPath() {
  const pathname = usePathname();
  const [search, setSearch] = useState("");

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

  return useMemo(() => {
    if (!pathname) return "/";
    return `${pathname}${search}`;
  }, [pathname, search]);
}

export function AppBackButton({
  fallbackHref,
  preferredHref,
  className = "",
  iconClassName = "text-gray-400",
  size = 18,
  title = "Go back",
  ariaLabel = "Go back",
  children,
}: AppBackButtonProps) {
  const router = useRouter();
  const currentPath = useCurrentPath();
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    const sync = () => {
      setCanGoBack(canNavigateBackward());
    };

    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("pageshow", sync);

    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [currentPath]);

  const handleBack = () => {
    const normalizedPreferredHref = normalizeAppPath(preferredHref);

    if (normalizedPreferredHref && normalizedPreferredHref !== currentPath) {
      const appHistoryState = readAppHistoryState();
      const targetIndex = getPreviousHistoryIndexForPath(normalizedPreferredHref);

      if (targetIndex >= 0 && targetIndex < appHistoryState.index) {
        window.history.go(targetIndex - appHistoryState.index);
        return;
      }
    }

    if (canNavigateBackward()) {
      window.history.back();
      return;
    }

    router.push(fallbackHref);
  };

  const disabledClassName = !canGoBack ? "opacity-70" : "";

  return (
    <button
      suppressHydrationWarning
      type="button"
      onClick={handleBack}
      title={title}
      aria-label={ariaLabel}
      className={`${className} ${disabledClassName}`.trim()}
    >
      {children ?? <ArrowLeft size={size} className={iconClassName} />}
    </button>
  );
}

export function AppForwardButton({
  fallbackHref,
  className = "",
  iconClassName = "text-gray-400",
  disabledClassName = "cursor-not-allowed opacity-40",
  size = 18,
  title = "Go forward",
  ariaLabel = "Go forward",
  children,
}: AppForwardButtonProps) {
  const router = useRouter();
  const currentPath = useCurrentPath();
  const [canGoForwardState, setCanGoForwardState] = useState(false);

  useEffect(() => {
    const sync = () => {
      setCanGoForwardState(canNavigateForward());
    };

    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("pageshow", sync);

    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [currentPath]);

  const handleForward = () => {
    if (canNavigateForward()) {
      window.history.forward();
      return;
    }

    if (fallbackHref) {
      const currentAppPath = getCurrentAppPath();
      if (fallbackHref !== currentAppPath) {
        router.push(fallbackHref);
      }
    }
  };

  const resolvedClassName = canGoForwardState
    ? className
    : `${className} ${disabledClassName}`.trim();

  return (
    <button
      suppressHydrationWarning
      type="button"
      onClick={handleForward}
      disabled={!canGoForwardState && !fallbackHref}
      title={canGoForwardState ? title : "No forward page yet"}
      aria-label={ariaLabel}
      className={resolvedClassName}
    >
      {children ?? <ArrowRight size={size} className={iconClassName} />}
    </button>
  );
}
