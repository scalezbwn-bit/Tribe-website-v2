import { ArrowLeft } from 'lucide-react';
import { CAFE_INFO } from '../data/tribeData';

export function PrivacyPage({ onBackHome }: { onBackHome: (sectionId?: string) => void }) {
  return (
    <section className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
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

      <header className="pb-8 border-b border-zinc-200 space-y-3">
        <p className="text-xs text-zinc-500">Legal Information · The Tribe, Bardhaman</p>
        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[#141413]">
          Privacy Policy
        </h1>
        <p className="text-sm text-zinc-600">
          Effective Date: December 2026 · {CAFE_INFO.addressLine1}, {CAFE_INFO.cityPin}
        </p>
      </header>

      <div className="py-10 space-y-8 text-sm text-zinc-700 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            1. Information We Collect
          </h2>
          <p>
            You can browse menus, cafe hours, and contact information on The Tribe website without
            creating an account. We only collect personal details when you choose to use specific
            features:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <span className="font-medium text-[#141413]">Tribe Pass:</span> If you activate a
              Tribe Pass, we store your name, email address, generated Tribe Pass ID, optional phone
              or WhatsApp number you add, and your token transaction ledger in your browser storage.
            </li>
            <li>
              <span className="font-medium text-[#141413]">
                Table Reservations &amp; Launch Alerts:
              </span>{' '}
              Table booking preferences on the home page and optional email reminder entries on the
              Events and Merchandise pages are saved locally in your browser&apos;s storage so your
              details stay visible on your device.
            </li>
            <li>
              <span className="font-medium text-[#141413]">Call &amp; WhatsApp Orders:</span> Address
              notes entered in the WhatsApp delivery helper are formatted on your device so you can
              send them directly to our cafe phone number ({CAFE_INFO.phoneDisplay}) via WhatsApp.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            2. How We Use Your Information
          </h2>
          <p>Information provided by guests is used strictly for operating The Tribe&apos;s services:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Maintaining your TR!BE Reward Token balance and transaction history across visits.</li>
            <li>
              Identifying your Tribe Pass at counter billing or on phone and WhatsApp delivery
              orders.
            </li>
            <li>Confirming table seating preferences and delivery addresses shared by you.</li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            3. Data Storage &amp; Security
          </h2>
          <p>
            We do not sell, rent, or trade guest data to third-party advertisers. Reservation,
            notification, and pass records remain under your control on your device.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            4. Your Choices &amp; Deletion Requests
          </h2>
          <p>
            You may sign out of your Tribe Pass at any time from the Rewards page, edit your display
            name and phone number, or clear local browser data for table reservations and alert
            emails directly on your device. To reach us, call{' '}
            <a
              href={CAFE_INFO.phoneHref}
              className="font-medium text-[#523018] hover:underline"
            >
              {CAFE_INFO.phoneDisplay}
            </a>{' '}
            or email{' '}
            <a
              href={`mailto:${CAFE_INFO.email}`}
              className="font-medium text-[#523018] hover:underline"
            >
              {CAFE_INFO.email}
            </a>
            .
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">5. Contact Us</h2>
          <p>
            {CAFE_INFO.name}, {CAFE_INFO.addressLine1}, {CAFE_INFO.addressLine2},{' '}
            {CAFE_INFO.cityPin}. Phone: {CAFE_INFO.phoneDisplay}.
          </p>
        </section>
      </div>
    </section>
  );
}

export function TermsPage({ onBackHome }: { onBackHome: (sectionId?: string) => void }) {
  return (
    <section className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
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

      <header className="pb-8 border-b border-zinc-200 space-y-3">
        <p className="text-xs text-zinc-500">Legal Information · The Tribe, Bardhaman</p>
        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[#141413]">
          Terms and Conditions
        </h1>
        <p className="text-sm text-zinc-600">
          Effective Date: December 2026 · {CAFE_INFO.addressLine1}, {CAFE_INFO.cityPin}
        </p>
      </header>

      <div className="py-10 space-y-8 text-sm text-zinc-700 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            1. Menu Pricing &amp; Taxes
          </h2>
          <p>
            All menu prices listed on this website are in Indian Rupees (INR). As stated on our
            official menus, 5% GST is added to dining and beverage bills in accordance with
            applicable government regulations. Menu availability and seasonal items are subject to
            kitchen stock at our Perbirhata location.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            2. Table Reservations
          </h2>
          <p>
            Table reservation requests submitted through the website record your preferred date,
            arrival slot, seating zone, and party size. Walk-ins are seated based on availability
            during operating hours ({CAFE_INFO.hoursWeek}; {CAFE_INFO.hoursSat}). For urgent group
            bookings or schedule changes, please call{' '}
            <a
              href={CAFE_INFO.phoneHref}
              className="font-medium text-[#523018] hover:underline"
            >
              {CAFE_INFO.phoneDisplay}
            </a>
            .
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            3. Ordering by Call &amp; WhatsApp
          </h2>
          <p>
            Delivery orders are accepted only after phone confirmation at {CAFE_INFO.phoneDisplay}{' '}
            and receipt of your Bardhaman street address and landmark via WhatsApp. Dispatch timing
            depends on kitchen load, order size, and local delivery distance from Sundaram Building.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            4. Tribe Reward Tokens Program
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              New members receive a +10 token welcome bonus, +5 TR!BE Tokens for every submitted
              visit feedback, and 20 TR!BE Tokens for every ₹500 spent (on qualifying bills ₹500 and
              above) when credited using their Tribe Pass ID.
            </li>
            <li>
              TR!BE Reward Tokens carry zero cash value, cannot be exchanged for currency, and
              cannot be redeemed for free food, beverages, or bill discounts.
            </li>
            <li>
              Tokens are redeemable solely for official upcoming TR!BE merchandise items once
              merchandise distribution opens, subject to item stock.
            </li>
            <li>
              The Tribe reserves the right to adjust token thresholds or revoke passes involved in
              fraudulent activity.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            5. Website Content &amp; Contact
          </h2>
          <p>
            All logos, brand marks (“The Tribe”, “TR!BE”, “Eat. Vibe. Belong.”), and menu designs
            belong to The Tribe, Bardhaman. For questions regarding these terms, reach us at{' '}
            <a
              href={`mailto:${CAFE_INFO.email}`}
              className="font-medium text-[#523018] hover:underline"
            >
              {CAFE_INFO.email}
            </a>{' '}
            or call {CAFE_INFO.phoneDisplay}.
          </p>
        </section>
      </div>
    </section>
  );
}
