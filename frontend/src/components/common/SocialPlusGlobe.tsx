"use client";

import { useState, useRef, useEffect, useCallback } from "react";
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

export default function SocialPlusGlobe({ disableMenu = false }: { disableMenu?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bgX, setBgX] = useState(50);
  const [bgY, setBgY] = useState(30);
  const [dragging, setDragging] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const didDrag = useRef(false);

  // Auto-rotate slowly
  const animRef = useRef<number>(0);
  useEffect(() => {
    if (dragging) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setBgX((prev) => (prev + dt * 0.003) % 100);
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [dragging]);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    setDragging(true);
    didDrag.current = false;
    lastPos.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) didDrag.current = true;
    setBgX((prev) => ((prev + dx * 0.5) % 100 + 100) % 100);
    setBgY((prev) => Math.max(10, Math.min(90, prev - dy * 0.3)));
    lastPos.current = { x: e.clientX, y: e.clientY };
  }, [dragging]);

  const onPointerUp = useCallback(() => {
    setDragging(false);
  }, []);

  const handleClick = useCallback(() => {
    if (didDrag.current) return;
    if (!disableMenu) setMenuOpen((prev) => !prev);
  }, [disableMenu]);

  const handleDoubleClick = useCallback(() => {
    setMenuOpen(false);
    if (!disableMenu) window.location.href = "/dashboard";
  }, [disableMenu]);

  return (
    <div ref={containerRef} className="relative flex items-center gap-3">
      {/* Globe */}
      <div
        className="relative w-12 h-12 cursor-grab active:cursor-grabbing select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      >
        {/* Real Earth texture */}
        <div
          className="spg-earth"
          style={{
            backgroundPositionX: `${bgX}%`,
            backgroundPositionY: `${bgY}%`,
          }}
        />
        {/* Purple/blue color tint overlay to match theme */}
        <div className="spg-tint" />
        {/* Atmosphere glow */}
        <div className="spg-atmo" />
        {/* Specular shine */}
        <div className="spg-shine" />
        {/* SP text */}
        <div className="spg-sp">SP</div>
        {/* Outer ring */}
        <div className="absolute inset-[-3px] rounded-full border-[1.5px] border-purple-500/30 pointer-events-none" />
        <div className="absolute inset-[-3px] rounded-full border-[1.5px] border-transparent border-t-cyan-400/50 border-r-purple-500/30 pointer-events-none animate-[spg-ring_8s_linear_infinite]" />
      </div>

      {/* Text label */}
      <button
        onClick={() => !disableMenu && setMenuOpen((prev) => !prev)}
        className="hidden sm:block text-left rounded-lg px-1 py-0.5 transition hover:bg-white/5"
      >
        <p className="text-[11px] uppercase tracking-[0.32em] text-purple-300">Social</p>
        <p className="text-xl font-black leading-none text-white">Plus</p>
      </button>

      {/* Navigation dropdown */}
      {menuOpen && (
        <div className="absolute left-0 top-full mt-2 w-56 rounded-2xl border border-white/[0.08] bg-[#0e0e1a]/95 backdrop-blur-xl shadow-2xl overflow-hidden z-[100]">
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
                  {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-400" />}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <style jsx>{`
        .spg-earth {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-image: url('/earth-texture.jpg');
          background-size: 200% 200%;
          background-repeat: repeat-x;
          box-shadow:
            inset -6px -4px 12px rgba(0, 0, 0, 0.7),
            inset 4px 3px 8px rgba(100, 180, 255, 0.15);
        }
        /* Purple/blue tint to match the dark theme */
        .spg-tint {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 30%,
            rgba(139, 92, 246, 0.15) 0%,
            rgba(30, 20, 80, 0.25) 50%,
            rgba(10, 5, 40, 0.35) 100%
          );
          mix-blend-mode: color;
          pointer-events: none;
        }
        .spg-atmo {
          position: absolute;
          inset: -5px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 28%,
            rgba(139, 92, 246, 0.12) 0%,
            rgba(34, 211, 238, 0.06) 35%,
            transparent 65%
          );
          box-shadow:
            0 0 14px 3px rgba(139, 92, 246, 0.2),
            0 0 28px 6px rgba(34, 211, 238, 0.08);
          pointer-events: none;
        }
        .spg-shine {
          position: absolute;
          top: 4%;
          left: 8%;
          width: 44%;
          height: 44%;
          border-radius: 50%;
          background: radial-gradient(circle,
            rgba(255, 255, 255, 0.25) 0%,
            rgba(255, 255, 255, 0.06) 45%,
            transparent 70%
          );
          pointer-events: none;
        }
        .spg-sp {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 1.5px;
          color: white;
          text-shadow:
            0 0 8px rgba(139, 92, 246, 0.9),
            0 0 16px rgba(34, 211, 238, 0.5),
            0 1px 3px rgba(0, 0, 0, 0.8);
          pointer-events: none;
          z-index: 2;
        }
        @keyframes spg-ring {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
