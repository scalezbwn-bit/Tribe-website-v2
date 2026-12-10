import { FormEvent, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { MERCH_DATA } from '../data/tribeData';

const MERCH_NOTIFY_KEY = 'tribe_merch_notify_email_v1';

function MerchArtwork({ variant }: { variant: 'tee' | 'mug' | 'tote' | 'coaster' }) {
  if (variant === 'tee') {
    return (
      <svg
        viewBox="0 0 180 120"
        className="w-44 h-28 text-[#523018]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M55 20 L74 14 C82 22 98 22 106 14 L125 20 L150 42 L134 58 L122 48 L122 106 L58 106 L58 48 L46 58 L30 42 Z" />
        <text
          x="90"
          y="62"
          textAnchor="middle"
          fill="#523018"
          stroke="none"
          fontSize="13"
          fontWeight="700"
          letterSpacing="1"
        >
          TR!BE
        </text>
      </svg>
    );
  }
  if (variant === 'mug') {
    return (
      <svg
        viewBox="0 0 140 110"
        className="w-36 h-28 text-[#523018]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M35 28 H92 V78 A18 18 0 0 1 74 96 H53 A18 18 0 0 1 35 78 Z" />
        <path d="M92 38 H106 A12 12 0 0 1 106 66 H92" />
        <text
          x="63"
          y="64"
          textAnchor="middle"
          fill="#523018"
          stroke="none"
          fontSize="11"
          fontWeight="700"
        >
          TR!BE
        </text>
      </svg>
    );
  }
  if (variant === 'tote') {
    return (
      <svg
        viewBox="0 0 140 120"
        className="w-36 h-28 text-[#523018]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M48 36 V22 A22 22 0 0 1 92 22 V36" />
        <rect x="34" y="36" width="72" height="72" rx="4" />
        <text
          x="70"
          y="72"
          textAnchor="middle"
          fill="#523018"
          stroke="none"
          fontSize="9"
          fontWeight="700"
          letterSpacing="0.8"
        >
          EAT. VIBE. BELONG.
        </text>
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 160 110"
      className="w-40 h-28 text-[#523018]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="66" cy="55" r="32" />
      <circle cx="96" cy="55" r="32" fill="#F3F1ED" />
      <text
        x="96"
        y="59"
        textAnchor="middle"
        fill="#523018"
        stroke="none"
        fontSize="11"
        fontWeight="700"
      >
        TR!BE
      </text>
    </svg>
  );
}

export function MerchandisePage({ onBackHome }: { onBackHome: (sectionId?: string) => void }) {
  const [emailInput, setEmailInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedEmail, setSavedEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(MERCH_NOTIFY_KEY);
    } catch {
      return null;
    }
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setErrorMsg('');
    setSavedEmail(cleaned);
    try {
      localStorage.setItem(MERCH_NOTIFY_KEY, cleaned);
    } catch {
      // Ignore storage denial
    }
    setEmailInput('');
  };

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

      <div className="pb-8 border-b border-zinc-200 space-y-3 max-w-2xl">
        <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
          <span>The Tribe</span>
          <span aria-hidden="true">·</span>
          <span>Official Merchandise</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#523018] font-medium">Coming Soon</span>
        </div>
        <h1 className="font-display text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-[#141413] text-balance">
          Merchandise · Coming Soon
        </h1>
        <p className="text-base text-zinc-600 leading-relaxed">
          Our first small-batch collection of TR!BE tees, ceramic mugs, canvas totes, and cork
          coasters is in production and can be claimed for free using saved TR!BE Reward Tokens
          once launched.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 py-10">
        {MERCH_DATA.map((item) => (
          <article
            key={item.id}
            className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] bg-[#F3F1ED] border-b border-zinc-200 flex items-center justify-center p-8">
              <MerchArtwork variant={item.variant} />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>{item.category}</span>
                  <span className="text-[#523018] font-medium shrink-0">Coming Soon</span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold text-[#141413]">
                    {item.name}
                  </h2>
                  <span className="text-sm font-semibold text-[#523018] tabular-nums shrink-0">
                    ₹{item.price}
                  </span>
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed">{item.description}</p>
              </div>
              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-4 text-xs text-zinc-500">
                <span>{item.spec}</span>
                <span className="font-medium text-zinc-700 shrink-0">Launching Soon</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 max-w-2xl space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#141413]">
          Get Notified When Merch Drops
        </h2>
        {savedEmail ? (
          <div className="flex items-start gap-3 text-sm text-zinc-700 pt-1">
            <CheckCircle2 className="w-5 h-5 text-[#523018] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-2">
              <p>
                We&apos;ve saved <span className="font-semibold text-[#141413]">{savedEmail}</span>{' '}
                for early merchandise drop alerts at The Tribe.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSavedEmail(null);
                  try {
                    localStorage.removeItem(MERCH_NOTIFY_KEY);
                  } catch {
                    // Ignore storage denial
                  }
                }}
                className="text-xs font-medium text-[#523018] hover:underline cursor-pointer"
              >
                Use a different email
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                aria-label="Email address for merchandise drop alerts"
                placeholder="you@example.com"
                className="flex-1 px-3.5 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-2.5 min-h-[44px] bg-[#523018] hover:bg-[#3F2412] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Notify Me
              </button>
            </div>
            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {errorMsg}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
