"use client";

import { useEffect, useState } from "react";
import { PROFILE } from "@/lib/portfolio-data";

const SECTIONS = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "timeline", label: "Timeline" },
  { id: "contact", label: "Contact" },
];

export default function PortfolioNav() {
  const [active, setActive] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: 0 }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  };

  return (
    <>
      <nav className={`portfolio-navbar ${scrolled || open ? "scrolled" : ""}`}>
        <button className="portfolio-navbar-brand" onClick={() => scrollTo("hero")}>
          {PROFILE.name}
        </button>

        <div className="portfolio-navbar-links">
          {SECTIONS.filter((s) => s.id !== "hero").map(({ id, label }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className={active === id ? "active" : ""}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          className={`portfolio-navbar-toggle ${open ? "open" : ""}`}
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      {open && (
        <div className="portfolio-navbar-mobile">
          {SECTIONS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className={active === id ? "active" : ""}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
