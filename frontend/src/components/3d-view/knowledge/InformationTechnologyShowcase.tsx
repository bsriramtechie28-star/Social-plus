"use client";

import { useMemo, useState, useRef, useEffect, type CSSProperties } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BarChart3,
  Binary,
  Blocks,
  Bot,
  BrainCircuit,
  Cable,
  ChevronDown,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileText,
  Funnel,
  Gamepad2,
  Globe,
  LifeBuoy,
  Lock,
  Monitor,
  MonitorCog,
  MonitorSmartphone,
  Orbit,
  ServerCog,
  ShieldCheck,
  Workflow,
  Wrench,
  X,
} from "lucide-react";
import type {
  KnowledgeSectorDetail,
  TopicDetail,
} from "@/lib/knowledge-sector-details";
import type { KnowledgeSector } from "@/lib/knowledge-sectors";

const SOFTWARE_ENGINEERING_HOVER_FRAMES = Array.from(
  { length: 6 },
  (_, i) => `/generated/software-engineering-boomerang-seq/frame-${String(i + 1).padStart(2, "0")}.png`,
);
const WEB_APP_HOVER_FRAMES = Array.from(
  { length: 10 },
  (_, i) => `/generated/web-app-development-boomerang-seq/frame-${String(i + 1).padStart(2, "0")}.png`,
);
const CYBERSECURITY_HOVER_FRAMES = Array.from(
  { length: 10 },
  (_, i) => `/generated/cybersecurity-boomerang-seq/frame-${String(i + 1).padStart(2, "0")}.png`,
);
const SOFTWARE_ENGINEERING_ASPECT_RATIO = 1536 / 1024;
const WEB_APP_ASPECT_RATIO = 1792 / 800;
const CYBERSECURITY_ASPECT_RATIO = 1120 / 1690;
const CLOUD_COMPUTING_ASPECT_RATIO = 1000 / 833;
const DATA_SCIENCE_ASPECT_RATIO = 1;
const AI_ML_ASPECT_RATIO = 750 / 410;
const BLOCKCHAIN_WEB3_ASPECT_RATIO = 2 / 3;
const IT_INFRASTRUCTURE_ASPECT_RATIO = 2 / 3;
const DEVOPS_SRE_ASPECT_RATIO = 1200 / 630;
const EMBEDDED_SYSTEMS_ASPECT_RATIO = 2 / 3;
const GAME_DEVELOPMENT_ASPECT_RATIO = 1;
const AR_VR_XR_ASPECT_RATIO = 16 / 9;
const DATABASE_ADMINISTRATION_ASPECT_RATIO = 1;
const TECHNICAL_SUPPORT_ASPECT_RATIO = 1;


type SceneKind =
  | "workspace"
  | "devices"
  | "security"
  | "cloud"
  | "analytics"
  | "ai"
  | "blockchain"
  | "network"
  | "devops"
  | "embedded"
  | "game"
  | "xr"
  | "database"
  | "support";

type ArtPalette = {
  paper: string;
  skyLeft: string;
  skyRight: string;
  groundLeft: string;
  groundRight: string;
  accent: string;
  accentSoft: string;
  accentAlt: string;
  line: string;
  ink: string;
  shadow: string;
};

type TopicArtDirection = {
  eyebrow: string;
  scene: SceneKind;
  icon: LucideIcon;
  palette: ArtPalette;
};

type NormalizedTopic = Omit<TopicDetail, "courses" | "skills" | "certifications" | "careers"> & {
  courses: TopicDetail["courses"];
  skills: string[];
  certifications: string[];
  careers: string[];
};

const TOPIC_ART_DIRECTION: Record<string, TopicArtDirection> = {
  "software-development": {
    eyebrow: "Builder Track",
    scene: "workspace",
    icon: Code2,
    palette: {
      paper: "#f6eefb",
      skyLeft: "#8555bd",
      skyRight: "#b489d7",
      groundLeft: "#7b74c8",
      groundRight: "#a5a6e1",
      accent: "#2fd6ff",
      accentSoft: "#c0f6ff",
      accentAlt: "#ffb13d",
      line: "#ccb8e6",
      ink: "#24163d",
      shadow: "0 28px 80px rgba(84, 43, 146, 0.34)",
    },
  },
  "web-app-development": {
    eyebrow: "Product Studio",
    scene: "devices",
    icon: MonitorSmartphone,
    palette: {
      paper: "#f7faf9",
      skyLeft: "#e7f7f4",
      skyRight: "#cfe6ff",
      groundLeft: "#cfe3e8",
      groundRight: "#b9d0ea",
      accent: "#49a6d9",
      accentSoft: "#d5f0ff",
      accentAlt: "#88d9c4",
      line: "#d3dde0",
      ink: "#16202a",
      shadow: "0 28px 70px rgba(54, 132, 180, 0.22)",
    },
  },
  cybersecurity: {
    eyebrow: "Defense Layer",
    scene: "security",
    icon: ShieldCheck,
    palette: {
      paper: "#faf7fc",
      skyLeft: "#efe7fb",
      skyRight: "#dcc9f5",
      groundLeft: "#d9d4ee",
      groundRight: "#cbbbe9",
      accent: "#8b5fe3",
      accentSoft: "#eadfff",
      accentAlt: "#9bc8ff",
      line: "#ddd6ea",
      ink: "#1d1730",
      shadow: "0 28px 70px rgba(112, 67, 188, 0.24)",
    },
  },
  "cloud-computing": {
    eyebrow: "Elastic Stack",
    scene: "cloud",
    icon: Cloud,
    palette: {
      paper: "#f7faf8",
      skyLeft: "#eaf8f0",
      skyRight: "#d4efff",
      groundLeft: "#d8e7e0",
      groundRight: "#bdd7e7",
      accent: "#5cb8a7",
      accentSoft: "#daf8f0",
      accentAlt: "#8fb4ff",
      line: "#d5e0da",
      ink: "#17221f",
      shadow: "0 28px 70px rgba(61, 149, 126, 0.2)",
    },
  },
  "data-science-analytics": {
    eyebrow: "Insight Lab",
    scene: "analytics",
    icon: BarChart3,
    palette: {
      paper: "#fbf8f2",
      skyLeft: "#fff0d9",
      skyRight: "#ffe2be",
      groundLeft: "#ead8c4",
      groundRight: "#ddc8b2",
      accent: "#f0a339",
      accentSoft: "#ffe7bd",
      accentAlt: "#9cd2c9",
      line: "#e6d7c7",
      ink: "#2c1f14",
      shadow: "0 28px 70px rgba(210, 126, 32, 0.2)",
    },
  },
  "artificial-intelligence-ml": {
    eyebrow: "Inference Core",
    scene: "ai",
    icon: BrainCircuit,
    palette: {
      paper: "#fbf7f4",
      skyLeft: "#fde2d6",
      skyRight: "#ffd7bc",
      groundLeft: "#ead4c7",
      groundRight: "#dfbea8",
      accent: "#ea8242",
      accentSoft: "#ffe2d0",
      accentAlt: "#7dc9d5",
      line: "#ead8cf",
      ink: "#2b1a14",
      shadow: "0 28px 70px rgba(205, 103, 44, 0.2)",
    },
  },
  "blockchain-web3": {
    eyebrow: "Token Layer",
    scene: "blockchain",
    icon: Blocks,
    palette: {
      paper: "#fbf7f6",
      skyLeft: "#ffe5dc",
      skyRight: "#f0daf3",
      groundLeft: "#e7d6d2",
      groundRight: "#d9c5dd",
      accent: "#d06a77",
      accentSoft: "#ffdfe3",
      accentAlt: "#9d87ec",
      line: "#e4d7dd",
      ink: "#281921",
      shadow: "0 28px 70px rgba(176, 88, 123, 0.22)",
    },
  },
  "it-infrastructure-networking": {
    eyebrow: "Core Backbone",
    scene: "network",
    icon: Cable,
    palette: {
      paper: "#f7f9fb",
      skyLeft: "#e5f0fb",
      skyRight: "#d6ecf0",
      groundLeft: "#d3e0ea",
      groundRight: "#c0d7dc",
      accent: "#4a90c9",
      accentSoft: "#d8ecff",
      accentAlt: "#7dc3b8",
      line: "#d3dde5",
      ink: "#16202a",
      shadow: "0 28px 70px rgba(64, 119, 174, 0.22)",
    },
  },
  "devops-sre": {
    eyebrow: "Delivery Engine",
    scene: "devops",
    icon: Workflow,
    palette: {
      paper: "#f8f9f5",
      skyLeft: "#e6f0e7",
      skyRight: "#d8e2ef",
      groundLeft: "#d9ded5",
      groundRight: "#c4cedf",
      accent: "#5a7a66",
      accentSoft: "#dcebdc",
      accentAlt: "#738dbe",
      line: "#d8ddd8",
      ink: "#1a221d",
      shadow: "0 28px 70px rgba(81, 107, 93, 0.22)",
    },
  },
  "embedded-systems": {
    eyebrow: "Firmware Lab",
    scene: "embedded",
    icon: Cpu,
    palette: {
      paper: "#faf8f1",
      skyLeft: "#f4ecd0",
      skyRight: "#dfebce",
      groundLeft: "#e1d5ba",
      groundRight: "#cadab5",
      accent: "#a78a3b",
      accentSoft: "#f2e7bb",
      accentAlt: "#84bb79",
      line: "#e0dbc8",
      ink: "#272114",
      shadow: "0 28px 70px rgba(140, 114, 39, 0.22)",
    },
  },
  "game-development": {
    eyebrow: "Interactive World",
    scene: "game",
    icon: Gamepad2,
    palette: {
      paper: "#faf7fb",
      skyLeft: "#eddfff",
      skyRight: "#d6d7ff",
      groundLeft: "#ddd2ef",
      groundRight: "#c7c8eb",
      accent: "#8a63f0",
      accentSoft: "#eadfff",
      accentAlt: "#ffb183",
      line: "#ddd9eb",
      ink: "#21192f",
      shadow: "0 28px 70px rgba(107, 79, 197, 0.22)",
    },
  },
  "ar-vr-xr": {
    eyebrow: "Spatial Layer",
    scene: "xr",
    icon: Orbit,
    palette: {
      paper: "#faf8fb",
      skyLeft: "#f5e1ed",
      skyRight: "#d8f0f5",
      groundLeft: "#e6d7de",
      groundRight: "#c7dee5",
      accent: "#d48fae",
      accentSoft: "#f7deeb",
      accentAlt: "#7dcddd",
      line: "#e3d9de",
      ink: "#241a24",
      shadow: "0 28px 70px rgba(177, 109, 144, 0.22)",
    },
  },
  "database-administration": {
    eyebrow: "Data Vault",
    scene: "database",
    icon: Database,
    palette: {
      paper: "#f7faf7",
      skyLeft: "#e2f2e4",
      skyRight: "#d9efe9",
      groundLeft: "#d1e0d2",
      groundRight: "#c3dbd0",
      accent: "#57a07f",
      accentSoft: "#d7f0e2",
      accentAlt: "#6fbfc2",
      line: "#d8e0d8",
      ink: "#18241e",
      shadow: "0 28px 70px rgba(66, 136, 104, 0.22)",
    },
  },
  "technical-support": {
    eyebrow: "Operations Desk",
    scene: "support",
    icon: LifeBuoy,
    palette: {
      paper: "#fbf9f4",
      skyLeft: "#fbe8cf",
      skyRight: "#dae6f9",
      groundLeft: "#ead8c2",
      groundRight: "#c8d6eb",
      accent: "#db9a54",
      accentSoft: "#f9e3c5",
      accentAlt: "#7f9dd2",
      line: "#e5ddd2",
      ink: "#2a2118",
      shadow: "0 28px 70px rgba(177, 128, 70, 0.22)",
    },
  },
};

const REPAIR_PATTERN = /[ÂÃâð]/;

function repairText(value: string) {
  if (!REPAIR_PATTERN.test(value)) return value;
  try {
    const bytes = Uint8Array.from(Array.from(value, (char) => char.charCodeAt(0) & 0xff));
    const repaired = new TextDecoder("utf-8").decode(bytes);
    return repaired.includes("�") ? value : repaired;
  } catch {
    return value;
  }
}

function normalizeTopic(topic: TopicDetail): NormalizedTopic {
  return {
    ...topic,
    name: repairText(topic.name),
    description: repairText(topic.description),
    courses: topic.courses.map((course) => ({
      ...course,
      name: repairText(course.name),
      description: repairText(course.description),
      duration: repairText(course.duration),
    })),
    skills: topic.skills.map(repairText),
    certifications: topic.certifications.map(repairText),
    careers: topic.careers.map(repairText),
  };
}

function pickArtDirection(topic: TopicDetail | NormalizedTopic) {
  return TOPIC_ART_DIRECTION[topic.slug] ?? TOPIC_ART_DIRECTION["software-development"];
}

function floatingTransition(delay = 0, duration = 5) {
  return {
    duration,
    delay,
    ease: "easeInOut" as const,
    repeat: Number.POSITIVE_INFINITY,
  };
}

function floatKeyframes(distance = 8, rotate = 1.5) {
  return {
    y: [0, -distance, 0],
    rotate: [0, rotate, 0],
  };
}

function ScenePanel({
  className,
  color,
  borderColor,
  style,
}: {
  className: string;
  color: string;
  borderColor: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`absolute rounded-[26px] border shadow-[0_20px_50px_rgba(15,23,42,0.18),0_4px_14px_rgba(0,0,0,0.08)] ${className}`}
      style={{ background: color, borderColor, ...style }}
    />
  );
}

function SceneSphere({
  className,
  color,
  shadow,
}: {
  className: string;
  color: string;
  shadow?: string;
}) {
  return (
    <div
      className={`absolute rounded-full ${className}`}
      style={{
        background: `radial-gradient(circle at 26% 22%, rgba(255,255,255,0.97), ${color} 52%, rgba(17,24,39,0.18) 100%)`,
        boxShadow: shadow ?? "0 20px 44px rgba(17,24,39,0.22), 0 4px 10px rgba(0,0,0,0.10)",
      }}
    />
  );
}

function SceneCylinder({
  className,
  color,
  borderColor,
}: {
  className: string;
  color: string;
  borderColor: string;
}) {
  return (
    <div className={`absolute overflow-hidden rounded-[22px] border shadow-[0_18px_40px_rgba(15,23,42,0.16),0_3px_10px_rgba(0,0,0,0.08)] ${className}`} style={{ background: color, borderColor }}>
      <div className="absolute inset-x-2 top-2 h-4 rounded-full border bg-white/45" style={{ borderColor }} />
      <div className="absolute inset-x-0 bottom-0 top-6 bg-[linear-gradient(180deg,rgba(255,255,255,0.14),rgba(15,23,42,0.08))]" />
      <div className="absolute inset-x-2 bottom-2 h-4 rounded-full border bg-white/20" style={{ borderColor }} />
    </div>
  );
}

function SceneMonitor({
  className,
  palette,
  Icon,
}: {
  className: string;
  palette: ArtPalette;
  Icon?: LucideIcon;
}) {
  const RenderIcon = Icon ?? Code2;

  return (
    <div className={`absolute ${className}`}>
      <div className="rounded-[20px] border bg-white/92 p-2 shadow-[0_22px_56px_rgba(15,23,42,0.22),0_4px_14px_rgba(0,0,0,0.10)]" style={{ borderColor: palette.line }}>
        <div
          className="relative flex items-center justify-center overflow-hidden rounded-[16px]"
          style={{
            height: "100%",
            background: `linear-gradient(135deg, ${palette.accentSoft}, ${palette.skyRight})`,
          }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.85),transparent_42%)]" />
          <RenderIcon className="relative z-10 h-6 w-6" style={{ color: palette.ink }} strokeWidth={1.8} />
        </div>
      </div>
      <div className="mx-auto mt-1 h-3 w-10 rounded-full" style={{ background: palette.groundLeft }} />
      <div className="mx-auto mt-1 h-2 w-16 rounded-full bg-slate-900/10" />
    </div>
  );
}

