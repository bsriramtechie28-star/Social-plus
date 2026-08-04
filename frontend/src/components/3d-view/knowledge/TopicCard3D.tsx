"use client";

import { type MouseEvent, useRef, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import type { TopicDetail, CourseLevel } from "@/lib/knowledge-sector-details";

type CoverTheme = {
  start: string;
  mid: string;
  end: string;
  glow: string;
  shadow: string;
  beam: string;
};

const LEVEL_STYLES: Record<CourseLevel, string> = {
  Beginner: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  Intermediate: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  Advanced: "border-rose-400/40 bg-rose-400/10 text-rose-300",
};

const TOPIC_THEMES: CoverTheme[] = [
  { start: "#61b5ff", mid: "#4870ff", end: "#0e1530", glow: "rgba(117,206,255,0.7)", shadow: "0 40px 80px rgba(41,78,255,0.35)", beam: "rgba(180,220,255,0.28)" },
  { start: "#1dd4bf", mid: "#0f8bd8", end: "#081a30", glow: "rgba(73,223,210,0.7)", shadow: "0 40px 80px rgba(15,139,216,0.32)", beam: "rgba(180,255,249,0.24)" },
  { start: "#a78bfa", mid: "#6d28d9", end: "#130e28", glow: "rgba(178,122,255,0.7)", shadow: "0 40px 80px rgba(109,40,217,0.32)", beam: "rgba(220,200,255,0.24)" },
  { start: "#5fe38c", mid: "#16a34a", end: "#061a0f", glow: "rgba(124,255,171,0.7)", shadow: "0 40px 80px rgba(22,163,74,0.3)", beam: "rgba(180,255,210,0.22)" },
  { start: "#fbbf24", mid: "#d97706", end: "#1c1003", glow: "rgba(251,191,36,0.65)", shadow: "0 40px 80px rgba(217,119,6,0.30)", beam: "rgba(255,235,160,0.22)" },
  { start: "#fb923c", mid: "#c2410c", end: "#1a0a04", glow: "rgba(251,146,60,0.65)", shadow: "0 40px 80px rgba(194,65,12,0.30)", beam: "rgba(255,210,170,0.22)" },
  { start: "#34d399", mid: "#059669", end: "#031a12", glow: "rgba(52,211,153,0.65)", shadow: "0 40px 80px rgba(5,150,105,0.28)", beam: "rgba(160,255,220,0.22)" },
  { start: "#f472b6", mid: "#be185d", end: "#1a0512", glow: "rgba(244,114,182,0.65)", shadow: "0 40px 80px rgba(190,24,93,0.28)", beam: "rgba(255,200,225,0.22)" },
  { start: "#818cf8", mid: "#4338ca", end: "#0c0e28", glow: "rgba(129,140,248,0.65)", shadow: "0 40px 80px rgba(67,56,202,0.28)", beam: "rgba(200,210,255,0.22)" },
  { start: "#67e8f9", mid: "#0891b2", end: "#041820", glow: "rgba(103,232,249,0.65)", shadow: "0 40px 80px rgba(8,145,178,0.28)", beam: "rgba(180,248,255,0.22)" },
  { start: "#86efac", mid: "#15803d", end: "#041208", glow: "rgba(134,239,172,0.65)", shadow: "0 40px 80px rgba(21,128,61,0.28)", beam: "rgba(190,255,210,0.22)" },
  { start: "#7dd3fc", mid: "#1d4ed8", end: "#060d25", glow: "rgba(125,211,252,0.65)", shadow: "0 40px 80px rgba(29,78,216,0.28)", beam: "rgba(180,220,255,0.22)" },
  { start: "#fde68a", mid: "#b45309", end: "#1c1002", glow: "rgba(253,230,138,0.65)", shadow: "0 40px 80px rgba(180,83,9,0.28)", beam: "rgba(255,240,190,0.22)" },
  { start: "#6ee7b7", mid: "#047857", end: "#021510", glow: "rgba(110,231,183,0.65)", shadow: "0 40px 80px rgba(4,120,87,0.28)", beam: "rgba(170,255,225,0.22)" },
];

const SPRING = { stiffness: 260, damping: 20, mass: 0.6 };

export default function TopicCard3D({
  topic,
  index,
  delay = 0,
  expanded = false,
  onToggle,
}: {
  topic: TopicDetail;
  index: number;
  delay?: number;
  expanded?: boolean;
  onToggle?: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  const theme = TOPIC_THEMES[index % TOPIC_THEMES.length];

  // Spring values for buttery tilt
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const glowX = useSpring(50, { stiffness: 120, damping: 18 });
  const glowY = useSpring(50, { stiffness: 120, damping: 18 });
  const scale = useSpring(1, { stiffness: 300, damping: 22 });
  const translateY = useSpring(0, SPRING);

  // Icon parallax (floats deeper = moves more)
  const iconX = useTransform(rotateY, [-14, 14], [-22, 22]);
  const iconY = useTransform(rotateX, [-14, 14], [18, -18]);
  const iconScale = useSpring(1, { stiffness: 280, damping: 20 });

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 20);
    rotateX.set((0.5 - py) * 20);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };

  const handleEnter = () => {
    setHovered(true);
    scale.set(1.025);
    translateY.set(-10);
    iconScale.set(1.12);
  };

  const handleLeave = () => {
    setHovered(false);
    rotateX.set(0);
    rotateY.set(0);
    scale.set(1);
    translateY.set(0);
    iconScale.set(1);
  };

  const spotlightBg = useTransform(
    [glowX, glowY],
    ([x, y]) => `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.22) 0%, transparent 52%)`,
  );

  return (
    <motion.article
      ref={cardRef as React.RefObject<HTMLElement>}
      tabIndex={0}
      initial={{ opacity: 0, y: 50, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      onClick={() => onToggle?.()}
      className="relative cursor-pointer overflow-hidden rounded-[28px] border border-white/12 outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      style={{
        backgroundImage: `linear-gradient(148deg, ${theme.start} 0%, ${theme.mid} 50%, ${theme.end} 100%)`,
        rotateX,
        rotateY,
        scale,
        y: translateY,
        transformPerspective: 1200,
        transformStyle: "preserve-3d",
        boxShadow: hovered ? theme.shadow : "0 16px 48px rgba(2,6,18,0.42)",
        transition: "box-shadow 0.4s ease",
      }}
    >
      {/* Moving spotlight */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ background: spotlightBg, opacity: hovered ? 1 : 0, transition: "opacity 0.3s" }} />

      {/* Top highlight sheen */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_14%,rgba(255,255,255,0.20),transparent_34%)]" />

      {/* Orb glow top-right */}
      <motion.div
        className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full blur-3xl"
        style={{
          background: `radial-gradient(circle, ${theme.glow} 0%, transparent 68%)`,
          opacity: hovered ? 0.85 : 0.5,
          x: useTransform(rotateY, [-20, 20], [-16, 16]),
          y: useTransform(rotateX, [-20, 20], [16, -16]),
          transition: "opacity 0.5s",
        }}
      />

      {/* Orb glow bottom-left */}
      <motion.div
        className="pointer-events-none absolute -bottom-10 -left-10 h-44 w-44 rounded-full blur-3xl opacity-40"
        style={{
          background: `radial-gradient(circle, ${theme.glow} 0%, transparent 72%)`,
          x: useTransform(rotateY, [-20, 20], [12, -12]),
          y: useTransform(rotateX, [-20, 20], [-12, 12]),
        }}
      />

      {/* Diagonal beam */}
      <div
        className="pointer-events-none absolute left-[-20%] top-[35%] h-20 w-[140%] rotate-[-10deg] blur-2xl opacity-40"
        style={{ background: `linear-gradient(90deg, transparent, ${theme.beam}, transparent)` }}
      />

      {/* Card content — pushed to Z+1 plane */}
      <div className="relative z-10 p-5 sm:p-6" style={{ transform: "translateZ(1px)" }}>

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Icon — floats at deeper Z with parallax */}
            <motion.span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-white/20 bg-white/12 text-2xl backdrop-blur-sm"
              style={{
                x: iconX,
                y: iconY,
                scale: iconScale,
                translateZ: "30px",
              }}
            >
              {topic.icon}
            </motion.span>

            <motion.div style={{ translateZ: "20px" }}>
              <h3 className="text-lg font-semibold leading-tight text-white sm:text-xl">{topic.name}</h3>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white/55">
                {topic.courses.length} courses · {topic.skills.length} skills
              </p>
            </motion.div>
          </div>

          {/* Expand button */}
          <motion.div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/12 text-white/80 text-lg font-bold backdrop-blur-sm"
            animate={{ rotate: expanded ? 45 : 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
          >
            +
          </motion.div>
        </div>

        {/* Description */}
        <motion.p className="mt-3 text-sm leading-6 text-white/72" style={{ translateZ: "8px" }}>
          {topic.description}
        </motion.p>

        {/* Career pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {topic.careers.slice(0, 3).map((c) => (
            <span key={c} className="rounded-full border border-white/18 bg-white/10 px-3 py-1 text-xs text-white/85 backdrop-blur-sm">
              {c}
            </span>
          ))}
        </div>

        {/* ── EXPANDED ── */}
        <motion.div
          initial={false}
          animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div className="mt-5 space-y-5 border-t border-white/14 pt-5">

            {/* Courses */}
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">Courses to Master</p>
              <div className="space-y-2">
                {topic.courses.map((course, ci) => (
                  <motion.div
                    key={course.name}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: ci * 0.06, duration: 0.35, ease: "easeOut" }}
                    className="rounded-2xl border border-white/12 bg-white/[0.07] p-3 backdrop-blur-sm hover:bg-white/[0.13] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">{course.name}</p>
                      <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${LEVEL_STYLES[course.level]}`}>
                        {course.level}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-white/62">{course.description}</p>
                    <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white/40">⏱ {course.duration}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">Key Skills</p>
              <div className="flex flex-wrap gap-2">
                {topic.skills.map((s) => (
                  <span key={s} className="rounded-full border border-white/18 bg-white/[0.08] px-3 py-1 text-xs text-white/78">{s}</span>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">Top Certifications</p>
              <div className="space-y-1.5">
                {topic.certifications.map((cert) => (
                  <div key={cert} className="flex items-center gap-2 text-xs text-white/72">
                    <span className="text-amber-300">🏅</span>{cert}
                  </div>
                ))}
              </div>
            </div>

            {/* Career paths */}
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">Career Paths</p>
              <div className="flex flex-wrap gap-2">
                {topic.careers.map((c) => (
                  <span key={c} className="rounded-full border border-white/18 bg-white/[0.08] px-3 py-1 text-xs text-white/78">🎯 {c}</span>
                ))}
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </motion.article>
  );
}
