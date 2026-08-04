import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, BookOpen, Globe, Sparkles, TrendingUp } from "lucide-react";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import NebulaBackground from "@/components/backgrounds/NebulaBackground";
import SectorInsightGrid from "@/components/3d-view/SectorInsightGrid";
import { CAREER_SECTORS, CAREER_SECTOR_MAP, getRelatedCareerSectors } from "@/lib/career-sectors";

export function generateStaticParams() {
  return CAREER_SECTORS.map((sector) => ({ sector: sector.slug }));
}

export default async function CareerSectorPage({ params }: { params: Promise<{ sector: string }> }) {
  const { sector: slug } = await params;
  const sector = CAREER_SECTOR_MAP[slug];

  if (!sector) {
    notFound();
  }

  const relatedSectors = getRelatedCareerSectors(slug, 4);
  const searchHref = `/dashboard/search?q=${encodeURIComponent(sector.name)}`;
  const booksHref = `/dashboard/books/${sector.slug}`;

  return (
    <div className="min-h-screen overflow-hidden bg-[#050814] text-white">
      <NebulaBackground />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[36px] border border-white/10 bg-[linear-gradient(160deg,rgba(8,13,30,0.88),rgba(10,18,40,0.82),rgba(16,12,36,0.86))] shadow-[0_24px_90px_rgba(2,6,18,0.55)] backdrop-blur-3xl">
          <div className="relative h-[360px] overflow-hidden">
            <img src={sector.image} alt={sector.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07101f] via-[#07101f]/50 to-black/10" />

            <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-5">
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
                  Sector deep dive
                </div>
              </div>

              <Link
                href="/3d-view"
                className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.18em] text-slate-100 backdrop-blur-md transition hover:bg-black/30"
              >
                All sectors
              </Link>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-400/[0.09] px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-cyan-100/90">
                <Sparkles size={12} />
                {sector.name}
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">{sector.tagline}</h1>
              <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-200 sm:text-base">{sector.description}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href={booksHref}
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-400/[0.10] px-4 py-2 text-sm text-cyan-50 transition hover:bg-cyan-400/[0.16]"
                >
                  <BookOpen size={14} />
                  Sector Books
                </Link>
                <Link
                  href={searchHref}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-slate-100 transition hover:bg-white/[0.10]"
                >
                  <Globe size={14} />
                  Search Global Sources
                </Link>
                <Link
                  href="/3d-view"
                  className="inline-flex items-center gap-2 rounded-full border border-fuchsia-300/18 bg-fuchsia-400/[0.10] px-4 py-2 text-sm text-fuchsia-50 transition hover:bg-fuchsia-400/[0.16]"
                >
                  <ArrowRight size={14} />
                  Explore More Sectors
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-4 border-t border-white/8 px-5 py-5 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Subjects</p>
              <p className="mt-2 text-2xl font-semibold text-white">{sector.subjects.length}</p>
              <p className="mt-1 text-xs text-slate-400">core areas to learn with discipline</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Careers</p>
              <p className="mt-2 text-2xl font-semibold text-white">{sector.careers.length}</p>
              <p className="mt-1 text-xs text-slate-400">paths this sector can open up</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Roadmap</p>
              <p className="mt-2 text-2xl font-semibold text-white">{sector.roadmap.length} stages</p>
              <p className="mt-1 text-xs text-slate-400">a student-first way to progress step by step</p>
            </div>
            <div className="rounded-2xl border border-amber-300/18 bg-amber-400/[0.07] p-4">
              <p className="text-[11px] uppercase tracking-[0.18em] text-amber-100/90">Net worth</p>
              <p className="mt-2 text-sm leading-6 text-amber-50/90">
                In this sector, net worth grows when skill becomes trust, trust becomes opportunity, and opportunity becomes savings,
                income, ownership, and long-term reputation.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <SectorInsightGrid sector={sector} />

          <section className="rounded-[30px] border border-white/10 bg-[#08101f]/82 p-5 shadow-[0_18px_60px_rgba(2,6,18,0.45)] backdrop-blur-2xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Related sectors</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Explore the next direction</h2>
              </div>
              <Link
                href="/3d-view"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-slate-100 transition hover:bg-white/[0.08]"
              >
                View all sectors <ArrowRight size={14} />
              </Link>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {relatedSectors.map((entry) => (
                <Link
                  key={entry.slug}
                  href={`/3d-view/${entry.slug}`}
                  className="group overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.03] transition hover:border-cyan-300/24 hover:bg-cyan-400/[0.05]"
                >
                  <div className="relative h-40 overflow-hidden">
                    <img src={entry.image} alt={entry.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08101f] via-[#08101f]/30 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p className="text-lg font-semibold text-white">{entry.name}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-200">{entry.tagline}</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex flex-wrap gap-2">
                      {entry.careers.slice(0, 2).map((career) => (
                        <span key={career} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200">
                          {career}
                        </span>
                      ))}
                    </div>
                    <div className="mt-4 inline-flex items-center gap-2 text-sm text-cyan-100">
                      Open full sector page
                      <TrendingUp size={14} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
