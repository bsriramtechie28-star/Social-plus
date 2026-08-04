"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function SocialPlusHomeBadge() {
  const pathname = usePathname();
  const hideBadge =
    pathname === "/" ||
    pathname?.startsWith("/portfolio") ||
    pathname?.startsWith("/3d-view/knowledge") ||
    pathname === "/dashboard";

  if (hideBadge) {
    return null;
  }

  return <SocialPlusHomeBadgeInner />;
}

function SocialPlusHomeBadgeInner() {
  const [bgX, setBgX] = useState(50);
  const animRef = useRef<number>(0);

  useEffect(() => {
    let last = performance.now();

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setBgX((prev) => (prev + dt * 0.003) % 100);
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <Link
      href="/dashboard"
      aria-label="Go to Social Plus home"
      className="group fixed left-3 top-3 z-[90] inline-flex"
      style={{
        left: "max(0.75rem, env(safe-area-inset-left))",
        top: "max(0.75rem, env(safe-area-inset-top))",
      }}
    >
      <span className="sp-hover-surface relative inline-flex h-11 w-11 items-center justify-center rounded-full shadow-[0_14px_32px_rgba(22,78,99,0.22)]">
        <span className="absolute inset-[-3px] rounded-full border-[1.5px] border-cyan-300/35" />
        <span className="absolute inset-[-3px] rounded-full border-[1.5px] border-transparent border-t-cyan-300/65 border-r-violet-400/45 animate-[sp-home-ring_8s_linear_infinite]" />
        <span className="relative block h-full w-full overflow-hidden rounded-full bg-[#060914]">
          <span
            className="sp-home-earth"
            style={{
              backgroundPositionX: `${bgX}%`,
              backgroundPositionY: "32%",
            }}
          />
          <span className="sp-home-tint" />
          <span className="sp-home-atmo" />
          <span className="sp-home-shine" />
        </span>
      </span>
      <span className="sp-hover-tooltip hidden sm:inline-flex">
        <span className="sp-home-tooltip-text">SPlus</span>
      </span>

      <style jsx>{`
        .sp-home-earth {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          background-image: url('/earth-texture.jpg');
          background-size: 200% 200%;
          background-repeat: repeat-x;
          box-shadow:
            inset -6px -4px 12px rgba(0, 0, 0, 0.7),
            inset 4px 3px 8px rgba(100, 180, 255, 0.15);
        }

        .sp-home-tint {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          background: radial-gradient(circle at 35% 30%,
            rgba(139, 92, 246, 0.14) 0%,
            rgba(30, 20, 80, 0.24) 50%,
            rgba(10, 5, 40, 0.35) 100%
          );
          mix-blend-mode: color;
        }

        .sp-home-atmo {
          position: absolute;
          inset: -5px;
          border-radius: 9999px;
          background: radial-gradient(circle at 30% 28%,
            rgba(139, 92, 246, 0.12) 0%,
            rgba(34, 211, 238, 0.06) 35%,
            transparent 65%
          );
          box-shadow:
            0 0 14px 3px rgba(139, 92, 246, 0.2),
            0 0 28px 6px rgba(34, 211, 238, 0.08);
        }

        .sp-home-shine {
          position: absolute;
          top: 4%;
          left: 8%;
          width: 44%;
          height: 44%;
          border-radius: 9999px;
          background: radial-gradient(circle,
            rgba(255, 255, 255, 0.25) 0%,
            rgba(255, 255, 255, 0.06) 45%,
            transparent 70%
          );
        }

        .sp-home-tooltip-text {
          position: relative;
          padding: 0.38rem 0.68rem;
          font-size: 0.64rem;
          font-weight: 500;
          letter-spacing: 0.1em;
          color: rgba(232, 244, 255, 0.94);
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.32);
        }

        @keyframes sp-home-ring {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </Link>
  );
}
