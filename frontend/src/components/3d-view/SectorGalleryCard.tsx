"use client";

import { type CSSProperties, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Sparkles, TrendingUp } from "lucide-react";
import type { CareerSector } from "@/lib/career-sectors";

type HoverState = {
  rotateX: number;
  rotateY: number;
  glowX: number;
  glowY: number;
  active: boolean;
};

const DEFAULT_HOVER: HoverState = {
  rotateX: 0,
  rotateY: 0,
  glowX: 50,
  glowY: 50,
  active: false,
};

const PACK_THEMES: Record<
  CareerSector["pack"],
  {
    shell: string;
    overlay: string;
    badge: string;
    glow: string;
  }
> = {
  software: {
    shell: "from-cyan-400 via-sky-500 to-indigo-600",
    overlay: "from-cyan-300/75 via-sky-500/72 to-indigo-950/90",
    badge: "border-cyan-100/40 bg-cyan-50/16 text-cyan-50",
    glow: "0 24px 70px rgba(56, 189, 248, 0.28)",
  },
  aiData: {
    shell: "from-fuchsia-400 via-violet-500 to-indigo-700",
    overlay: "from-fuchsia-300/76 via-violet-500/72 to-indigo-950/90",
    badge: "border-fuchsia-100/40 bg-fuchsia-50/16 text-fuchsia-50",
    glow: "0 24px 70px rgba(192, 132, 252, 0.28)",
  },
  web: {
    shell: "from-emerald-400 via-teal-500 to-cyan-700",
    overlay: "from-emerald-300/76 via-teal-500/72 to-cyan-950/90",
    badge: "border-emerald-100/40 bg-emerald-50/16 text-emerald-50",
    glow: "0 24px 70px rgba(45, 212, 191, 0.26)",
  },
  mobile: {
    shell: "from-pink-400 via-rose-500 to-orange-500",
    overlay: "from-pink-300/76 via-rose-500/72 to-orange-950/90",
    badge: "border-pink-100/40 bg-pink-50/16 text-pink-50",
    glow: "0 24px 70px rgba(251, 113, 133, 0.28)",
  },
  cloud: {
    shell: "from-blue-400 via-sky-500 to-cyan-700",
    overlay: "from-blue-300/76 via-sky-500/72 to-cyan-950/90",
    badge: "border-blue-100/40 bg-blue-50/16 text-blue-50",
    glow: "0 24px 70px rgba(59, 130, 246, 0.28)",
  },
  security: {
    shell: "from-slate-400 via-slate-600 to-fuchsia-700",
    overlay: "from-slate-300/76 via-slate-700/76 to-fuchsia-950/92",
    badge: "border-slate-100/40 bg-slate-50/16 text-slate-50",
    glow: "0 24px 70px rgba(148, 163, 184, 0.26)",
  },
  blockchain: {
    shell: "from-amber-300 via-orange-500 to-rose-600",
    overlay: "from-amber-200/76 via-orange-500/72 to-rose-950/90",
    badge: "border-amber-100/40 bg-amber-50/16 text-amber-50",
    glow: "0 24px 70px rgba(249, 115, 22, 0.26)",
  },
  game: {
    shell: "from-lime-300 via-emerald-500 to-teal-700",
    overlay: "from-lime-200/76 via-emerald-500/72 to-teal-950/90",
    badge: "border-lime-100/40 bg-lime-50/16 text-lime-50",
    glow: "0 24px 70px rgba(132, 204, 22, 0.24)",
  },
  business: {
    shell: "from-amber-300 via-yellow-500 to-orange-600",
    overlay: "from-amber-200/76 via-yellow-400/72 to-orange-950/90",
    badge: "border-amber-100/40 bg-amber-50/16 text-amber-50",
    glow: "0 24px 70px rgba(234, 179, 8, 0.25)",
  },
  design: {
    shell: "from-pink-300 via-fuchsia-500 to-purple-700",
    overlay: "from-pink-200/78 via-fuchsia-500/74 to-purple-950/92",
    badge: "border-pink-100/40 bg-pink-50/16 text-pink-50",
    glow: "0 24px 70px rgba(236, 72, 153, 0.26)",
  },
  people: {
    shell: "from-violet-300 via-indigo-500 to-purple-700",
    overlay: "from-violet-200/78 via-indigo-500/74 to-purple-950/92",
    badge: "border-violet-100/40 bg-violet-50/16 text-violet-50",
    glow: "0 24px 70px rgba(139, 92, 246, 0.26)",
  },
  health: {
    shell: "from-emerald-300 via-green-500 to-teal-700",
    overlay: "from-emerald-200/78 via-green-500/74 to-teal-950/92",
    badge: "border-emerald-100/40 bg-emerald-50/16 text-emerald-50",
    glow: "0 24px 70px rgba(16, 185, 129, 0.25)",
  },
  stem: {
    shell: "from-blue-300 via-indigo-500 to-violet-700",
    overlay: "from-blue-200/78 via-indigo-500/74 to-violet-950/92",
    badge: "border-blue-100/40 bg-blue-50/16 text-blue-50",
    glow: "0 24px 70px rgba(99, 102, 241, 0.26)",
  },
  law: {
    shell: "from-slate-300 via-zinc-500 to-stone-700",
    overlay: "from-slate-200/78 via-zinc-600/74 to-stone-950/92",
    badge: "border-slate-100/40 bg-slate-50/16 text-slate-50",
    glow: "0 24px 70px rgba(113, 113, 122, 0.24)",
  },
  literature: {
    shell: "from-rose-300 via-orange-400 to-amber-600",
    overlay: "from-rose-200/78 via-orange-400/74 to-amber-950/92",
    badge: "border-rose-100/40 bg-rose-50/16 text-rose-50",
    glow: "0 24px 70px rgba(251, 113, 133, 0.22)",
  },
  music: {
    shell: "from-fuchsia-300 via-pink-500 to-red-600",
    overlay: "from-fuchsia-200/78 via-pink-500/74 to-red-950/92",
    badge: "border-fuchsia-100/40 bg-fuchsia-50/16 text-fuchsia-50",
    glow: "0 24px 70px rgba(244, 63, 94, 0.24)",
  },
  photography: {
    shell: "from-orange-300 via-amber-500 to-red-600",
    overlay: "from-orange-200/78 via-amber-500/74 to-red-950/92",
    badge: "border-orange-100/40 bg-orange-50/16 text-orange-50",
    glow: "0 24px 70px rgba(249, 115, 22, 0.24)",
  },
  travel: {
    shell: "from-cyan-300 via-teal-500 to-emerald-700",
    overlay: "from-cyan-200/78 via-teal-500/74 to-emerald-950/92",
    badge: "border-cyan-100/40 bg-cyan-50/16 text-cyan-50",
    glow: "0 24px 70px rgba(6, 182, 212, 0.24)",
  },
  product: {
    shell: "from-violet-300 via-purple-500 to-fuchsia-700",
    overlay: "from-violet-200/78 via-purple-500/74 to-fuchsia-950/92",
    badge: "border-violet-100/40 bg-violet-50/16 text-violet-50",
    glow: "0 24px 70px rgba(168, 85, 247, 0.25)",
  },
};

