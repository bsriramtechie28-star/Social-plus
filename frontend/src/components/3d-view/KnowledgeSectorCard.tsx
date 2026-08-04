"use client";

import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useSpring, useTransform, useMotionValue } from "framer-motion";
import {
  Banknote,
  BriefcaseBusiness,
  Building2,
  Cog,
  Factory,
  FlaskConical,
  Gamepad2,
  Globe,
  GraduationCap,
  Hammer,
  Handshake,
  HeartPulse,
  Hotel,
  Landmark,
  Laptop,
  Medal,
  Palette,
  Pill,
  Rocket,
  Satellite,
  Scale,
  Shield,
  ShoppingCart,
  Sparkles,
  Stethoscope,
  Tv,
  Users,
  Wheat,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { KnowledgeSector, KnowledgeSectorCategory } from "@/lib/knowledge-sectors";

type CoverTheme = {
  start: string;
  mid: string;
  end: string;
  highlight: string;
  glow: string;
  beam: string;
  shadow: string;
};

const ICON_MAP: Record<string, LucideIcon> = {
  laptop: Laptop,
  satellite: Satellite,
  wrench: Wrench,
  "heart-pulse": HeartPulse,
  pill: Pill,
  stethoscope: Stethoscope,
  banknote: Banknote,
  shield: Shield,
  "building-2": Building2,
  "briefcase-business": BriefcaseBusiness,
  "graduation-cap": GraduationCap,
  cog: Cog,
  hammer: Hammer,
  zap: Zap,
  factory: Factory,
  rocket: Rocket,
  wheat: Wheat,
  globe: Globe,
  tv: Tv,
  palette: Palette,
  "gamepad-2": Gamepad2,
  landmark: Landmark,
  handshake: Handshake,
  scale: Scale,
  hotel: Hotel,
  "shopping-cart": ShoppingCart,
  "flask-conical": FlaskConical,
  users: Users,
  medal: Medal,
  sparkles: Sparkles,
};

const CATEGORY_THEMES: Record<KnowledgeSectorCategory, CoverTheme[]> = {
  technology: [
    {
      start: "#61b5ff",
      mid: "#4870ff",
      end: "#111a3d",
      highlight: "#9be3ff",
      glow: "rgba(117, 206, 255, 0.72)",
      beam: "rgba(212, 242, 255, 0.42)",
      shadow: "0 34px 90px rgba(41, 78, 255, 0.28)",
    },
    {
      start: "#1dd4bf",
      mid: "#0f8bd8",
      end: "#10213d",
      highlight: "#89f5e3",
      glow: "rgba(73, 223, 210, 0.7)",
      beam: "rgba(201, 255, 249, 0.38)",
      shadow: "0 34px 90px rgba(15, 139, 216, 0.28)",
    },
    {
      start: "#8b5cf6",
      mid: "#4f46e5",
      end: "#171733",
      highlight: "#c7b6ff",
      glow: "rgba(178, 122, 255, 0.72)",
      beam: "rgba(233, 219, 255, 0.38)",
      shadow: "0 34px 90px rgba(99, 102, 241, 0.26)",
    },
  ],
  health: [
    {
      start: "#5fe38c",
      mid: "#16a34a",
      end: "#08261a",
      highlight: "#aaffbf",
      glow: "rgba(124, 255, 171, 0.72)",
      beam: "rgba(220, 255, 229, 0.34)",
      shadow: "0 34px 90px rgba(22, 163, 74, 0.26)",
    },
    {
      start: "#38d39f",
      mid: "#0f766e",
      end: "#081f22",
      highlight: "#8cf4da",
      glow: "rgba(85, 245, 211, 0.68)",
      beam: "rgba(214, 255, 249, 0.34)",
      shadow: "0 34px 90px rgba(13, 148, 136, 0.25)",
    },
    {
      start: "#fb7185",
      mid: "#f43f5e",
      end: "#30111d",
      highlight: "#ffc1cf",
      glow: "rgba(255, 144, 171, 0.68)",
      beam: "rgba(255, 228, 235, 0.36)",
      shadow: "0 34px 90px rgba(244, 63, 94, 0.23)",
    },
  ],
  business: [
    {
      start: "#f7d154",
      mid: "#f59e0b",
      end: "#3d1f0f",
      highlight: "#ffe189",
      glow: "rgba(255, 203, 101, 0.7)",
      beam: "rgba(255, 240, 202, 0.34)",
      shadow: "0 34px 90px rgba(245, 158, 11, 0.24)",
    },
    {
      start: "#fb923c",
      mid: "#ea580c",
      end: "#3a150d",
      highlight: "#ffc89b",
      glow: "rgba(255, 164, 109, 0.68)",
      beam: "rgba(255, 231, 214, 0.32)",
      shadow: "0 34px 90px rgba(234, 88, 12, 0.24)",
    },
    {
      start: "#eab308",
      mid: "#ca8a04",
      end: "#35260a",
      highlight: "#ffe581",
      glow: "rgba(255, 219, 104, 0.66)",
      beam: "rgba(255, 244, 209, 0.3)",
      shadow: "0 34px 90px rgba(202, 138, 4, 0.23)",
    },
  ],
  creative: [
    {
      start: "#ff5ea9",
      mid: "#ec4899",
      end: "#411433",
      highlight: "#ffc2df",
      glow: "rgba(255, 134, 200, 0.72)",
      beam: "rgba(255, 225, 241, 0.36)",
      shadow: "0 34px 90px rgba(236, 72, 153, 0.24)",
    },
    {
      start: "#a78bfa",
      mid: "#8b5cf6",
      end: "#29183b",
      highlight: "#d8c9ff",
      glow: "rgba(198, 166, 255, 0.7)",
      beam: "rgba(239, 230, 255, 0.35)",
      shadow: "0 34px 90px rgba(139, 92, 246, 0.25)",
    },
    {
      start: "#fb7185",
      mid: "#f97316",
      end: "#341419",
      highlight: "#ffd0a8",
      glow: "rgba(255, 155, 122, 0.7)",
      beam: "rgba(255, 226, 214, 0.34)",
      shadow: "0 34px 90px rgba(249, 115, 22, 0.24)",
    },
  ],
  stem: [
    {
      start: "#34d399",
      mid: "#10b981",
      end: "#0b3023",
      highlight: "#99ffd1",
      glow: "rgba(117, 255, 191, 0.68)",
      beam: "rgba(225, 255, 239, 0.32)",
      shadow: "0 34px 90px rgba(16, 185, 129, 0.24)",
    },
    {
      start: "#60a5fa",
      mid: "#2563eb",
      end: "#111f40",
      highlight: "#b7d6ff",
      glow: "rgba(123, 180, 255, 0.66)",
      beam: "rgba(225, 237, 255, 0.32)",
      shadow: "0 34px 90px rgba(37, 99, 235, 0.24)",
    },
    {
      start: "#f59e0b",
      mid: "#fb7185",
      end: "#34151a",
      highlight: "#ffd1a4",
      glow: "rgba(255, 181, 117, 0.68)",
      beam: "rgba(255, 231, 214, 0.32)",
      shadow: "0 34px 90px rgba(251, 113, 133, 0.22)",
    },
  ],
  social: [
    {
      start: "#67e8f9",
      mid: "#0ea5e9",
      end: "#10253b",
      highlight: "#b3f6ff",
      glow: "rgba(123, 239, 255, 0.66)",
      beam: "rgba(226, 251, 255, 0.33)",
      shadow: "0 34px 90px rgba(14, 165, 233, 0.22)",
    },
    {
      start: "#86efac",
      mid: "#22c55e",
      end: "#10291b",
      highlight: "#c4ffd8",
      glow: "rgba(135, 255, 164, 0.66)",
      beam: "rgba(233, 255, 238, 0.3)",
      shadow: "0 34px 90px rgba(34, 197, 94, 0.22)",
    },
    {
      start: "#fde047",
      mid: "#f59e0b",
      end: "#37210f",
      highlight: "#fff0a5",
      glow: "rgba(255, 220, 129, 0.66)",
      beam: "rgba(255, 243, 214, 0.32)",
      shadow: "0 34px 90px rgba(245, 158, 11, 0.22)",
    },
  ],
};

function hashSlug(slug: string) {
  return Array.from(slug).reduce((total, char) => total + char.charCodeAt(0), 0);
}

function pickTheme(sector: KnowledgeSector): CoverTheme {
  const themes = CATEGORY_THEMES[sector.category];
  return themes[hashSlug(sector.slug) % themes.length];
}

const SPRING_TILT = { stiffness: 280, damping: 22, mass: 0.55 };
const SPRING_SLOW = { stiffness: 100, damping: 20 };

export default function KnowledgeSectorCard({ sector }: { sector: KnowledgeSector }) {
  const [previewActive, setPreviewActive] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Spring-driven tilt
  const rotateX = useSpring(0, SPRING_TILT);
  const rotateY = useSpring(0, SPRING_TILT);
  const scale    = useSpring(1, { stiffness: 320, damping: 24 });
  const translateY = useSpring(0, SPRING_TILT);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glowXS = useSpring(glowX, SPRING_SLOW);
  const glowYS = useSpring(glowY, SPRING_SLOW);

  // Icon floats deeper — parallax off rotateY/X
  const iconX = useTransform(rotateY, [-12, 12], [-18, 18]);
  const iconY = useTransform(rotateX, [-12, 12], [14, -14]);

  const theme = pickTheme(sector);
  const Icon = ICON_MAP[sector.icon] ?? Sparkles;
  const hasPoster = Boolean(sector.previewPoster);
  const hasCoverMedia = Boolean(sector.previewPoster || sector.previewVideo);
  const currentVideoSrc = sector.previewVideo;
  const previewStartTime = sector.previewStartTime ?? 0;
  const showVideoAsCover = Boolean(currentVideoSrc && !hasPoster);
  const mediaActive = previewActive || showVideoAsCover;
  const fallbackVisible = !hasCoverMedia || (showVideoAsCover && !videoReady);
  const shouldUseVideoAudio =
    sector.slug === "information-technology" ||
    sector.slug === "telecommunications" ||
    sector.slug === "hardware-electronics" ||
    sector.slug === "healthcare-medicine" ||
    sector.slug === "pharmaceuticals-biotech" ||
    sector.slug === "health-technology" ||
    sector.slug === "finance-banking" ||
    sector.slug === "insurance" ||
    sector.slug === "real-estate" ||
    sector.slug === "consulting-services" ||
    sector.slug === "education-training" ||
    sector.slug === "engineering" ||
    sector.slug === "construction" ||
    sector.slug === "energy" ||
    sector.slug === "manufacturing-industry" ||
    sector.slug === "transportation-logistics" ||
    sector.slug === "agriculture-food" ||
    sector.slug === "environment-sustainability" ||
    sector.slug === "media-communications" ||
    sector.slug === "creative-arts-design" ||
    sector.slug === "entertainment-gaming" ||
    sector.slug === "government-public-sector" ||
    sector.slug === "nonprofit-social-sector" ||
    sector.slug === "human-social-services" ||
    sector.slug === "legal-compliance" ||
    sector.slug === "hospitality-tourism" ||
    sector.slug === "retail-ecommerce" ||
    sector.slug === "science-research" ||
    sector.slug === "sports-fitness" ||
    sector.slug === "beauty-personal-care";

  const handleMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 18);
    rotateX.set((0.5 - py) * 18);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };

  const clearHoverTimer = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const stopPreview = () => {
    clearHoverTimer();
    setPreviewActive(false);

    const video = videoRef.current;
    if (!video || showVideoAsCover) {
      return;
    }

    video.pause();
    try {
      video.currentTime = 0;
    } catch {}
  };

  const resetHover = () => {
    rotateX.set(0);
    rotateY.set(0);
    scale.set(1);
    translateY.set(0);
    setIsHovered(false);
    stopPreview();
  };

  const startPreview = () => {
    if (!sector.previewVideo || previewActive) {
      return;
    }

    clearHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      setPreviewActive(true);
    }, 180);
  };

  useEffect(
    () => () => {
      clearHoverTimer();
    },
    [],
  );

  useEffect(() => {
    setVideoReady(false);
  }, [currentVideoSrc]);

  useEffect(() => {
    if (!mediaActive || !currentVideoSrc) {
      return;
    }

    const video = videoRef.current;
    if (!video) {
      return;
    }

    const playVideo = async () => {
      try {
        if (previewActive && hasPoster) {
          video.currentTime = 0;
        } else if (showVideoAsCover && previewStartTime > 0 && video.currentTime < previewStartTime) {
          video.currentTime = previewStartTime;
        }
        video.volume = 1;
        video.muted = !(shouldUseVideoAudio && previewActive);
        await video.play();
      } catch {
        if (shouldUseVideoAudio && previewActive) {
          try {
            video.muted = true;
            await video.play();
          } catch {}
        }
      }
    };

    playVideo();
  }, [currentVideoSrc, hasPoster, mediaActive, previewActive, previewStartTime, shouldUseVideoAudio, showVideoAsCover]);

  // Spotlight follows mouse via springs
  const spotlightBg = useTransform(
    [glowXS, glowYS] as const,
    ([x, y]: number[]) =>
      `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.28), transparent 46%)`,
  );

  // Orb/beam/icon driven by spring tilt
  const orbOneX = useTransform(rotateY, [-18, 18], [-16, 16]);
  const orbOneY = useTransform(rotateX, [-18, 18], [16, -16]);
  const orbTwoX = useTransform(rotateY, [-18, 18], [12, -12]);
  const orbTwoY = useTransform(rotateX, [-18, 18], [-12, 12]);
  const beamX   = useTransform(rotateY, [-18, 18], [-22, 22]);
  const beamY   = useTransform(rotateX, [-18, 18], [14, -14]);

  const cardBg: CSSProperties = {
    backgroundImage: `linear-gradient(138deg, ${theme.start} 0%, ${theme.mid} 52%, ${theme.end} 100%)`,
  };

  return (
    <Link href={`/3d-view/knowledge/${sector.slug}`} className="block">
    <motion.article
      tabIndex={0}
      onMouseMove={handleMove}
      onMouseEnter={() => {
        scale.set(1.025);
        translateY.set(-10);
        setIsHovered(true);
        startPreview();
      }}
      onMouseLeave={resetHover}
      onFocus={() => {
        scale.set(1.025);
        setIsHovered(true);
        startPreview();
      }}
      onBlur={resetHover}
      className="group relative h-[290px] overflow-hidden rounded-[34px] border border-white/12 outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-0 sm:h-[310px]"
      style={{
        ...cardBg,
        rotateX,
        rotateY,
        scale,
        y: translateY,
        transformPerspective: 1600,
        boxShadow: isHovered ? theme.shadow : "0 18px 54px rgba(2,6,18,0.34)",
        transition: "box-shadow 0.4s ease",
      }}
    >
      {sector.previewPoster && (
        <img
          src={sector.previewPoster}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
            previewActive ? "scale-[1.03] opacity-0" : "scale-100 opacity-100"
          }`}
        />
      )}

      {currentVideoSrc && (
        <video
          key={currentVideoSrc}
          ref={videoRef}
          onCanPlay={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
          onLoadedMetadata={() => {
            if (showVideoAsCover) {
              setVideoReady(true);
            }

            if (!showVideoAsCover || previewStartTime <= 0) {
              return;
            }

            const video = videoRef.current;
            if (!video) {
              return;
            }

            try {
              video.currentTime = previewStartTime;
            } catch {}
          }}
          muted
          loop
          playsInline
          preload="auto"
          poster={sector.previewPoster}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
            mediaActive && (hasPoster || videoReady) ? "scale-100 opacity-100" : "scale-105 opacity-0"
          }`}
        >
          <source src={currentVideoSrc} type="video/mp4" />
        </video>
      )}

      <div
        className={`absolute inset-0 ${
          hasCoverMedia
            ? shouldUseVideoAudio && previewActive
              ? "bg-[linear-gradient(180deg,rgba(0,0,0,0.02),rgba(0,0,0,0.02)_26%,rgba(5,8,20,0.08)_58%,rgba(4,8,20,0.24)_100%)]"
              : "bg-[linear-gradient(180deg,rgba(0,0,0,0.04),rgba(0,0,0,0.02)_24%,rgba(5,8,20,0.16)_54%,rgba(4,8,20,0.86)_100%)]"
            : "bg-[linear-gradient(180deg,rgba(255,255,255,0.14),rgba(255,255,255,0)_28%,rgba(5,8,20,0.12)_55%,rgba(5,8,20,0.76)_100%)]"
        }`}
      />
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          previewActive
            ? shouldUseVideoAudio
              ? "bg-[linear-gradient(180deg,rgba(0,0,0,0.06),rgba(0,0,0,0.04)_28%,rgba(4,8,20,0.08)_60%,rgba(4,8,20,0.18)_100%)] opacity-100"
              : "bg-[linear-gradient(180deg,rgba(0,0,0,0.16),rgba(0,0,0,0.08)_28%,rgba(4,8,20,0.12)_55%,rgba(4,8,20,0.84)_100%)] opacity-100"
            : "opacity-0"
        }`}
      />
      {fallbackVisible && <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(255,255,255,0.22),transparent_28%),radial-gradient(circle_at_82%_78%,rgba(255,255,255,0.08),transparent_34%)]" />}
      {/* Spring-driven spotlight */}
      {fallbackVisible && (
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: spotlightBg, opacity: isHovered ? 1 : 0, transition: "opacity 0.3s" }} />
      )}

      {/* Spring-driven orb 1 */}
      {fallbackVisible && (
        <motion.div
          className={`absolute -left-10 top-2 h-44 w-44 rounded-full blur-3xl ${previewActive ? "opacity-30" : "opacity-80"}`}
          style={{ background: `radial-gradient(circle, ${theme.glow} 0%, transparent 68%)`, x: orbOneX, y: orbOneY }}
        />
      )}
      {/* Spring-driven orb 2 */}
      {fallbackVisible && (
        <motion.div
          className={`absolute -right-12 bottom-[-8%] h-52 w-52 rounded-full blur-3xl ${previewActive ? "opacity-20" : "opacity-60"}`}
          style={{ background: `radial-gradient(circle, ${theme.glow} 0%, transparent 72%)`, x: orbTwoX, y: orbTwoY }}
        />
      )}
      {/* Spring-driven beam */}
      {fallbackVisible && (
        <motion.div
          className={`absolute left-[-18%] top-[44%] h-24 w-[135%] rotate-[-11deg] blur-2xl ${previewActive ? "opacity-20" : "opacity-60"}`}
          style={{ background: `linear-gradient(90deg, transparent, ${theme.beam}, transparent)`, x: beamX, y: beamY }}
        />
      )}

      {fallbackVisible && (
        <div
          className={`absolute right-[-4%] top-1/2 flex h-[78%] w-[48%] -translate-y-1/2 items-center justify-center transition-opacity duration-500 ${
            previewActive ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="absolute h-40 w-40 rounded-full border border-white/18 opacity-35 transition-transform duration-700 group-hover:scale-105 motion-safe:group-hover:animate-[spin_14s_linear_infinite]" />
          <div className="absolute h-24 w-24 rounded-full border border-white/12 opacity-30 transition-transform duration-700 motion-safe:group-hover:animate-[spin_9s_linear_infinite_reverse]" />
          <motion.div style={{ x: iconX, y: iconY }}>
            <Icon
              className="relative h-32 w-32 text-white/18 drop-shadow-[0_18px_40px_rgba(0,0,0,0.28)] sm:h-40 sm:w-40"
              strokeWidth={1.6}
            />
          </motion.div>
        </div>
      )}

      <div
        className={`absolute z-10 transition-all duration-500 ${
          shouldUseVideoAudio && previewActive
            ? "right-4 top-4 left-auto bottom-auto p-0 sm:right-5 sm:top-5"
            : "inset-x-0 bottom-0 p-5 sm:p-6"
        }`}
      >
        <div
          className={
            shouldUseVideoAudio && previewActive
              ? "rounded-full border border-white/18 bg-black/35 px-3 py-1.5 backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.28)]"
              : hasCoverMedia
                ? "max-w-[72%]"
                : "max-w-[74%]"
          }
        >
          <h2
            className={
              shouldUseVideoAudio && previewActive
                ? "text-[11px] font-semibold uppercase tracking-[0.18em] text-white/92 sm:text-xs"
                : "text-[clamp(1.8rem,2vw,2.45rem)] font-semibold leading-[1.02] text-white"
            }
          >
            {sector.title}
          </h2>
        </div>
      </div>
    </motion.article>
    </Link>
  );
}
