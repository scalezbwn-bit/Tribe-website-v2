import { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] border border-zinc-300 bg-white hover:border-[#523018] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title="Install The Tribe App on your phone"
        >
          <Download className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
          <span className="hidden sm:inline">Install App</span>
          <span className="sm:hidden">Install</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] border border-zinc-300 bg-[#F8F8F6] hover:border-[#523018] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
          <span>Add Tribe Pass to Home Screen</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden"
        >
          <div className="w-full max-w-sm rounded-xl bg-white border border-zinc-200 p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-zinc-500">Menu · Reserve · Tribe Pass · Order</div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-lg font-semibold text-[#141413] mt-0.5"
                >
                  Add The Tribe to Home Screen
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close installation guide"
                className="p-1.5 rounded-md text-zinc-500 hover:text-[#141413] hover:bg-zinc-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-zinc-600 leading-relaxed list-decimal pl-5">
                <li>
                  Tap the <strong className="text-[#141413] inline-flex items-center gap-1"><Share className="w-3.5 h-3.5" aria-hidden="true" /> Share</strong> button in your Safari toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-[#141413]">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-[#141413]">Add</strong> for instant access to Menu, Reserve a Table, Tribe Pass, and Order Online.
                </li>
              </ol>
            ) : (
              <p className="text-sm text-zinc-600 leading-relaxed">
                Open your browser&apos;s menu (<strong className="text-[#141413]">⋮</strong> in Chrome or Edge) and choose <strong className="text-[#141413]">Add to Home Screen</strong> or <strong className="text-[#141413]">Install App</strong> for 1-tap access to Menu, Table Reservation, Tribe Pass, and Online Ordering.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[42px] px-4 py-2 bg-[#523018] hover:bg-[#3F2412] text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#141413] text-[#F8F8F6] border border-zinc-700 px-3.5 py-2 text-xs font-medium shadow-lg print:hidden"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#D6B08E]" aria-hidden="true" />
      <span>Offline Mode — Showing cached menu &amp; pass info.</span>
    </div>
  );
}
