import { FormEvent, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react';
import { EVENTS_DATA } from '../data/tribeData';

const EVENTS_NOTIFY_KEY = 'tribe_events_notify_email_v1';

export function EventsPage({ onBackHome }: { onBackHome: (sectionId?: string) => void }) {
  const [emailInput, setEmailInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedEmail, setSavedEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(EVENTS_NOTIFY_KEY);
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
      localStorage.setItem(EVENTS_NOTIFY_KEY, cleaned);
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
          <span>Events &amp; Community Nights</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#523018] font-medium">Coming Soon</span>
        </div>
        <h1 className="font-display text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-[#141413] text-balance">
          Events · Coming Soon
        </h1>
        <p className="text-base text-zinc-600 leading-relaxed">
          We are preparing live acoustic evenings, Perbirhata open mics, and weekend group
          screenings at The Tribe. Leave your email below to hear when our first calendar opens.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 py-10">
        {EVENTS_DATA.map((event, idx) => (
          <article
            key={event.id}
            className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="font-mono tabular-nums">0{idx + 1}.</span>
                <span>{event.scheduleNote}</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-[#141413]">{event.title}</h2>
              <p className="text-sm text-zinc-600 leading-relaxed">{event.description}</p>
            </div>
            <div className="pt-3 border-t border-zinc-100 text-xs text-zinc-500 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#523018] shrink-0" aria-hidden="true" />
              <span>{event.format}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 max-w-2xl space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#141413]">
          Get Notified About Upcoming Events
        </h2>
        {savedEmail ? (
          <div className="flex items-start gap-3 text-sm text-zinc-700 pt-1">
            <CheckCircle2 className="w-5 h-5 text-[#523018] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-2">
              <p>
                We&apos;ve saved <span className="font-semibold text-[#141413]">{savedEmail}</span>{' '}
                for early event announcements at The Tribe.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSavedEmail(null);
                  try {
                    localStorage.removeItem(EVENTS_NOTIFY_KEY);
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
                aria-label="Email address for event alerts"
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
