import { FormEvent, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, Phone } from 'lucide-react';
import { CAFE_INFO, LOUNGE_PILLARS } from '../data/tribeData';
import { MemberPass, PageId, TableReservation } from '../types';

const TIME_SLOTS = ['1:30 PM', '4:00 PM', '7:00 PM', '9:00 PM'];
const SEATING_OPTIONS = ['Cushioned Booth', 'Lounge Corner', 'Group Dining Table'];

function getTomorrowDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

interface ReservePageProps {
  savedReservation: TableReservation | null;
  memberPass: MemberPass | null;
  onNavigate: (page: PageId, sectionId?: string) => void;
  onReserve: (reservation: TableReservation) => Promise<void> | void;
  onCancelReservation: () => void;
}

export function ReservePage({
  savedReservation,
  memberPass,
  onNavigate,
  onReserve,
  onCancelReservation,
}: ReservePageProps) {
  const [seating, setSeating] = useState(SEATING_OPTIONS[0]);
  const [partySize, setPartySize] = useState(4);
  const [date, setDate] = useState(getTomorrowDate);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2]);
  const [name, setName] = useState(memberPass?.displayName || '');
  const [email, setEmail] = useState(memberPass?.email || '');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleReservationSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter the guest name for the reservation.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address for your booking confirmation.');
      return;
    }
    if (!date) {
      setFormError('Please select a reservation date.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      await onReserve({
        confirmationCode: `TRB-${Math.floor(1000 + Math.random() * 9000)}`,
        name: trimmedName,
        email: trimmedEmail,
        date,
        timeSlot,
        partySize,
        seating,
      });
      setName('');
      setEmail('');
    } catch {
      setFormError('Unable to save reservation right now. Please try again or call counter.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-8">
        <button
          type="button"
          onClick={() => onNavigate('home', 'top')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#141413] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      <div className="bg-[#181412] text-[#F8F8F6] rounded-xl p-6 sm:p-10 lg:p-14 space-y-12">
        {/* Top: Table Reservation Option */}
        <div
          id="reserve"
          className="bg-[#211B18] border border-zinc-800 rounded-xl p-6 sm:p-8 lg:p-10 space-y-6"
        >
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs tracking-[0.04em] text-zinc-400">Table Reservation</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
              Reserve a Table
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Walk-ins are welcome daily from 1:00 PM. Book ahead for evening group seating,
              birthdays, or weekend dinners, or call{' '}
              <a
                href={CAFE_INFO.phoneHref}
                className="text-white font-medium hover:underline tabular-nums"
              >
                {CAFE_INFO.phoneDisplay}
              </a>
              .
            </p>
          </div>

          {savedReservation ? (
            <div className="bg-[#181412] border border-zinc-700 rounded-lg p-6 space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-5 h-5 text-[#D6B08E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-white">
                    Reservation Request Saved ({savedReservation.confirmationCode})
                  </h2>
                  <p className="text-sm text-zinc-300">
                    Table preference ({savedReservation.seating}) noted for{' '}
                    {savedReservation.name}.
                  </p>
                </div>
              </div>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-zinc-800 text-sm">
                <div>
                  <dt className="text-xs text-zinc-400">Date</dt>
                  <dd className="text-white font-medium tabular-nums mt-0.5">
                    {savedReservation.date}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-400">Arrival Time</dt>
                  <dd className="text-white font-medium tabular-nums mt-0.5">
                    {savedReservation.timeSlot}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-400">Party Size</dt>
                  <dd className="text-white font-medium tabular-nums mt-0.5">
                    {savedReservation.partySize}{' '}
                    {savedReservation.partySize === 1 ? 'Guest' : 'Guests'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-400">Seating</dt>
                  <dd className="text-white font-medium mt-0.5">{savedReservation.seating}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={onCancelReservation}
                className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 border border-zinc-700 hover:border-zinc-500 text-zinc-200 text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Modify or Cancel Reservation
              </button>
            </div>
          ) : (
            <form onSubmit={handleReservationSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reserve-date"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Date
                  </label>
                  <input
                    id="reserve-date"
                    type="date"
                    value={date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#181412] border border-zinc-700 text-white rounded-md focus:border-[#D6B08E] focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reserve-guests"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Party Size
                  </label>
                  <select
                    id="reserve-guests"
                    value={partySize}
                    onChange={(e) => setPartySize(Number(e.target.value))}
                    className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#181412] border border-zinc-700 text-white rounded-md focus:border-[#D6B08E] focus:outline-none tabular-nums"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-zinc-300">Arrival Time</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`min-h-[44px] px-2 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                          timeSlot === slot
                            ? 'bg-[#523018] border-[#784826] text-white'
                            : 'bg-[#181412] border-zinc-700 text-zinc-300 hover:border-zinc-500'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-zinc-300">Seating Area</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SEATING_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSeating(opt)}
                        className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                          seating === opt
                            ? 'bg-[#523018] border-[#784826] text-white'
                            : 'bg-[#181412] border-zinc-700 text-zinc-300 hover:border-zinc-500'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reserve-name"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Guest Name
                  </label>
                  <input
                    id="reserve-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#181412] border border-zinc-700 text-white placeholder:text-zinc-500 rounded-md focus:border-[#D6B08E] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reserve-email"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="reserve-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#181412] border border-zinc-700 text-white placeholder:text-zinc-500 rounded-md focus:border-[#D6B08E] focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-red-400">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto min-h-[46px] px-8 py-3 bg-[#523018] hover:bg-[#6A4021] disabled:opacity-60 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                {submitting ? 'Confirming Reservation...' : 'Confirm Table Reservation'}
              </button>

              <div className="pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-zinc-400">
                  {memberPass
                    ? `Tribe Pass active: ${memberPass.memberId} (${memberPass.balance} Tokens)`
                    : 'Want to collect TR!BE Tokens toward free upcoming merch?'}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('rewards')}
                  className="font-semibold text-[#D6B08E] hover:underline whitespace-nowrap cursor-pointer"
                >
                  {memberPass ? 'Open My Tribe Pass →' : 'Become a Member →'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Bottom: Lounge Info, Contact & Pillars */}
        <div className="pt-2 space-y-10">
          <div className="space-y-4">
            <p className="text-xs tracking-[0.04em] text-zinc-400">
              Location &amp; Contact Us
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white text-balance">
              Reserve your table at The Tribe.
            </h2>
            <p className="text-base text-zinc-300 leading-relaxed max-w-2xl">
              Located along Sadharghat Road in Alisha, The Tribe brings together continental
              favorites, Indo-Chinese starters, and cafe beverages in a warm contemporary lounge.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-sm">
              <a
                href={CAFE_INFO.phoneHref}
                className="inline-flex items-center gap-2 text-white font-medium hover:underline tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#D6B08E]" aria-hidden="true" />
                {CAFE_INFO.phoneDisplay}
              </a>
              <span className="text-zinc-600" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-2 text-zinc-300">
                <MapPin className="w-4 h-4 text-[#D6B08E]" aria-hidden="true" />
                Sundaram Building, Bardhaman 713103
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-y border-zinc-800 py-8">
            {LOUNGE_PILLARS.map((pillar) => (
              <div key={pillar.number} className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-white">
                  <span className="font-mono text-sm text-zinc-400 mr-2 tabular-nums">
                    {pillar.number}
                  </span>
                  {pillar.title}
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{pillar.body}</p>
                <p className="text-xs font-mono text-zinc-400 pt-1 tabular-nums">
                  {pillar.metric}
                </p>
              </div>
            ))}
          </div>

          <div>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D6B08E] hover:underline whitespace-nowrap cursor-pointer"
            >
              Read About The Tribe &amp; Founders
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
