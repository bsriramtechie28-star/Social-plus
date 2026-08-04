"use client";

import "./portfolio.css";
import PortfolioNav from "@/components/portfolio/PortfolioNav";
import HeroSection from "@/components/portfolio/HeroSection";
import ClientsStrip from "@/components/portfolio/ClientsStrip";
import AboutSection from "@/components/portfolio/AboutSection";
import SkillsSection from "@/components/portfolio/SkillsSection";
import ProjectsSection from "@/components/portfolio/ProjectsSection";
import TimelineSection from "@/components/portfolio/TimelineSection";
import ContactSection from "@/components/portfolio/ContactSection";
import AIAssistant from "@/components/portfolio/AIAssistant";
import ScrollToTop from "@/components/portfolio/ScrollToTop";

export default function PortfolioPage() {
  return (
    <div className="portfolio-page">
      <PortfolioNav />
      <AIAssistant />
      <ScrollToTop />
      <main>
        <HeroSection />
        <ClientsStrip />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <TimelineSection />
        <ContactSection />
      </main>
    </div>
  );
}
