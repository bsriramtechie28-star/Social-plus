"use client";

import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import SectionReveal from "./SectionReveal";
import { SKILLS, type PortfolioSkill } from "@/lib/portfolio-data";

type SkillBadge = {
  label: string;
  iconUrl?: string;
  customMark?: "genai" | "rag" | "bi" | "vector-db";
};

const CATEGORY_LABELS: Record<PortfolioSkill["category"], string> = {
  "ml-ai": "AI / ML",
  backend: "Backend",
  frontend: "Frontend",
  "data-science": "Data",
  devops: "Cloud",
};

const SKILL_BADGES: Record<string, SkillBadge> = {
  "Generative AI & LLMs": {
    label: "AI",
    customMark: "genai",
  },
  "RAG & Agentic AI": {
    label: "RAG",
    customMark: "rag",
  },
  "LangChain / LangGraph": {
    label: "LC",
    iconUrl: "https://cdn.simpleicons.org/langchain",
  },
  "Prompt Engineering": {
    label: "PE",
  },
  PyTorch: {
    label: "PT",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg",
  },
  "TensorFlow / Keras": {
    label: "TF",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tensorflow/tensorflow-original.svg",
  },
  "HuggingFace Transformers": {
    label: "HF",
    iconUrl: "https://cdn.simpleicons.org/huggingface",
  },
  "NLP & Sentiment Analysis": {
    label: "NLP",
  },
  "Computer Vision (CNN)": {
    label: "CV",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/opencv/opencv-original.svg",
  },
  "Fine-Tuning (LoRA/QLoRA)": {
    label: "FT",
  },
  Python: {
    label: "PY",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
  },
  FastAPI: {
    label: "FA",
    iconUrl: "https://cdn.simpleicons.org/fastapi",
  },
  Flask: {
    label: "FL",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flask/flask-original.svg",
  },
  "C# / .NET": {
    label: "C#",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg",
  },
  "SQL / PostgreSQL": {
    label: "SQL",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
  },
  SQLAlchemy: {
    label: "SA",
    iconUrl: "https://cdn.simpleicons.org/sqlalchemy",
  },
  "REST APIs": {
    label: "API",
  },
  "React.js": {
    label: "RE",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
  },
  "Next.js": {
    label: "NX",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
  },
  TypeScript: {
    label: "TS",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
  },
  Angular: {
    label: "NG",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/angularjs/angularjs-original.svg",
  },
  "Pandas / NumPy": {
    label: "PN",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pandas/pandas-original.svg",
  },
  "PySpark / Databricks": {
    label: "SP",
    iconUrl: "https://cdn.simpleicons.org/apachespark",
  },
  "Scikit-learn / XGBoost": {
    label: "SK",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/scikitlearn/scikitlearn-original.svg",
  },
  "Tableau / Power BI": {
    label: "BI",
    customMark: "bi",
  },
  "Matplotlib / Seaborn": {
    label: "MS",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/matplotlib/matplotlib-original.svg",
  },
  "Statistical Modeling": {
    label: "SM",
  },
  "Time Series (LSTM/Prophet)": {
    label: "TS",
  },
  "AWS (SageMaker/Bedrock)": {
    label: "AWS",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg",
  },
  "Azure (ML/AI Studio)": {
    label: "AZ",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg",
  },
  "GCP (Vertex AI)": {
    label: "GCP",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/googlecloud/googlecloud-original.svg",
  },
  "Docker / Kubernetes": {
    label: "DK",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-original.svg",
  },
  "MLflow / Airflow": {
    label: "ML",
    iconUrl: "https://cdn.simpleicons.org/mlflow",
  },
  "Terraform (IaC)": {
    label: "TF",
    iconUrl: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/terraform/terraform-original.svg",
  },
  "GitHub Actions CI/CD": {
    label: "GH",
    iconUrl: "https://cdn.simpleicons.org/githubactions",
  },
  "Vector DBs (Pinecone/FAISS)": {
    label: "DB",
    customMark: "vector-db",
  },
};

