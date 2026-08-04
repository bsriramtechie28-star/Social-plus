"use client";

import { useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import NebulaBackground from "@/components/backgrounds/NebulaBackground";
import KnowledgeSectorCard from "@/components/3d-view/KnowledgeSectorCard";
import {
  KNOWLEDGE_SECTOR_FILTERS,
  KNOWLEDGE_SECTORS,
  type KnowledgeSectorCategory,
} from "@/lib/knowledge-sectors";

export default function ThreeDViewPage() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | KnowledgeSectorCategory>("all");

  const filteredSectors = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return KNOWLEDGE_SECTORS.filter((sector) => {
      const sectorCategories = sector.categories ?? [sector.category];
      const matchesFilter = activeFilter === "all" || sectorCategories.includes(activeFilter);

      if (!matchesFilter) {
        return false;
      }

      if (!normalized) {
        return true;
      }

      const haystack = [sector.title, sector.label, ...sector.topics].join(" ").toLowerCase();
      return haystack.includes(normalized);
    });
  }, [activeFilter, query]);

  return (
    <div className="min-h-screen overflow-hidden bg-[#050814] text-white">
      <NebulaBackground />

      <div className="relative z-10 mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <section className="rounded-[36px] border border-white/10 bg-[linear-gradient(160deg,rgba(8,13,30,0.88),rgba(10,18,40,0.82),rgba(16,12,36,0.86))] p-5 shadow-[0_24px_90px_rgba(2,6,18,0.55)] backdrop-blur-3xl sm:p-6">
          <div className="flex items-start gap-3">
            <AppBackButton
              fallbackHref="/dashboard"
              className="rounded-2xl border border-white/10 bg-white/[0.05] p-3 hover:bg-white/[0.08]"
              iconClassName="text-slate-200"
            />

            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/18 bg-cyan-400/[0.08] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-cyan-100/90">
                <Sparkles size={12} />
                Knowledge sectors
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                Welcome to the World of Knowledge
              </h1>
              <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-200 sm:text-base">
                Explore all sectors and see the knowledge areas students can learn inside each one.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 xl:grid-cols-[340px,minmax(0,1fr)] xl:items-start">
            <div className="flex items-center gap-3 rounded-[24px] border border-white/10 bg-[#0b1020]/82 px-4 py-3">
              <Search size={16} className="text-slate-400" />
              <input
                suppressHydrationWarning
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search sector or industry"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              {KNOWLEDGE_SECTOR_FILTERS.map((filter) => {
                const active = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setActiveFilter(filter.id)}
                    className={`rounded-[18px] border px-5 py-3 text-sm uppercase tracking-[0.18em] transition ${
                      active
                        ? "border-yellow-300 bg-yellow-300 text-[#121212]"
                        : "border-white/10 bg-[#101526]/78 text-slate-300 hover:border-white/18 hover:bg-[#13192d]"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mt-8">
          <p className="text-lg tracking-[0.18em] text-slate-300">
            Showing <span className="font-semibold text-yellow-300">{filteredSectors.length}</span> sectors
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredSectors.map((sector) => (
              <KnowledgeSectorCard key={sector.slug} sector={sector} />
            ))}
          </div>

          {filteredSectors.length === 0 && (
            <div className="mt-8 rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(23,26,41,0.98),rgba(18,21,34,0.95))] px-6 py-12 text-center shadow-[0_14px_40px_rgba(7,10,22,0.28)]">
              <p className="text-2xl font-semibold text-white">No sector matched that search.</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Try words like <span className="text-yellow-300">technology</span>, <span className="text-yellow-300">health</span>, <span className="text-yellow-300">banking</span>, or <span className="text-yellow-300">design</span>.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