function TechDioramaScene({
  scene,
  palette,
  variant = "card",
  icon: Icon,
}: {
  scene: SceneKind;
  palette: ArtPalette;
  variant?: "hero" | "card" | "preview";
  icon: LucideIcon;
}) {
  const isHero = variant === "hero";
  const isPreview = variant === "preview";
  const borderColor = "rgba(255,255,255,0.75)";

  /* ── ground height tokens (card / hero only) ── */
  const groundH = isHero ? "h-28" : "h-20";
  const groundBottom = isHero ? "7rem" : "5rem";

  return (
    <div
      className={`absolute inset-0 ${isPreview ? "overflow-visible" : "overflow-hidden"}`}
      style={isPreview ? undefined : { background: palette.paper }}
    >

      {/* ── Background: card / hero only ── */}
      {!isPreview && (
        <>
          {/* Two-wall room corner */}
          <div className="absolute inset-0" style={{ background: palette.skyLeft }} />
          <div
            className="absolute inset-y-0 right-0"
            style={{
              width: "44%",
              background: `linear-gradient(175deg, ${palette.skyRight} 0%, ${palette.skyRight}e8 100%)`,
            }}
          />
          <div
            className="absolute inset-y-0 w-[1.5px]"
            style={{ right: "44%", background: "rgba(255,255,255,0.28)" }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_22%_0%,rgba(255,255,255,0.92),transparent_55%)]" />
          <div
            className={`absolute -left-8 top-6 ${isHero ? "h-56 w-56" : "h-40 w-40"} rounded-full blur-3xl`}
            style={{ background: `${palette.accentSoft}cc` }}
          />
          <div
            className={`absolute -right-10 bottom-8 ${isHero ? "h-52 w-52" : "h-44 w-44"} rounded-full blur-3xl`}
            style={{ background: `${palette.accentAlt}90` }}
          />
          {/* Floor */}
          <div
            className="absolute inset-x-0 h-10"
            style={{ bottom: groundBottom, background: "linear-gradient(to top, rgba(0,0,0,0.07), transparent)" }}
          />
          <div
            className="absolute inset-x-0 h-[2px]"
            style={{ bottom: groundBottom, background: "rgba(255,255,255,0.36)" }}
          />
          <div
            className={`absolute inset-x-0 bottom-0 ${groundH}`}
            style={{ backgroundImage: `linear-gradient(100deg, ${palette.groundLeft}, ${palette.groundRight})` }}
          />
        </>
      )}

      {/* ── Preview: faint atmospheric glows only (no solid fills) ── */}
      {isPreview && (
        <>
          <div
            className="absolute left-[15%] top-[5%] h-72 w-72 rounded-full blur-3xl opacity-20"
            style={{ background: palette.accent }}
          />
          <div
            className="absolute right-[10%] bottom-[10%] h-60 w-60 rounded-full blur-3xl opacity-14"
            style={{ background: palette.accentAlt }}
          />
        </>
      )}

      <motion.div
        className={`absolute ${
          isPreview
            ? "bottom-10 left-[5%] right-[3%] top-[10%]"
            : isHero
            ? "bottom-8 left-[12%] right-[8%] top-[14%]"
            : "bottom-4 left-[8%] right-[7%] top-[14%]"
        }`}
        animate={floatKeyframes(isPreview ? 6 : isHero ? 4 : 3, isPreview ? 0.8 : 0.6)}
        transition={floatingTransition(0, isPreview ? 11 : isHero ? 9 : 7)}
      >
        <ScenePanel
          className={`bottom-[0%] left-[10%] ${isPreview ? "h-[72%] w-[72%]" : isHero ? "h-[74%] w-[74%]" : "h-[76%] w-[76%]"}`}
          color="rgba(251,249,244,0.96)"
          borderColor="rgba(255,255,255,0.88)"
          style={{
            boxShadow: isPreview
              ? `0 50px 120px ${palette.accent}45, 0 18px 50px rgba(0,0,0,0.36), 0 5px 16px rgba(0,0,0,0.18)`
              : "0 32px 70px rgba(15,23,42,0.22), 0 6px 18px rgba(0,0,0,0.10)",
          }}
        />

        <ScenePanel
          className="bottom-[6%] left-[0%] h-[22%] w-[28%]"
          color={palette.groundLeft}
          borderColor={borderColor}
        />

        <ScenePanel
          className="bottom-[4%] right-[0%] h-[24%] w-[32%]"
          color={palette.groundRight}
          borderColor={borderColor}
        />

        <motion.div
          className={`absolute left-[45%] top-[8%] flex items-center justify-center rounded-[30px] border bg-white/88 ${isPreview ? "h-[20%] w-[20%]" : "h-[18%] w-[18%]"}`}
          style={{
            borderColor: palette.line,
            boxShadow: `0 16px 48px ${palette.accent}44, 0 4px 12px rgba(0,0,0,0.10)`,
          }}
          animate={floatKeyframes(isPreview ? 12 : isHero ? 10 : 7, 2)}
          transition={floatingTransition(0.3, isPreview ? 7 : isHero ? 6 : 4.8)}
        >
          <Icon className={isPreview ? "h-9 w-9" : "h-8 w-8"} style={{ color: palette.accent }} strokeWidth={1.7} />
        </motion.div>

        {scene === "workspace" && (
          <>
            <SceneMonitor className="left-[10%] top-[24%] h-[34%] w-[32%]" palette={palette} Icon={Code2} />
            <motion.div
              className="absolute left-[52%] top-[26%] h-[24%] w-[20%] rounded-[18px] border"
              style={{
                background: `linear-gradient(160deg, ${palette.accentSoft}, ${palette.accent})`,
                borderColor: palette.line,
              }}
              animate={floatKeyframes(6, 1.2)}
              transition={floatingTransition(0.1, 5.2)}
            />
            <SceneSphere className="bottom-[12%] left-[18%] h-[14%] w-[14%]" color={palette.accentAlt} />
            <SceneSphere className="bottom-[10%] right-[18%] h-[12%] w-[12%]" color={palette.accent} />
            <div className="absolute bottom-[12%] left-[38%] h-[10%] w-[28%] rounded-full border bg-white/65" style={{ borderColor: palette.line }} />
          </>
        )}

        {scene === "devices" && (
          <>
            <SceneMonitor className="left-[8%] top-[20%] h-[38%] w-[34%]" palette={palette} Icon={MonitorSmartphone} />
            <motion.div
              className="absolute right-[12%] top-[18%] flex h-[40%] w-[22%] items-center justify-center rounded-[30px] border bg-white/82"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(7, 1.4)}
              transition={floatingTransition(0.2, 5.6)}
            >
              <Globe className="h-8 w-8" style={{ color: palette.accent }} strokeWidth={1.8} />
            </motion.div>
            <div className="absolute bottom-[14%] left-[18%] h-[12%] w-[18%] rounded-[18px] border bg-white/70" style={{ borderColor: palette.line }} />
            <div className="absolute bottom-[10%] right-[18%] h-[14%] w-[26%] rounded-[18px] border bg-white/70" style={{ borderColor: palette.line }} />
          </>
        )}

        {scene === "security" && (
          <>
            <motion.div
              className="absolute left-[12%] top-[22%] flex h-[44%] w-[28%] items-center justify-center rounded-[36px] border bg-white/82"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(6, 1.2)}
              transition={floatingTransition(0.2, 5)}
            >
              <ShieldCheck className="h-10 w-10" style={{ color: palette.accent }} strokeWidth={1.7} />
            </motion.div>
            <ScenePanel className="right-[16%] top-[22%] h-[38%] w-[24%]" color={palette.accentSoft} borderColor={borderColor} />
            <div className="absolute right-[22%] top-[29%] h-[4%] w-[12%] rounded-full bg-white/80" />
            <div className="absolute right-[22%] top-[40%] h-[4%] w-[12%] rounded-full bg-white/80" />
            <SceneSphere className="bottom-[12%] right-[20%] h-[14%] w-[14%]" color={palette.accentAlt} />
            <div className="absolute bottom-[16%] left-[42%] h-[3px] w-[24%] rounded-full" style={{ background: palette.accent }} />
          </>
        )}

        {scene === "cloud" && (
          <>
            <motion.div
              className="absolute left-[16%] top-[18%] h-[22%] w-[38%]"
              animate={floatKeyframes(8, 1)}
              transition={floatingTransition(0.1, 5.6)}
            >
              <div className="absolute bottom-0 left-[10%] h-[58%] w-[34%] rounded-full bg-white/90 shadow-[0_16px_28px_rgba(15,23,42,0.12)]" />
              <div className="absolute bottom-[10%] left-[30%] h-[64%] w-[36%] rounded-full bg-white/92 shadow-[0_16px_28px_rgba(15,23,42,0.12)]" />
              <div className="absolute bottom-0 left-[54%] h-[56%] w-[30%] rounded-full bg-white/88 shadow-[0_16px_28px_rgba(15,23,42,0.12)]" />
            </motion.div>
            <ScenePanel className="left-[18%] bottom-[16%] h-[28%] w-[18%]" color={palette.accentSoft} borderColor={borderColor} />
            <ScenePanel className="left-[40%] bottom-[12%] h-[34%] w-[22%]" color="#ffffffcc" borderColor={borderColor} />
            <ScenePanel className="right-[16%] bottom-[16%] h-[26%] w-[18%]" color={palette.accentSoft} borderColor={borderColor} />
            <div className="absolute left-[34%] top-[44%] h-[4px] w-[30%] rounded-full" style={{ background: palette.accentAlt }} />
          </>
        )}

        {scene === "analytics" && (
          <>
            <div className="absolute left-[14%] bottom-[16%] flex h-[38%] w-[38%] items-end gap-[8%]">
              <div className="w-[20%] rounded-t-[18px]" style={{ height: "42%", background: palette.accentAlt }} />
              <div className="w-[20%] rounded-t-[18px]" style={{ height: "68%", background: palette.accentSoft }} />
              <div className="w-[20%] rounded-t-[18px]" style={{ height: "86%", background: palette.accent }} />
            </div>
            <SceneMonitor className="right-[12%] top-[22%] h-[36%] w-[30%]" palette={palette} Icon={BarChart3} />
            <SceneSphere className="bottom-[10%] right-[18%] h-[14%] w-[14%]" color={palette.accentAlt} />
          </>
        )}

        {scene === "ai" && (
          <>
            <motion.div
              className="absolute left-[24%] top-[22%] flex h-[40%] w-[24%] items-center justify-center rounded-[32px] border bg-white/82"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(8, 1.3)}
              transition={floatingTransition(0.15, 5.8)}
            >
              <Bot className="h-10 w-10" style={{ color: palette.accent }} strokeWidth={1.7} />
            </motion.div>
            <motion.div
              className="absolute right-[18%] top-[24%] flex h-[34%] w-[22%] items-center justify-center rounded-full border bg-white/78"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(10, -1.8)}
              transition={floatingTransition(0.4, 6.2)}
            >
              <BrainCircuit className="h-8 w-8" style={{ color: palette.accentAlt }} strokeWidth={1.7} />
            </motion.div>
            <div className="absolute left-[46%] top-[42%] h-[3px] w-[20%] rounded-full" style={{ background: palette.accent }} />
            <SceneSphere className="bottom-[10%] left-[20%] h-[12%] w-[12%]" color={palette.accentAlt} />
            <SceneSphere className="bottom-[10%] right-[20%] h-[12%] w-[12%]" color={palette.accent} />
          </>
        )}

        {scene === "blockchain" && (
          <>
            <motion.div
              className="absolute left-[14%] top-[24%] flex h-[18%] w-[18%] items-center justify-center rounded-[18px] border bg-white/84"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(7, 1)}
              transition={floatingTransition(0.1, 5)}
            >
              <Binary className="h-6 w-6" style={{ color: palette.accent }} strokeWidth={1.8} />
            </motion.div>
            <motion.div
              className="absolute left-[38%] top-[18%] flex h-[20%] w-[20%] items-center justify-center rounded-[22px] border bg-white/80"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(8, -1.5)}
              transition={floatingTransition(0.4, 5.8)}
            >
              <Blocks className="h-7 w-7" style={{ color: palette.accentAlt }} strokeWidth={1.7} />
            </motion.div>
            <motion.div
              className="absolute right-[16%] top-[26%] flex h-[18%] w-[18%] items-center justify-center rounded-[18px] border bg-white/84"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(9, 1)}
              transition={floatingTransition(0.2, 5.2)}
            >
              <Lock className="h-6 w-6" style={{ color: palette.accent }} strokeWidth={1.8} />
            </motion.div>
            <div className="absolute left-[28%] top-[34%] h-[3px] w-[12%] rounded-full" style={{ background: palette.accent }} />
            <div className="absolute left-[56%] top-[34%] h-[3px] w-[12%] rounded-full" style={{ background: palette.accentAlt }} />
            <SceneCylinder className="bottom-[10%] left-[36%] h-[24%] w-[22%]" color="rgba(255,255,255,0.66)" borderColor={borderColor} />
          </>
        )}

        {scene === "network" && (
          <>
            <ScenePanel className="left-[14%] top-[24%] h-[36%] w-[18%]" color="#ffffffd9" borderColor={borderColor} />
            <ScenePanel className="left-[40%] top-[18%] h-[42%] w-[20%]" color={palette.accentSoft} borderColor={borderColor} />
            <ScenePanel className="right-[14%] top-[24%] h-[36%] w-[18%]" color="#ffffffd9" borderColor={borderColor} />
            <div className="absolute left-[28%] top-[38%] h-[4px] w-[12%] rounded-full" style={{ background: palette.accentAlt }} />
            <div className="absolute left-[60%] top-[38%] h-[4px] w-[12%] rounded-full" style={{ background: palette.accent }} />
            <SceneSphere className="left-[24%] top-[34%] h-[8%] w-[8%]" color={palette.accentAlt} shadow="0 10px 18px rgba(15,23,42,0.08)" />
            <SceneSphere className="right-[24%] top-[34%] h-[8%] w-[8%]" color={palette.accent} shadow="0 10px 18px rgba(15,23,42,0.08)" />
          </>
        )}

        {scene === "devops" && (
          <>
            <ScenePanel className="left-[12%] top-[24%] h-[32%] w-[18%]" color={palette.accentSoft} borderColor={borderColor} />
            <ScenePanel className="left-[40%] top-[16%] h-[42%] w-[20%]" color="#ffffffd8" borderColor={borderColor} />
            <ScenePanel className="right-[14%] top-[24%] h-[30%] w-[16%]" color={palette.accentSoft} borderColor={borderColor} />
            <div className="absolute left-[30%] top-[38%] h-[3px] w-[12%] rounded-full" style={{ background: palette.accentAlt }} />
            <div className="absolute left-[60%] top-[38%] h-[3px] w-[10%] rounded-full" style={{ background: palette.accent }} />
            <motion.div
              className="absolute bottom-[12%] left-[24%] flex h-[16%] w-[18%] items-center justify-center rounded-[20px] border bg-white/80"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(6, 1.2)}
              transition={floatingTransition(0.25, 4.8)}
            >
              <Workflow className="h-6 w-6" style={{ color: palette.accent }} strokeWidth={1.8} />
            </motion.div>
            <motion.div
              className="absolute bottom-[12%] right-[18%] flex h-[16%] w-[18%] items-center justify-center rounded-[20px] border bg-white/80"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(7, -1)}
              transition={floatingTransition(0.4, 5.1)}
            >
              <ServerCog className="h-6 w-6" style={{ color: palette.accentAlt }} strokeWidth={1.8} />
            </motion.div>
          </>
        )}

        {scene === "embedded" && (
          <>
            <ScenePanel className="left-[16%] top-[26%] h-[34%] w-[46%]" color={palette.accentSoft} borderColor={borderColor} />
            <motion.div
              className="absolute left-[28%] top-[34%] flex h-[18%] w-[18%] items-center justify-center rounded-[18px] border bg-white/84"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(6, 1.1)}
              transition={floatingTransition(0.2, 4.9)}
            >
              <Cpu className="h-6 w-6" style={{ color: palette.accent }} strokeWidth={1.8} />
            </motion.div>
            <div className="absolute left-[22%] top-[28%] h-[4%] w-[2px] bg-slate-900/14" />
            <div className="absolute left-[22%] top-[38%] h-[4%] w-[2px] bg-slate-900/14" />
            <div className="absolute left-[22%] top-[48%] h-[4%] w-[2px] bg-slate-900/14" />
            <div className="absolute left-[62%] top-[28%] h-[4%] w-[2px] bg-slate-900/14" />
            <div className="absolute left-[62%] top-[38%] h-[4%] w-[2px] bg-slate-900/14" />
            <div className="absolute left-[62%] top-[48%] h-[4%] w-[2px] bg-slate-900/14" />
            <motion.div
              className="absolute right-[12%] bottom-[16%] flex h-[20%] w-[18%] items-center justify-center rounded-[22px] border bg-white/80"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(8, -1.4)}
              transition={floatingTransition(0.35, 5.4)}
            >
              <Wrench className="h-6 w-6" style={{ color: palette.accentAlt }} strokeWidth={1.8} />
            </motion.div>
          </>
        )}

        {scene === "game" && (
          <>
            <SceneMonitor className="left-[12%] top-[18%] h-[38%] w-[34%]" palette={palette} Icon={Gamepad2} />
            <motion.div
              className="absolute right-[16%] top-[28%] flex h-[20%] w-[28%] items-center justify-center rounded-[999px] border bg-white/82"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(9, 1.2)}
              transition={floatingTransition(0.3, 6)}
            >
              <Gamepad2 className="h-8 w-8" style={{ color: palette.accent }} strokeWidth={1.8} />
            </motion.div>
            <div className="absolute bottom-[10%] right-[16%] h-[14%] w-[32%] rounded-[24px] border bg-white/68" style={{ borderColor: palette.line }} />
          </>
        )}

        {scene === "xr" && (
          <>
            <motion.div
              className="absolute left-[18%] top-[24%] flex h-[22%] w-[32%] items-center justify-center rounded-[999px] border bg-white/86"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(8, 1.1)}
              transition={floatingTransition(0.2, 5.5)}
            >
              <Orbit className="h-8 w-8" style={{ color: palette.accent }} strokeWidth={1.7} />
            </motion.div>
            <ScenePanel className="right-[14%] top-[18%] h-[42%] w-[24%]" color={palette.accentSoft} borderColor={borderColor} />
            <motion.div
              className="absolute right-[20%] top-[30%] flex h-[18%] w-[12%] items-center justify-center rounded-[20px] border bg-white/84"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(10, -1.2)}
              transition={floatingTransition(0.5, 6)}
            >
              <Monitor className="h-5 w-5" style={{ color: palette.accentAlt }} strokeWidth={1.8} />
            </motion.div>
            <SceneSphere className="bottom-[10%] left-[30%] h-[12%] w-[12%]" color={palette.accentAlt} />
          </>
        )}

        {scene === "database" && (
          <>
            <SceneCylinder className="left-[18%] top-[20%] h-[38%] w-[20%]" color={palette.accentSoft} borderColor={borderColor} />
            <SceneCylinder className="left-[42%] top-[14%] h-[44%] w-[24%]" color="#ffffffcc" borderColor={borderColor} />
            <SceneCylinder className="right-[14%] top-[22%] h-[34%] w-[18%]" color={palette.accentSoft} borderColor={borderColor} />
            <motion.div
              className="absolute bottom-[12%] right-[20%] flex h-[18%] w-[18%] items-center justify-center rounded-[20px] border bg-white/82"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(6, 1.1)}
              transition={floatingTransition(0.2, 5)}
            >
              <Lock className="h-6 w-6" style={{ color: palette.accent }} strokeWidth={1.8} />
            </motion.div>
          </>
        )}

        {scene === "support" && (
          <>
            <SceneMonitor className="left-[10%] top-[20%] h-[36%] w-[32%]" palette={palette} Icon={MonitorCog} />
            <motion.div
              className="absolute right-[14%] top-[22%] flex h-[24%] w-[24%] items-center justify-center rounded-full border bg-white/82"
              style={{ borderColor: palette.line }}
              animate={floatKeyframes(8, -1.5)}
              transition={floatingTransition(0.35, 5.7)}
            >
              <LifeBuoy className="h-8 w-8" style={{ color: palette.accent }} strokeWidth={1.8} />
            </motion.div>
            <ScenePanel className="right-[18%] bottom-[14%] h-[18%] w-[22%]" color={palette.accentSoft} borderColor={borderColor} />
            <SceneSphere className="bottom-[10%] left-[22%] h-[12%] w-[12%]" color={palette.accentAlt} />
          </>
        )}
      </motion.div>
    </div>
  );
}

// ─── Hero ────────────────────────────────────────────────────────────────────

const HERO_PREVIEW_SLUGS = [
  "cybersecurity",
  "artificial-intelligence-ml",
  "cloud-computing",
  "game-development",
] as const;

const HERO_PREVIEW_POSITIONS = [
  { top: "5%",  right: "1%",  width: 270, height: 200, rotate:  3,   delay: 0.40, float: 7.0, opacity: 0.82 },
  { top: "26%", right: "17%", width: 220, height: 165, rotate: -2.5, delay: 0.55, float: 8.8, opacity: 0.60 },
  { top: "50%", right: "2%",  width: 195, height: 148, rotate:  4,   delay: 0.70, float: 9.2, opacity: 0.44 },
  { top: "68%", right: "19%", width: 172, height: 132, rotate: -3,   delay: 0.85, float: 7.6, opacity: 0.28 },
];

