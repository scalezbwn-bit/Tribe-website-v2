import { ArrowRight, MessageSquarePlus, Star } from 'lucide-react';
import { useState } from 'react';
import {
  BRAND_LOGO_FULL,
  CAFE_INFO,
  HERO_MEDIA,
} from '../data/tribeData';
import { CustomerTestimonial, MemberPass, PageId, TestimonialCategory } from '../types';
import { ResilientImage } from './ResilientImage';
import { FeedbackSubmissionInput } from './RewardsPage';

interface HomePageProps {
  memberPass: MemberPass | null;
  testimonials: CustomerTestimonial[];
  onSubmitFeedback: (input: FeedbackSubmissionInput) => Promise<CustomerTestimonial>;
  onNavigate: (page: PageId, sectionId?: string) => void;
}

const TESTIMONIAL_FILTERS: { id: TestimonialCategory; label: string }[] = [
  { id: 'all', label: 'All Visits' },
  { id: 'dining', label: 'Food & Kitchen' },
  { id: 'beverages', label: 'Coffee & Bar' },
  { id: 'ambience', label: 'Lounge & Vibe' },
];

export function HomePage({
  memberPass,
  testimonials,
  onSubmitFeedback,
  onNavigate,
}: HomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<TestimonialCategory>('all');
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [fbCategory, setFbCategory] = useState<'dining' | 'beverages' | 'ambience'>('dining');
  const [fbRating, setFbRating] = useState<number>(5);
  const [fbOrderedItem, setFbOrderedItem] = useState('');
  const [fbContext, setFbContext] = useState('');
  const [fbQuote, setFbQuote] = useState('');
  const [fbBusy, setFbBusy] = useState(false);
  const [fbNotice, setFbNotice] = useState('');
  const [fbError, setFbError] = useState('');

  const averageRating =
    testimonials.length > 0
      ? (
          testimonials.reduce((sum, item) => sum + item.rating, 0) / testimonials.length
        ).toFixed(1)
      : '5.0';

  const visibleTestimonials =
    selectedCategory === 'all'
      ? testimonials
      : testimonials.filter((item) => item.category === selectedCategory);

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
                className="w-44 sm:w-56 md:w-68 h-auto object-contain mix-blend-multiply filter hue-rotate-[90deg] saturate-150 -my-4 md:-my-5"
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
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-14 lg:pb-16">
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

      {/* Customer Testimonials & Ratings */}
      <section
        aria-labelledby="testimonials-heading"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-12 lg:pb-24 border-t border-zinc-200"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs text-zinc-500">
              Sundaram Building · Visitor Reviews &amp; Ratings
            </p>
            <h2
              id="testimonials-heading"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413] text-balance"
            >
              Notes from guests at Birhata More
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              Verified reflections from students, families, and evening regulars visiting our
              Sadharghat Road dining room.
            </p>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl px-5 py-4 flex items-center gap-4 shrink-0 self-start lg:self-auto">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-semibold text-[#141413] tabular-nums">
                  {averageRating}
                </span>
                <span className="font-mono text-xs text-zinc-500 tabular-nums">/ 5.0</span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                Across <span className="tabular-nums">{testimonials.length}</span> recent visits
              </p>
            </div>
            <div className="h-9 w-px bg-zinc-200" aria-hidden="true" />
            <div className="space-y-1">
              <div
                className="flex items-center gap-1 text-[#C48341]"
                aria-label={`Average rating ${averageRating} out of 5 stars`}
              >
                {[1, 2, 3, 4, 5].map((starIndex) => (
                  <Star
                    key={starIndex}
                    className="w-4 h-4 fill-[#C48341] text-[#C48341]"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-xs font-medium text-[#141413]">Sundaram Building Lounge</p>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs + Feedback Action */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div
            role="tablist"
            aria-label="Filter visitor reviews by experience"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-200/70 rounded-lg"
          >
            {TESTIMONIAL_FILTERS.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-4 py-2 min-h-[40px] text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#523018] ${
                    isActive
                      ? 'bg-white text-[#141413] shadow-sm'
                      : 'text-zinc-600 hover:text-[#141413]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              if (!memberPass) {
                onNavigate('rewards');
                return;
              }
              setFbError('');
              setFbNotice('');
              setShowFeedbackForm((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] border border-[#523018] text-[#523018] hover:bg-[#523018] hover:text-white text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
            {memberPass
              ? showFeedbackForm
                ? 'Close Feedback Form'
                : 'Share Feedback (+5 Tokens)'
              : 'Sign In & Leave Feedback (+5 Tokens)'}
          </button>
        </div>

        {fbNotice && (
          <div className="mb-6 bg-[#F3EFEA] border border-[#523018]/30 rounded-xl px-4 py-3 text-xs font-medium text-[#523018]">
            {fbNotice}
          </div>
        )}

        {showFeedbackForm && memberPass && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFbError('');
              setFbNotice('');
              if (fbQuote.trim().length < 10) {
                setFbError('Please write at least 10 characters about your visit.');
                return;
              }
              setFbBusy(true);
              try {
                await onSubmitFeedback({
                  guestContext: fbContext.trim() || 'Sundaram Building · Tribe Member',
                  category: fbCategory,
                  orderedItem: fbOrderedItem.trim() || 'Cafe Visit at Sundaram Building',
                  rating: fbRating,
                  quote: fbQuote.trim(),
                });
                setFbQuote('');
                setFbOrderedItem('');
                setFbContext('');
                setShowFeedbackForm(false);
                setFbNotice(
                  'Thank you! Your review has been published below and +5 TR!BE Tokens were added to your Tribe Pass.'
                );
              } catch (err) {
                setFbError(
                  err instanceof Error ? err.message : 'Unable to submit feedback right now.'
                );
              } finally {
                setFbBusy(false);
              }
            }}
            className="mb-8 bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  Leave Visit Feedback as {memberPass.displayName}
                </h3>
                <p className="text-xs text-zinc-500">
                  Every feedback awards +5 TR!BE Tokens straight to pass {memberPass.memberId}.
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-[#523018] tabular-nums">
                +5 TR!BE Tokens
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="home-fb-category"
                  className="block text-xs font-semibold text-[#141413] mb-1.5"
                >
                  Experience Area
                </label>
                <select
                  id="home-fb-category"
                  value={fbCategory}
                  onChange={(e) =>
                    setFbCategory(e.target.value as 'dining' | 'beverages' | 'ambience')
                  }
                  className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                >
                  <option value="dining">Food &amp; Kitchen</option>
                  <option value="beverages">Coffee &amp; Bar</option>
                  <option value="ambience">Lounge &amp; Vibe</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="home-fb-item"
                  className="block text-xs font-semibold text-[#141413] mb-1.5"
                >
                  Dish or Drink Tried
                </label>
                <input
                  id="home-fb-item"
                  type="text"
                  maxLength={100}
                  value={fbOrderedItem}
                  onChange={(e) => setFbOrderedItem(e.target.value)}
                  placeholder="e.g. Penne Alfredo & Cappuccino"
                  className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#141413] mb-1.5">
                  Star Rating
                </span>
                <div className="flex items-center gap-1 min-h-[44px]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFbRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="p-1.5 rounded-md hover:bg-zinc-100 transition-colors cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= fbRating
                            ? 'fill-[#C48341] text-[#C48341]'
                            : 'fill-transparent text-zinc-300'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                  <span className="font-mono text-xs font-medium text-zinc-600 tabular-nums ml-1">
                    {fbRating}.0
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label
                  htmlFor="home-fb-quote"
                  className="block text-xs font-semibold text-[#141413] mb-1.5"
                >
                  Your Feedback
                </label>
                <textarea
                  id="home-fb-quote"
                  rows={2}
                  maxLength={500}
                  value={fbQuote}
                  onChange={(e) => setFbQuote(e.target.value)}
                  placeholder="Share how your visit or order at Sundaram Building went..."
                  className="w-full px-3 py-2.5 text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="home-fb-context"
                  className="block text-xs font-semibold text-[#141413] mb-1.5"
                >
                  Locality / Visit Note (Optional)
                </label>
                <input
                  id="home-fb-context"
                  type="text"
                  maxLength={80}
                  value={fbContext}
                  onChange={(e) => setFbContext(e.target.value)}
                  placeholder="e.g. Alisha · Weekend Visit"
                  className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                />
              </div>
            </div>

            {fbError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {fbError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowFeedbackForm(false)}
                className="px-4 py-2 min-h-[42px] border border-zinc-300 text-xs font-medium text-zinc-700 rounded-md hover:border-[#141413] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={fbBusy}
                className="px-5 py-2 min-h-[42px] bg-[#523018] hover:bg-[#3F2412] disabled:opacity-60 text-white text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                {fbBusy ? 'Submitting...' : 'Submit Feedback (+5 Tokens)'}
              </button>
            </div>
          </form>
        )}

        {/* Asymmetric Testimonials Grid */}
        <div
          className={`grid gap-5 lg:gap-6 ${
            visibleTestimonials.length === 1
              ? 'grid-cols-1 max-w-2xl'
              : visibleTestimonials.length === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {visibleTestimonials.map((review) => {
            const spanClass =
              selectedCategory === 'all' && review.featured ? 'md:col-span-2' : '';
            return (
              <article
                key={review.id}
                className={`bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-6 ${spanClass}`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-[#523018]">{review.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{review.orderedItem}</span>
                    </div>

                    <div
                      className="inline-flex items-center gap-1.5 shrink-0"
                      aria-label={`Rated ${review.rating} out of 5 stars`}
                    >
                      <span className="flex items-center gap-0.5 text-[#C48341]">
                        {[1, 2, 3, 4, 5].map((starIndex) => (
                          <Star
                            key={starIndex}
                            className={`w-3.5 h-3.5 ${
                              starIndex <= review.rating
                                ? 'fill-[#C48341] text-[#C48341]'
                                : 'fill-transparent text-zinc-300'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                      <span className="font-mono text-xs font-medium text-[#141413] tabular-nums">
                        {review.rating}.0
                      </span>
                    </div>
                  </div>

                  <blockquote
                    className={`text-zinc-700 leading-relaxed ${
                      selectedCategory === 'all' && review.featured
                        ? 'text-base sm:text-lg text-[#141413]'
                        : 'text-sm'
                    }`}
                  >
                    “{review.quote}”
                  </blockquote>
                </div>

                <footer className="pt-4 border-t border-zinc-100 flex items-baseline justify-between gap-4">
                  <div>
                    <div className="font-display text-base font-semibold text-[#141413]">
                      {review.guestName}
                    </div>
                    <div className="text-xs text-zinc-500 mt-0.5">{review.guestContext}</div>
                  </div>
                  <div className="text-xs text-zinc-500 whitespace-nowrap shrink-0">
                    {review.visitDate}
                  </div>
                </footer>
              </article>
            );
          })}
        </div>

        {/* Section Footer Action */}
        <div className="mt-8 pt-6 border-t border-zinc-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-zinc-600">
            Visiting Sundaram Building on Sadharghat Road? Hold a cushioned booth ahead of your
            evening.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('reserve')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium text-white bg-[#523018] hover:bg-[#3F2412] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#523018]"
          >
            Reserve a Table
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </>
  );
}

