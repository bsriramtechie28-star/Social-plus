"use client";

import SectionReveal from "./SectionReveal";
import { PROJECTS, type PortfolioProject } from "@/lib/portfolio-data";

const STATUS_LABEL: Record<PortfolioProject["status"], string> = {
  completed: "Completed",
  "in-progress": "In Progress",
  planned: "Planned",
};

const STATUS_CLASS: Record<PortfolioProject["status"], string> = {
  completed: "badge-completed",
  "in-progress": "badge-in-progress",
  planned: "badge-planned",
};

export default function ProjectsSection() {
  const handleProjectClick = (project: PortfolioProject) => {
    const target = project.internalRoute || `/portfolio/projects/${project.id}`;
    window.open(target, "_blank", "noopener,noreferrer");
  };

  return (
    <SectionReveal id="projects" className="section-light">
      <div className="max-w-6xl mx-auto text-center">
        <div className="section-kicker">Work</div>
        <h2 className="section-title mt-4">
          Selected <span className="gradient-text">Projects</span>
        </h2>
        <p className="section-subtitle mt-4 mx-auto">
          A selection of projects spanning generative AI, ML infrastructure, and full-stack products.
        </p>
      </div>

      <div className="pf-projects-grid">
        {PROJECTS.map((project) => (
          <div
            key={project.id}
            className="pf-project-card"
            onClick={() => handleProjectClick(project)}
            data-cursor-hover
          >
            <div className="pf-project-bg" style={{ background: project.gradient }} />

            <span className={`pf-project-status ${STATUS_CLASS[project.status]}`}>
              {STATUS_LABEL[project.status]}
            </span>

            <div className="pf-project-titlebar">
              <h3>{project.title}</h3>
            </div>

            <div className="pf-project-caption">
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="pf-project-tags">
                {project.techStack.slice(0, 4).map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <div className="pf-project-links">
                {project.repoUrl && project.repoUrl !== "#" ? (
                  <a href={project.repoUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                    View Source
                  </a>
                ) : (
                  <span className="pf-project-coming-soon">Coming Soon</span>
                )}
                {project.demoUrl && project.demoUrl !== "#" && (
                  <a href={project.demoUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                    Live Demo
                  </a>
                )}
              </div>
              <p className="pf-project-impact">{project.impact}</p>
            </div>
          </div>
        ))}
      </div>
    </SectionReveal>
  );
}
