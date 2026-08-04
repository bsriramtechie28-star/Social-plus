"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PROJECTS } from "@/lib/portfolio-data";
import "../../../portfolio/portfolio.css";

const statusLabel: Record<string, string> = {
  completed: "Completed",
  "in-progress": "In Progress",
  planned: "Planned",
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const project = PROJECTS.find((p) => p.id === params.id);

  // If project has an internal route, redirect there
  useEffect(() => {
    if (project?.internalRoute) {
      router.replace(project.internalRoute);
    }
  }, [project, router]);

  if (project?.internalRoute) {
    return null;
  }

  if (!project) {
    return (
      <div className="portfolio-page flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Project Not Found</h1>
          <button
            onClick={() => router.push("/portfolio#projects")}
            className="btn-primary"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  const currentIndex = PROJECTS.findIndex((p) => p.id === project.id);
  const prevProject = currentIndex > 0 ? PROJECTS[currentIndex - 1] : null;
  const nextProject = currentIndex < PROJECTS.length - 1 ? PROJECTS[currentIndex + 1] : null;

  return (
    <div className="portfolio-page">
      {/* Hero banner */}
      <section className="relative min-h-[70vh] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 at-tile-bg"
          style={{ background: project.gradient }}
        />
        <div className="at-tile-grain" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c10] via-[rgba(10,12,16,0.4)] to-transparent" />

        {/* Back button */}
        <motion.button
          onClick={() => router.push("/portfolio#projects")}
          className="absolute top-8 left-8 z-20 flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          style={{ cursor: "pointer" }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M5 12L12 19M5 12L12 5" />
          </svg>
          All Projects
        </motion.button>

        {/* Hero content */}
        <div className="relative z-10 max-w-5xl mx-auto w-full px-8 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="at-tile-category block mb-4">
              {project.category}
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-none mb-6">
              {project.title}
            </h1>
            <div className="flex items-center gap-4">
              <span
                className={`at-tile-status-dot inline-block`}
                data-status={project.status}
                style={{ display: "inline-block", width: 10, height: 10 }}
              />
              <span className="text-sm text-white/50 uppercase tracking-widest font-mono">
                {statusLabel[project.status]}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-5xl mx-auto px-8 py-20">
        <div className="grid md:grid-cols-3 gap-16">
          {/* Left — description & impact */}
          <motion.div
            className="md:col-span-2"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <h2 className="text-xs uppercase tracking-[0.3em] text-white/40 font-mono mb-6">
              Overview
            </h2>
            <p className="text-lg text-white/75 leading-relaxed mb-12">
              {project.description}
            </p>

            <h2 className="text-xs uppercase tracking-[0.3em] text-white/40 font-mono mb-6">
              Impact
            </h2>
            <p className="text-lg text-[rgba(215,255,94,0.8)] leading-relaxed font-mono">
              {project.impact}
            </p>
          </motion.div>

          {/* Right — meta */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6 }}
          >
            <h2 className="text-xs uppercase tracking-[0.3em] text-white/40 font-mono mb-6">
              Tech Stack
            </h2>
            <div className="flex flex-wrap gap-2 mb-12">
              {project.techStack.map((tech) => (
                <span key={tech} className="at-tile-tech-tag">
                  {tech}
                </span>
              ))}
            </div>

            <h2 className="text-xs uppercase tracking-[0.3em] text-white/40 font-mono mb-6">
              Links
            </h2>
            <div className="flex flex-col gap-3">
              {project.repoUrl && project.repoUrl !== "#" ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-[#d7ff5e] transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                  </svg>
                  Source Code
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M7 17L17 7M17 7H7M17 7V17" />
                  </svg>
                </a>
              ) : (
                <span className="text-sm text-white/25 font-mono">Source — Coming Soon</span>
              )}
              {project.demoUrl && project.demoUrl !== "#" ? (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-[#63e6ff] transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                  Live Demo
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M7 17L17 7M17 7H7M17 7V17" />
                  </svg>
                </a>
              ) : (
                <span className="text-sm text-white/25 font-mono">Demo — Coming Soon</span>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Prev / Next navigation */}
      <section className="border-t border-white/10">
        <div className="max-w-5xl mx-auto grid grid-cols-2">
          {prevProject ? (
            <button
              onClick={() => router.push(`/portfolio/projects/${prevProject.id}`)}
              className="group p-8 md:p-12 text-left hover:bg-white/[0.02] transition-colors"
              style={{ cursor: "pointer" }}
            >
              <span className="text-xs uppercase tracking-[0.25em] text-white/30 font-mono block mb-3">
                Previous
              </span>
              <span className="text-xl md:text-2xl font-bold text-white/70 group-hover:text-white transition-colors">
                {prevProject.title}
              </span>
            </button>
          ) : (
            <div />
          )}
          {nextProject ? (
            <button
              onClick={() => router.push(`/portfolio/projects/${nextProject.id}`)}
              className="group p-8 md:p-12 text-right border-l border-white/10 hover:bg-white/[0.02] transition-colors"
              style={{ cursor: "pointer" }}
            >
              <span className="text-xs uppercase tracking-[0.25em] text-white/30 font-mono block mb-3">
                Next
              </span>
              <span className="text-xl md:text-2xl font-bold text-white/70 group-hover:text-white transition-colors">
                {nextProject.title}
              </span>
            </button>
          ) : (
            <div />
          )}
        </div>
      </section>
    </div>
  );
}
