import { CAFE_INFO } from '../data/tribeData';
import { PageId } from '../types';

interface FooterProps {
  onNavigate: (page: PageId, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer id="visit" className="bg-[#F8F8F6] border-t border-zinc-200 py-14 print:hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-zinc-200">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('home', 'top')}
              aria-label="Go to The Tribe Home page"
              className="font-display text-lg font-semibold text-[#523018] hover:underline underline-offset-4 cursor-pointer text-left"
            >
              {CAFE_INFO.name}
            </button>
            <p className="text-xs font-medium tracking-[0.12em] text-zinc-500">
              EAT. VIBE. BELONG.
            </p>
            <p className="text-sm text-zinc-600 leading-relaxed pt-1">
              Multi-cuisine casual dining, coffee, mocktails, and evening hangouts at Birhata More,
              Burdwan.
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="font-semibold text-[#141413]">Contact Us</div>
            <p className="text-zinc-600">
              {CAFE_INFO.addressLine1} ({CAFE_INFO.addressLine2})
            </p>
            <p className="text-zinc-600">{CAFE_INFO.cityPin}</p>
            <p className="pt-1">
              <a
                href={CAFE_INFO.phoneHref}
                className="font-medium text-[#523018] hover:underline tabular-nums"
              >
                {CAFE_INFO.phoneDisplay}
              </a>
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="font-semibold text-[#141413]">Hours</div>
            <p className="text-zinc-600 tabular-nums">{CAFE_INFO.hoursWeek}</p>
            <p className="text-zinc-600 tabular-nums">{CAFE_INFO.hoursSat}</p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="font-semibold text-[#141413]">Explore</div>
            <ul className="space-y-1.5 text-zinc-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Menu (Food &amp; Beverages)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('reserve')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Reserve Table
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('rewards')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Tribe Reward Tokens
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('events')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Events (Coming Soon)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('order')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Order Online
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('merchandise')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Merchandise (Coming Soon)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  About The Tribe &amp; Founders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="hover:text-[#141413] transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} The Tribe, Bardhaman. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="hover:text-[#141413] transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
            <span aria-hidden="true">·</span>
            <span>Eat. Vibe. Belong.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