function TarkaHeroSection({ topics }: { topics: NormalizedTopic[] }) {
  const totalCourses = topics.reduce((sum, t) => sum + t.courses.length, 0);
  const totalCerts   = new Set(topics.flatMap((t) => t.certifications)).size;
  const totalCareers = new Set(topics.flatMap((t) => t.careers)).size;

  const previewTopics = HERO_PREVIEW_SLUGS
    .map((slug) => topics.find((t) => t.slug === slug))
    .filter((t): t is NormalizedTopic => Boolean(t));

  return (
    <section className="relative flex min-h-screen flex-col justify-end overflow-hidden pb-20 pt-24">
      {/* Floating preview cards – right side, desktop only */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        {previewTopics.map((topic, i) => {
          const art = pickArtDirection(topic);
          const pos = HERO_PREVIEW_POSITIONS[i];
          if (!pos) return null;
          return (
            <motion.div
              key={topic.slug}
              className="absolute overflow-hidden rounded-[24px] shadow-[0_28px_70px_rgba(0,0,0,0.55)]"
              style={{ width: pos.width, height: pos.height, top: pos.top, right: pos.right, rotate: pos.rotate }}
              initial={{ opacity: 0, x: 70 }}
              animate={{ opacity: pos.opacity, x: 0, y: [0, -14, 0] }}
              transition={{
                opacity: { duration: 0.9, delay: pos.delay, ease: "easeOut" },
                x:       { duration: 0.9, delay: pos.delay, ease: [0.22, 1, 0.36, 1] },
                y:       { duration: pos.float, repeat: Infinity, ease: "easeInOut", delay: i * 0.9 },
              }}
            >
              <TechDioramaScene scene={art.scene} palette={art.palette} variant="card" icon={art.icon} />
            </motion.div>
          );
        })}
      </div>

      {/* Gradient overlays */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-[#050814] from-[48%] via-[#050814]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050814] via-transparent to-[#050814]/50" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_10%_60%,rgba(80,80,200,0.06),transparent)]" />
      </div>

      {/* Content */}
      <div className="relative z-10 px-4 sm:px-8 lg:px-12">
        <motion.h1
          initial={{ opacity: 0, y: 64 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 text-[clamp(3.4rem,8vw,9rem)] font-black leading-[0.84] tracking-[-0.03em] text-white"
        >
          Infor-
          <br />
          mation
          <br />
          <span className="text-white/20">Tech.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.28 }}
          className="mt-9 max-w-md text-sm leading-[1.9] text-slate-400 sm:text-[15px]"
        >
          Every learning track, the exact courses to take, skills to master,
          certifications to earn, and careers you can build.
        </motion.p>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.44 }}
          className="mt-12 flex flex-wrap gap-x-10 gap-y-6"
        >
          {[
            { value: String(topics.length),  label: "Tracks" },
            { value: String(totalCourses),   label: "Courses" },
            { value: `${totalCerts}+`,       label: "Certifications" },
            { value: `${totalCareers}+`,     label: "Career paths" },
          ].map(({ value, label }) => (
            <div key={label} className="flex flex-col">
              <span className="text-[clamp(2rem,4.2vw,3.6rem)] font-black leading-none tracking-tight text-white">
                {value}
              </span>
              <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-slate-500">
                {label}
              </span>
              </div>
          ))}
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        className="absolute bottom-8 right-4 z-10 flex flex-col items-center gap-2 sm:right-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3 }}
      >
        <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-slate-600">
          Scroll to explore
        </span>
        <motion.div animate={{ y: [0, 5, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}>
          <ChevronDown className="h-4 w-4 text-slate-600" />
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── Track Card ───────────────────────────────────────────────────────────────

function ReferenceStyleCardSurface({
  topic,
  isHovered,
}: {
  topic: NormalizedTopic;
  isHovered: boolean;
}) {
  const art = pickArtDirection(topic);

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background: isHovered
          ? `linear-gradient(135deg, #ffffff 0%, ${art.palette.accentSoft} 36%, ${art.palette.accentAlt} 100%)`
          : "#ffffff",
        transition: "background 0.45s ease",
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: isHovered
            ? "linear-gradient(to top, rgba(8,13,28,0.46), rgba(8,13,28,0.08) 44%, transparent)"
            : "transparent",
          transition: "background 0.45s ease",
        }}
      />
    </div>
  );
}

function TarkaTrackCard({
  topic,
  index,
  selected,
  onSelect,
  onHoverChange,
}: {
  topic: NormalizedTopic;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onHoverChange: (hovered: boolean) => void;
}) {
  const art = pickArtDirection(topic);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHoverChange(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHoverChange(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: (index % 2) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden"
      style={{ height: 520 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <ReferenceStyleCardSurface topic={topic} isHovered={isHovered} />

      {/* Name strip */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-7 pb-7 pt-24">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color: isHovered ? "rgba(255,255,255,0.66)" : "rgba(30,41,59,0.50)" }}>{art.eyebrow}</p>
        <h3 className="mt-1.5 text-2xl font-black leading-tight" style={{ color: isHovered ? "#ffffff" : "#121826", textShadow: isHovered ? "0 14px 28px rgba(15,23,42,0.32)" : "none" }}>{topic.name}</h3>
        <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em]" style={{ color: isHovered ? "rgba(255,255,255,0.58)" : "rgba(30,41,59,0.42)" }}>
          {topic.courses.length} courses · {topic.skills.length} skills
        </p>
      </div>

      {/* Selected ring */}
      {selected && (
        <div
          className="pointer-events-none absolute inset-0 z-30"
          style={{ boxShadow: `inset 0 0 0 3px ${art.palette.accent}` }}
        />
      )}
    </motion.div>
  );
}

function SoftwareEngineeringCard({
  topic,
  index,
  selected,
  onSelect,
  onHoverChange,
}: {
  topic: NormalizedTopic;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onHoverChange: (hovered: boolean) => void;
}) {
  const art = pickArtDirection(topic);
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / rect.width - 0.5;
    const cy = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: cy * -10, y: cx * 10 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHoverChange(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
    onHoverChange(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: (index % 2) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: "1200px", height: 520 }}
    >
      <div
        ref={cardRef}
        className="group relative h-full overflow-hidden"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${isHovered ? 1.02 : 1})`,
          transition: isHovered ? "transform 0.12s ease-out" : "transform 0.5s ease-out",
          transformStyle: "preserve-3d",
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Art scene with enhanced zoom */}
        <div
          className="absolute inset-0"
          style={{
            transform: isHovered ? "scale(1.07)" : "scale(1)",
            transition: "transform 0.7s ease-out",
          }}
        >
          <ReferenceStyleCardSurface topic={topic} isHovered={isHovered} />
        </div>

        {/* Gradient overlay — deepens on hover */}
        <div
          className="absolute inset-0"
          style={{
            background: "transparent",
            transition: "background 0.45s ease",
          }}
        />

        {/* Accent glow inset on hover */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: `inset 0 0 70px ${art.palette.accent}${isHovered ? "38" : "00"}`,
            transition: "box-shadow 0.45s ease",
          }}
        />

        {/* Content strip — staggered slide-up on hover */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-7 pb-7 pt-24">
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.24em]"
            style={{
              color: isHovered ? "rgba(255,255,255,0.66)" : "rgba(30,41,59,0.50)",
              transform: isHovered ? "translateY(0)" : "translateY(6px)",
              transition: "color 0.3s ease 0s, transform 0.35s ease 0s",
            }}
          >
            {art.eyebrow}
          </p>

          <h3
            className="mt-1.5 text-2xl font-black leading-tight"
            style={{
              color: isHovered ? "#ffffff" : "#121826",
              textShadow: isHovered ? "0 14px 28px rgba(15,23,42,0.32)" : "none",
              transform: isHovered ? "translateY(0)" : "translateY(8px)",
              transition: "color 0.3s ease, text-shadow 0.3s ease, transform 0.35s ease 0.06s",
            }}
          >
            {topic.name}
          </h3>

          <p
            className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em]"
            style={{
              color: isHovered ? "rgba(255,255,255,0.58)" : "rgba(30,41,59,0.42)",
              transform: isHovered ? "translateY(0)" : "translateY(6px)",
              transition: "color 0.35s ease 0.1s, transform 0.35s ease 0.1s",
            }}
          >
            {topic.courses.length} courses · {topic.skills.length} skills
          </p>

          {/* CTA arrow — appears with staggered delay */}
          <div
            className="hidden"
            style={{
              color: art.palette.accent,
              opacity: isHovered ? 1 : 0,
              transform: isHovered ? "translateY(0)" : "translateY(12px)",
              transition: "opacity 0.35s ease 0.15s, transform 0.35s ease 0.15s",
            }}
          >
            View curriculum
            <span
              style={{
                transform: isHovered ? "translateX(4px)" : "translateX(0)",
                transition: "transform 0.3s ease 0.22s",
                display: "inline-flex",
              }}
            >
              <ArrowRight size={12} />
            </span>
          </div>

          {/* Underline expanding from left on hover */}
          <div className="hidden">
            <div
              style={{
                height: "100%",
                background: art.palette.accent,
                width: isHovered ? "100%" : "0%",
                transition: "width 0.5s ease 0.1s",
              }}
            />
          </div>
        </div>

        {/* Selected ring */}
        {selected && (
          <div
            className="pointer-events-none absolute inset-0 z-30"
            style={{ boxShadow: `inset 0 0 0 3px ${art.palette.accent}` }}
          />
        )}
      </div>
    </motion.div>
  );
}

function SoftwareEngineeringHoverScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let intervalId: number | null = null;
    let framePointer = 0;

    const loadImage = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error(`Failed to load ${src}`));
        image.src = src;
      });

    // Returns ImageData directly — avoids double-draw and alpha premultiplication loss.
    // Edge-proportional keying: aggressive near borders (removes the cloud halo),
    // gentle in the center (preserves white platforms and character detail).
    const keyOutWhite = (image: HTMLImageElement): ImageData => {
      const buffer = document.createElement("canvas");
      const W = image.naturalWidth;
      const H = image.naturalHeight;
      buffer.width = W;
      buffer.height = H;
      const ctx = buffer.getContext("2d")!;
      ctx.drawImage(image, 0, 0);
      const imageData = ctx.getImageData(0, 0, W, H);
      const pixels = imageData.data;

      // How far into the image before edge-boosted keying stops (fraction of size)
      const edgeZone = 0.14;

      for (let py = 0; py < H; py++) {
        for (let px = 0; px < W; px++) {
          const i = (py * W + px) * 4;
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
          const lo = Math.min(r, g, b);
          const spread = Math.max(r, g, b) - lo;

          // Normalised distance from nearest edge: 0 = at border, 1 = fully inside
          const edgeDist = Math.min(
            px / (W * edgeZone),
            (W - 1 - px) / (W * edgeZone),
            py / (H * edgeZone),
            (H - 1 - py) / (H * edgeZone),
            1,
          );

          // Thresholds scale from aggressive at edge → conservative at center
          const fullCut   = 218 + edgeDist * 34;  // 218 (edge) → 252 (center)
          const featherLo = 200 + edgeDist * 38;  // 200 (edge) → 238 (center)
          const maxSpread =   8 + edgeDist * 10;  //   8 (edge) →  18 (center)

          if (lo > fullCut && spread < maxSpread) {
            pixels[i + 3] = 0;
            continue;
          }
          if (lo > featherLo && spread < maxSpread + 6) {
            const t = (lo - featherLo) / (fullCut - featherLo);
            pixels[i + 3] = Math.round(pixels[i + 3] * Math.max(0, 1 - t));
          }
        }
      }

      return imageData;
    };

    Promise.all(SOFTWARE_ENGINEERING_HOVER_FRAMES.map(loadImage))
      .then((images) => {
        if (!active) return;

        const processedFrames = images.map(keyOutWhite);
        const canvas = canvasRef.current;
        if (!canvas) return;

        const srcW = images[0]?.naturalWidth ?? 1536;
        const srcH = images[0]?.naturalHeight ?? 1024;

        // Native resolution — putImageData writes pixels 1:1, CSS handles scaling
        canvas.width = srcW;
        canvas.height = srcH;
        canvas.style.width = "100%";
        canvas.style.height = "100%";

        const context = canvas.getContext("2d")!;

        let direction = 1;
        const lastFrame = processedFrames.length - 1;

        const drawFrame = () => {
          const imageData = processedFrames[framePointer];
          if (!imageData) return;
          // putImageData: no compositing, no alpha premultiplication — pixel-perfect
          context.putImageData(imageData, 0, 0);
        };

        drawFrame();
        setReady(true);

        intervalId = window.setInterval(() => {
          framePointer += direction;
          if (framePointer >= lastFrame) { framePointer = lastFrame; direction = -1; }
          else if (framePointer <= 0)    { framePointer = 0;         direction =  1; }
          drawFrame();
        }, 260) as unknown as number;
      })
      .catch(() => {
        if (active) setReady(false);
      });

    return () => {
      active = false;
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, []);

  return (
    <motion.div
      className="absolute inset-0"
      animate={{ y: [0, -6, 0], scale: [1, 1.008, 1] }}
      transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          objectFit: "contain",
          opacity: ready ? 1 : 0,
          transition: "opacity 0.35s ease",
          filter: "brightness(1.12) saturate(1.28) contrast(1.08) drop-shadow(0 18px 40px rgba(0,0,0,0.55))",
        }}
      />
    </motion.div>
  );
}

function WebAppDevelopmentHoverScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let intervalId: number | null = null;
    let framePointer = 0;

    const loadImage = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error(`Failed to load ${src}`));
        image.src = src;
      });

    Promise.all(WEB_APP_HOVER_FRAMES.map(loadImage))
      .then((images) => {
        if (!active) return;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const srcW = images[0]?.naturalWidth ?? 1792;
        const srcH = images[0]?.naturalHeight ?? 800;
        canvas.width = srcW;
        canvas.height = srcH;
        canvas.style.width = "100%";
        canvas.style.height = "100%";

        const context = canvas.getContext("2d")!;
        let direction = 1;
        const lastFrame = images.length - 1;

        const drawFrame = () => {
          const image = images[framePointer];
          if (!image) return;
          context.clearRect(0, 0, srcW, srcH);
          context.drawImage(image, 0, 0, srcW, srcH);
        };

        drawFrame();
        setReady(true);

        intervalId = window.setInterval(() => {
          framePointer += direction;
          if (framePointer >= lastFrame) { framePointer = lastFrame; direction = -1; }
          else if (framePointer <= 0)    { framePointer = 0;         direction =  1; }
          drawFrame();
        }, 180) as unknown as number;
      })
      .catch(() => {
        if (active) setReady(false);
      });

    return () => {
      active = false;
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="absolute inset-0">
      {/* Heading — matches the baked-in "Software Engineering" title style */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          textAlign: "center",
          pointerEvents: "none",
          zIndex: 10,
          padding: "0.5rem 1rem",
          fontFamily: "inherit",
          fontSize: "clamp(1.5rem, 3vw, 2.25rem)",
          fontWeight: 900,
          letterSpacing: "-0.02em",
          color: "#1a1a2e",
          textShadow: "0 1px 0 rgba(255,255,255,0.6)",
        }}
      >
        Web &amp; App Development
      </div>

      <canvas
        ref={canvasRef}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          objectFit: "contain",
          opacity: ready ? 1 : 0,
          transition: "opacity 0.35s ease",
          filter: "brightness(1.08) saturate(1.16) contrast(1.04) drop-shadow(0 18px 40px rgba(0,0,0,0.48))",
        }}
      />
    </div>
  );
}

function CybersecurityHoverScene() {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  // All mutable state lives in a single ref — zero React re-renders during animation
  const st = useRef({
    active:       false,
    frames:       [] as HTMLCanvasElement[],
    ctx:          null as CanvasRenderingContext2D | null,
    srcW:         1120,
    srcH:         1690,
    normX:        0.5,
    normY:        0.5,
    lastIdx:      -1,
    lastMirrored: false,
    raf:          0,
  });

  // Load frames + start RAF render loop
  useEffect(() => {
    const s = st.current;
    s.active = true;

    const loadImage = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload  = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed: ${src}`));
        img.src = src;
      });

    // Frames already have transparent background (processed by rembg AI).
    // Just blit each into an offscreen canvas for fast drawImage later.
    const prepareFrame = (image: HTMLImageElement): HTMLCanvasElement => {
      const buf = document.createElement("canvas");
      buf.width  = image.naturalWidth;
      buf.height = image.naturalHeight;
      buf.getContext("2d")!.drawImage(image, 0, 0);
      return buf;
    };

    // RAF loop — draws the frame that corresponds to current mouse X,
    // mirrors the canvas horizontally when mouse is left of centre,
    // and applies a CSS rotateX tilt for mouse Y depth.
    const renderLoop = () => {
      if (!s.active) return;
      const { normX, normY, frames, ctx, srcW, srcH } = s;
      if (ctx && frames.length) {
        const signed   = (normX - 0.5) / 0.5;          // –1 … +1
        const frameIdx = Math.min(
          frames.length - 1,
          Math.round(Math.abs(signed) * (frames.length - 1)),
        );
        const mirrored = signed < 0;

        if (frameIdx !== s.lastIdx || mirrored !== s.lastMirrored) {
          s.lastIdx      = frameIdx;
          s.lastMirrored = mirrored;
          const fc = frames[frameIdx]!;
          ctx.clearRect(0, 0, srcW, srcH);
          if (mirrored) {
            ctx.save();
            ctx.translate(srcW, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(fc, 0, 0);
            ctx.restore();
          } else {
            ctx.drawImage(fc, 0, 0);
          }
        }

        // Y-axis tilt via CSS (no re-render — direct DOM)
        if (wrapperRef.current) {
          const rotX = (normY - 0.5) * -26;
          wrapperRef.current.style.transform = `perspective(900px) rotateX(${rotX}deg)`;
        }
      }
      s.raf = requestAnimationFrame(renderLoop);
    };

    Promise.all(CYBERSECURITY_HOVER_FRAMES.map(loadImage))
      .then((images) => {
        if (!s.active) return;
        s.frames = images.map(prepareFrame);
        const canvas = canvasRef.current;
        if (!canvas) return;
        s.srcW = images[0]?.naturalWidth  ?? 1120;
        s.srcH = images[0]?.naturalHeight ?? 1690;
        canvas.width  = s.srcW;
        canvas.height = s.srcH;
        canvas.style.width  = "100%";
        canvas.style.height = "100%";
        s.ctx = canvas.getContext("2d");
        if (s.ctx && s.frames[0]) s.ctx.drawImage(s.frames[0], 0, 0);
        setReady(true);
        s.raf = requestAnimationFrame(renderLoop);
      })
      .catch(() => { if (s.active) setReady(false); });

    return () => {
      s.active = false;
      cancelAnimationFrame(s.raf);
    };
  }, []);

  // Mouse tracking — update normX/normY in the mutable ref (no state, no re-render)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const s = st.current;
    const onMove = (e: MouseEvent) => {
      const r  = wrapper.getBoundingClientRect();
      s.normX  = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      s.normY  = Math.max(0, Math.min(1, (e.clientY - r.top)  / r.height));
    };
    wrapper.addEventListener("mousemove", onMove);
    return () => wrapper.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0"
      style={{ transformOrigin: "center center" }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          textAlign: "center",
          pointerEvents: "none",
          zIndex: 10,
          padding: "0.5rem 1rem",
          fontFamily: "inherit",
          fontSize: "clamp(1.5rem, 3vw, 2.25rem)",
          fontWeight: 900,
          letterSpacing: "-0.02em",
          color: "#1a1a2e",
          textShadow: "0 1px 0 rgba(255,255,255,0.6)",
        }}
      >
        Cybersecurity
      </div>
      <canvas
        ref={canvasRef}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          objectFit: "contain",
          opacity: ready ? 1 : 0,
          transition: "opacity 0.35s ease",
          filter:
            "brightness(1.15) saturate(1.4) contrast(1.12) " +
            "drop-shadow(0 20px 55px rgba(100,120,255,0.65))",
        }}
      />
    </div>
  );
}

/*
// HTML overlays only for the 4 labels that are dark in the AVIF and
// invisible against dark backgrounds. The other 4 (GLOBAL, ANALYTICS,
// SECURITY, COMPUTER) are white in the source image and show naturally.
// Positions derived from pixel diagnostics of the 1000×833 clean image.
const CLOUD_LABELS: { text: string; left: string; top: string }[] = [
  { text: "BIG DATA",  left: "68%",  top: "6%"  },   // x≈685 y≈50
  { text: "SAFETY",    left: "7%",   top: "16%" },   // x≈75  y≈133
  { text: "FUNNEL",    left: "73%",  top: "40%" },   // x≈730 y≈333
  { text: "DOCUMENT",  left: "16%",  top: "52%" },   // x≈160 y≈433
];

*/
type CloudGraphicNode = {
  label: string;
  icon: LucideIcon;
  color: string;
  glow: string;
  angle: number;
  delay: number;
};

const CLOUD_GRAPHIC_NODES: CloudGraphicNode[] = [
  { label: "GLOBAL", icon: Globe, color: "#ffd84a", glow: "rgba(255,216,74,0.52)", angle: -90, delay: 0.00 },
  { label: "BIG DATA", icon: Database, color: "#ff5146", glow: "rgba(255,81,70,0.48)", angle: -45, delay: 0.18 },
  { label: "ANALYTICS", icon: BarChart3, color: "#1d4364", glow: "rgba(93,203,246,0.50)", angle: 0, delay: 0.36 },
  { label: "FUNNEL", icon: Funnel, color: "#eaf6fb", glow: "rgba(155,222,255,0.46)", angle: 45, delay: 0.54 },
  { label: "COMPUTER", icon: Monitor, color: "#ffd23f", glow: "rgba(255,210,63,0.48)", angle: 90, delay: 0.72 },
  { label: "DOCUMENT", icon: FileText, color: "#ff5146", glow: "rgba(255,81,70,0.46)", angle: 135, delay: 0.90 },
  { label: "SECURITY", icon: ShieldCheck, color: "#123f62", glow: "rgba(83,181,255,0.40)", angle: 180, delay: 1.08 },
  { label: "SAFETY", icon: Lock, color: "#f7fbff", glow: "rgba(255,255,255,0.42)", angle: 225, delay: 1.26 },
];

