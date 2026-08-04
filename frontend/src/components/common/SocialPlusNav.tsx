"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home, ShoppingBag, ShoppingCart, Package, MessageSquare,
  Search, User, Bell, FileText, Pencil, Eye, Settings, Globe,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: Home, color: "text-purple-400" },
  { href: "/dashboard/books", label: "Shop Books", icon: ShoppingBag, color: "text-blue-400" },
  { href: "/dashboard/cart", label: "Cart", icon: ShoppingCart, color: "text-cyan-400" },
  { href: "/dashboard/orders", label: "Orders", icon: Package, color: "text-green-400" },
  { href: "/dashboard/critic", label: "Be a Critic", icon: MessageSquare, color: "text-yellow-400" },
  { href: "/dashboard/search", label: "Search", icon: Search, color: "text-pink-400" },
  { href: "/portfolio", label: "Portfolio", icon: FileText, color: "text-orange-400" },
  { href: "/feedback", label: "Draw / Feedback", icon: Pencil, color: "text-rose-400" },
  { href: "/notifications", label: "Notifications", icon: Bell, color: "text-amber-400" },
  { href: "/users", label: "Users", icon: Globe, color: "text-teal-400" },
  { href: "/settings", label: "Settings", icon: Settings, color: "text-gray-400" },
  { href: "/profile/edit", label: "Profile", icon: User, color: "text-indigo-400" },
  { href: "/portfolio", label: "Score", icon: Eye, color: "text-red-400" },
];

export default function SocialPlusNav() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div ref={ref} className="fixed bottom-5 right-5 z-[60]">
      {/* Navigation menu */}
      {open && (
        <div className="absolute bottom-16 right-0 w-56 rounded-2xl border border-white/[0.08] bg-[#0e0e1a]/95 backdrop-blur-xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-3 fade-in duration-200">
          <div className="px-4 py-3 border-b border-white/[0.06]">
            <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">Navigate to</p>
          </div>
          <div className="py-1 max-h-80 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 text-xs transition-all ${
                    isActive
                      ? "bg-purple-500/15 text-purple-300 font-medium"
                      : "text-gray-400 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon size={14} className={isActive ? "text-purple-400" : item.color} />
                  {item.label}
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-400" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Globe button */}
      <button
        onClick={() => setOpen(!open)}
        onDoubleClick={() => {
          setOpen(false);
          window.location.href = "/dashboard";
        }}
        className="group relative w-14 h-14 rounded-full shadow-lg shadow-purple-500/25 hover:shadow-purple-500/50 transition-all hover:scale-110 active:scale-95"
        title="Social Plus - Click for menu, double-click for dashboard"
      >
        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 p-[2px]">
          <div className="w-full h-full rounded-full overflow-hidden">
            {/* Globe */}
            <div className="sp-globe">
              {/* Ocean */}
              <div className="sp-globe-ocean" />
              {/* Continents / land patches */}
              <div className="sp-globe-land sp-land-1" />
              <div className="sp-globe-land sp-land-2" />
              <div className="sp-globe-land sp-land-3" />
              <div className="sp-globe-land sp-land-4" />
              {/* Grid lines */}
              <div className="sp-globe-grid" />
              {/* Shine */}
              <div className="sp-globe-shine" />
              {/* SP text */}
              <div className="sp-globe-text">SP</div>
            </div>
          </div>
        </div>
        {/* Hover pulse */}
        <span className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 opacity-0 group-hover:opacity-25 group-hover:animate-ping pointer-events-none" />
      </button>

      <style jsx>{`
        .sp-globe {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          position: relative;
          overflow: hidden;
          animation: sp-rotate 12s linear infinite;
          background: radial-gradient(circle at 35% 35%, #1a3a6e, #0c1f3d 50%, #060d1a);
        }

        .sp-globe-ocean {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, #1e4a8a, #0e2a5c 50%, #08183a);
        }

        .sp-globe-land {
          position: absolute;
          border-radius: 40% 60% 50% 50%;
          background: linear-gradient(135deg, #2dd4bf80, #10b98160);
        }

        .sp-land-1 {
          width: 35%;
          height: 28%;
          top: 15%;
          left: 20%;
          border-radius: 45% 55% 40% 60%;
        }
        .sp-land-2 {
          width: 20%;
          height: 35%;
          top: 35%;
          left: 55%;
          border-radius: 50% 40% 55% 45%;
        }
        .sp-land-3 {
          width: 25%;
          height: 18%;
          top: 60%;
          left: 15%;
          border-radius: 55% 45% 50% 50%;
        }
        .sp-land-4 {
          width: 18%;
          height: 22%;
          top: 20%;
          left: 60%;
          border-radius: 40% 55% 45% 55%;
        }

        .sp-globe-grid {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 1.5px solid rgba(147, 130, 255, 0.15);
          background:
            repeating-conic-gradient(
              from 0deg,
              transparent 0deg,
              transparent 29deg,
              rgba(147, 130, 255, 0.08) 29deg,
              rgba(147, 130, 255, 0.08) 31deg,
              transparent 31deg
            );
        }
        .sp-globe-grid::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background:
            radial-gradient(ellipse 120% 1.5px at center 25%, rgba(147,130,255,0.12) 0%, transparent 100%),
            radial-gradient(ellipse 120% 1.5px at center 50%, rgba(147,130,255,0.15) 0%, transparent 100%),
            radial-gradient(ellipse 120% 1.5px at center 75%, rgba(147,130,255,0.12) 0%, transparent 100%);
        }
        .sp-globe-grid::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background:
            radial-gradient(ellipse 1.5px 120% at 25% center, rgba(147,130,255,0.1) 0%, transparent 100%),
            radial-gradient(ellipse 1.5px 120% at 50% center, rgba(147,130,255,0.12) 0%, transparent 100%),
            radial-gradient(ellipse 1.5px 120% at 75% center, rgba(147,130,255,0.1) 0%, transparent 100%);
        }

        .sp-globe-shine {
          position: absolute;
          top: 8%;
          left: 12%;
          width: 35%;
          height: 35%;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 70%);
          pointer-events: none;
        }

        .sp-globe-text {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 1px;
          color: white;
          text-shadow: 0 0 8px rgba(139, 92, 246, 0.8), 0 1px 2px rgba(0,0,0,0.5);
          z-index: 2;
        }

        @keyframes sp-rotate {
          0% { background-position: 0% center; }
          100% { background-position: 200% center; }
        }

        .sp-globe {
          animation: sp-spin 20s linear infinite;
        }

        @keyframes sp-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .sp-globe-text {
          animation: sp-counter-spin 20s linear infinite;
        }

        @keyframes sp-counter-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-360deg); }
        }

        .group:hover .sp-globe {
          animation-duration: 6s;
        }
        .group:hover .sp-globe-text {
          animation-duration: 6s;
        }
      `}</style>
    </div>
  );
}
