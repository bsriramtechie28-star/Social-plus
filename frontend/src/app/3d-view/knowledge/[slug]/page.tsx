import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import NebulaBackground from "@/components/backgrounds/NebulaBackground";
import InformationTechnologyShowcase from "@/components/3d-view/knowledge/InformationTechnologyShowcase";
import TopicCardGrid from "@/components/3d-view/knowledge/TopicCardGrid";
import ParticleField from "@/components/3d-view/knowledge/ParticleField";
import CursorGlow from "@/components/3d-view/knowledge/CursorGlow";
import { getKnowledgeSectorDetail } from "@/lib/knowledge-sector-details";
import { KNOWLEDGE_SECTORS } from "@/lib/knowledge-sectors";

export function generateStaticParams() {
  return KNOWLEDGE_SECTORS.map((sector) => ({ slug: sector.slug }));
}

export default async function KnowledgeSectorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sector = KNOWLEDGE_SECTORS.find((item) => item.slug === slug);
  if (!sector) notFound();

  const detail = getKnowledgeSectorDetail(slug);
  const isInformationTechnology = slug === "information-technology" && Boolean(detail);

  return (
    <div className="min-h-screen overflow-hidden bg-[#050814] text-white">
      <NebulaBackground />
      {!isInformationTechnology && <ParticleField />}
      {!isInformationTechnology && <CursorGlow />}

      <div
        className={
          isInformationTechnology
            ? "relative z-10 w-full"
            : "relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
        }
      >
        {isInformationTechnology && detail ? (
          <InformationTechnologyShowcase sector={sector} detail={detail} />
        ) : (
          <>
            <section className="overflow-hidden rounded-[36px] border border-white/10 bg-[linear-gradient(160deg,rgba(8,13,30,0.92),rgba(10,18,40,0.88),rgba(16,12,36,0.90))] shadow-[0_24px_90px_rgba(2,6,18,0.65)] backdrop-blur-3xl">
              <div className="flex items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-3">
                  <Suspense
                    fallback={
                      <div className="rounded-2xl border border-white/10 bg-black/20 p-3 backdrop-blur-md">
                        <span className="block h-[18px] w-[18px]" aria-hidden="true" />
                      </div>
                    }
                  >
                    <AppBackButton
                      fallbackHref="/3d-view"
                      className="rounded-2xl border border-white/10 bg-black/20 p-3 backdrop-blur-md hover:bg-black/30"
                      iconClassName="text-slate-100"
                    />
                  </Suspense>
                  <div className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.22em] text-slate-200 backdrop-blur-md">
                    Knowledge Sector
                  </div>
                </div>

                <Link
                  href="/3d-view"
                  className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.18em] text-slate-100 backdrop-blur-md transition hover:bg-black/30"
                >
                  All sectors
                </Link>
              </div>

              <div className="px-6 pb-8 pt-2 sm:px-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-400/[0.09] px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-cyan-100/90">
                  <Sparkles size={12} />
                  {sector.label}
                </div>

                <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-6xl">
                  {sector.title}
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
                  Every learning track, the exact courses to take, skills to master, certifications to earn, and
                  careers you can build in <span className="font-medium text-white">{sector.title}</span>.
                </p>

                {detail && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Tracks</p>
                      <p className="mt-1 text-2xl font-semibold text-white">{detail.topics.length}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Total Courses</p>
                      <p className="mt-1 text-2xl font-semibold text-white">
                        {detail.topics.reduce((count, topic) => count + topic.courses.length, 0)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Career Paths</p>
                      <p className="mt-1 text-2xl font-semibold text-white">
                        {[...new Set(detail.topics.flatMap((topic) => topic.careers))].length}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-amber-300/18 bg-amber-400/[0.07] px-5 py-3">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-amber-100/90">Certifications</p>
                      <p className="mt-1 text-2xl font-semibold text-amber-50">
                        {[...new Set(detail.topics.flatMap((topic) => topic.certifications))].length}+
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section className="mt-8">
              {detail ? (
                <>
                  <div className="mb-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Learning Tracks</p>
                    <h2 className="mt-2 text-2xl font-semibold text-white">Click any track to explore its courses</h2>
                  </div>

                  <TopicCardGrid topics={detail.topics} />
                </>
              ) : (
                <section className="rounded-[30px] border border-white/10 bg-[#08101f]/82 p-6 backdrop-blur-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Learning Tracks</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Topics in {sector.title}</h2>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {sector.topics.map((topic, index) => (
                      <div key={topic} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
                          Track {String(index + 1).padStart(2, "0")}
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-white">{topic}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-6 text-sm text-slate-400">Full course details for this sector are coming soon.</p>
                </section>
              )}
            </section>

            <div className="mt-10 flex justify-center pb-4">
              <Link
                href="/3d-view"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 py-3 text-sm text-slate-100 transition hover:bg-white/[0.09]"
              >
                Explore all sectors <ArrowRight size={14} />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