function CloudTopicNode({
  node,
  ready,
}: {
  node: CloudGraphicNode;
  ready: boolean;
}) {
  const Icon = node.icon;
  const orbitDuration = 24;

  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      style={{
        opacity: ready ? 1 : 0,
        transition: "opacity 0.35s ease",
      }}
      initial={{ rotate: node.angle }}
      animate={{ rotate: node.angle + 360 }}
      transition={{
        duration: orbitDuration,
        ease: "linear",
        repeat: Number.POSITIVE_INFINITY,
      }}
    >
      <motion.div
        style={{
          transform: "translateX(min(28vmin, 14rem))",
          transformOrigin: "center",
        }}
      >
        <motion.div
          animate={{ rotate: [-(node.angle), -(node.angle + 360)] }}
          transition={{
            duration: orbitDuration,
            ease: "linear",
            repeat: Number.POSITIVE_INFINITY,
          }}
        >
      <motion.div
        className="flex flex-col items-center gap-2"
        animate={{ y: [0, -8, 0] }}
        transition={{
          duration: 4.8,
          delay: node.delay,
          ease: "easeInOut",
          repeat: Number.POSITIVE_INFINITY,
        }}
      >
        <div
          className="relative flex h-[clamp(3.7rem,7vmin,5.35rem)] w-[clamp(3.7rem,7vmin,5.35rem)] items-center justify-center rounded-full border border-white/80 bg-white/92"
          style={{
            boxShadow: `0 22px 46px rgba(0,0,0,0.32), 0 0 38px ${node.glow}`,
          }}
        >
          <div
            className="absolute inset-[11%] rounded-full opacity-95"
            style={{
              background: `radial-gradient(circle at 28% 24%, rgba(255,255,255,0.92), ${node.color} 58%, rgba(8,19,36,0.24) 100%)`,
            }}
          />
          <Icon
            className="relative z-10 h-[42%] w-[42%]"
            style={{ color: node.color === "#f7fbff" || node.color === "#eaf6fb" ? "#123f62" : "#ffffff" }}
            strokeWidth={2}
          />
        </div>
        <div
          className="rounded-full border border-white/25 bg-slate-950/75 px-3 py-1 text-[clamp(0.56rem,1.35vmin,0.78rem)] font-black uppercase text-white shadow-[0_12px_30px_rgba(0,0,0,0.28)] backdrop-blur"
          style={{
            letterSpacing: "0",
            textShadow: "0 2px 12px rgba(0,0,0,0.55)",
          }}
        >
          {node.label}
        </div>
      </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function CloudComputingHoverScene() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const innerRef   = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  const st = useRef({
    active:   false,
    hovering: false,
    rotY:     0,
    normY:    0.5,
    raf:      0,
  });

  useEffect(() => {
    setReady(true);
  }, []);

  // RAF loop — full 360° orbit when idle, mouse controls rotation on hover
  useEffect(() => {
    const s = st.current;
    s.active = false;

    const loop = () => {
      if (!s.active) return;
      if (!s.hovering) {
        // 0.28 °/frame at 60 fps ≈ full orbit every ~21 s
        s.rotY = (s.rotY + 0.24) % 360;
      }
      if (innerRef.current) {
        // 12° constant tilt during orbit (tilted orbital plane); mouse overrides
        const rotX = s.hovering ? (s.normY - 0.5) * -22 : 12;
        innerRef.current.style.transform =
          `rotateY(${s.rotY}deg) rotateX(${rotX}deg)`;
      }
      s.raf = requestAnimationFrame(loop);
    };
    s.raf = requestAnimationFrame(loop);
    return () => { s.active = false; cancelAnimationFrame(s.raf); };
  }, []);

  // Mouse handlers — hover pauses orbit; X drives angle, Y drives tilt
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const s = st.current;
    const onMove = (e: MouseEvent) => {
      const r = wrapper.getBoundingClientRect();
      s.normY = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      if (s.hovering) {
        const mx = (e.clientX - r.left) / r.width;
        s.rotY   = (mx - 0.5) * 80; // ±40° manual range
      }
    };
    const onEnter = () => { s.hovering = true; };
    const onLeave = () => { s.hovering = false; };
    wrapper.addEventListener("mousemove", onMove);
    wrapper.addEventListener("mouseenter", onEnter);
    wrapper.addEventListener("mouseleave", onLeave);
    return () => {
      wrapper.removeEventListener("mousemove", onMove);
      wrapper.removeEventListener("mouseenter", onEnter);
      wrapper.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0 flex items-center justify-center overflow-visible"
      style={{ perspective: "1050px" }}
    >
      {/* "Cloud Computing" heading above the revolving scene */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          textAlign: "center",
          pointerEvents: "none",
          zIndex: 10,
          padding: "0.5rem 1rem",
          fontFamily: "inherit",
          fontWeight: 900,
          fontSize: "clamp(1.5rem, 3vw, 2.25rem)",
          letterSpacing: "0",
          color: "#eafaff",
          textShadow: "0 2px 24px rgba(0,190,255,0.7)",
          opacity: ready ? 1 : 0,
          transition: "opacity 0.35s ease",
        }}
      >
        CLOUD COMPUTING
      </div>

      {/* Inner div rotates — image + labels orbit together */}
      <motion.div
        className="absolute inset-x-[2%] bottom-[2%] top-[9%]"
        animate={{ y: [0, -8, 0], scale: [1, 1.01, 1] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div
          className="absolute inset-0"
          style={{
            transformOrigin: "center center",
            transformStyle: "preserve-3d",
          }}
        >
          <div
            className="absolute left-1/2 top-1/2 h-[min(58vmin,28rem)] w-[min(58vmin,28rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-200/20"
            style={{
              boxShadow: "0 0 60px rgba(79,209,255,0.16)",
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 h-[min(38vmin,18rem)] w-[min(38vmin,18rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-100/20"
            style={{
              boxShadow: "0 0 46px rgba(255,255,255,0.12)",
            }}
          />

          <motion.div
            className="absolute left-1/2 top-1/2 h-[clamp(6.2rem,16vmin,10rem)] w-[clamp(8.4rem,22vmin,13.4rem)] -translate-x-1/2 -translate-y-1/2"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="absolute bottom-[6%] left-[4%] h-[50%] w-[92%] rounded-full bg-white shadow-[0_34px_80px_rgba(0,0,0,0.36),0_0_48px_rgba(180,236,255,0.40)]" />
            <div className="absolute left-[6%] top-[20%] h-[58%] w-[44%] rounded-full bg-white" />
            <div className="absolute left-[31%] top-[0%] h-[76%] w-[50%] rounded-full bg-white" />
            <div className="absolute right-[0%] top-[30%] h-[56%] w-[38%] rounded-full bg-white" />
            <motion.div
              className="absolute left-1/2 top-[76%] h-[42%] w-[18%] -translate-x-1/2 rounded-b-[10px] bg-[#ff4138] shadow-[0_18px_38px_rgba(255,65,56,0.42)]"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute left-1/2 top-[116%] h-0 w-0 -translate-x-1/2 border-x-[22px] border-t-[30px] border-x-transparent border-t-[#ff4138]"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>

          {CLOUD_GRAPHIC_NODES.map((node) => (
            <CloudTopicNode key={node.label} node={node} ready={ready} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

type DataScienceVennNode = {
  label: string;
  visual: "computer" | "ml" | "stats" | "software" | "analysis" | "business";
  left: string;
  top: string;
  color: string;
  textColor: string;
  delay: number;
};

const DATA_SCIENCE_VENN_NODES: DataScienceVennNode[] = [
  { label: "COMPUTER SCIENCE / IT", visual: "computer", left: "22%", top: "27%", color: "#1e9fd1", textColor: "#1f2a44", delay: 0.00 },
  { label: "MACHINE LEARNING", visual: "ml", left: "50%", top: "24%", color: "#0f7fb8", textColor: "#ffffff", delay: 0.18 },
  { label: "STATISTICAL MATHEMATICS", visual: "stats", left: "78%", top: "27%", color: "#f3ae35", textColor: "#1f2a44", delay: 0.36 },
  { label: "SOFTWARE DEVELOPMENT", visual: "software", left: "35%", top: "57%", color: "#7b5fbd", textColor: "#ffffff", delay: 0.54 },
  { label: "DATA ANALYSIS", visual: "analysis", left: "65%", top: "57%", color: "#ef9f33", textColor: "#ffffff", delay: 0.72 },
  { label: "BUSINESS / DOMAIN KNOWLEDGE", visual: "business", left: "50%", top: "82%", color: "#ef5c62", textColor: "#ffffff", delay: 0.90 },
];

function DataScienceIllustration({
  visual,
  color,
}: {
  visual: DataScienceVennNode["visual"];
  color: string;
}) {
  const ink = "#26304a";
  const soft = "#eef6fb";

  if (visual === "computer") {
    return (
      <svg viewBox="0 0 140 110" className="h-[clamp(4.6rem,10vmin,7.2rem)] w-[clamp(5.8rem,13vmin,9rem)] drop-shadow-[0_8px_14px_rgba(15,23,42,0.18)]" aria-hidden="true">
        <rect x="24" y="10" width="72" height="46" rx="3" fill={soft} stroke={ink} strokeWidth="4" />
        <path d="M35 43h50" stroke={color} strokeWidth="5" strokeLinecap="round" />
        <path d="M42 35c8-14 17 9 24-4 8-15 15 5 23-11" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <circle cx="78" cy="26" r="7" fill="#c9dbe8" stroke={ink} strokeWidth="3" />
        <path d="M60 58h14v10H60z" fill="#e7eef4" stroke={ink} strokeWidth="3" />
        <rect x="11" y="70" width="106" height="27" rx="4" fill="#f8fbff" stroke={ink} strokeWidth="4" />
        {Array.from({ length: 5 }).map((_, row) =>
          Array.from({ length: 10 }).map((__, col) => (
            <rect key={`${row}-${col}`} x={20 + col * 8} y={77 + row * 4} width="5" height="2.5" rx="1" fill={col > 7 && row > 2 ? color : "#b9c9d5"} />
          )),
        )}
        <path d="M8 56l5 5 7-12M101 6l5 5 7-12" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (visual === "ml") {
    return (
      <svg viewBox="0 0 140 125" className="h-[clamp(4.7rem,10vmin,7.4rem)] w-[clamp(5.2rem,12vmin,8.2rem)] drop-shadow-[0_8px_14px_rgba(15,23,42,0.2)]" aria-hidden="true">
        <path d="M70 9l53 15-53 16-53-16z" fill="#f8fbff" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <path d="M31 30v26" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <circle cx="31" cy="62" r="5" fill={color} stroke={ink} strokeWidth="3" />
        <circle cx="70" cy="70" r="31" fill="#d9e8f1" stroke={ink} strokeWidth="4" />
        {Array.from({ length: 10 }).map((_, i) => {
          const angle = (i / 10) * Math.PI * 2;
          const x = 70 + Math.cos(angle) * 38;
          const y = 70 + Math.sin(angle) * 38;
          return <rect key={i} x={x - 4} y={y - 4} width="8" height="8" rx="2" fill="#d9e8f1" stroke={ink} strokeWidth="3" transform={`rotate(${(angle * 180) / Math.PI} ${x} ${y})`} />;
        })}
        <circle cx="59" cy="66" r="4" fill={color} />
        <circle cx="81" cy="66" r="4" fill={color} />
        <path d="M59 82c8 8 18 8 26 0" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
        <path d="M109 47l5 5 7-12M20 82l5 5 7-12" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (visual === "stats") {
    return (
      <svg viewBox="0 0 150 115" className="h-[clamp(4.7rem,10vmin,7.4rem)] w-[clamp(6rem,13vmin,9.5rem)] drop-shadow-[0_8px_14px_rgba(15,23,42,0.18)]" aria-hidden="true">
        <path d="M21 92h108M31 92V30" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M31 30l-12 14M31 30l12 14" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
        <rect x="50" y="58" width="12" height="34" fill="#38a5d7" stroke={ink} strokeWidth="3" />
        <rect x="71" y="38" width="12" height="54" fill="#f4f7fb" stroke={ink} strokeWidth="3" />
        <rect x="92" y="50" width="12" height="42" fill="#e95b62" stroke={ink} strokeWidth="3" />
        <rect x="113" y="66" width="12" height="26" fill="#37a0d2" stroke={ink} strokeWidth="3" />
        <path d="M20 78c15-29 31 27 48-7 17-35 35 25 61-10" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M19 56c15-29 31 27 48-7 17-35 35 25 61-10" fill="none" stroke="#fff7d7" strokeWidth="4" strokeLinecap="round" />
        <path d="M119 12l5 5 7-12M100 20l4 4 6-10" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (visual === "software") {
    return (
      <svg viewBox="0 0 140 115" className="h-[clamp(4.4rem,9.5vmin,7rem)] w-[clamp(5.8rem,12.5vmin,9rem)] drop-shadow-[0_8px_14px_rgba(15,23,42,0.2)]" aria-hidden="true">
        <rect x="22" y="15" width="82" height="56" rx="4" fill={soft} stroke={ink} strokeWidth="4" />
        <path d="M35 33h22M35 44h10M50 44h24M35 55h38" stroke={color} strokeWidth="4" strokeLinecap="round" />
        <path d="M51 82h24M63 72v10" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M91 75l23 23" stroke={ink} strokeWidth="9" strokeLinecap="round" />
        <path d="M103 45l-13 13 10 10 13-13a16 16 0 0 0 10-17l-11 11-6-6 11-11a16 16 0 0 0-14 13z" fill="#f6fbff" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      </svg>
    );
  }

  if (visual === "analysis") {
    return (
      <svg viewBox="0 0 150 120" className="h-[clamp(4.7rem,10vmin,7.4rem)] w-[clamp(6rem,13vmin,9.5rem)] drop-shadow-[0_8px_14px_rgba(15,23,42,0.2)]" aria-hidden="true">
        <path d="M21 93h98M29 91l25-24 22 16 38-47" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M104 37h16v16" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="95" cy="49" r="26" fill="#f8fbff" stroke={ink} strokeWidth="5" />
        <path d="M95 49V25a24 24 0 0 1 21 14z" fill="#f4c34e" stroke={ink} strokeWidth="3" />
        <path d="M95 49l21-10a24 24 0 0 1-10 29z" fill="#e95b62" stroke={ink} strokeWidth="3" />
        <path d="M95 49l11 19a24 24 0 0 1-30-6z" fill="#38a5d7" stroke={ink} strokeWidth="3" />
        <path d="M113 69l19 19" stroke={ink} strokeWidth="8" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 145 130" className="h-[clamp(4.8rem,10vmin,7.6rem)] w-[clamp(5.8rem,12.5vmin,9rem)] drop-shadow-[0_8px_14px_rgba(15,23,42,0.2)]" aria-hidden="true">
      <path d="M26 39c0-13 18-13 18 0v52c0 13-18 13-18 0zM101 39c0-13 18-13 18 0v52c0 13-18 13-18 0z" fill="#f8fbff" stroke={ink} strokeWidth="4" />
      <rect x="37" y="33" width="74" height="64" rx="4" fill="#f8fbff" stroke={ink} strokeWidth="4" />
      <circle cx="74" cy="36" r="23" fill="#ffd364" stroke={ink} strokeWidth="4" />
      <path d="M74 22v28M63 42c6 7 23 6 23-4 0-13-22-4-22-15 0-9 15-10 22-3" fill="none" stroke="#d76a22" strokeWidth="5" strokeLinecap="round" />
      <circle cx="74" cy="79" r="23" fill="#dff1ff" stroke={ink} strokeWidth="4" />
      <path d="M74 57l7 22-7 22-7-22z" fill="#e85b63" stroke={ink} strokeWidth="3" />
      <path d="M52 79h44M74 57v44" stroke="#4a9dcc" strokeWidth="3" />
      <path d="M113 96l5 5 7-12M17 31l5 5 7-12" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DataScienceNode({
  node,
  ready,
}: {
  node: DataScienceVennNode;
  ready: boolean;
}) {
  return (
    <motion.div
      className="absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 text-center"
      style={{
        left: node.left,
        top: node.top,
        opacity: ready ? 1 : 0,
        transition: "opacity 0.35s ease",
      }}
      animate={{ y: [0, -7, 0], scale: [1, 1.025, 1] }}
      transition={{
        duration: 5.2,
        delay: node.delay,
        ease: "easeInOut",
        repeat: Number.POSITIVE_INFINITY,
      }}
    >
      <motion.div
        style={{ transformOrigin: "center center" }}
        animate={{ rotate: [0, 360] }}
        transition={{
          duration: 10,
          ease: "linear",
          repeat: Number.POSITIVE_INFINITY,
        }}
      >
        <DataScienceIllustration visual={node.visual} color={node.color} />
      </motion.div>
      <div
        className="max-w-[9rem] text-[clamp(0.58rem,1.3vmin,0.85rem)] font-black uppercase leading-tight drop-shadow-[0_1px_3px_rgba(255,255,255,0.55)]"
        style={{ color: node.textColor, textShadow: node.textColor === "#ffffff" ? "0 2px 9px rgba(0,0,0,0.36)" : "0 1px 0 rgba(255,255,255,0.5)" }}
      >
        {node.label}
      </div>
    </motion.div>
  );
}

function DataScienceAnalyticsHoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          textAlign: "center",
          pointerEvents: "none",
          zIndex: 10,
          padding: "0.5rem 1rem",
          fontFamily: "inherit",
          fontWeight: 900,
          fontSize: "clamp(1.4rem, 3vw, 2.2rem)",
          letterSpacing: "0",
          color: "#fff7e7",
          textShadow: "0 2px 24px rgba(255,176,54,0.72), 0 2px 8px rgba(15,23,42,0.55)",
          opacity: ready ? 1 : 0,
          transition: "opacity 0.35s ease",
        }}
      >
        DATA SCIENCE &amp; ANALYTICS
      </div>

      <motion.div
        className="absolute inset-x-[2%] bottom-[2%] top-[10%]"
        animate={{ y: [0, -8, 0], scale: [1, 1.01, 1] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="absolute inset-0">
          <motion.div
            className="absolute left-[35%] top-[36%] h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#28a9dc]/88 mix-blend-screen shadow-[0_22px_70px_rgba(40,169,220,0.28)]"
            animate={{ scale: [1, 1.025, 1] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute left-[65%] top-[36%] h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffc54f]/88 mix-blend-screen shadow-[0_22px_70px_rgba(255,197,79,0.25)]"
            animate={{ scale: [1, 1.025, 1] }}
            transition={{ duration: 6.5, delay: 0.35, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute left-1/2 top-[60%] h-[44%] w-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f15b64]/88 mix-blend-screen shadow-[0_22px_70px_rgba(241,91,100,0.25)]"
            animate={{ scale: [1, 1.025, 1] }}
            transition={{ duration: 6.5, delay: 0.7, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.div
            className="absolute left-1/2 top-[46%] z-30 flex h-[clamp(7.5rem,20vmin,12rem)] w-[clamp(7.5rem,20vmin,12rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-white/95 text-center shadow-[0_28px_70px_rgba(15,23,42,0.24)]"
            animate={{ y: [0, -5, 0], rotate: [0, 1.3, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <svg viewBox="0 0 120 76" className="mb-2 h-[30%] w-[46%]" aria-hidden="true">
              <ellipse cx="60" cy="38" rx="46" ry="13" fill="none" stroke="#b9c5d2" strokeWidth="3" />
              <ellipse cx="60" cy="38" rx="46" ry="13" fill="none" stroke="#b9c5d2" strokeWidth="3" transform="rotate(62 60 38)" />
              <ellipse cx="60" cy="38" rx="46" ry="13" fill="none" stroke="#b9c5d2" strokeWidth="3" transform="rotate(-62 60 38)" />
              <rect x="42" y="23" width="36" height="36" rx="4" fill="#dff1ff" stroke="#26304a" strokeWidth="4" />
              <ellipse cx="60" cy="23" rx="18" ry="7" fill="#f8fbff" stroke="#26304a" strokeWidth="4" />
              <path d="M42 34c0 4 8 7 18 7s18-3 18-7M42 46c0 4 8 7 18 7s18-3 18-7" fill="none" stroke="#3a82b5" strokeWidth="3" />
            </svg>
            <div className="text-[clamp(1.05rem,2.9vmin,1.85rem)] font-black uppercase leading-[0.96] text-[#26304a]">
              DATA
              <br />
              SCIENCE
            </div>
          </motion.div>

          {DATA_SCIENCE_VENN_NODES.map((node) => (
            <DataScienceNode key={node.label} node={node} ready={ready} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

const AI_ML_NERVES = [
  { d: "M154 48L126 64L126 91L98 106", delay: 0.0 },
  { d: "M158 89L128 107L128 135L101 151", delay: 0.18 },
  { d: "M155 134L129 151L129 180L103 197", delay: 0.36 },
  { d: "M90 71L114 83L114 108L82 126", delay: 0.54 },
  { d: "M86 166L113 153L139 166L158 154", delay: 0.72 },
  { d: "M69 120L93 120L112 135L112 161", delay: 0.9 },
] as const;

const AI_ML_NODES = [
  { cx: 154, cy: 48, delay: 0.0 },
  { cx: 126, cy: 91, delay: 0.14 },
  { cx: 98, cy: 106, delay: 0.28 },
  { cx: 158, cy: 89, delay: 0.22 },
  { cx: 128, cy: 135, delay: 0.36 },
  { cx: 101, cy: 151, delay: 0.5 },
  { cx: 155, cy: 134, delay: 0.44 },
  { cx: 129, cy: 180, delay: 0.58 },
  { cx: 103, cy: 197, delay: 0.72 },
  { cx: 90, cy: 71, delay: 0.66 },
  { cx: 82, cy: 126, delay: 0.8 },
  { cx: 69, cy: 120, delay: 0.94 },
] as const;

function AiMlBrainGraphic() {
  return (
    <motion.svg
      viewBox="0 0 230 260"
      className="h-full w-full overflow-visible drop-shadow-[0_32px_58px_rgba(8,86,111,0.28)]"
      aria-hidden="true"
      animate={{ scale: [0.965, 1.045, 0.985] }}
      transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id="aiBrainFill" x1="20" x2="190" y1="28" y2="225" gradientUnits="userSpaceOnUse">
          <stop stopColor="#19bfd9" />
          <stop offset="0.58" stopColor="#0799c7" />
          <stop offset="1" stopColor="#0578a9" />
        </linearGradient>
        <radialGradient id="aiBrainGlow" cx="0" cy="0" r="1" gradientTransform="matrix(104 0 0 112 92 88)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9ff4ff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#11a0c8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.path
        d="M177 30C151 13 116 27 107 55C82 49 61 65 60 91C35 102 31 136 51 158C38 187 58 218 91 218H178C166 195 172 172 194 153C178 136 183 113 199 97C179 82 184 58 177 30Z"
        fill="url(#aiBrainFill)"
        stroke="#ffffff"
        strokeWidth="9"
        strokeLinejoin="round"
        animate={{ d: [
          "M177 30C151 13 116 27 107 55C82 49 61 65 60 91C35 102 31 136 51 158C38 187 58 218 91 218H178C166 195 172 172 194 153C178 136 183 113 199 97C179 82 184 58 177 30Z",
          "M181 25C151 8 113 25 104 57C79 50 55 66 55 94C29 106 26 138 48 161C34 191 57 224 92 224H181C166 198 174 172 199 153C181 135 187 111 203 95C182 79 188 55 181 25Z",
          "M177 30C151 13 116 27 107 55C82 49 61 65 60 91C35 102 31 136 51 158C38 187 58 218 91 218H178C166 195 172 172 194 153C178 136 183 113 199 97C179 82 184 58 177 30Z",
        ] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
      />
      <path
        d="M177 30C151 13 116 27 107 55C82 49 61 65 60 91C35 102 31 136 51 158C38 187 58 218 91 218H178C166 195 172 172 194 153C178 136 183 113 199 97C179 82 184 58 177 30Z"
        fill="url(#aiBrainGlow)"
      />
      <path d="M181 55C162 65 161 87 177 99M181 154C160 165 159 192 176 207M63 158C86 154 94 176 83 195" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.78" />
      {AI_ML_NERVES.map((nerve) => (
        <motion.path
          key={nerve.d}
          d={nerve.d}
          fill="none"
          stroke="#f5feff"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0.16, opacity: 0.5 }}
          animate={{ pathLength: [0.22, 1, 0.72], opacity: [0.55, 1, 0.68] }}
          transition={{ duration: 3.4, delay: nerve.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      {AI_ML_NODES.map((node) => (
        <motion.circle
          key={`${node.cx}-${node.cy}`}
          cx={node.cx}
          cy={node.cy}
          r="8"
          fill="#0b94bc"
          stroke="#ffffff"
          strokeWidth="6"
          initial={{ scale: 0.82, opacity: 0.72 }}
          animate={{ scale: [0.82, 1.32, 0.92], opacity: [0.72, 1, 0.78] }}
          transition={{ duration: 2.6, delay: node.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </motion.svg>
  );
}

function AiMlGearGraphic() {
  const teeth = Array.from({ length: 12 }, (_, i) => i * 30);
  const spokes = Array.from({ length: 6 }, (_, i) => i * 60);

  return (
    <svg viewBox="0 0 260 260" className="h-full w-full overflow-visible drop-shadow-[0_32px_58px_rgba(75,120,24,0.28)]" aria-hidden="true">
      <defs>
        <radialGradient id="aiGearFill" cx="0" cy="0" r="1" gradientTransform="matrix(92 0 0 92 96 72)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d7ff92" />
          <stop offset="0.56" stopColor="#93bd3f" />
          <stop offset="1" stopColor="#6f9f27" />
        </radialGradient>
      </defs>
      <motion.g
        style={{ transformOrigin: "130px 130px" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 5.8, repeat: Infinity, ease: "linear" }}
      >
        {teeth.map((angle) => (
          <rect
            key={angle}
            x="117"
            y="8"
            width="26"
            height="48"
            rx="4"
            fill="#93bd3f"
            stroke="#ffffff"
            strokeWidth="7"
            transform={`rotate(${angle} 130 130)`}
          />
        ))}
        <circle cx="130" cy="130" r="86" fill="url(#aiGearFill)" stroke="#ffffff" strokeWidth="9" />
        <circle cx="130" cy="130" r="46" fill="#8fba3e" stroke="#ffffff" strokeWidth="8" />
        {spokes.map((angle) => (
          <path
            key={angle}
            d="M130 84V49"
            stroke="#ffffff"
            strokeWidth="8"
            strokeLinecap="round"
            transform={`rotate(${angle} 130 130)`}
          />
        ))}
      </motion.g>
      <motion.g
        style={{ transformOrigin: "86px 180px" }}
        animate={{ rotate: -360 }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
      >
        {Array.from({ length: 8 }, (_, i) => i * 45).map((angle) => (
          <rect
            key={angle}
            x="79"
            y="139"
            width="14"
            height="22"
            rx="3"
            fill="#7daa2f"
            stroke="#ffffff"
            strokeWidth="4"
            transform={`rotate(${angle} 86 180)`}
          />
        ))}
        <circle cx="86" cy="180" r="28" fill="#7daa2f" stroke="#ffffff" strokeWidth="6" />
        <circle cx="86" cy="180" r="10" fill="#ffffff" opacity="0.85" />
      </motion.g>
    </svg>
  );
}

function ArtificialIntelligenceMlHoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          textAlign: "center",
          pointerEvents: "none",
          zIndex: 20,
          padding: "0.2rem 1rem",
          fontFamily: "inherit",
          fontWeight: 900,
          fontSize: "clamp(1.35rem, 3vw, 2.35rem)",
          letterSpacing: "0",
          color: "#f5feff",
          textShadow: "0 2px 26px rgba(18,184,217,0.7), 0 2px 10px rgba(29,63,18,0.55)",
          opacity: ready ? 1 : 0,
          transition: "opacity 0.35s ease",
        }}
      >
        ARTIFICIAL INTELLIGENCE / ML
      </div>

      <motion.div
        className="absolute inset-x-[2%] bottom-[4%] top-[12%]"
        animate={{ y: [0, -8, 0], scale: [1, 1.012, 1] }}
        transition={{ duration: 7.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="absolute left-[4%] top-[12%] h-[76%] w-[48%] rounded-[48%] bg-[#0db7d6]/38 blur-[6px]" />
        <div className="absolute right-[4%] top-[12%] h-[76%] w-[48%] rounded-[48%] bg-[#95bd3f]/38 blur-[6px]" />
        <div className="absolute left-[7%] top-[8%] h-[82%] w-[43%]">
          <AiMlBrainGraphic />
        </div>
        <div className="absolute right-[7%] top-[8%] h-[82%] w-[43%]">
          <AiMlGearGraphic />
        </div>

        <motion.div
          className="absolute left-1/2 top-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-[clamp(0.18rem,0.7vw,0.55rem)] text-[clamp(2.1rem,6vw,4.55rem)] font-black leading-none text-white drop-shadow-[0_16px_28px_rgba(15,23,42,0.34)]"
          animate={{ scale: [1, 1.035, 1] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <span>AI</span>
          <span className="text-[0.76em] opacity-70">/</span>
          <span>ML</span>
        </motion.div>

        <motion.div
          className="absolute left-1/2 top-[12%] z-10 h-[74%] w-[3px] -translate-x-1/2 rounded-full bg-white/70 shadow-[0_0_28px_rgba(255,255,255,0.58)]"
          animate={{ opacity: [0.55, 0.96, 0.62], scaleY: [0.94, 1.04, 0.98] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </div>
  );
}

type BlockchainBlockConfig = {
  id: string;
  x: number;
  y: number;
  size: number;
  swapX: number;
  swapY: number;
  separateX: number;
  separateY: number;
  delay: number;
  variant: "ledger" | "solid";
};

const BLOCKCHAIN_BLOCKS: BlockchainBlockConfig[] = [
  { id: "top", x: 384, y: 355, size: 104, swapX: 0, swapY: 440, separateX: 0, separateY: -54, delay: 0, variant: "solid" },
  { id: "bottom", x: 384, y: 795, size: 112, swapX: 0, swapY: -440, separateX: 0, separateY: 58, delay: 0, variant: "solid" },
  { id: "leftTop", x: 160, y: 470, size: 110, swapX: 452, swapY: 190, separateX: -58, separateY: -34, delay: 0.22, variant: "ledger" },
  { id: "rightBottom", x: 612, y: 660, size: 110, swapX: -452, swapY: -190, separateX: 58, separateY: 34, delay: 0.22, variant: "solid" },
  { id: "rightTop", x: 612, y: 470, size: 110, swapX: -452, swapY: 190, separateX: 58, separateY: -34, delay: 0.46, variant: "solid" },
  { id: "leftBottom", x: 160, y: 660, size: 110, swapX: 452, swapY: -190, separateX: -58, separateY: 34, delay: 0.46, variant: "ledger" },
];

const BLOCKCHAIN_SMALL_BLOCKS = [
  { x: 286, y: 520, delay: 0.1 },
  { x: 482, y: 520, delay: 0.35 },
  { x: 284, y: 670, delay: 0.6 },
  { x: 484, y: 670, delay: 0.85 },
  { x: 384, y: 615, delay: 1.1 },
] as const;

const BLOCKCHAIN_NETWORK_LINES = [
  "M384 590L384 355",
  "M384 590L384 795",
  "M384 590L160 470",
  "M384 590L612 470",
  "M384 590L160 660",
  "M384 590L612 660",
  "M160 470L160 660",
  "M612 470L612 660",
  "M160 470L384 355L612 470",
  "M160 660L384 795L612 660",
] as const;

function BlockchainCube({
  block,
  compact = false,
}: {
  block: BlockchainBlockConfig;
  compact?: boolean;
}) {
  const scale = block.size / 120;
  const cyan = compact ? "#13f5ff" : "#20dcff";
  const purple = compact ? "#a12cff" : "#b32dff";
  const blue = compact ? "#144ed9" : "#135eea";
  const topId = `blockchainTop-${block.id}`;
  const leftId = `blockchainLeft-${block.id}`;
  const rightId = `blockchainRight-${block.id}`;

  return (
    <motion.g
      style={{ transformOrigin: `${block.x}px ${block.y}px` }}
      initial={{ opacity: 0, scale: 0.68 }}
      animate={{
        opacity: 1,
        x: [0, block.separateX, block.swapX * 0.42, block.swapX, block.swapX, 0],
        y: [0, block.separateY, block.swapY * 0.42 - 18, block.swapY, block.swapY, 0],
        scale: [1, 1.1, 0.96, 1.08, 1, 1],
        rotate: [0, block.separateX > 0 ? 9 : -9, block.swapX > 0 ? -12 : 12, 0, block.swapX > 0 ? 5 : -5, 0],
      }}
      transition={{
        opacity: { duration: 0.35, delay: block.delay },
        default: {
          duration: 8.2,
          delay: block.delay,
          times: [0, 0.18, 0.45, 0.62, 0.78, 1],
          repeat: Infinity,
          ease: "easeInOut",
        },
      }}
    >
      <g transform={`translate(${block.x - 60 * scale} ${block.y - 54 * scale}) scale(${scale})`}>
        <defs>
          <linearGradient id={topId} x1="18" x2="102" y1="4" y2="46" gradientUnits="userSpaceOnUse">
            <stop stopColor={cyan} />
            <stop offset="1" stopColor="#5d6bff" />
          </linearGradient>
          <linearGradient id={leftId} x1="20" x2="62" y1="24" y2="96" gradientUnits="userSpaceOnUse">
            <stop stopColor={purple} />
            <stop offset="1" stopColor="#5e2cc6" />
          </linearGradient>
          <linearGradient id={rightId} x1="60" x2="102" y1="24" y2="96" gradientUnits="userSpaceOnUse">
            <stop stopColor={blue} />
            <stop offset="1" stopColor="#111b80" />
          </linearGradient>
        </defs>
        <polygon points="20,24 60,4 100,24 60,46" fill={`url(#${topId})`} stroke="#f6fbff" strokeWidth="2.2" />
        <polygon points="20,24 60,46 60,96 20,72" fill={`url(#${leftId})`} stroke="#f6fbff" strokeWidth="2.2" />
        <polygon points="60,46 100,24 100,72 60,96" fill={`url(#${rightId})`} stroke="#f6fbff" strokeWidth="2.2" />
        <path d="M60 46V96" stroke="#f8fbff" strokeWidth="2.2" opacity="0.78" />
        {block.variant === "ledger" && (
          <>
            {[0, 1, 2, 3, 4].map((row) => (
              <motion.path
                key={row}
                d={`M30 ${36 + row * 8}H51M30 ${40 + row * 8}H43`}
                stroke="#95f7ff"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0.2, opacity: 0.48 }}
                animate={{ pathLength: [0.2, 1, 0.55], opacity: [0.48, 0.96, 0.62] }}
                transition={{ duration: 2.6, delay: row * 0.18 + block.delay, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
            {[0, 1, 2, 3].map((row) => (
              <motion.path
                key={row}
                d={`M72 ${42 + row * 9}V${54 + row * 9}`}
                stroke="#95f7ff"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ opacity: 0.35 }}
                animate={{ opacity: [0.35, 0.95, 0.45] }}
                transition={{ duration: 2.1, delay: row * 0.2 + block.delay, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
          </>
        )}
        <path d="M34 20L60 8L86 20" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.35" />
        <path d="M28 78L52 90M92 78L68 90" stroke="#ffffff" strokeWidth="1.5" opacity="0.2" />
      </g>
    </motion.g>
  );
}

function BlockchainHub() {
  const meridians = [-55, -28, 0, 28, 55];

  return (
    <motion.g
      style={{ transformOrigin: "384px 590px" }}
      animate={{ rotate: [0, 3, -3, 0], scale: [1, 1.035, 1] }}
      transition={{ duration: 6.4, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <radialGradient id="blockchainHubFill" cx="0" cy="0" r="1" gradientTransform="matrix(92 0 0 92 334 530)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#21f4ff" />
          <stop offset="0.58" stopColor="#205ee8" />
          <stop offset="1" stopColor="#4516a9" />
        </radialGradient>
      </defs>
      <circle cx="384" cy="590" r="87" fill="url(#blockchainHubFill)" stroke="#5ff8ff" strokeWidth="4" opacity="0.96" />
      <circle cx="384" cy="590" r="91" fill="none" stroke="#9cfbff" strokeWidth="1.5" opacity="0.35" />
      <ellipse cx="384" cy="590" rx="78" ry="24" fill="none" stroke="#8df6ff" strokeWidth="2" opacity="0.62" />
      <ellipse cx="384" cy="590" rx="78" ry="24" fill="none" stroke="#8df6ff" strokeWidth="2" opacity="0.44" transform="rotate(52 384 590)" />
      <ellipse cx="384" cy="590" rx="78" ry="24" fill="none" stroke="#8df6ff" strokeWidth="2" opacity="0.44" transform="rotate(-52 384 590)" />
      {meridians.map((offset) => (
        <path
          key={offset}
          d={`M${384 + offset} 510C${384 + offset * 0.32} 550 ${384 + offset * 0.32} 630 ${384 + offset} 670`}
          fill="none"
          stroke="#94f7ff"
          strokeWidth="1.7"
          opacity="0.5"
        />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2;
        return (
          <motion.circle
            key={i}
            cx={384 + Math.cos(angle) * 76}
            cy={590 + Math.sin(angle) * 52}
            r="4.5"
            fill="#b5fbff"
            animate={{ scale: [0.7, 1.45, 0.85], opacity: [0.55, 1, 0.62] }}
            transition={{ duration: 2.5, delay: i * 0.24, repeat: Infinity, ease: "easeInOut" }}
          />
        );
      })}
    </motion.g>
  );
}

function BlockchainSmallCube({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <motion.g
      style={{ transformOrigin: `${x}px ${y}px` }}
      animate={{
        x: [0, x < 384 ? -20 : 20, x < 384 ? 34 : -34, 0],
        y: [0, -18, 16, 0],
        rotate: [0, x < 384 ? -16 : 16, x < 384 ? 12 : -12, 0],
        scale: [1, 1.16, 0.9, 1],
      }}
      transition={{ duration: 5.6, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <g transform={`translate(${x - 24} ${y - 22}) scale(0.42)`}>
        <polygon points="20,24 60,4 100,24 60,46" fill="#19eaff" stroke="#f8fbff" strokeWidth="2.4" />
        <polygon points="20,24 60,46 60,96 20,72" fill="#b028ff" stroke="#f8fbff" strokeWidth="2.4" />
        <polygon points="60,46 100,24 100,72 60,96" fill="#1659e8" stroke="#f8fbff" strokeWidth="2.4" />
      </g>
    </motion.g>
  );
}

function BlockchainWeb3HoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <motion.svg
        viewBox="0 0 768 1152"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.92 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <linearGradient id="blockchainLineGradient" x1="110" x2="660" y1="330" y2="840" gradientUnits="userSpaceOnUse">
            <stop stopColor="#19f5ff" />
            <stop offset="0.5" stopColor="#7c39ff" />
            <stop offset="1" stopColor="#14f1ff" />
          </linearGradient>
        </defs>

        <motion.g
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "384px 590px" }}
          opacity="0.42"
        >
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <path key={angle} d="M384 590L384 305" stroke="#20f4ff" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${angle} 384 590)`} />
          ))}
        </motion.g>

        {BLOCKCHAIN_NETWORK_LINES.map((line, index) => (
          <motion.path
            key={line}
            d={line}
            fill="none"
            stroke="url(#blockchainLineGradient)"
            strokeWidth={index < 6 ? 8 : 2.4}
            strokeLinecap="round"
            opacity={index < 6 ? 0.68 : 0.28}
            initial={{ pathLength: 0.25 }}
            animate={{ pathLength: [0.25, 1, 0.56], opacity: index < 6 ? [0.44, 0.9, 0.58] : [0.18, 0.42, 0.24] }}
            transition={{ duration: 4.2, delay: index * 0.1, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        <BlockchainHub />
        {BLOCKCHAIN_SMALL_BLOCKS.map((block) => (
          <BlockchainSmallCube key={`${block.x}-${block.y}`} x={block.x} y={block.y} delay={block.delay} />
        ))}
        {BLOCKCHAIN_BLOCKS.map((block) => (
          <BlockchainCube key={block.id} block={block} />
        ))}

        {[{ x: 132, y: 375 }, { x: 636, y: 375 }, { x: 236, y: 860 }, { x: 532, y: 860 }].map((arrow, index) => (
          <motion.path
            key={`${arrow.x}-${arrow.y}`}
            d={`M${arrow.x - 26} ${arrow.y - 18}L${arrow.x} ${arrow.y}L${arrow.x - 14} ${arrow.y + 30}`}
            fill="none"
            stroke="#1cf8ff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ opacity: 0.28 }}
            animate={{ opacity: [0.28, 1, 0.36], x: [0, index % 2 === 0 ? 16 : -16, 0], y: [0, -10, 0] }}
            transition={{ duration: 3.2, delay: index * 0.35, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </motion.svg>

      <motion.div
        className="absolute left-1/2 top-[28%] z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center text-white drop-shadow-[0_18px_38px_rgba(0,0,0,0.55)]"
        initial={{ opacity: 0, y: 18, scale: 0.92 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 18, scale: ready ? 1 : 0.92 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="text-[clamp(2.2rem,7.5vw,4.9rem)] font-black leading-[0.88] tracking-normal">
          Blockchain
        </div>
        <div className="text-[clamp(1.2rem,3.8vw,2.55rem)] font-black leading-none">&amp;</div>
        <div className="text-[clamp(2.05rem,7vw,4.55rem)] font-black leading-[0.88] tracking-normal">
          Web3
        </div>
      </motion.div>
    </div>
  );
}

const INFRA_CIRCUIT_LINES = [
  { d: "M384 500V270", delay: 0.0 },
  { d: "M324 515H176V402H122", delay: 0.15 },
  { d: "M444 515H592V402H646", delay: 0.3 },
  { d: "M304 610H164V724H108", delay: 0.45 },
  { d: "M464 610H604V724H660", delay: 0.6 },
  { d: "M384 700V845", delay: 0.75 },
  { d: "M344 430V336H274V236", delay: 0.9 },
  { d: "M424 430V336H494V236", delay: 1.05 },
  { d: "M262 578H194", delay: 1.2 },
  { d: "M506 578H574", delay: 1.35 },
] as const;

const INFRA_PULSE_NODES = [
  { cx: 384, cy: 270, delay: 0.0 },
  { cx: 122, cy: 402, delay: 0.18 },
  { cx: 646, cy: 402, delay: 0.36 },
  { cx: 108, cy: 724, delay: 0.54 },
  { cx: 660, cy: 724, delay: 0.72 },
  { cx: 384, cy: 845, delay: 0.9 },
  { cx: 274, cy: 236, delay: 1.08 },
  { cx: 494, cy: 236, delay: 1.26 },
  { cx: 194, cy: 578, delay: 1.44 },
  { cx: 574, cy: 578, delay: 1.62 },
] as const;

function InfrastructureServerStack() {
  const rackRows = [
    { y: 0, delay: 0.0 },
    { y: 76, delay: 0.18 },
    { y: 152, delay: 0.36 },
  ];

  return (
    <motion.g
      style={{ transformOrigin: "384px 568px" }}
      animate={{ y: [0, -10, 0], scale: [1, 1.025, 1] }}
      transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id="infraServerFace" x1="288" x2="492" y1="430" y2="660" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10234a" />
          <stop offset="0.62" stopColor="#111837" />
          <stop offset="1" stopColor="#070d21" />
        </linearGradient>
        <linearGradient id="infraServerTop" x1="310" x2="482" y1="394" y2="458" gradientUnits="userSpaceOnUse">
          <stop stopColor="#36fff4" stopOpacity="0.82" />
          <stop offset="1" stopColor="#2c5cff" stopOpacity="0.58" />
        </linearGradient>
      </defs>
      <polygon points="300,404 468,404 498,434 330,434" fill="url(#infraServerTop)" opacity="0.56" />
      <polygon points="468,404 498,434 498,658 468,628" fill="#132a63" opacity="0.7" />
      {rackRows.map((row) => (
        <motion.g
          key={row.y}
          animate={{ x: [0, row.y === 76 ? 6 : -4, 0] }}
          transition={{ duration: 4.8, delay: row.delay, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect x="300" y={430 + row.y} width="168" height="54" rx="12" fill="url(#infraServerFace)" stroke="#2af6f0" strokeWidth="6" />
          <polygon points={`468,${430 + row.y} 498,${460 + row.y} 498,${514 + row.y} 468,${484 + row.y}`} fill="#101f4e" stroke="#2af6f0" strokeWidth="4" opacity="0.78" />
          <circle cx="326" cy={457 + row.y} r="8" fill="#2afff0" />
          <circle cx="350" cy={457 + row.y} r="6" fill="#49ff35" />
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={408 + i * 24}
              cy={457 + row.y}
              r="5"
              fill="#57ff35"
              animate={{ opacity: [0.35, 1, 0.45], scale: [0.75, 1.25, 0.85] }}
              transition={{ duration: 1.8, delay: row.delay + i * 0.18, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </motion.g>
      ))}
      <rect x="320" y="662" width="54" height="24" fill="#0f1834" stroke="#2af6f0" strokeWidth="5" />
      <rect x="398" y="662" width="54" height="24" fill="#0f1834" stroke="#2af6f0" strokeWidth="5" />
    </motion.g>
  );
}

function InfrastructureCloud({ x, y, scale = 1, delay = 0 }: { x: number; y: number; scale?: number; delay?: number }) {
  return (
    <motion.g
      style={{ transformOrigin: `${x + 85 * scale}px ${y + 52 * scale}px` }}
      animate={{ y: [0, -10, 0], scale: [1, 1.035, 1] }}
      transition={{ duration: 5.4, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <path
          d="M36 92C15 90 0 75 0 55C0 36 15 21 36 20C45 7 61 0 80 0C107 0 128 17 134 41C157 39 176 55 176 76C176 96 160 110 138 110H38C37 110 37 110 36 110"
          fill="rgba(12,22,48,0.72)"
          stroke="#2af6f0"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[54, 88, 124].map((cx, i) => (
          <g key={cx}>
            <path d={`M${cx} 110V${148 + i * 10}`} stroke="#2af6f0" strokeWidth="5" strokeLinecap="round" />
            <motion.circle
              cx={cx}
              cy={158 + i * 10}
              r="10"
              fill="#111a38"
              stroke="#2af6f0"
              strokeWidth="5"
              animate={{ scale: [0.8, 1.25, 0.9], opacity: [0.72, 1, 0.76] }}
              transition={{ duration: 2.6, delay: delay + i * 0.24, repeat: Infinity, ease: "easeInOut" }}
            />
          </g>
        ))}
        <motion.circle
          cx="88"
          cy="54"
          r="13"
          fill="#2afff0"
          animate={{ opacity: [0.45, 1, 0.48], scale: [0.82, 1.22, 0.88] }}
          transition={{ duration: 2.2, delay, repeat: Infinity, ease: "easeInOut" }}
        />
      </g>
    </motion.g>
  );
}

function InfrastructureShield({ x, y, scale = 1, delay = 0 }: { x: number; y: number; scale?: number; delay?: number }) {
  return (
    <motion.g
      style={{ transformOrigin: `${x + 70 * scale}px ${y + 78 * scale}px` }}
      animate={{ y: [0, -8, 0], rotate: [0, -2, 0] }}
      transition={{ duration: 4.8, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <path d="M70 10C94 30 118 31 136 31V77C136 117 107 143 70 158C33 143 4 117 4 77V31C22 31 46 30 70 10Z" fill="rgba(10,21,48,0.74)" stroke="#2af6f0" strokeWidth="8" />
        <path d="M70 30C88 45 104 47 118 47V78C118 106 98 124 70 137C42 124 22 106 22 78V47C36 47 52 45 70 30Z" fill="rgba(45,255,54,0.16)" stroke="#49ff35" strokeWidth="6" />
        <motion.path
          d="M76 54L55 88H73L64 116L91 76H72Z"
          fill="#49ff35"
          animate={{ opacity: [0.68, 1, 0.72], scale: [0.94, 1.08, 0.96] }}
          transition={{ duration: 2.4, delay, repeat: Infinity, ease: "easeInOut" }}
        />
      </g>
    </motion.g>
  );
}

function InfrastructureLaptop({ x, y, scale = 1, delay = 0 }: { x: number; y: number; scale?: number; delay?: number }) {
  return (
    <motion.g
      style={{ transformOrigin: `${x + 88 * scale}px ${y + 70 * scale}px` }}
      animate={{ y: [0, 9, 0], rotate: [0, 2, 0] }}
      transition={{ duration: 5.1, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <path d="M40 12H136C145 12 152 19 152 28V96H24V28C24 19 31 12 40 12Z" fill="rgba(9,19,44,0.78)" stroke="#49ff35" strokeWidth="8" />
        <path d="M4 116H172L156 96H20Z" fill="rgba(14,30,69,0.86)" stroke="#2af6f0" strokeWidth="8" />
        <path d="M88 31C104 45 119 46 129 46V74C129 99 111 113 88 124C65 113 47 99 47 74V46C57 46 72 45 88 31Z" fill="none" stroke="#49ff35" strokeWidth="6" />
        <motion.path
          d="M93 55L76 80H90L83 101L104 71H91Z"
          fill="#49ff35"
          animate={{ opacity: [0.7, 1, 0.76], scale: [0.94, 1.12, 0.98] }}
          transition={{ duration: 2.2, delay, repeat: Infinity, ease: "easeInOut" }}
        />
      </g>
    </motion.g>
  );
}

function InfrastructureHub({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <motion.g
      style={{ transformOrigin: `${x}px ${y}px` }}
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 7.2, delay, repeat: Infinity, ease: "linear" }}
    >
      <circle cx={x} cy={y} r="32" fill="rgba(20,255,240,0.16)" stroke="#49ff35" strokeWidth="8" />
      <circle cx={x} cy={y} r="18" fill="#49ff35" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <path key={angle} d={`M${x} ${y - 46}V${y - 62}`} stroke="#2af6f0" strokeWidth="5" strokeLinecap="round" transform={`rotate(${angle} ${x} ${y})`} />
      ))}
    </motion.g>
  );
}

function ItInfrastructureNetworkingHoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <motion.svg
        viewBox="0 0 768 1152"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.92 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <filter id="infraGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feColorMatrix in="blur" values="0 0 0 0 0.05 0 0 0 0 1 0 0 0 0 0.9 0 0 0 0.85 0" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="infraTraceGradient" x1="96" x2="672" y1="220" y2="840" gradientUnits="userSpaceOnUse">
            <stop stopColor="#36fff4" />
            <stop offset="0.58" stopColor="#2af6f0" />
            <stop offset="1" stopColor="#49ff35" />
          </linearGradient>
        </defs>

        <g opacity="0.42">
          {[95, 168, 604, 676].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 190V350`} stroke="#2af6f0" strokeWidth="3" strokeLinecap="round" />
              <path d={`M${x} 310H${x + (i < 2 ? 70 : -70)}`} stroke="#2af6f0" strokeWidth="3" strokeLinecap="round" />
              <motion.circle
                cx={x}
                cy={190}
                r="9"
                fill="#2af6f0"
                animate={{ opacity: [0.35, 1, 0.45], scale: [0.8, 1.3, 0.9] }}
                transition={{ duration: 2.8, delay: i * 0.25, repeat: Infinity, ease: "easeInOut" }}
              />
            </g>
          ))}
          {[126, 222, 546, 642].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 830V990`} stroke="#2af6f0" strokeWidth="3" strokeLinecap="round" />
              <path d={`M${x} 910H${x + (i < 2 ? 70 : -70)}`} stroke="#2af6f0" strokeWidth="3" strokeLinecap="round" />
              <motion.circle
                cx={x}
                cy={990}
                r="9"
                fill="#2af6f0"
                animate={{ opacity: [0.35, 1, 0.45], scale: [0.8, 1.3, 0.9] }}
                transition={{ duration: 2.8, delay: 0.5 + i * 0.25, repeat: Infinity, ease: "easeInOut" }}
              />
            </g>
          ))}
        </g>

        {INFRA_CIRCUIT_LINES.map((line, index) => (
          <motion.path
            key={line.d}
            d={line.d}
            fill="none"
            stroke="url(#infraTraceGradient)"
            strokeWidth={index < 6 ? 7 : 4}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.12, opacity: 0.38 }}
            animate={{ pathLength: [0.12, 1, 0.54], opacity: [0.38, 1, 0.52] }}
            transition={{ duration: 3.8, delay: line.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        {INFRA_PULSE_NODES.map((node) => (
          <motion.circle
            key={`${node.cx}-${node.cy}`}
            cx={node.cx}
            cy={node.cy}
            r="14"
            fill="#0c1737"
            stroke={node.cy > 760 ? "#49ff35" : "#2af6f0"}
            strokeWidth="6"
            filter="url(#infraGlow)"
            animate={{ scale: [0.82, 1.28, 0.9], opacity: [0.65, 1, 0.72] }}
            transition={{ duration: 2.5, delay: node.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        <InfrastructureCloud x={296} y={206} scale={1.0} delay={0.1} />
        <InfrastructureCloud x={516} y={380} scale={0.72} delay={0.55} />
        <InfrastructureServerStack />
        <InfrastructureHub x={160} y={620} delay={0.15} />
        <InfrastructureShield x={96} y={770} scale={0.78} delay={0.35} />
        <InfrastructureLaptop x={518} y={740} scale={0.72} delay={0.72} />

        {[{ x: 96, y: 492 }, { x: 672, y: 514 }, { x: 500, y: 842 }, { x: 270, y: 770 }].map((node, index) => (
          <motion.circle
            key={`${node.x}-${node.y}`}
            cx={node.x}
            cy={node.y}
            r={index === 1 ? 16 : 10}
            fill={index === 2 ? "#49ff35" : "#2af6f0"}
            filter="url(#infraGlow)"
            animate={{ x: [0, index % 2 === 0 ? 16 : -16, 0], y: [0, -10, 0], scale: [0.8, 1.2, 0.9] }}
            transition={{ duration: 3.1, delay: index * 0.28, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </motion.svg>

      <motion.div
        className="absolute left-1/2 bottom-[7%] z-20 flex -translate-x-1/2 flex-col items-center text-center drop-shadow-[0_16px_34px_rgba(0,0,0,0.48)]"
        initial={{ opacity: 0, y: 20, scale: 0.94 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 20, scale: ready ? 1 : 0.94 }}
        transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="text-[clamp(2.25rem,8vw,5.3rem)] font-black leading-none text-[#49ff35]">IT</div>
        <div className="mt-2 text-[clamp(1.95rem,6.6vw,4.25rem)] font-black leading-[0.98] tracking-normal text-[#28fff0]">
          Infrastructure
          <br />
          &amp; Networking
        </div>
      </motion.div>
    </div>
  );
}

const DEVOPS_PIPELINE_NODES = [
  { x: 238, y: 334, delay: 0.0, color: "#5fff2d" },
  { x: 346, y: 286, delay: 0.25, color: "#a9e54c" },
  { x: 500, y: 316, delay: 0.5, color: "#67d42e" },
  { x: 700, y: 316, delay: 0.75, color: "#67d42e" },
  { x: 854, y: 286, delay: 1.0, color: "#a9e54c" },
  { x: 962, y: 334, delay: 1.25, color: "#5fff2d" },
] as const;

function DevOpsInfinityLoop() {
  return (
    <motion.g
      style={{ transformOrigin: "302px 228px" }}
      animate={{ y: [0, -8, 0], rotate: [0, -2.5, 0] }}
      transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id="devopsLoopGradient" x1="112" x2="492" y1="145" y2="305" gradientUnits="userSpaceOnUse">
          <stop stopColor="#27640a" />
          <stop offset="0.48" stopColor="#7ecb14" />
          <stop offset="1" stopColor="#34780c" />
        </linearGradient>
        <filter id="devopsGreenGlow" x="-30%" y="-40%" width="160%" height="180%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feColorMatrix in="blur" values="0 0 0 0 0.33 0 0 0 0 1 0 0 0 0 0.09 0 0 0 0.72 0" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <motion.path
        d="M124 228C164 126 246 126 302 228C358 330 440 330 480 228C440 126 358 126 302 228C246 330 164 330 124 228Z"
        fill="none"
        stroke="url(#devopsLoopGradient)"
        strokeWidth="54"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#devopsGreenGlow)"
        animate={{ pathLength: [0.86, 1, 0.88], opacity: [0.82, 1, 0.86] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <path
        d="M124 228C164 126 246 126 302 228C358 330 440 330 480 228C440 126 358 126 302 228C246 330 164 330 124 228Z"
        fill="none"
        stroke="#e8ffd3"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.34"
      />
      {[0, 1, 2, 3].map((i) => (
        <motion.g
          key={i}
          style={{ transformOrigin: "302px 228px" }}
          animate={{
            x: [i < 2 ? -78 : 78, i < 2 ? 78 : -78, i < 2 ? -78 : 78],
            y: [i % 2 === 0 ? -48 : 48, i % 2 === 0 ? 48 : -48, i % 2 === 0 ? -48 : 48],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 5.6, delay: i * 0.7, repeat: Infinity, ease: "easeInOut" }}
        >
          <rect x={292} y={218} width="20" height="20" rx="4" fill={i % 2 === 0 ? "#5fff2d" : "#d8ff70"} stroke="#163105" strokeWidth="3" />
        </motion.g>
      ))}
      <motion.g
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="142" y="98" width="72" height="46" rx="6" fill="#182444" stroke="#a5dc35" strokeWidth="4" />
        <path d="M170 115l-14 12 14 12M186 115l14 12-14 12M181 111l-8 32" fill="none" stroke="#f6fff1" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </motion.g>
  );
}

function DevOpsPipelinePanel() {
  return (
    <motion.g
      style={{ transformOrigin: "260px 370px" }}
      animate={{ y: [0, 8, 0], rotate: [0, 1.8, 0] }}
      transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id="devopsPanelFill" x1="90" x2="390" y1="315" y2="460" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f7ffe6" />
          <stop offset="1" stopColor="#c6efa2" />
        </linearGradient>
      </defs>
      <polygon points="98,330 340,330 382,366 140,366" fill="#d7f7b5" opacity="0.78" />
      <rect x="98" y="330" width="242" height="132" rx="16" fill="url(#devopsPanelFill)" stroke="#4c8a12" strokeWidth="5" />
      <polygon points="340,330 382,366 382,498 340,462" fill="#85bd34" opacity="0.45" stroke="#4c8a12" strokeWidth="4" />
      <rect x="112" y="346" width="214" height="20" rx="8" fill="#5b9016" />
      {[0, 1, 2, 3].map((row) => (
        <g key={row}>
          <motion.path
            d={`M122 ${392 + row * 22}H304`}
            stroke="#4c8a12"
            strokeWidth="5"
            strokeLinecap="round"
            initial={{ pathLength: 0.3 }}
            animate={{ pathLength: [0.3, 1, 0.55] }}
            transition={{ duration: 2.8, delay: row * 0.22, repeat: Infinity, ease: "easeInOut" }}
          />
          <rect x="136" y={383 + row * 22} width="24" height="14" rx="3" fill="#6ba815" />
        </g>
      ))}
    </motion.g>
  );
}

function SreConsole() {
  const logRows = [
    { y: 184, color: "#ffce47", width: 58 },
    { y: 206, color: "#2ef7ff", width: 92 },
    { y: 228, color: "#ff7b6a", width: 74 },
    { y: 250, color: "#8ff04b", width: 102 },
    { y: 272, color: "#2ef7ff", width: 64 },
  ];

  return (
    <motion.g
      style={{ transformOrigin: "836px 250px" }}
      animate={{ y: [0, -8, 0], rotate: [0, 1.6, 0] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id="sreConsoleFace" x1="742" x2="940" y1="146" y2="324" gradientUnits="userSpaceOnUse">
          <stop stopColor="#17244b" />
          <stop offset="1" stopColor="#0b102a" />
        </linearGradient>
      </defs>
      <polygon points="734,144 918,144 954,174 770,174" fill="#253b67" opacity="0.72" />
      <rect x="734" y="144" width="184" height="150" rx="10" fill="url(#sreConsoleFace)" stroke="#7dab24" strokeWidth="5" />
      <polygon points="918,144 954,174 954,324 918,294" fill="#142042" stroke="#7dab24" strokeWidth="4" opacity="0.78" />
      <circle cx="888" cy="160" r="4" fill="#ffdc64" />
      <circle cx="902" cy="160" r="4" fill="#ff786c" />
      <circle cx="916" cy="160" r="4" fill="#83f04d" />
      {logRows.map((row, i) => (
        <motion.path
          key={row.y}
          d={`M768 ${row.y}H${768 + row.width}`}
          stroke={row.color}
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0.2, opacity: 0.52 }}
          animate={{ pathLength: [0.2, 1, 0.58], opacity: [0.52, 1, 0.6] }}
          transition={{ duration: 2.4, delay: i * 0.18, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <motion.rect
        x="760"
        y="176"
        width="134"
        height="90"
        rx="6"
        fill="none"
        stroke="#d8ff70"
        strokeWidth="3"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.9, 0], y: [176, 244, 176] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.g>
  );
}

function SreDeskOperator() {
  return (
    <motion.g
      style={{ transformOrigin: "856px 420px" }}
      animate={{ y: [0, 7, 0], rotate: [0, -1.3, 0] }}
      transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <path d="M720 424H1000" stroke="#1b264c" strokeWidth="12" strokeLinecap="round" />
      <path d="M748 424V528M962 424V528" stroke="#1b264c" strokeWidth="8" strokeLinecap="round" />
      <path d="M820 410H910L928 424H802Z" fill="#79b51d" stroke="#2e5f08" strokeWidth="5" />
      <circle cx="874" cy="356" r="24" fill="#b96f39" />
      <path d="M850 385C866 374 888 374 908 388L924 424H822Z" fill="#8fc53a" />
      <path d="M845 330C854 308 898 308 906 336C888 326 868 331 845 330Z" fill="#1b264c" />
      <path d="M898 388C928 398 942 410 958 424" fill="none" stroke="#b96f39" strokeWidth="10" strokeLinecap="round" />
      <path d="M842 424C842 468 840 490 818 516M900 424C916 462 918 488 938 516" fill="none" stroke="#172033" strokeWidth="16" strokeLinecap="round" />
      <path d="M806 522H846M926 522H966" stroke="#7dab24" strokeWidth="8" strokeLinecap="round" />
    </motion.g>
  );
}

function SreGears() {
  const teeth = Array.from({ length: 10 }, (_, i) => i * 36);

  return (
    <g>
      {[{ x: 1022, y: 184, size: 34, dir: 1 }, { x: 1076, y: 208, size: 42, dir: -1 }, { x: 1016, y: 246, size: 32, dir: -1 }].map((gear, index) => (
        <motion.g
          key={`${gear.x}-${gear.y}`}
          style={{ transformOrigin: `${gear.x}px ${gear.y}px` }}
          animate={{ rotate: gear.dir * 360 }}
          transition={{ duration: 4.2 + index * 0.5, repeat: Infinity, ease: "linear" }}
        >
          {teeth.map((angle) => (
            <rect
              key={angle}
              x={gear.x - 4}
              y={gear.y - gear.size - 8}
              width="8"
              height="16"
              rx="2"
              fill="#75ad1e"
              transform={`rotate(${angle} ${gear.x} ${gear.y})`}
            />
          ))}
          <circle cx={gear.x} cy={gear.y} r={gear.size} fill="#75ad1e" />
          <circle cx={gear.x} cy={gear.y} r={gear.size * 0.42} fill="#ecffd9" />
        </motion.g>
      ))}
    </g>
  );
}

function DeploymentCapsule({ delay = 0 }: { delay?: number }) {
  return (
    <motion.g
      initial={{ opacity: 0.3 }}
      animate={{
        opacity: [0.35, 1, 0.4],
        x: [-430, -140, 140, 430],
        y: [18, -28, 28, -16],
        scale: [0.78, 1.08, 0.92, 0.78],
        rotate: [0, 16, -12, 0],
      }}
      transition={{ duration: 5.4, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <g transform="translate(586 342)">
        <polygon points="0,18 24,4 48,18 24,32" fill="#d8ff70" stroke="#2e5f08" strokeWidth="3" />
        <polygon points="0,18 24,32 24,62 0,46" fill="#5fb51e" stroke="#2e5f08" strokeWidth="3" />
        <polygon points="24,32 48,18 48,46 24,62" fill="#2f7c12" stroke="#2e5f08" strokeWidth="3" />
      </g>
    </motion.g>
  );
}

function DevOpsSreHoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <motion.svg
        viewBox="0 0 1200 630"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.92 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <linearGradient id="devopsConnectorGradient" x1="190" x2="1010" y1="320" y2="320" gradientUnits="userSpaceOnUse">
            <stop stopColor="#5fff2d" />
            <stop offset="0.5" stopColor="#edfbd6" />
            <stop offset="1" stopColor="#78b51e" />
          </linearGradient>
          <filter id="devopsSoftGlow" x="-30%" y="-40%" width="160%" height="180%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feColorMatrix in="blur" values="0 0 0 0 0.42 0 0 0 0 0.95 0 0 0 0 0.1 0 0 0 0.72 0" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <motion.path
          d="M210 334C330 280 444 302 552 334C648 362 762 360 990 334"
          fill="none"
          stroke="url(#devopsConnectorGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0.18, opacity: 0.45 }}
          animate={{ pathLength: [0.18, 1, 0.52], opacity: [0.45, 1, 0.58] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        />

        <DevOpsInfinityLoop />
        <DevOpsPipelinePanel />
        <SreConsole />
        <SreDeskOperator />
        <SreGears />

        {[0, 1, 2].map((index) => (
          <DeploymentCapsule key={index} delay={index * 1.55} />
        ))}

        {DEVOPS_PIPELINE_NODES.map((node) => (
          <motion.circle
            key={`${node.x}-${node.y}`}
            cx={node.x}
            cy={node.y}
            r="13"
            fill={node.color}
            filter="url(#devopsSoftGlow)"
            animate={{ scale: [0.78, 1.35, 0.9], opacity: [0.62, 1, 0.72] }}
            transition={{ duration: 2.4, delay: node.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        <motion.g
          style={{ transformOrigin: "600px 312px" }}
          animate={{ scale: [0.92, 1.12, 0.96], rotate: [0, 3, -3, 0] }}
          transition={{ duration: 3.3, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M625 168L562 316H606L574 466L658 270H612Z" fill="#407d0b" stroke="#ecffd9" strokeWidth="7" strokeLinejoin="round" />
          <text x="600" y="326" textAnchor="middle" dominantBaseline="middle" fontSize="56" fontWeight="900" fill="#ecffd9">vs</text>
        </motion.g>
      </motion.svg>

      <motion.div
        className="absolute left-1/2 top-[8%] z-20 -translate-x-1/2 text-center text-[clamp(2rem,5.4vw,4.1rem)] font-black leading-none tracking-normal drop-shadow-[0_14px_28px_rgba(0,0,0,0.28)]"
        initial={{ opacity: 0, y: 14, scale: 0.94 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 14, scale: ready ? 1 : 0.94 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="text-[#70b91a]">SRE</span>
        <span className="px-[0.35em] text-[#22304c]">vs</span>
        <span className="text-[#70b91a]">DevOps</span>
      </motion.div>

      <motion.div
        className="absolute bottom-[6%] left-[26%] -translate-x-1/2 text-center text-[clamp(1.7rem,4.2vw,3.2rem)] font-black text-[#397c0e] drop-shadow-[0_10px_22px_rgba(0,0,0,0.2)]"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 12 }}
        transition={{ duration: 0.45, delay: 0.16 }}
      >
        DevOps
      </motion.div>
      <motion.div
        className="absolute bottom-[6%] left-[74%] -translate-x-1/2 text-center text-[clamp(1.7rem,4.2vw,3.2rem)] font-black text-[#6da818] drop-shadow-[0_10px_22px_rgba(0,0,0,0.2)]"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 12 }}
        transition={{ duration: 0.45, delay: 0.22 }}
      >
        SRE
      </motion.div>
    </div>
  );
}

const EMBEDDED_TRACE_LINES = [
  { d: "M384 512V318H326V250", delay: 0.0 },
  { d: "M356 512V376H260V304H214", delay: 0.16 },
  { d: "M328 536H208L168 496H126", delay: 0.32 },
  { d: "M328 586H196L148 634H92", delay: 0.48 },
  { d: "M356 646V762H300V848", delay: 0.64 },
  { d: "M384 660V856", delay: 0.8 },
  { d: "M412 660V762H468V848", delay: 0.96 },
  { d: "M440 646V746H542V798", delay: 1.12 },
  { d: "M440 586H572L620 634H676", delay: 1.28 },
  { d: "M440 536H560L604 492H652", delay: 1.44 },
  { d: "M412 512V376H508V304H554", delay: 1.6 },
  { d: "M384 512V266", delay: 1.76 },
] as const;

const EMBEDDED_TRACE_NODES = [
  { cx: 326, cy: 250, delay: 0.0 },
  { cx: 214, cy: 304, delay: 0.16 },
  { cx: 126, cy: 496, delay: 0.32 },
  { cx: 92, cy: 634, delay: 0.48 },
  { cx: 300, cy: 848, delay: 0.64 },
  { cx: 384, cy: 856, delay: 0.8 },
  { cx: 468, cy: 848, delay: 0.96 },
  { cx: 542, cy: 798, delay: 1.12 },
  { cx: 676, cy: 634, delay: 1.28 },
  { cx: 652, cy: 492, delay: 1.44 },
  { cx: 554, cy: 304, delay: 1.6 },
  { cx: 384, cy: 266, delay: 1.76 },
] as const;

const EMBEDDED_MODULES = [
  { x: 240, y: 290, icon: "eye", delay: 0.0 },
  { x: 508, y: 290, icon: "gear", delay: 0.25 },
  { x: 146, y: 578, icon: "gear", delay: 0.5 },
  { x: 604, y: 578, icon: "chip", delay: 0.75 },
  { x: 300, y: 792, icon: "signal", delay: 1.0 },
  { x: 476, y: 792, icon: "nodes", delay: 1.25 },
] as const;

function EmbeddedModuleIcon({ icon }: { icon: (typeof EMBEDDED_MODULES)[number]["icon"] }) {
  if (icon === "eye") {
    return (
      <>
        <path d="M18 31C28 17 52 17 62 31C52 45 28 45 18 31Z" fill="none" stroke="#f5fffb" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="40" cy="31" r="9" fill="#2affee" />
        <path d="M40 13V6M28 17L23 10M52 17L57 10" stroke="#2affee" strokeWidth="4" strokeLinecap="round" />
      </>
    );
  }

  if (icon === "chip") {
    return (
      <>
        <rect x="21" y="17" width="38" height="38" rx="7" fill="none" stroke="#f5fffb" strokeWidth="5" />
        {[20, 30, 40, 50, 60].map((pos) => (
          <path key={pos} d={`M${pos} 10V17M${pos} 55V62`} stroke="#2affee" strokeWidth="4" strokeLinecap="round" />
        ))}
        <path d="M30 36h20M40 26v20" stroke="#2affee" strokeWidth="5" strokeLinecap="round" />
      </>
    );
  }

  if (icon === "signal") {
    return (
      <>
        <circle cx="40" cy="39" r="5" fill="#2affee" />
        <path d="M24 39a16 16 0 0 1 32 0M15 39a25 25 0 0 1 50 0M32 51h16" fill="none" stroke="#f5fffb" strokeWidth="5" strokeLinecap="round" />
      </>
    );
  }

  if (icon === "nodes") {
    return (
      <>
        <circle cx="24" cy="28" r="6" fill="#2affee" />
        <circle cx="54" cy="24" r="6" fill="#2affee" />
        <circle cx="40" cy="52" r="7" fill="#2affee" />
        <path d="M29 30l20-5M28 32l10 16M52 30L43 48" stroke="#f5fffb" strokeWidth="4" strokeLinecap="round" />
      </>
    );
  }

  return (
    <>
      <motion.g
        style={{ transformOrigin: "40px 36px" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      >
        {Array.from({ length: 8 }, (_, i) => i * 45).map((angle) => (
          <rect key={angle} x="36" y="9" width="8" height="15" rx="2" fill="#2affee" transform={`rotate(${angle} 40 36)`} />
        ))}
        <circle cx="40" cy="36" r="22" fill="none" stroke="#f5fffb" strokeWidth="6" />
        <circle cx="40" cy="36" r="8" fill="#2affee" />
      </motion.g>
    </>
  );
}

function EmbeddedFloatingModule({ x, y, icon, delay }: { x: number; y: number; icon: (typeof EMBEDDED_MODULES)[number]["icon"]; delay: number }) {
  return (
    <motion.g
      style={{ transformOrigin: `${x + 40}px ${y + 40}px` }}
      animate={{ y: [0, -10, 0], rotate: [0, icon === "gear" ? 4 : -3, 0], scale: [1, 1.05, 1] }}
      transition={{ duration: 5.2, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <g transform={`translate(${x} ${y})`}>
        <rect x="0" y="0" width="80" height="80" rx="14" fill="rgba(6,22,24,0.76)" stroke="#2affee" strokeWidth="5" />
        <rect x="8" y="8" width="64" height="64" rx="10" fill="rgba(42,255,238,0.10)" />
        <EmbeddedModuleIcon icon={icon} />
      </g>
    </motion.g>
  );
}

function EmbeddedSignalWave() {
  return (
    <motion.g>
      <motion.path
        d="M132 590C150 590 150 560 168 560C186 560 186 620 204 620C222 620 222 565 240 565C258 565 258 612 276 612C294 612 294 580 312 580C330 580 330 602 348 602C366 602 366 550 384 550C402 550 402 630 420 630C438 630 438 570 456 570C474 570 474 606 492 606C510 606 510 582 528 582C546 582 546 616 564 616C582 616 582 560 600 560C618 560 618 590 636 590"
        fill="none"
        stroke="#2affee"
        strokeWidth="5"
        strokeLinecap="round"
        initial={{ pathLength: 0.16, opacity: 0.36 }}
        animate={{ pathLength: [0.16, 1, 0.44], opacity: [0.36, 1, 0.48] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.circle
        cx="132"
        cy="590"
        r="11"
        fill="#2affee"
        filter="url(#embeddedGlow)"
        animate={{ x: [0, 504, 0], opacity: [0.2, 1, 0.2], scale: [0.8, 1.35, 0.8] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.g>
  );
}

function EmbeddedChipCore() {
  const pinXs = [276, 308, 340, 372, 404, 436, 468, 500];
  const pinYs = [448, 480, 512, 544, 576, 608, 640, 672];

  return (
    <motion.g
      style={{ transformOrigin: "384px 588px" }}
      animate={{ y: [0, -9, 0], scale: [1, 1.024, 1] }}
      transition={{ duration: 5.6, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id="embeddedChipFace" x1="246" x2="522" y1="412" y2="744" gradientUnits="userSpaceOnUse">
          <stop stopColor="#102d31" />
          <stop offset="0.56" stopColor="#081a20" />
          <stop offset="1" stopColor="#02070b" />
        </linearGradient>
        <linearGradient id="embeddedChipTop" x1="270" x2="526" y1="392" y2="456" gradientUnits="userSpaceOnUse">
          <stop stopColor="#35fff2" stopOpacity="0.78" />
          <stop offset="1" stopColor="#0b554f" stopOpacity="0.72" />
        </linearGradient>
      </defs>

      {pinXs.map((x, i) => (
        <g key={`pin-top-${x}`}>
          <motion.rect
            x={x - 8}
            y="356"
            width="16"
            height="58"
            rx="7"
            fill="#d8ffff"
            animate={{ opacity: [0.55, 1, 0.62], y: [0, i % 2 === 0 ? -4 : 3, 0] }}
            transition={{ duration: 2.6, delay: i * 0.12, repeat: Infinity, ease: "easeInOut" }}
          />
          <path d={`M${x} 356V318`} stroke="#d8ffff" strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
      {pinXs.map((x, i) => (
        <g key={`pin-bottom-${x}`}>
          <motion.rect
            x={x - 8}
            y="754"
            width="16"
            height="58"
            rx="7"
            fill="#d8ffff"
            animate={{ opacity: [0.55, 1, 0.62], y: [0, i % 2 === 0 ? 4 : -3, 0] }}
            transition={{ duration: 2.6, delay: 0.4 + i * 0.12, repeat: Infinity, ease: "easeInOut" }}
          />
          <path d={`M${x} 812V850`} stroke="#d8ffff" strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
      {pinYs.map((y, i) => (
        <g key={`pin-left-${y}`}>
          <motion.rect
            x="196"
            y={y - 8}
            width="58"
            height="16"
            rx="7"
            fill="#d8ffff"
            animate={{ opacity: [0.55, 1, 0.62], x: [0, i % 2 === 0 ? -4 : 3, 0] }}
            transition={{ duration: 2.6, delay: 0.2 + i * 0.12, repeat: Infinity, ease: "easeInOut" }}
          />
          <path d={`M196 ${y}H154`} stroke="#d8ffff" strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
      {pinYs.map((y, i) => (
        <g key={`pin-right-${y}`}>
          <motion.rect
            x="514"
            y={y - 8}
            width="58"
            height="16"
            rx="7"
            fill="#d8ffff"
            animate={{ opacity: [0.55, 1, 0.62], x: [0, i % 2 === 0 ? 4 : -3, 0] }}
            transition={{ duration: 2.6, delay: 0.6 + i * 0.12, repeat: Infinity, ease: "easeInOut" }}
          />
          <path d={`M572 ${y}H614`} stroke="#d8ffff" strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}

      <polygon points="260,388 500,388 548,436 308,436" fill="url(#embeddedChipTop)" opacity="0.72" />
      <rect x="260" y="412" width="256" height="336" rx="34" fill="url(#embeddedChipFace)" stroke="#d8ffff" strokeWidth="8" />
      <polygon points="516,412 548,436 548,712 516,748" fill="#10242b" stroke="#d8ffff" strokeWidth="6" opacity="0.86" />
      <rect x="306" y="470" width="164" height="170" rx="22" fill="rgba(38,255,238,0.12)" stroke="#2affee" strokeWidth="6" />
      <rect x="324" y="488" width="128" height="134" rx="14" fill="rgba(4,20,23,0.88)" stroke="#d8ffff" strokeWidth="3" opacity="0.85" />

      <motion.g
        style={{ transformOrigin: "388px 555px" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 5.4, repeat: Infinity, ease: "linear" }}
      >
        {Array.from({ length: 8 }, (_, i) => i * 45).map((angle) => (
          <rect key={angle} x="379" y="490" width="18" height="40" rx="7" fill="#f7fffb" transform={`rotate(${angle} 388 555)`} />
        ))}
        <circle cx="388" cy="555" r="49" fill="#f7fffb" />
        <circle cx="388" cy="555" r="22" fill="#0a1b20" />
        <circle cx="388" cy="555" r="10" fill="#2affee" />
      </motion.g>

      <motion.ellipse
        cx="388"
        cy="432"
        rx="88"
        ry="9"
        fill="#2affee"
        filter="url(#embeddedGlow)"
        animate={{ opacity: [0.36, 1, 0.42], rx: [70, 102, 74] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.ellipse
        cx="388"
        cy="702"
        rx="88"
        ry="9"
        fill="#2affee"
        filter="url(#embeddedGlow)"
        animate={{ opacity: [0.36, 1, 0.42], rx: [74, 104, 70] }}
        transition={{ duration: 2.8, delay: 0.45, repeat: Infinity, ease: "easeInOut" }}
      />
      {[286, 490, 286, 490].map((x, i) => (
        <circle key={`${x}-${i}`} cx={x} cy={i < 2 ? 444 : 716} r="8" fill="#d8ffff" opacity="0.72" />
      ))}
    </motion.g>
  );
}

function EmbeddedSystemsHoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <motion.svg
        viewBox="0 0 768 1152"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.92 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <filter id="embeddedGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feColorMatrix in="blur" values="0 0 0 0 0.07 0 0 0 0 1 0 0 0 0 0.9 0 0 0 0.88 0" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="embeddedTraceGradient" x1="72" x2="696" y1="236" y2="856" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e9ffff" />
            <stop offset="0.5" stopColor="#2affee" />
            <stop offset="1" stopColor="#d8ffff" />
          </linearGradient>
        </defs>

        <g opacity="0.26">
          {[74, 156, 612, 694].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 0V164L${x + (i < 2 ? 70 : -70)} 238V354`} stroke="#d8ffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={x} cy="0" r="16" fill="#d8ffff" />
            </g>
          ))}
          {[144, 246, 522, 624].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 1152V988L${x + (i < 2 ? 62 : -62)} 924V816`} stroke="#d8ffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={x} cy="1152" r="16" fill="#d8ffff" />
            </g>
          ))}
        </g>

        {EMBEDDED_TRACE_LINES.map((line, index) => (
          <motion.path
            key={line.d}
            d={line.d}
            fill="none"
            stroke="url(#embeddedTraceGradient)"
            strokeWidth={index % 3 === 0 ? 6 : 5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.12, opacity: 0.34 }}
            animate={{ pathLength: [0.12, 1, 0.58], opacity: [0.34, 1, 0.52] }}
            transition={{ duration: 3.5, delay: line.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        {EMBEDDED_TRACE_NODES.map((node) => (
          <motion.circle
            key={`${node.cx}-${node.cy}`}
            cx={node.cx}
            cy={node.cy}
            r="9"
            fill="#071519"
            stroke="#d8ffff"
            strokeWidth="5"
            filter="url(#embeddedGlow)"
            animate={{ scale: [0.8, 1.35, 0.92], opacity: [0.62, 1, 0.72] }}
            transition={{ duration: 2.5, delay: node.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        {EMBEDDED_MODULES.map((module) => (
          <EmbeddedFloatingModule key={`${module.x}-${module.y}`} {...module} />
        ))}

        <EmbeddedSignalWave />
        <EmbeddedChipCore />

        <g opacity="0.25">
          {["1", "0", "1", "1", "0", "1", "0", "1"].map((digit, i) => (
            <motion.text
              key={`${digit}-${i}`}
              x={208 + (i % 4) * 40}
              y={760 + Math.floor(i / 4) * 38}
              fill="#2affee"
              fontSize="28"
              fontWeight="800"
              animate={{ opacity: [0.18, 0.58, 0.22], y: [760 + Math.floor(i / 4) * 38, 744 + Math.floor(i / 4) * 38, 760 + Math.floor(i / 4) * 38] }}
              transition={{ duration: 3.4, delay: i * 0.18, repeat: Infinity, ease: "easeInOut" }}
            >
              {digit}
            </motion.text>
          ))}
        </g>
      </motion.svg>

      <motion.div
        className="absolute bottom-[8%] left-1/2 z-20 -translate-x-1/2 text-center text-[clamp(3.2rem,10vw,6.7rem)] font-black leading-[0.9] tracking-normal text-white drop-shadow-[0_20px_36px_rgba(0,0,0,0.58)]"
        initial={{ opacity: 0, y: 26, scale: 0.94 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 26, scale: ready ? 1 : 0.94 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        Embedded
        <br />
        Systems
      </motion.div>
    </div>
  );
}

function GameDevelopmentGear() {
  const teeth = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <motion.g
      style={{ transformOrigin: "380px 260px" }}
      animate={{ rotate: 360 }}
      transition={{ duration: 7.5, repeat: Infinity, ease: "linear" }}
    >
      {teeth.map((angle) => (
        <rect
          key={angle}
          x="362"
          y="90"
          width="36"
          height="72"
          rx="10"
          fill="#ffffff"
          transform={`rotate(${angle} 380 260)`}
          opacity="0.96"
        />
      ))}
      <circle cx="380" cy="260" r="132" fill="#ffffff" />
      <circle cx="380" cy="260" r="76" fill="#050508" />
      <circle cx="380" cy="260" r="55" fill="#ffffff" opacity="0.96" />
      <circle cx="380" cy="260" r="34" fill="#050508" />
    </motion.g>
  );
}

function GameControllerButton({ cx, cy, delay }: { cx: number; cy: number; delay: number }) {
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r="22"
      fill="#ffffff"
      animate={{ scale: [1, 1.24, 1], opacity: [0.92, 1, 0.94] }}
      transition={{ duration: 1.8, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function GameDevelopmentHoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <motion.svg
        viewBox="0 0 760 760"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.9 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <filter id="gamePadGlow" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feColorMatrix in="blur" values="0 0 0 0 0.45 0 0 0 0 0.17 0 0 0 0 1 0 0 0 0.72 0" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="gamePadFace" x1="176" x2="584" y1="284" y2="644" gradientUnits="userSpaceOnUse">
            <stop stopColor="#07070b" />
            <stop offset="0.52" stopColor="#000000" />
            <stop offset="1" stopColor="#17111f" />
          </linearGradient>
          <linearGradient id="gamePadEdge" x1="150" x2="610" y1="270" y2="650" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22242c" />
            <stop offset="1" stopColor="#050508" />
          </linearGradient>
        </defs>

        <motion.g
          initial={{ opacity: 0, scale: 0.78 }}
          animate={{ opacity: ready ? 0.34 : 0, scale: ready ? 1 : 0.78 }}
          transition={{ duration: 0.55, delay: 0.05 }}
        >
          <GameDevelopmentGear />
        </motion.g>

        {[{ x: 120, y: 250 }, { x: 640, y: 250 }, { x: 132, y: 592 }, { x: 628, y: 594 }].map((spark, index) => (
          <motion.path
            key={`${spark.x}-${spark.y}`}
            d={`M${spark.x - 28} ${spark.y}H${spark.x + 28}M${spark.x} ${spark.y - 28}V${spark.y + 28}`}
            stroke={index % 2 === 0 ? "#8b5cff" : "#28f6ff"}
            strokeWidth="7"
            strokeLinecap="round"
            filter="url(#gamePadGlow)"
            animate={{ opacity: [0.2, 0.9, 0.25], scale: [0.75, 1.1, 0.82], rotate: [0, 45, 90] }}
            transition={{ duration: 3.4, delay: index * 0.28, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        <motion.g
          style={{ transformOrigin: "380px 432px" }}
          animate={{ y: [0, -10, 0], rotate: [0, -1.4, 0], scale: [1, 1.015, 1] }}
          transition={{ duration: 5.6, repeat: Infinity, ease: "easeInOut" }}
          filter="url(#gamePadGlow)"
        >
          <path
            d="M150 482C150 380 178 314 252 304C296 298 324 326 352 352H408C436 326 464 298 508 304C582 314 610 380 610 482C610 614 570 682 512 682C474 682 444 622 414 580H346C316 622 286 682 248 682C190 682 150 614 150 482Z"
            fill="url(#gamePadEdge)"
            opacity="0.75"
          />
          <path
            d="M140 458C140 356 168 290 242 280C286 274 316 304 346 334H414C444 304 474 274 518 280C592 290 620 356 620 458C620 590 580 658 522 658C484 658 450 594 418 552H342C310 594 276 658 238 658C180 658 140 590 140 458Z"
            fill="url(#gamePadFace)"
          />
          <path
            d="M140 458C140 356 168 290 242 280C286 274 316 304 346 334H414C444 304 474 274 518 280C592 290 620 356 620 458C620 590 580 658 522 658C484 658 450 594 418 552H342C310 594 276 658 238 658C180 658 140 590 140 458Z"
            fill="none"
            stroke="#ffffff"
            strokeWidth="10"
            opacity="0.92"
          />
          <path d="M342 334C346 282 382 252 418 334" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity="0.9" />

          <motion.g
            style={{ transformOrigin: "260px 466px" }}
            animate={{ x: [-4, 4, -4], y: [0, -4, 0] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
          >
            <rect x="240" y="386" width="40" height="160" rx="18" fill="#ffffff" />
            <rect x="180" y="446" width="160" height="40" rx="18" fill="#ffffff" />
            <rect x="252" y="402" width="16" height="30" rx="8" fill="#050508" />
            <rect x="252" y="500" width="16" height="30" rx="8" fill="#050508" />
            <rect x="196" y="458" width="30" height="16" rx="8" fill="#050508" />
            <rect x="294" y="458" width="30" height="16" rx="8" fill="#050508" />
          </motion.g>

          <GameControllerButton cx={502} cy={414} delay={0.0} />
          <GameControllerButton cx={556} cy={468} delay={0.22} />
          <GameControllerButton cx={502} cy={522} delay={0.44} />
          <GameControllerButton cx={448} cy={468} delay={0.66} />

          <motion.path
            d="M346 552H418"
            stroke="#ffffff"
            strokeWidth="8"
            strokeLinecap="round"
            animate={{ pathLength: [0.25, 1, 0.4], opacity: [0.45, 1, 0.55] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.g>

        <motion.g
          style={{ transformOrigin: "380px 712px" }}
          animate={{ opacity: [0.2, 0.8, 0.28], scaleX: [0.75, 1.05, 0.82] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <ellipse cx="380" cy="712" rx="210" ry="24" fill="#8b5cff" opacity="0.35" />
        </motion.g>
      </motion.svg>

      <motion.div
        className="absolute bottom-[3%] left-1/2 z-20 -translate-x-1/2 text-center text-[clamp(2.2rem,6.2vw,4.35rem)] font-black leading-none tracking-normal text-white drop-shadow-[0_18px_34px_rgba(0,0,0,0.6)]"
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 18, scale: ready ? 1 : 0.94 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        Game Development
      </motion.div>
    </div>
  );
}

function XrGridFloor() {
  const horizontalRows = Array.from({ length: 13 }, (_, i) => i);
  const verticalLines = Array.from({ length: 21 }, (_, i) => i);

  return (
    <g>
      <defs>
        <linearGradient id="xrGridFade" x1="600" x2="600" y1="360" y2="675" gradientUnits="userSpaceOnUse">
          <stop stopColor="#28f6ff" stopOpacity="0.12" />
          <stop offset="0.38" stopColor="#28f6ff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#1b75ff" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      {horizontalRows.map((row) => {
        const y = 390 + row * row * 2.1;
        const left = 130 - row * 46;
        const right = 1070 + row * 46;
        return (
          <motion.path
            key={row}
            d={`M${left} ${y}H${right}`}
            stroke="url(#xrGridFade)"
            strokeWidth={row > 7 ? 2.2 : 1.4}
            fill="none"
            initial={{ opacity: 0.18 }}
            animate={{ opacity: [0.18, 0.86, 0.3] }}
            transition={{ duration: 3.8, delay: row * 0.06, repeat: Infinity, ease: "easeInOut" }}
          />
        );
      })}
      {verticalLines.map((line) => {
        const startX = 600 + (line - 10) * 34;
        const endX = 600 + (line - 10) * 96;
        return (
          <motion.path
            key={line}
            d={`M${startX} 390L${endX} 700`}
            stroke="url(#xrGridFade)"
            strokeWidth="1.6"
            fill="none"
            initial={{ opacity: 0.16 }}
            animate={{ opacity: [0.16, 0.78, 0.24] }}
            transition={{ duration: 4.2, delay: line * 0.045, repeat: Infinity, ease: "easeInOut" }}
          />
        );
      })}
    </g>
  );
}

function XrArDevice() {
  return (
    <motion.g
      style={{ transformOrigin: "226px 230px" }}
      animate={{ y: [0, -12, 0], rotate: [0, -1.8, 0], scale: [1, 1.025, 1] }}
      transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <rect x="95" y="176" width="252" height="116" rx="18" fill="rgba(7,12,18,0.86)" stroke="#42ff4a" strokeWidth="8" />
      <path d="M120 192V276M328 192V276" stroke="#7cff42" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
      <motion.g
        style={{ transformOrigin: "225px 153px" }}
        animate={{ y: [0, -10, 0], rotate: [0, 6, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <polygon points="175,138 252,104 302,146 225,181" fill="rgba(80,255,88,0.13)" stroke="#7cff42" strokeWidth="7" strokeLinejoin="round" />
        <polygon points="175,138 225,181 225,236 175,194" fill="rgba(60,220,88,0.16)" stroke="#7cff42" strokeWidth="6" strokeLinejoin="round" />
        <polygon points="225,181 302,146 302,202 225,236" fill="rgba(38,246,255,0.13)" stroke="#28f6ff" strokeWidth="6" strokeLinejoin="round" />
        <motion.path
          d="M177 238L204 274H251L279 238"
          fill="none"
          stroke="#7cff42"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="16 18"
          animate={{ strokeDashoffset: [0, -68] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
        />
      </motion.g>
      <text x="250" y="260" fill="#7cff42" fontSize="48" fontWeight="900">AR</text>
    </motion.g>
  );
}

function XrMixedGlasses() {
  return (
    <motion.g
      style={{ transformOrigin: "600px 232px" }}
      animate={{ y: [0, -16, 0], rotate: [0, 1.2, 0], scale: [1, 1.035, 1] }}
      transition={{ duration: 5.4, delay: 0.2, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id="xrMixedGradient" x1="410" x2="790" y1="176" y2="300" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffd21f" />
          <stop offset="1" stopColor="#ff7d12" />
        </linearGradient>
      </defs>
      <path
        d="M428 220C450 176 486 160 534 162H666C714 160 750 176 772 220"
        fill="none"
        stroke="url(#xrMixedGradient)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M430 232H560C576 232 586 244 586 260V298C586 319 570 334 548 334H466C443 334 426 316 426 292V246C426 238 422 232 430 232Z"
        fill="rgba(8,11,18,0.88)"
        stroke="url(#xrMixedGradient)"
        strokeWidth="8"
      />
      <path
        d="M770 232H640C624 232 614 244 614 260V298C614 319 630 334 652 334H734C757 334 774 316 774 292V246C774 238 778 232 770 232Z"
        fill="rgba(8,11,18,0.88)"
        stroke="url(#xrMixedGradient)"
        strokeWidth="8"
      />
      <path d="M586 272C594 262 606 262 614 272" stroke="url(#xrMixedGradient)" strokeWidth="8" strokeLinecap="round" fill="none" />
      {[0, 1, 2].map((row) => (
        <motion.path
          key={row}
          d={`M474 ${262 + row * 22}H528`}
          stroke="#ffdb3e"
          strokeWidth="6"
          strokeLinecap="round"
          initial={{ pathLength: 0.25, opacity: 0.48 }}
          animate={{ pathLength: [0.25, 1, 0.5], opacity: [0.48, 1, 0.55] }}
          transition={{ duration: 2.2, delay: row * 0.18, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      {[0, 1, 2].map((dot) => (
        <motion.circle
          key={dot}
          cx={682 + dot * 22}
          cy="258"
          r="7"
          fill="#ff8916"
          animate={{ opacity: [0.4, 1, 0.48], scale: [0.82, 1.25, 0.9] }}
          transition={{ duration: 1.8, delay: dot * 0.22, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </motion.g>
  );
}

function XrVrHeadset() {
  return (
    <motion.g
      style={{ transformOrigin: "970px 230px" }}
      animate={{ y: [0, -12, 0], rotate: [0, 1.8, 0], scale: [1, 1.025, 1] }}
      transition={{ duration: 5.9, delay: 0.35, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id="xrVrGradient" x1="846" x2="1100" y1="176" y2="304" gradientUnits="userSpaceOnUse">
          <stop stopColor="#26f6ff" />
          <stop offset="1" stopColor="#d8ffff" />
        </linearGradient>
      </defs>
      <path d="M840 244H820C810 244 802 252 802 262V300C802 310 810 318 820 318H840" fill="none" stroke="#28f6ff" strokeWidth="9" strokeLinecap="round" />
      <path d="M1100 244H1120C1130 244 1138 252 1138 262V300C1138 310 1130 318 1120 318H1100" fill="none" stroke="#d8ffff" strokeWidth="9" strokeLinecap="round" />
      <path
        d="M872 182H1068C1100 182 1124 208 1124 240V304C1124 336 1100 362 1068 362H1005C990 362 984 350 984 336V320H928V336C928 350 922 362 907 362H872C840 362 816 336 816 304V240C816 208 840 182 872 182Z"
        fill="rgba(6,11,18,0.9)"
        stroke="url(#xrVrGradient)"
        strokeWidth="9"
      />
      <path d="M872 218C856 218 846 228 846 244M846 276V300" stroke="#28f6ff" strokeWidth="7" strokeLinecap="round" fill="none" />
      <text x="1000" y="278" fill="#d8ffff" fontSize="58" fontWeight="900">VR</text>
      <motion.path
        d="M932 172H1004C1004 158 994 150 982 150H954C942 150 932 158 932 172Z"
        fill="rgba(6,11,18,0.85)"
        stroke="#d8ffff"
        strokeWidth="7"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.g>
  );
}

function XrStarField() {
  const stars = [
    { x: 280, y: 70, s: 16, d: 0.0 },
    { x: 356, y: 116, s: 11, d: 0.15 },
    { x: 432, y: 74, s: 20, d: 0.3 },
    { x: 506, y: 118, s: 12, d: 0.45 },
    { x: 582, y: 75, s: 20, d: 0.6 },
    { x: 658, y: 118, s: 12, d: 0.75 },
    { x: 734, y: 74, s: 20, d: 0.9 },
    { x: 810, y: 116, s: 11, d: 1.05 },
    { x: 886, y: 70, s: 16, d: 1.2 },
  ] as const;

  return (
    <g>
      {stars.map((star) => (
        <motion.path
          key={`${star.x}-${star.y}`}
          d={`M${star.x - star.s} ${star.y}H${star.x + star.s}M${star.x} ${star.y - star.s}V${star.y + star.s}`}
          stroke="#28f6ff"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ opacity: 0.08 }}
          animate={{ opacity: [0.08, 0.58, 0.12], scale: [0.8, 1.12, 0.9] }}
          transition={{ duration: 3, delay: star.d, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </g>
  );
}

function ArVrXrHoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <motion.svg
        viewBox="0 0 1200 675"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.92 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <filter id="xrNeonGlow" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feColorMatrix in="blur" values="0 0 0 0 0.04 0 0 0 0 0.8 0 0 0 0 1 0 0 0 0.72 0" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect x="0" y="0" width="1200" height="675" fill="rgba(0,0,0,0.18)" opacity="0.01" />
        <XrStarField />
        <motion.g
          style={{ transformOrigin: "600px 620px" }}
          animate={{ y: [0, -7, 0], scaleX: [1, 1.025, 1] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          filter="url(#xrNeonGlow)"
        >
          <XrGridFloor />
        </motion.g>
        <g filter="url(#xrNeonGlow)">
          <XrArDevice />
          <XrMixedGlasses />
          <XrVrHeadset />
        </g>

        {[
          { label: "AUGMENTED", x: 215, color: "#ffffff" },
          { label: "MIXED", x: 600, color: "#ffffff" },
          { label: "VIRTUAL", x: 985, color: "#ffffff" },
        ].map((item, index) => (
          <motion.text
            key={item.label}
            x={item.x}
            y="610"
            textAnchor="middle"
            fill={item.color}
            fontSize="38"
            fontWeight="800"
            letterSpacing="4"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 14 }}
            transition={{ duration: 0.45, delay: 0.18 + index * 0.08 }}
          >
            {item.label}
          </motion.text>
        ))}
      </motion.svg>
    </div>
  );
}

const DATABASE_ADMIN_LINKS = [
  { d: "M378 286H520V228H560", delay: 0.0 },
  { d: "M356 366H232V454H194", delay: 0.18 },
  { d: "M470 430H548V500H610", delay: 0.36 },
  { d: "M394 520H300V610H246", delay: 0.54 },
  { d: "M512 584H600V642H656", delay: 0.72 },
  { d: "M292 490H178V372H132", delay: 0.9 },
] as const;

const DATABASE_ADMIN_NODES = [
  { cx: 560, cy: 228, delay: 0.0 },
  { cx: 194, cy: 454, delay: 0.18 },
  { cx: 610, cy: 500, delay: 0.36 },
  { cx: 246, cy: 610, delay: 0.54 },
  { cx: 656, cy: 642, delay: 0.72 },
  { cx: 132, cy: 372, delay: 0.9 },
] as const;

function DatabaseCylinderGraphic({
  x,
  y,
  scale = 1,
  delay = 0,
  id,
}: {
  x: number;
  y: number;
  scale?: number;
  delay?: number;
  id: string;
}) {
  const fillId = `dbCylinderFill-${id}`;
  const sideId = `dbCylinderSide-${id}`;

  return (
    <motion.g
      style={{ transformOrigin: `${x + 58 * scale}px ${y + 72 * scale}px` }}
      animate={{ y: [0, -8, 0], rotate: [0, -1.2, 0], scale: [1, 1.02, 1] }}
      transition={{ duration: 4.9, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <defs>
          <linearGradient id={fillId} x1="18" x2="106" y1="18" y2="154" gradientUnits="userSpaceOnUse">
            <stop stopColor="#eefdff" />
            <stop offset="0.55" stopColor="#bfe9ff" />
            <stop offset="1" stopColor="#8ba8ff" />
          </linearGradient>
          <linearGradient id={sideId} x1="96" x2="132" y1="40" y2="144" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7da7ff" />
            <stop offset="1" stopColor="#5b46ef" />
          </linearGradient>
        </defs>
        <path d="M18 42C18 21 110 21 110 42V136C110 158 18 158 18 136Z" fill={`url(#${fillId})`} stroke="#6888ff" strokeWidth="5" />
        <path d="M110 42C130 50 130 130 110 136Z" fill={`url(#${sideId})`} opacity="0.6" />
        <ellipse cx="64" cy="42" rx="46" ry="22" fill="#f9feff" stroke="#6bbdf2" strokeWidth="5" />
        {[72, 104, 136].map((lineY, index) => (
          <motion.path
            key={lineY}
            d={`M18 ${lineY}C18 ${lineY + 20} 110 ${lineY + 20} 110 ${lineY}`}
            fill="none"
            stroke="#6bbdf2"
            strokeWidth="4"
            initial={{ pathLength: 0.35, opacity: 0.52 }}
            animate={{ pathLength: [0.35, 1, 0.55], opacity: [0.52, 1, 0.62] }}
            transition={{ duration: 2.6, delay: delay + index * 0.18, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </g>
    </motion.g>
  );
}

function DatabaseAdminAvatar() {
  return (
    <motion.g
      style={{ transformOrigin: "384px 224px" }}
      animate={{ y: [0, -9, 0], rotate: [0, 1.4, 0] }}
      transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut" }}
    >
      <path d="M348 152C352 112 408 106 426 134C442 134 454 144 456 160C438 150 418 154 396 132C384 154 366 166 348 152Z" fill="#eefdff" stroke="#6bbdf2" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="390" cy="182" r="42" fill="#f8fdff" stroke="#6bbdf2" strokeWidth="5" />
      <path d="M354 174H382M398 174H430M382 174C386 182 394 182 398 174" stroke="#5b63e9" strokeWidth="5" strokeLinecap="round" />
      <path d="M358 226C376 244 406 244 424 226L460 268V330H318V268Z" fill="#f4fbff" stroke="#6bbdf2" strokeWidth="5" strokeLinejoin="round" />
      <motion.rect
        x="300"
        y="264"
        width="164"
        height="92"
        rx="12"
        fill="#f9feff"
        stroke="#6888ff"
        strokeWidth="6"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <path d="M350 326H414" stroke="#6bbdf2" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
    </motion.g>
  );
}

function DatabaseShield() {
  return (
    <motion.g
      style={{ transformOrigin: "254px 596px" }}
      animate={{ y: [0, 7, 0], rotate: [0, -2.2, 0] }}
      transition={{ duration: 5.1, delay: 0.3, repeat: Infinity, ease: "easeInOut" }}
    >
      <path d="M254 500C290 530 326 534 352 534V600C352 660 312 698 254 724C196 698 156 660 156 600V534C182 534 218 530 254 500Z" fill="rgba(244,251,255,0.92)" stroke="#6888ff" strokeWidth="7" />
      <path d="M254 528C282 550 308 554 328 554V602C328 646 298 674 254 694C210 674 180 646 180 602V554C200 554 226 550 254 528Z" fill="rgba(107,189,242,0.15)" stroke="#6bbdf2" strokeWidth="5" />
      <motion.path
        d="M230 606L250 626L290 578"
        fill="none"
        stroke="#5b46ef"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0.2 }}
        animate={{ pathLength: [0.2, 1, 0.55] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.g>
  );
}

function DatabaseCloudAutomation() {
  const teeth = Array.from({ length: 10 }, (_, i) => i * 36);

  return (
    <motion.g
      style={{ transformOrigin: "526px 604px" }}
      animate={{ y: [0, -8, 0], rotate: [0, 1.5, 0] }}
      transition={{ duration: 5.2, delay: 0.45, repeat: Infinity, ease: "easeInOut" }}
    >
      <path
        d="M426 620C394 617 372 594 372 566C372 540 394 519 424 518C438 497 462 486 490 486C530 486 562 512 570 548C604 545 634 568 634 600C634 630 610 652 576 652H430"
        fill="rgba(248,253,255,0.95)"
        stroke="#6888ff"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.g
        style={{ transformOrigin: "510px 650px" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 5.8, repeat: Infinity, ease: "linear" }}
      >
        {teeth.map((angle) => (
          <rect key={angle} x="503" y="594" width="14" height="28" rx="4" fill="#5b46ef" transform={`rotate(${angle} 510 650)`} />
        ))}
        <circle cx="510" cy="650" r="44" fill="#f8fdff" stroke="#6888ff" strokeWidth="6" />
        <circle cx="510" cy="650" r="18" fill="none" stroke="#5b46ef" strokeWidth="7" />
      </motion.g>
      {[0, 1, 2].map((i) => (
        <motion.rect
          key={i}
          x={444 + i * 62}
          y={442 + (i % 2) * 18}
          width="48"
          height="34"
          rx="6"
          fill="#f9feff"
          stroke="#6888ff"
          strokeWidth="5"
          animate={{ y: [0, -9, 0], opacity: [0.72, 1, 0.78] }}
          transition={{ duration: 3.2, delay: i * 0.22, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </motion.g>
  );
}

function DatabaseAdministrationHoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <motion.svg
        viewBox="0 0 760 760"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.9 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <filter id="databaseGlow" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feColorMatrix in="blur" values="0 0 0 0 0.35 0 0 0 0 0.43 0 0 0 0 1 0 0 0 0.72 0" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="databaseLinkGradient" x1="110" x2="660" y1="220" y2="700" gradientUnits="userSpaceOnUse">
            <stop stopColor="#74c9ff" />
            <stop offset="0.52" stopColor="#6888ff" />
            <stop offset="1" stopColor="#5b46ef" />
          </linearGradient>
        </defs>

        <motion.circle
          cx="380"
          cy="420"
          r="270"
          fill="none"
          stroke="url(#databaseLinkGradient)"
          strokeWidth="5"
          strokeDasharray="22 24"
          opacity="0.78"
          animate={{ rotate: [0, 360], opacity: [0.45, 0.9, 0.55] }}
          transition={{ rotate: { duration: 28, repeat: Infinity, ease: "linear" }, opacity: { duration: 4, repeat: Infinity, ease: "easeInOut" } }}
          style={{ transformOrigin: "380px 420px" }}
        />

        {DATABASE_ADMIN_LINKS.map((link, index) => (
          <motion.path
            key={link.d}
            d={link.d}
            fill="none"
            stroke="url(#databaseLinkGradient)"
            strokeWidth={index % 2 === 0 ? 6 : 5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.12, opacity: 0.36 }}
            animate={{ pathLength: [0.12, 1, 0.56], opacity: [0.36, 1, 0.56] }}
            transition={{ duration: 3.4, delay: link.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        {DATABASE_ADMIN_NODES.map((node) => (
          <motion.circle
            key={`${node.cx}-${node.cy}`}
            cx={node.cx}
            cy={node.cy}
            r="10"
            fill="#f9feff"
            stroke="#6888ff"
            strokeWidth="5"
            filter="url(#databaseGlow)"
            animate={{ scale: [0.82, 1.34, 0.9], opacity: [0.62, 1, 0.72] }}
            transition={{ duration: 2.5, delay: node.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        <DatabaseAdminAvatar />
        <DatabaseCylinderGraphic id="left" x={76} y={324} scale={1.12} delay={0.15} />
        <DatabaseCylinderGraphic id="right" x={510} y={250} scale={0.92} delay={0.45} />
        <DatabaseShield />
        <DatabaseCloudAutomation />

        {[0, 1, 2].map((packet) => (
          <motion.circle
            key={packet}
            cx="132"
            cy="372"
            r="8"
            fill={packet % 2 === 0 ? "#74c9ff" : "#5b46ef"}
            filter="url(#databaseGlow)"
            animate={{
              x: [0, 160, 318, 428],
              y: [0, 20, -22, -144],
              opacity: [0.15, 1, 1, 0.15],
              scale: [0.7, 1.15, 0.95, 0.7],
            }}
            transition={{ duration: 4.2, delay: packet * 0.7, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </motion.svg>

      <motion.div
        className="absolute bottom-[6%] left-1/2 z-20 -translate-x-1/2 text-center text-[clamp(2.15rem,6.2vw,4.1rem)] font-black uppercase leading-[0.98] tracking-normal text-[#5b46ef] drop-shadow-[0_14px_28px_rgba(255,255,255,0.62)]"
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 18, scale: ready ? 1 : 0.94 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        Database
        <br />
        Administrator
      </motion.div>
    </div>
  );
}

const SUPPORT_ORBIT_ITEMS = [
  { x: 188, y: 250, type: "ticket", delay: 0.0 },
  { x: 584, y: 256, type: "wrench", delay: 0.28 },
  { x: 176, y: 548, type: "chat", delay: 0.56 },
  { x: 594, y: 548, type: "gear", delay: 0.84 },
] as const;

function SupportOrbitIcon({ type }: { type: (typeof SUPPORT_ORBIT_ITEMS)[number]["type"] }) {
  if (type === "wrench") {
    return <path d="M58 22C46 18 34 22 28 32L42 46L31 57L17 43C7 50 4 63 9 75L39 45L49 55L19 85C31 90 44 87 51 77L82 46L89 39L68 18Z" fill="#ffffff" />;
  }

  if (type === "chat") {
    return (
      <>
        <path d="M16 24H76C84 24 90 30 90 38V68C90 76 84 82 76 82H42L22 96V82H16C8 82 2 76 2 68V38C2 30 8 24 16 24Z" fill="#ffffff" />
        <path d="M25 48H68M25 62H56" stroke="#0b8d39" strokeWidth="6" strokeLinecap="round" />
      </>
    );
  }

  if (type === "gear") {
    return (
      <motion.g
        style={{ transformOrigin: "48px 52px" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 4.6, repeat: Infinity, ease: "linear" }}
      >
        {Array.from({ length: 8 }, (_, i) => i * 45).map((angle) => (
          <rect key={angle} x="42" y="8" width="12" height="24" rx="4" fill="#ffffff" transform={`rotate(${angle} 48 52)`} />
        ))}
        <circle cx="48" cy="52" r="34" fill="#ffffff" />
        <circle cx="48" cy="52" r="15" fill="#0b8d39" />
      </motion.g>
    );
  }

  return (
    <>
      <path d="M18 18H76C84 18 90 24 90 32V82C90 90 84 96 76 96H18C10 96 4 90 4 82V32C4 24 10 18 18 18Z" fill="#ffffff" />
      <path d="M24 44H70M24 60H62M24 76H52" stroke="#0b8d39" strokeWidth="7" strokeLinecap="round" />
      <circle cx="74" cy="30" r="8" fill="#43e763" />
    </>
  );
}

function SupportOrbitalItem({ item }: { item: (typeof SUPPORT_ORBIT_ITEMS)[number] }) {
  return (
    <motion.g
      style={{ transformOrigin: `${item.x + 48}px ${item.y + 52}px` }}
      animate={{ y: [0, -12, 0], rotate: [0, item.type === "gear" ? 5 : -4, 0], scale: [1, 1.08, 1] }}
      transition={{ duration: 4.8, delay: item.delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <g transform={`translate(${item.x} ${item.y})`}>
        <rect x="0" y="0" width="96" height="104" rx="22" fill="rgba(16,130,56,0.68)" stroke="#b8ffd0" strokeWidth="5" />
        <rect x="10" y="10" width="76" height="84" rx="16" fill="rgba(255,255,255,0.12)" />
        <SupportOrbitIcon type={item.type} />
      </g>
    </motion.g>
  );
}

function SupportAgentHeadset() {
  return (
    <motion.g
      style={{ transformOrigin: "380px 292px" }}
      animate={{ y: [0, -10, 0], scale: [1, 1.025, 1] }}
      transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
    >
      <path d="M292 374C314 332 344 316 380 316C416 316 446 332 468 374C494 388 512 414 522 456H238C248 414 266 388 292 374Z" fill="#ffffff" />
      <path d="M380 326L354 458L380 502L406 458Z" fill="#c9ffd7" opacity="0.9" />
      <circle cx="380" cy="260" r="82" fill="#ffffff" />
      <path d="M300 260C300 188 328 150 380 150C432 150 460 188 460 260" fill="none" stroke="#ffffff" strokeWidth="18" strokeLinecap="round" />
      <rect x="282" y="232" width="40" height="72" rx="14" fill="#ffffff" />
      <rect x="438" y="232" width="40" height="72" rx="14" fill="#ffffff" />
      <path d="M438 298C426 324 402 338 370 338H352" fill="none" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
      <rect x="332" y="318" width="66" height="30" rx="15" fill="none" stroke="#ffffff" strokeWidth="12" />
      <motion.path
        d="M316 398C350 420 410 420 444 398"
        fill="none"
        stroke="#d8ffe3"
        strokeWidth="5"
        strokeLinecap="round"
        animate={{ pathLength: [0.25, 1, 0.42], opacity: [0.35, 1, 0.42] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.g>
  );
}

function TechnicalSupportHoverScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className="absolute inset-0 overflow-visible">
      <motion.svg
        viewBox="0 0 760 760"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.9 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <radialGradient id="supportOrbFill" cx="0" cy="0" r="1" gradientTransform="matrix(278 0 0 306 300 175)" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e3ffe9" />
            <stop offset="0.43" stopColor="#27b454" />
            <stop offset="1" stopColor="#006e30" />
          </radialGradient>
          <filter id="supportGlow" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="9" result="blur" />
            <feColorMatrix in="blur" values="0 0 0 0 0.12 0 0 0 0 0.85 0 0 0 0 0.28 0 0 0 0.72 0" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <motion.g
          style={{ transformOrigin: "380px 380px" }}
          animate={{ y: [0, -8, 0], scale: [1, 1.015, 1] }}
          transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut" }}
          filter="url(#supportGlow)"
        >
          <circle cx="380" cy="380" r="305" fill="url(#supportOrbFill)" />
          <motion.ellipse
            cx="380"
            cy="250"
            rx="230"
            ry="162"
            fill="#ffffff"
            opacity="0.28"
            animate={{ opacity: [0.2, 0.34, 0.23], rx: [218, 242, 224] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          />
          <circle cx="380" cy="380" r="306" fill="none" stroke="#2da14c" strokeWidth="12" />
          <motion.circle
            cx="380"
            cy="380"
            r="248"
            fill="none"
            stroke="#b8ffd0"
            strokeWidth="4"
            strokeDasharray="24 30"
            opacity="0.42"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "380px 380px" }}
          />
          <SupportAgentHeadset />
        </motion.g>

        {SUPPORT_ORBIT_ITEMS.map((item) => (
          <SupportOrbitalItem key={item.type} item={item} />
        ))}

        {[0, 1, 2].map((index) => (
          <motion.path
            key={index}
            d={`M${140 + index * 42} ${392 + index * 46}C${250 + index * 24} ${356 + index * 20} ${500 - index * 26} ${356 + index * 18} ${620 - index * 44} ${398 + index * 40}`}
            fill="none"
            stroke="#d8ffe3"
            strokeWidth="5"
            strokeLinecap="round"
            initial={{ pathLength: 0.12, opacity: 0.2 }}
            animate={{ pathLength: [0.12, 1, 0.46], opacity: [0.2, 0.9, 0.28] }}
            transition={{ duration: 3.4, delay: index * 0.45, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </motion.svg>

      <motion.div
        className="absolute bottom-[20%] left-1/2 z-20 -translate-x-1/2 text-center text-[clamp(2.8rem,8.2vw,5.6rem)] font-black uppercase leading-[0.98] tracking-normal text-white drop-shadow-[0_18px_32px_rgba(0,0,0,0.42)]"
        initial={{ opacity: 0, y: 24, scale: 0.94 }}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 24, scale: ready ? 1 : 0.94 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        Technical
        <br />
        Support
      </motion.div>
    </div>
  );
}

function FloatingPreview({ topic }: { topic: NormalizedTopic | null }) {
  const art = topic ? pickArtDirection(topic) : null;
  const featuredPreview =
    topic?.slug === "software-development"
      ? {
          width: "min(1120px, calc(100vw - 48px))",
          height: "auto",
          aspectRatio: `${SOFTWARE_ENGINEERING_ASPECT_RATIO}`,
          y: 24,
        }
      : topic?.slug === "web-app-development"
      ? {
          width: "min(1120px, calc(100vw - 48px))",
          height: "auto",
          aspectRatio: `${WEB_APP_ASPECT_RATIO}`,
          y: 22,
        }
      : topic?.slug === "cybersecurity"
      ? {
          width: "min(560px, calc(100vw - 48px))",
          height: "auto",
          aspectRatio: `${CYBERSECURITY_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "cloud-computing"
      ? {
          width: "min(760px, calc(100vw - 48px))",
          height: "auto",
          aspectRatio: `${CLOUD_COMPUTING_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "data-science-analytics"
      ? {
          width: "min(760px, calc(100vw - 48px))",
          height: "auto",
          aspectRatio: `${DATA_SCIENCE_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "artificial-intelligence-ml"
      ? {
          width: "min(820px, calc(100vw - 48px))",
          height: "auto",
          aspectRatio: `${AI_ML_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "blockchain-web3"
      ? {
          width: "min(560px, calc(100vw - 48px), 62vh)",
          height: "auto",
          aspectRatio: `${BLOCKCHAIN_WEB3_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "it-infrastructure-networking"
      ? {
          width: "min(560px, calc(100vw - 48px), 62vh)",
          height: "auto",
          aspectRatio: `${IT_INFRASTRUCTURE_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "devops-sre"
      ? {
          width: "min(1040px, calc(100vw - 48px))",
          height: "auto",
          aspectRatio: `${DEVOPS_SRE_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "embedded-systems"
      ? {
          width: "min(560px, calc(100vw - 48px), 62vh)",
          height: "auto",
          aspectRatio: `${EMBEDDED_SYSTEMS_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "game-development"
      ? {
          width: "min(760px, calc(100vw - 48px), 82vh)",
          height: "auto",
          aspectRatio: `${GAME_DEVELOPMENT_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "ar-vr-xr"
      ? {
          width: "min(1120px, calc(100vw - 48px))",
          height: "auto",
          aspectRatio: `${AR_VR_XR_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "database-administration"
      ? {
          width: "min(760px, calc(100vw - 48px), 82vh)",
          height: "auto",
          aspectRatio: `${DATABASE_ADMINISTRATION_ASPECT_RATIO}`,
          y: 0,
        }
      : topic?.slug === "technical-support"
      ? {
          width: "min(760px, calc(100vw - 48px), 82vh)",
          height: "auto",
          aspectRatio: `${TECHNICAL_SUPPORT_ASPECT_RATIO}`,
          y: 0,
        }
      : null;
  const isSoftwareDev      = topic?.slug === "software-development";
  const isWebAppDev        = topic?.slug === "web-app-development";
  const isCybersecurity    = topic?.slug === "cybersecurity";
  const isCloudComputing   = topic?.slug === "cloud-computing";
  const isDataScience      = topic?.slug === "data-science-analytics";
  const isAiMl             = topic?.slug === "artificial-intelligence-ml";
  const isBlockchainWeb3   = topic?.slug === "blockchain-web3";
  const isItInfrastructure = topic?.slug === "it-infrastructure-networking";
  const isDevOpsSre        = topic?.slug === "devops-sre";
  const isEmbeddedSystems  = topic?.slug === "embedded-systems";
  const isGameDevelopment  = topic?.slug === "game-development";
  const isArVrXr           = topic?.slug === "ar-vr-xr";
  const isDatabaseAdmin    = topic?.slug === "database-administration";
  const isTechnicalSupport = topic?.slug === "technical-support";

  return (
    <AnimatePresence>
      {topic && art && (
        <motion.div
          key={topic.slug}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="relative overflow-visible"
            style={{
              width: featuredPreview?.width ?? 560,
              height: featuredPreview?.height ?? 420,
              aspectRatio: featuredPreview?.aspectRatio,
            }}
            initial={{ scale: 0.66, y: 48, rotate: -3 }}
            animate={{ scale: 1, y: featuredPreview?.y ?? 0, rotate: 0 }}
            exit={{ scale: 0.70, y: 36, rotate: 3 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {isSoftwareDev ? (
              <SoftwareEngineeringHoverScene />
            ) : isWebAppDev ? (
              <WebAppDevelopmentHoverScene />
            ) : isCybersecurity ? (
              <CybersecurityHoverScene />
            ) : isCloudComputing ? (
              <CloudComputingHoverScene />
            ) : isDataScience ? (
              <DataScienceAnalyticsHoverScene />
            ) : isAiMl ? (
              <ArtificialIntelligenceMlHoverScene />
            ) : isBlockchainWeb3 ? (
              <BlockchainWeb3HoverScene />
            ) : isItInfrastructure ? (
              <ItInfrastructureNetworkingHoverScene />
            ) : isDevOpsSre ? (
              <DevOpsSreHoverScene />
            ) : isEmbeddedSystems ? (
              <EmbeddedSystemsHoverScene />
            ) : isGameDevelopment ? (
              <GameDevelopmentHoverScene />
            ) : isArVrXr ? (
              <ArVrXrHoverScene />
            ) : isDatabaseAdmin ? (
              <DatabaseAdministrationHoverScene />
            ) : isTechnicalSupport ? (
              <TechnicalSupportHoverScene />
            ) : (
              <TechDioramaScene scene={art.scene} palette={art.palette} variant="preview" icon={art.icon} />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const LEVEL_STYLES = {
  Beginner:     { bg: "rgba(74,222,128,0.10)",  text: "#4ade80", border: "rgba(74,222,128,0.22)" },
  Intermediate: { bg: "rgba(251,191,36,0.10)",  text: "#fbbf24", border: "rgba(251,191,36,0.22)" },
  Advanced:     { bg: "rgba(248,113,113,0.10)", text: "#f87171", border: "rgba(248,113,113,0.22)" },
} as const;

function TrackDetailPanel({
  topic,
  onClose,
}: {
  topic: NormalizedTopic;
  onClose: () => void;
}) {
  const art = pickArtDirection(topic);
  const Icon = art.icon;

  const coursesByLevel = useMemo(
    () => ({
      Beginner:     topic.courses.filter((c) => c.level === "Beginner"),
      Intermediate: topic.courses.filter((c) => c.level === "Intermediate"),
      Advanced:     topic.courses.filter((c) => c.level === "Advanced"),
    }),
    [topic.courses],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
      className="mt-5 overflow-hidden rounded-[32px] border border-white/[0.06] bg-[#090e1e]"
    >
      <div className="p-6 sm:p-8 lg:p-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-[18px]"
              style={{
                background: art.palette.accentSoft,
                boxShadow: `0 8px 30px ${art.palette.accent}44`,
              }}
            >
              <Icon className="h-7 w-7" style={{ color: art.palette.accent }} strokeWidth={1.7} />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-slate-500">
                {art.eyebrow}
              </p>
              <h2 className="mt-0.5 text-2xl font-black text-white sm:text-3xl">{topic.name}</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] text-slate-400 transition hover:bg-white/[0.10] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-5 max-w-3xl text-sm leading-[1.88] text-slate-400">{topic.description}</p>

        {/* Courses by level */}
        <div className="mt-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
            Course Curriculum
          </p>

          <div className="mt-5 space-y-7">
            {(["Beginner", "Intermediate", "Advanced"] as const).map((level) => {
              const courses = coursesByLevel[level];
              if (courses.length === 0) return null;
              const styles = LEVEL_STYLES[level];

              return (
                <div key={level}>
                  <div
                    className="mb-3 inline-flex items-center rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]"
                    style={{ background: styles.bg, color: styles.text, border: `1px solid ${styles.border}` }}
                  >
                    {level}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {courses.map((course) => (
                      <div
                        key={course.name}
                        className="rounded-[20px] border border-white/[0.06] bg-white/[0.03] p-4"
                      >
                        <p className="text-sm font-semibold text-white">{course.name}</p>
                        <p className="mt-2 text-xs leading-[1.7] text-slate-500">{course.description}</p>
                        <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                          {course.duration}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Skills / Certs / Careers */}
        <div className="mt-8 grid gap-7 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-500">Skills</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {topic.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-500">
              Certifications
            </p>
            <div className="mt-3 space-y-2">
              {topic.certifications.map((cert) => (
                <p key={cert} className="text-xs leading-relaxed text-slate-300">{cert}</p>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-500">
              Career Paths
            </p>
            <div className="mt-3 space-y-2">
              {topic.careers.map((career) => (
                <p key={career} className="text-xs leading-relaxed text-slate-300">{career}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function InformationTechnologyShowcase({
  sector: _sector,
  detail,
}: {
  sector: KnowledgeSector;
  detail: KnowledgeSectorDetail;
}) {
  const normalizedTopics = useMemo(() => detail.topics.map(normalizeTopic), [detail.topics]);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const hoveredTopic = normalizedTopics.find((t) => t.slug === hoveredSlug) ?? null;

  return (
    <div className="w-full">
      <FloatingPreview topic={hoveredTopic} />

      {/* Gallery — 2 columns, flush edges */}
      <section className="pb-28">
        <div className="grid grid-cols-1 sm:grid-cols-2">
          {normalizedTopics.map((topic, index) =>
            topic.slug === "software-development" ? (
              <Link
                key={topic.slug}
                href="/3d-view/knowledge/information-technology/software-development"
                className="block cursor-pointer"
              >
                <SoftwareEngineeringCard
                  topic={topic}
                  index={index}
                  selected={false}
                  onSelect={() => undefined}
                  onHoverChange={(hovered) => setHoveredSlug(hovered ? topic.slug : null)}
                />
              </Link>
            ) : topic.slug === "web-app-development" ? (
              <SoftwareEngineeringCard
                key={topic.slug}
                topic={topic}
                index={index}
                selected={false}
                onSelect={() => undefined}
                onHoverChange={(hovered) => setHoveredSlug(hovered ? topic.slug : null)}
              />
            ) : (
              <TarkaTrackCard
                key={topic.slug}
                topic={topic}
                index={index}
                selected={false}
                onSelect={() => undefined}
                onHoverChange={(hovered) => setHoveredSlug(hovered ? topic.slug : null)}
              />
            )
          )}
        </div>
      </section>

      <div className="flex justify-center pb-16">
        <Link
          href="/3d-view"
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.10] bg-white/[0.04] px-7 py-3.5 text-sm text-slate-100 transition hover:bg-white/[0.08]"
        >
          Explore all sectors
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