export default function SectorGalleryCard({ sector }: { sector: CareerSector }) {
  const [hover, setHover] = useState<HoverState>(DEFAULT_HOVER);
  const theme = PACK_THEMES[sector.pack];

  const handleMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    const rotateY = ((event.clientX - rect.left) / rect.width - 0.5) * 14;
    const rotateX = (0.5 - (event.clientY - rect.top) / rect.height) * 14;

    setHover({
      rotateX,
      rotateY,
      glowX: px,
      glowY: py,
      active: true,
    });
  };

  const resetHover = () => setHover(DEFAULT_HOVER);

  const tiltStyle: CSSProperties = {
    transform: hover.active
      ? `perspective(1400px) rotateX(${hover.rotateX}deg) rotateY(${hover.rotateY}deg) translateY(-10px) scale(1.012)`
      : "perspective(1400px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)",
    boxShadow: hover.active ? theme.glow : "0 14px 36px rgba(2, 6, 18, 0.32)",
  };

  const sheenStyle: CSSProperties = {
    background: `radial-gradient(circle at ${hover.glowX}% ${hover.glowY}%, rgba(255,255,255,0.26), transparent 42%)`,
  };

  const imageStyle: CSSProperties = {
    transform: hover.active
      ? `scale(1.08) translate3d(${hover.rotateY * 0.65}px, ${-hover.rotateX * 0.65}px, 0px)`
      : "scale(1) translate3d(0px, 0px, 0px)",
  };

  return (
    <div className="group [perspective:1400px]">
      <Link
        href={`/3d-view/${sector.slug}`}
        onMouseMove={handleMove}
        onMouseLeave={resetHover}
        onBlur={resetHover}
        onFocus={() => setHover((state) => ({ ...state, active: true }))}
        className="block outline-none"
      >
        <article
          style={tiltStyle}
          className={`relative min-h-[270px] overflow-hidden rounded-[32px] border border-white/12 bg-gradient-to-br ${theme.shell} p-[1px] [transform-style:preserve-3d] transition-[transform,box-shadow] duration-200 ease-out`}
        >
          <div className="relative flex h-full min-h-[268px] flex-col justify-between overflow-hidden rounded-[31px] bg-[#09111f] [transform-style:preserve-3d]">
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={sector.image}
                alt={sector.name}
                style={imageStyle}
                className="h-full w-full object-cover saturate-[0.82] contrast-125 transition-transform duration-200 ease-out"
              />
              <div className={`absolute inset-0 bg-gradient-to-br ${theme.overlay} opacity-95 mix-blend-multiply`} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/12 to-transparent" />
              <div className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100" style={sheenStyle} />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            </div>

            <div className="relative z-10 flex items-start justify-between gap-3 p-5">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.18em] ${theme.badge}`}>
                <Sparkles size={12} />
                {sector.name}
              </span>
              <div className="rounded-full border border-white/12 bg-white/10 p-2 text-white/90 backdrop-blur-md transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1">
                <ArrowUpRight size={16} />
              </div>
            </div>

            <div className="relative z-10 px-5 pb-5">
              <div className="max-w-[92%] [transform:translateZ(44px)] transition-transform duration-200">
                <h2 className="text-3xl font-semibold tracking-tight text-white">{sector.name}</h2>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/85">{sector.tagline}</p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 [transform:translateZ(28px)]">
                {sector.careers.slice(0, 2).map((career) => (
                  <span
                    key={career}
                    className="rounded-full border border-white/12 bg-black/20 px-3 py-1.5 text-xs text-white/92 backdrop-blur-md"
                  >
                    {career}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 [transform:translateZ(36px)]">
                <div className="flex items-center gap-2 text-sm text-white/90">
                  <BookOpen size={14} />
                  {sector.subjects.length} subjects
                </div>
                <div className="flex items-center gap-2 text-sm text-white/90">
                  <TrendingUp size={14} />
                  Full roadmap
                </div>
              </div>
            </div>
          </div>
        </article>
      </Link>
    </div>
  );
}
