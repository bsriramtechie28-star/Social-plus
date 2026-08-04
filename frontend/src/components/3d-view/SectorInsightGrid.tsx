import { type ReactNode } from "react";
import {
  Award,
  BookOpen,
  ExternalLink,
  Globe,
  GraduationCap,
  type LucideIcon,
  Play,
  Route,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
} from "lucide-react";
import type { CareerSector, LearningResource } from "@/lib/career-sectors";

function SectionCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-[#0b1225]/72 p-5 shadow-[0_18px_50px_rgba(4,8,18,0.35)] backdrop-blur-2xl">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-cyan-400/12 text-cyan-100">
          <Icon size={16} />
        </div>
        <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">{title}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ResourceList({
  entries,
  accentClassName,
  icon: Icon,
}: {
  entries: LearningResource[];
  accentClassName: string;
  icon: LucideIcon;
}) {
  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <a
          key={entry.title}
          href={entry.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`group block rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4 transition ${accentClassName}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">{entry.title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-200">{entry.note}</p>
            </div>
            <Icon size={14} className="mt-1 shrink-0 text-slate-500 transition group-hover:text-white" />
          </div>
        </a>
      ))}
    </div>
  );
}

export default function SectorInsightGrid({ sector }: { sector: CareerSector }) {
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Tracks To Explore" icon={Target}>
          <div className="flex flex-wrap gap-2">
            {sector.tracks.map((track) => (
              <span key={track} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200">
                {track}
              </span>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Subjects To Master" icon={GraduationCap}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {sector.subjects.map((subject) => (
              <li key={subject} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-100">
                {subject}
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Student Roadmap" icon={Route}>
          <div className="space-y-3">
            {sector.roadmap.map((step) => (
              <div key={step.phase} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{step.phase}</p>
                  <span className="rounded-full border border-cyan-300/18 bg-cyan-400/[0.08] px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-cyan-100">
                    {step.timeline}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-200">{step.focus}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-400">Outcome</p>
                <p className="mt-1 text-sm leading-6 text-white">{step.outcome}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Growth And Income Outlook" icon={TrendingUp}>
          <div className="space-y-3">
            {sector.growthPath.map((band) => (
              <div key={band.level} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{band.level}</p>
                  <span className="rounded-full border border-emerald-300/18 bg-emerald-400/[0.08] px-2.5 py-1 text-[11px] uppercase tracking-[0.18em] text-emerald-100">
                    {band.outlook}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-200">{band.note}</p>
              </div>
            ))}
            <p className="text-xs leading-5 text-slate-400">
              This is directional guidance for students. Actual compensation varies by country, company, specialization, and experience.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="Books To Start With" icon={BookOpen}>
          <div className="space-y-3">
            {sector.books.map((entry) => (
              <div key={entry.title} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4">
                <p className="text-sm font-semibold text-white">{entry.title}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-400">{entry.author}</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">{entry.focus}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Documentation And Pages" icon={Globe}>
          <ResourceList
            entries={sector.documentation}
            accentClassName="hover:border-cyan-300/28 hover:bg-cyan-400/[0.06]"
            icon={ExternalLink}
          />
        </SectionCard>

        <SectionCard title="Video Learning" icon={Play}>
          <ResourceList
            entries={sector.videos}
            accentClassName="hover:border-fuchsia-300/28 hover:bg-fuchsia-400/[0.06]"
            icon={Play}
          />
        </SectionCard>

        <SectionCard title="Credentials And Structured Programs" icon={Award}>
          <ResourceList
            entries={sector.credentials}
            accentClassName="hover:border-emerald-300/28 hover:bg-emerald-400/[0.06]"
            icon={Award}
          />
        </SectionCard>

        <SectionCard title="With This Knowledge You Can Become" icon={TrendingUp}>
          <div className="grid gap-2 sm:grid-cols-2">
            {sector.careers.map((career) => (
              <div key={career} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white">
                {career}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Around The World" icon={Globe}>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Organizations and ecosystems</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {sector.globalExamples.map((entry) => (
                  <span key={entry} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200">
                    {entry}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Role models to follow</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {sector.roleModels.map((entry) => (
                  <span key={entry} className="rounded-full border border-cyan-300/18 bg-cyan-400/[0.08] px-3 py-1.5 text-xs text-cyan-50">
                    {entry}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Success Path For Students" icon={UserRound}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {sector.successSteps.map((step, index) => (
            <div key={`${sector.slug}-${index}`} className="rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-4">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Step {index + 1}</p>
              <p className="mt-2 text-sm leading-6 text-white">{step}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(160deg,rgba(16,32,60,0.62),rgba(10,18,38,0.72))] p-5 shadow-[0_18px_50px_rgba(4,8,18,0.28)] backdrop-blur-2xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/12 text-amber-100">
            <Sparkles size={16} />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Student reminder</p>
            <p className="mt-2 text-sm leading-7 text-slate-200">
              Do not try to master everything at once. Pick one sector, follow the roadmap in order, build visible proof,
              and let consistency turn into confidence.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
