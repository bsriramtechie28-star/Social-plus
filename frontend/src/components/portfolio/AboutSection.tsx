"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import SectionReveal from "./SectionReveal";
import { gmailCompose } from "@/lib/contact";
import { PROFILE } from "@/lib/portfolio-data";
import { usePortfolioOwnerImages } from "@/hooks/usePortfolioOwnerImages";
import EditableImage from "./EditableImage";

function AnimatedCounter({
  target,
  suffix,
}: {
  target: number;
  suffix: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 2000;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.floor(eased * target));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

const QUICK_LINKS = [
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "timeline", label: "Work Experience" },
];

const SOCIALS = [
  {
    label: "GitHub",
    href: PROFILE.socialLinks.github,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: PROFILE.socialLinks.linkedin,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: "Email",
    href: gmailCompose(PROFILE.socialLinks.email),
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
  },
];

export default function AboutSection() {
  const { aboutPhotoUrl, refresh } = usePortfolioOwnerImages();

  return (
    <SectionReveal id="about" className="section-light">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-[280px_1fr] gap-12 items-start">
          <div className="flex flex-col items-center text-center">
            <div className="about-photo">
              <EditableImage
                src={aboutPhotoUrl}
                alt={PROFILE.name}
                className="w-full h-full object-contain"
                field="about_photo_url"
                onUploaded={refresh}
              />
            </div>
            <div className="about-socials">
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}>
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="section-title">{PROFILE.name}</h2>
            <p className="text-lg font-semibold pf-muted mt-2">{PROFILE.headline}</p>

            <div className="mt-8 space-y-8">
              {PROFILE.aboutIntro.map((section) => (
                <div key={section.heading}>
                  <h3 className="text-xl font-bold mb-2">{section.heading}</h3>
                  <p className="leading-relaxed pf-muted">{section.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="about-quicklinks">
          <span className="w-full text-center text-sm font-semibold pf-muted mb-1">
            Learn more about my:
          </span>
          {QUICK_LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} className="btn-outline-dark">
              {l.label}
            </a>
          ))}
          <a href={PROFILE.resumeUrl} target="_blank" rel="noreferrer" className="btn-primary">
            Resume
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-14">
          {PROFILE.stats.map((stat) => (
            <div key={stat.label} className="pf-card rounded-2xl p-5 text-center">
              <div className="text-3xl md:text-4xl font-bold text-[rgba(16,26,46,0.9)] mb-1">
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-sm font-semibold">{stat.label}</div>
              <div className="text-xs pf-muted mt-1">{stat.description}</div>
            </div>
          ))}
        </div>
      </div>
    </SectionReveal>
  );
}
