import { ArrowLeft } from 'lucide-react';
import { ABOUT_STORY, BRAND_LOGO_FULL, CAFE_INFO } from '../data/tribeData';
import { ResilientImage } from './ResilientImage';

export function AboutPage({
  onBackHome,
  onOpenReserve,
}: {
  onBackHome: (sectionId?: string) => void;
  onOpenReserve: () => void;
}) {
  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-8">
        <button
          type="button"
          onClick={() => onBackHome('top')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#141413] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pb-12 border-b border-zinc-200">
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
            <span>About The Tribe</span>
            <span aria-hidden="true">·</span>
            <span>Our Founders &amp; Story</span>
          </div>
          <h1 className="font-display text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-[#141413] text-balance">
            {ABOUT_STORY.headline}
          </h1>
          <p className="text-base text-zinc-600 leading-relaxed max-w-2xl">{ABOUT_STORY.lead}</p>
        </div>

        <div className="lg:col-span-5">
          <button
            type="button"
            onClick={() => onBackHome('top')}
            aria-label="Go to The Tribe Home page"
            className="w-full bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-8 flex items-center justify-center overflow-hidden transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#523018]"
          >
            <ResilientImage
              src={BRAND_LOGO_FULL.src}
              alt={BRAND_LOGO_FULL.alt}
              fallbackLabel="The Tribe | Eat. Vibe. Belong."
              className="w-full max-w-[260px] h-auto object-contain mix-blend-multiply -my-4"
            />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 py-12">
        {ABOUT_STORY.pillars.map((pillar, idx) => (
          <article
            key={pillar.title}
            className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3"
          >
            <div className="font-mono text-xs text-zinc-500 tabular-nums">0{idx + 1}.</div>
            <h2 className="font-display text-xl font-semibold text-[#141413]">{pillar.title}</h2>
            <p className="text-sm text-zinc-600 leading-relaxed">{pillar.text}</p>
          </article>
        ))}
      </div>

      <div className="bg-[#141413] text-[#F8F8F6] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="font-display text-xl font-semibold text-white">
            Visit The Tribe in Perbirhata
          </div>
          <p className="text-sm text-zinc-300">
            {CAFE_INFO.addressLine1}, {CAFE_INFO.cityPin} · {CAFE_INFO.hoursWeek}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenReserve}
          className="px-5 py-2.5 min-h-[44px] bg-[#523018] hover:bg-[#6A4021] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Reserve a Table
        </button>
      </div>
    </section>
  );
}
