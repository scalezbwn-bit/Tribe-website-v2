import { ArrowRight } from 'lucide-react';
import { BRAND_LOGO_FULL, CAFE_INFO, HERO_MEDIA } from '../data/tribeData';
import { PageId } from '../types';
import { ResilientImage } from './ResilientImage';

interface HomePageProps {
  onNavigate: (page: PageId, sectionId?: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <>
      {/* Hero Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 lg:pt-12 lg:pb-12">
        <div className="flex flex-col gap-6 lg:gap-8">
          <h1 className="sr-only">The Tribe | Eat. Vibe. Belong.</h1>

          {/* Logo: left-aligned on mobile, centered on PC */}
          <div className="flex flex-col items-start md:items-center">
            <button
              type="button"
              onClick={() => onNavigate('home', 'top')}
              aria-label="The Tribe Home"
              className="overflow-hidden inline-flex items-center cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#523018]"
            >
              <ResilientImage
                src={BRAND_LOGO_FULL.src}
                alt={BRAND_LOGO_FULL.alt}
                fallbackLabel="The Tribe"
                className="w-44 sm:w-56 md:w-68 h-auto object-contain mix-blend-multiply -my-4 md:-my-5"
              />
            </button>
          </div>

          {/* Main Pic: full width below logo */}
          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] lg:h-[480px] lg:aspect-auto rounded-xl overflow-hidden bg-[#E9E9E2] border border-zinc-200">
            <ResilientImage
              src={HERO_MEDIA.src}
              alt={HERO_MEDIA.alt}
              fallbackLabel="The Tribe"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 sm:p-6">
              <p className="text-xs text-white/95 font-medium">
                Open Daily 1:00 PM – 11:00 PM (Sat till 10:30 PM) · Birhata More, Burdwan
              </p>
            </div>
          </div>

          {/* Location & Intro Copy */}
          <div className="flex flex-col items-start text-left md:items-center md:text-center space-y-3 pt-1">
            <p className="text-xs font-medium tracking-wide text-zinc-500">
              Sundaram Building, Birhata More / Perbirhata · Bardhaman, West Bengal
            </p>
            <p className="text-base text-zinc-700 leading-relaxed max-w-2xl">
              Cafe and multi-cuisine dining on Sadharghat Road in Alisha. Open daily from 1:00 PM
              for continental pastas, thin-crust pizzas, Indo-Chinese starters, tandoor kebabs,
              hot brews, boba drinks, and mocktails.
            </p>
          </div>
        </div>
      </section>

      {/* Explore The Tribe */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-16 lg:pb-20">
        <div className="mb-8 space-y-2">
          <p className="text-xs text-zinc-500">The Tribe Directory</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]">
            Explore The Tribe
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          {/* 1. Menu */}
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="font-mono tabular-nums">01.</span>
                <span>Food &amp; Beverages</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                Menu
              </h3>
              <p className="text-sm text-zinc-600">
                Open both our Food &amp; Dining Menu and Beverages Menu in one place.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
              Open Menu Folder
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          {/* 2. Reserve a Table */}
          <button
            type="button"
            onClick={() => onNavigate('reserve')}
            className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="font-mono tabular-nums">02.</span>
                <span>Table Booking</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                Reserve a Table
              </h3>
              <p className="text-sm text-zinc-600">
                Book a booth or group table ahead of your visit, or reach us at{' '}
                <span className="tabular-nums">{CAFE_INFO.phoneDisplay}</span>.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
              Reserve a Table
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          {/* 3. Order Online */}
          <button
            type="button"
            onClick={() => onNavigate('order')}
            className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="font-mono tabular-nums">03.</span>
                <span>Menu · Address · Payment QR</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                Order Online
              </h3>
              <p className="text-sm text-zinc-600">
                Add dishes with +, enter your Bardhaman address, and choose Payment QR or Cash on
                Delivery for your bill.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
              Start Ordering
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>

          {/* 4. Event (Coming Soon - Unclickable) */}
          <article
            aria-disabled="true"
            className="text-left bg-zinc-50/90 border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-4 cursor-default select-none"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="font-mono tabular-nums">04.</span>
                <span className="text-[#523018] font-medium">Coming Soon</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#141413]">Event</h3>
              <p className="text-sm text-zinc-600">
                Acoustic evenings, open mic nights, and weekend community gatherings coming to
                Perbirhata.
              </p>
            </div>
            <span className="text-xs font-medium text-zinc-500">Coming Soon</span>
          </article>

          {/* 5. Merchandise (Coming Soon - Unclickable) */}
          <article
            aria-disabled="true"
            className="text-left bg-zinc-50/90 border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-4 cursor-default select-none"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="font-mono tabular-nums">05.</span>
                <span className="text-[#523018] font-medium">Coming Soon</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#141413]">Merchandise</h3>
              <p className="text-sm text-zinc-600">
                TR!BE crew tees, ceramic mugs, canvas totes, and cork coasters launching soon.
              </p>
            </div>
            <span className="text-xs font-medium text-zinc-500">Coming Soon</span>
          </article>

          {/* 6. About the Tribe and Founders */}
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="space-y-2">
              <div className="text-xs font-mono text-zinc-500 tabular-nums">06.</div>
              <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                About the Tribe and Founders
              </h3>
              <p className="text-sm text-zinc-600">
                The story behind our founders’ vision and the Eat. Vibe. Belong. philosophy in
                Bardhaman.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
              Read Our Story
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>
    </>
  );
}
