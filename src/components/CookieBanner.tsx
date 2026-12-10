interface CookieBannerProps {
  visible: boolean;
  onAccept: () => void;
  onOpenPrivacy: () => void;
}

export function CookieBanner({ visible, onAccept, onOpenPrivacy }: CookieBannerProps) {
  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 bg-white/95 backdrop-blur-sm border-t border-zinc-200 shadow-[0_-4px_20px_rgba(20,20,19,0.06)] print:hidden"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 sm:gap-6">
        <p className="text-xs text-zinc-700 leading-snug">
          We use essential cookies and browser storage to remember your Tribe Pass, reservations, and
          orders.{' '}
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="font-medium text-[#523018] underline underline-offset-2 hover:text-[#3F2412] cursor-pointer"
          >
            Privacy Policy
          </button>
        </p>
        <button
          type="button"
          onClick={onAccept}
          className="px-4 py-2 min-h-[36px] bg-[#523018] hover:bg-[#3F2412] text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Accept Cookies
        </button>
      </div>
    </aside>
  );
}