function getSkillBadge(skill: PortfolioSkill): SkillBadge {
  if (SKILL_BADGES[skill.name]) return SKILL_BADGES[skill.name];

  const label = skill.name
    .replace(/\([^)]*\)/g, "")
    .split(/[\s/&.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return { label: label || skill.name.slice(0, 2).toUpperCase() };
}

function SkillCustomMark({ mark }: { mark: NonNullable<SkillBadge["customMark"]> }) {
  if (mark === "genai") {
    return (
      <svg className="skill-orb-custom skill-orb-custom-genai" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 8l4.8 13.2L50 26l-13.2 4.8L32 44l-4.8-13.2L14 26l13.2-4.8L32 8z" />
        <circle cx="18" cy="46" r="5" />
        <circle cx="46" cy="46" r="5" />
        <path d="M23 46h18M32 44v8" />
        <text x="32" y="33" textAnchor="middle">AI</text>
      </svg>
    );
  }

  if (mark === "rag") {
    return (
      <svg className="skill-orb-custom skill-orb-custom-rag" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M18 13h24l8 8v30H18z" />
        <path d="M42 13v9h8" />
        <path d="M25 28h18M25 35h16M25 42h10" />
        <circle cx="43" cy="42" r="8" />
        <path d="M49 48l6 6" />
        <text x="25" y="24">R</text>
      </svg>
    );
  }

  if (mark === "bi") {
    return (
      <svg className="skill-orb-custom skill-orb-custom-bi" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="12" y="30" width="9" height="22" rx="3" />
        <rect x="26" y="21" width="9" height="31" rx="3" />
        <rect x="40" y="12" width="9" height="40" rx="3" />
        <path d="M13 15h8M17 11v8M48 47h7M51.5 43.5v7" />
        <circle cx="17" cy="15" r="1.7" />
        <circle cx="51.5" cy="47" r="1.7" />
      </svg>
    );
  }

  return (
    <svg className="skill-orb-custom skill-orb-custom-vector" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M18 18c0-4.4 6.3-8 14-8s14 3.6 14 8v28c0 4.4-6.3 8-14 8s-14-3.6-14-8z" />
      <path d="M18 18c0 4.4 6.3 8 14 8s14-3.6 14-8M18 32c0 4.4 6.3 8 14 8s14-3.6 14-8" />
      <circle cx="15" cy="47" r="4" />
      <circle cx="49" cy="47" r="4" />
      <circle cx="32" cy="54" r="4" />
      <path d="M19 47h9M36 54l9-5M28 54l-9-5" />
    </svg>
  );
}

export default function SkillsSection() {
  return (
    <SectionReveal id="skills" className="section-light skills-showcase">
      <div className="skills-showcase-inner">
        <h2 className="skills-orbit-title" aria-label="Skills">
          {"SKILLS".split("").map((letter, index) => (
            <span key={`${letter}-${index}`}>{letter}</span>
          ))}
        </h2>
        <p className="skills-orbit-subtitle">Current proficiency</p>

        <motion.div className="skills-orb-grid" layout>
          {SKILLS.map((skill, i) => {
            const badge = getSkillBadge(skill);
            const progressDegrees = `${skill.level * 3.6}deg`;
            return (
              <motion.button
                key={skill.name}
                type="button"
                className="skill-orb"
                style={{ "--skill-progress": progressDegrees } as CSSProperties}
                aria-label={`${skill.name}, ${skill.level}% proficiency`}
                data-cursor-hover
                initial={{ opacity: 0, scale: 0.72, y: 18, rotate: -8 }}
                whileInView={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                whileHover={{ scale: 1.13, y: -8, rotate: 2 }}
                whileTap={{ scale: 0.96 }}
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 22,
                  delay: i * 0.035,
                }}
                viewport={{ once: true }}
                layout
              >
                <span className="skill-orb-progress" aria-hidden="true" />
                <span className="skill-orb-face">
                  {badge.customMark && <SkillCustomMark mark={badge.customMark} />}
                  {badge.iconUrl && (
                    <img
                      src={badge.iconUrl}
                      alt=""
                      className="skill-orb-icon"
                      onError={(event) => {
                        event.currentTarget.classList.add("is-hidden");
                      }}
                    />
                  )}
                  <span className={`skill-orb-label ${badge.iconUrl || badge.customMark ? "with-image" : ""}`}>
                    {badge.label}
                  </span>
                </span>
                <span className="skill-orb-popover">
                  <span className="skill-orb-name">{skill.name}</span>
                  <span className="skill-orb-meta">
                    <strong>{skill.level}%</strong>
                    <span>{CATEGORY_LABELS[skill.category]}</span>
                  </span>
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </SectionReveal>
  );
}
