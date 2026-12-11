import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_LOGO_HEADER } from '../data/tribeData';
import { MemberPass, PageId } from '../types';
import { ResilientImage } from './ResilientImage';

interface NavLinkItem {
  label: string;
  page: PageId;
  sectionId?: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', page: 'home', sectionId: 'top' },
  { label: 'Menu', page: 'menu' },
  { label: 'Reserve Table', page: 'reserve' },
  { label: 'Rewards', page: 'rewards' },
  { label: 'Events', page: 'events' },
  { label: 'Order', page: 'order' },
  { label: 'Merch', page: 'merchandise' },
  { label: 'About', page: 'about' },
];

interface HeaderProps {
  activePage: PageId;
  memberPass: MemberPass | null;
  isAdmin?: boolean;
  onNavigate: (page: PageId, sectionId?: string) => void;
}

export function Header({ activePage, memberPass, isAdmin = false, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageId, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-zinc-200 print:hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        <button
          type="button"
          onClick={() => handleNav('home', 'top')}
          aria-label="The Tribe Home"
          className="shrink-0 cursor-pointer flex items-center whitespace-nowrap"
        >
          <span className="h-12 w-10 overflow-hidden inline-flex items-center justify-center">
            <ResilientImage
              src={BRAND_LOGO_HEADER.src}
              alt={BRAND_LOGO_HEADER.alt}
              fallbackLabel="The Tribe"
              className="h-full w-full object-contain scale-125 mix-blend-multiply"
            />
          </span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-3 lg:gap-5 xl:gap-6 text-xs lg:text-sm font-medium text-zinc-600"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activePage === item.page;
            return (
              <button
                key={`${item.page}-${item.label}`}
                type="button"
                onClick={() => handleNav(item.page, item.sectionId)}
                className={`hover:text-[#141413] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0 py-2 cursor-pointer ${
                  isActive ? 'text-[#523018] font-semibold underline' : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`hover:text-[#141413] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0 py-2 cursor-pointer ${
                activePage === 'admin' ? 'text-[#523018] font-semibold underline' : 'text-[#523018]'
              }`}
            >
              Admin
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('rewards')}
            className="px-3.5 sm:px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-white bg-[#523018] hover:bg-[#3F2412] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {memberPass ? 'My Tribe Pass' : 'Become Member'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-zinc-300 text-[#141413] hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-zinc-200 bg-[#F8F8F6] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activePage === item.page;
            return (
              <button
                key={`mobile-${item.page}-${item.label}`}
                type="button"
                onClick={() => handleNav(item.page, item.sectionId)}
                className={`text-left px-2 py-3 text-sm font-medium border-b border-zinc-200/70 last:border-b-0 cursor-pointer ${
                  isActive
                    ? 'text-[#523018] font-semibold'
                    : 'text-zinc-800 hover:text-[#523018]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className={`text-left px-2 py-3 text-sm font-medium border-b border-zinc-200/70 last:border-b-0 cursor-pointer ${
                activePage === 'admin' ? 'text-[#523018] font-semibold' : 'text-[#523018]'
              }`}
            >
              Admin Dashboard
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
