import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SoftwareEngineeringShopPreview, SoftwareRoadmapExperience } from "./SoftwareRoadmapExperience";

export default async function SoftwareDevelopmentRoadmapPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug !== "information-technology") notFound();

  return (
    <main className="min-h-screen bg-white text-[#111827]">
      <div className="w-full px-6 py-8 sm:px-10">
        <Link
          href="/3d-view/knowledge/information-technology"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <ArrowLeft size={16} />
          Back to Information Technology
        </Link>

        <section className="mx-auto w-full max-w-[1400px] pt-5 pb-6 sm:pt-6 sm:pb-8">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,0.62fr)_minmax(470px,0.38fr)] lg:items-start">
            <div className="max-w-[40rem] lg:pl-10 xl:pl-16">
              <h1 className="mt-3 text-3xl font-black leading-[1.06] tracking-tight text-slate-950 sm:text-4xl lg:text-[3.15rem]">
                Software Engineering
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                Start with what software engineering means, where it can take you, what roles it suits, and how to build the skills, projects, resume, and judgment needed for real engineering work.
              </p>
            </div>

            <div className="lg:justify-self-end lg:w-full lg:max-w-[34rem]">
              <SoftwareEngineeringShopPreview />
            </div>
          </div>
        </section>

        <SoftwareRoadmapExperience />

        <div className="mx-auto mt-10 w-full max-w-[1400px]">
          <Link
            href="/3d-view/knowledge/information-technology"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            Continue exploring tracks
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </main>
  );
}
