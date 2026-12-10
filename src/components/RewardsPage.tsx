import { FormEvent, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Link2,
  LogOut,
  Mail,
  PlusCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  calculateTokensForBill,
  getTierDetails,
  REWARD_CATALOG,
} from '../data/tribeData';
import { MemberPass, TokenTransaction, UpiSettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface RewardsPageProps {
  authReady: boolean;
  authLoading: boolean;
  authError: string;
  isAdmin: boolean;
  memberPass: MemberPass | null;
  transactions: TokenTransaction[];
  upiSettings: UpiSettings | null;
  passEmailNotice: string;
  sendingPassEmail: boolean;
  linkedProviders: string[];
  linkNotice: string;
  linkError: string;
  onGoogleSignIn: () => Promise<void>;
  onAppleSignIn: () => Promise<void>;
  onLinkGoogle: () => Promise<void>;
  onLinkApple: () => Promise<void>;
  onResendPassEmail: () => Promise<void>;
  onUpdateProfile: (displayName: string, phone: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onLookupMember: (queryText: string) => Promise<MemberPass | null>;
  onCreditBill: (targetUid: string, billAmount: number, note: string) => Promise<number>;
  onAwardBonus: (targetUid: string, tokens: number, note: string) => Promise<void>;
  onSaveUpiSettings: (settings: UpiSettings) => Promise<void>;
  onOpenMerchandise: () => void;
  onOpenOrderOnline: () => void;
  onBackHome: (sectionId?: string) => void;
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function RewardsPage({
  authReady,
  authLoading,
  authError,
  isAdmin,
  memberPass,
  transactions,
  upiSettings,
  passEmailNotice,
  sendingPassEmail,
  linkedProviders,
  linkNotice,
  linkError,
  onGoogleSignIn,
  onAppleSignIn,
  onLinkGoogle,
  onLinkApple,
  onResendPassEmail,
  onUpdateProfile,
  onSignOut,
  onLookupMember,
  onCreditBill,
  onAwardBonus,
  onSaveUpiSettings,
  onOpenMerchandise,
  onOpenOrderOnline,
  onBackHome,
}: RewardsPageProps) {
  const [workspaceTab, setWorkspaceTab] = useState<'wallet' | 'staff'>('wallet');
  const [signingProvider, setSigningProvider] = useState<'google' | 'apple' | null>(null);
  const [linkingProvider, setLinkingProvider] = useState<'google' | 'apple' | null>(null);
  const [passQrDataUrl, setPassQrDataUrl] = useState('');

  // Profile edit state
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  // Staff console state (admin only)
  const [lookupInput, setLookupInput] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [staffTargetPass, setStaffTargetPass] = useState<MemberPass | null>(null);
  const [billAmount, setBillAmount] = useState('450');
  const [billRef, setBillRef] = useState('Dine-In Counter Bill');
  const [bonusTokens, setBonusTokens] = useState('25');
  const [bonusNote, setBonusNote] = useState('Evening Acoustic Guest Bonus');
  const [upiId, setUpiId] = useState(upiSettings?.upiId || '');
  const [payeeName, setPayeeName] = useState(upiSettings?.payeeName || 'The Tribe');
  const [staffStatus, setStaffStatus] = useState('');
  const [staffError, setStaffError] = useState('');
  const [staffBusy, setStaffBusy] = useState(false);

  const activeStaffTarget = staffTargetPass || memberPass;

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    if (editName.trim().length < 2) {
      setProfileNotice('Please enter a name with at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    try {
      await onUpdateProfile(editName.trim(), editPhone.trim());
      setEditingProfile(false);
      setProfileNotice('Tribe Pass profile saved.');
      window.setTimeout(() => setProfileNotice(''), 2500);
    } catch {
      setProfileNotice('Could not save profile details. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  useEffect(() => {
    let active = true;
    const memberId = memberPass?.memberId;
    if (!memberId) {
      setPassQrDataUrl('');
      return;
    }
    QRCode.toDataURL(memberId, {
      width: 180,
      margin: 1,
      color: { dark: '#141413', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setPassQrDataUrl(url);
      })
      .catch(() => {
        if (active) setPassQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [memberPass?.memberId]);

  const tier = memberPass ? getTierDetails(memberPass.lifetimeEarned) : null;
  const merchGoalsMet = memberPass
    ? REWARD_CATALOG.filter((item) => memberPass.balance >= item.tokenCost).length
    : 0;
  const hasGoogleLinked = linkedProviders.includes('google.com');
  const hasAppleLinked = linkedProviders.includes('apple.com');

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onBackHome('top')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#141413] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>

        {memberPass && isAdmin && (
          <div
            role="tablist"
            aria-label="Rewards workspace view"
            className="inline-flex items-center gap-1 p-1 bg-[#EFEFEA] border border-zinc-200 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={workspaceTab === 'wallet'}
              onClick={() => setWorkspaceTab('wallet')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                workspaceTab === 'wallet'
                  ? 'bg-white text-[#141413] shadow-sm'
                  : 'text-zinc-600 hover:text-[#141413]'
              }`}
            >
              My Tribe Pass
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workspaceTab === 'staff'}
              onClick={() => setWorkspaceTab('staff')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                workspaceTab === 'staff'
                  ? 'bg-white text-[#141413] shadow-sm'
                  : 'text-zinc-600 hover:text-[#141413]'
              }`}
            >
              Counter Staff Console
            </button>
          </div>
        )}
      </div>

      <div className="pb-8 border-b border-zinc-200 space-y-3 max-w-2xl">
        <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
          <span>The Tribe</span>
          <span aria-hidden="true">·</span>
          <span>10 TR!BE Tokens per ₹100 Spent</span>
          <span aria-hidden="true">·</span>
          <span>Redeemable for Official Merchandise</span>
        </div>
        <h1 className="font-display text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-[#141413] text-balance">
          Tribe Reward Tokens
        </h1>
        <p className="text-base text-zinc-600 leading-relaxed">
          Sign in with your Gmail (Google) or Apple account to unlock your permanent TR!BE Pass and
          collect tokens at Sundaram Building or on online orders toward free upcoming TR!BE
          merchandise.
        </p>
      </div>

      {!authReady || authLoading ? (
        <div className="pt-8">
          <div className="bg-white border border-zinc-200 rounded-xl p-8 sm:p-10 space-y-3">
            <div className="text-xs text-zinc-500">Digital Tribe Pass</div>
            <div className="font-display text-xl font-semibold text-[#141413]">
              Preparing your Tribe Pass...
            </div>
            <p className="text-sm text-zinc-600">
              Checking your membership status and syncing token records.
            </p>
          </div>
        </div>
      ) : !memberPass ? (
        <div className="space-y-10 pt-8">
          <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="text-xs text-zinc-500">
                Tribe Membership · 50 Token Welcome Bonus
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413] text-balance">
                Become a Tribe Member
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-xl">
                To become a member, sign in with your Gmail (Google) or Apple account. Your personal
                Tribe Pass ID and +50 welcome tokens are issued immediately and emailed directly to
                you from The Tribe.
              </p>
            </div>

            <div className="lg:col-span-6 lg:border-l lg:border-zinc-200 lg:pl-8 space-y-3.5">
              <button
                type="button"
                disabled={signingProvider !== null}
                onClick={async () => {
                  setSigningProvider('google');
                  try {
                    await onGoogleSignIn();
                  } finally {
                    setSigningProvider(null);
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 min-h-[48px] bg-white border border-zinc-300 hover:border-[#141413] disabled:opacity-60 text-[#141413] text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>
                  {signingProvider === 'google'
                    ? 'Signing in with Google...'
                    : 'Continue with Gmail (Google)'}
                </span>
              </button>

              <button
                type="button"
                disabled={signingProvider !== null}
                onClick={async () => {
                  setSigningProvider('apple');
                  try {
                    await onAppleSignIn();
                  } finally {
                    setSigningProvider(null);
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 min-h-[48px] bg-[#141413] hover:bg-zinc-800 disabled:opacity-60 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                >
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </svg>
                <span>
                  {signingProvider === 'apple'
                    ? 'Signing in with Apple...'
                    : 'Continue with Apple'}
                </span>
              </button>

              {authError && (
                <p role="alert" className="text-xs font-medium text-red-700 leading-relaxed pt-1">
                  {authError}
                </p>
              )}

              <p className="text-xs text-zinc-500 leading-relaxed pt-1">
                Issues a permanent TR!BE Pass ID (+50 welcome tokens) and emails your pass to your
                signed-in email. The rest of the website stays open without signing in.
              </p>
            </div>
          </div>

          <MerchRewardsCatalog
            currentBalance={0}
            signedIn={false}
            onOpenMerchandise={onOpenMerchandise}
          />
        </div>
      ) : workspaceTab === 'wallet' || !isAdmin ? (
        <div className="space-y-10 pt-8">
          <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
                <span>Active Tribe Pass</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#523018]">{tier?.name}</span>
                {isAdmin && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#141413]">Cafe Counter Admin</span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display text-5xl sm:text-6xl font-semibold text-[#141413] tabular-nums">
                  {memberPass.balance}
                </span>
                <span className="text-sm font-semibold tracking-wide text-[#523018]">
                  TR!BE Tokens
                </span>
              </div>
              <p className="text-sm text-zinc-600 max-w-xl leading-relaxed">
                {tier?.perkNote}{' '}
                {tier?.nextTierName && (
                  <span className="font-medium text-[#141413] tabular-nums">
                    Earn {tier.tokensToNext} more lifetime tokens to reach {tier.nextTierName}.
                  </span>
                )}
              </p>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-zinc-200 max-w-lg">
                <div>
                  <div className="text-xs text-zinc-500">Total Collected</div>
                  <div className="text-base font-semibold text-[#141413] font-mono tabular-nums mt-0.5">
                    {memberPass.lifetimeEarned}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500">Merch Goals Met</div>
                  <div className="text-base font-semibold text-[#523018] font-mono tabular-nums mt-0.5">
                    {merchGoalsMet} / {REWARD_CATALOG.length}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500">Merch Claim Status</div>
                  <div className="text-sm font-semibold text-[#141413] mt-0.5">Coming Soon</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-zinc-200 lg:pl-8 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {memberPass.photoURL && (
                    <img
                      src={memberPass.photoURL}
                      alt={memberPass.displayName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-zinc-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs text-zinc-500">Digital Tribe Pass</div>
                    <div className="font-mono text-lg font-semibold text-[#141413] tabular-nums mt-0.5 truncate">
                      {memberPass.memberId}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(memberPass.memberId);
                      setCopiedId(true);
                      window.setTimeout(() => setCopiedId(false), 2000);
                    } catch {
                      // Ignore clipboard denial
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] border border-zinc-300 bg-[#F8F8F6] hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap cursor-pointer shrink-0"
                >
                  {copiedId ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy ID
                    </>
                  )}
                </button>
              </div>

              {passQrDataUrl && (
                <div className="bg-[#F8F8F6] border border-zinc-200 rounded-lg p-3.5 flex items-center gap-4">
                  <div className="bg-white border border-zinc-200 rounded-md p-1.5 shrink-0">
                    <img
                      src={passQrDataUrl}
                      alt={`Scannable QR code for Tribe Pass ${memberPass.memberId}`}
                      className="w-20 h-20 block"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs font-semibold text-[#141413]">
                      Scan Pass at Counter
                    </div>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      Show this QR code on any phone when paying at Sundaram Building to collect
                      TR!BE Tokens.
                    </p>
                  </div>
                </div>
              )}

              {editingProfile ? (
                <form
                  onSubmit={handleProfileSave}
                  className="space-y-3 pt-2 border-t border-zinc-200"
                >
                  <div>
                    <label
                      htmlFor="member-name"
                      className="block text-xs font-medium text-zinc-700 mb-1"
                    >
                      Display Name
                    </label>
                    <input
                      id="member-name"
                      type="text"
                      maxLength={80}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="member-phone"
                      className="block text-xs font-medium text-zinc-700 mb-1"
                    >
                      Phone Number (Optional)
                    </label>
                    <input
                      id="member-phone"
                      type="tel"
                      maxLength={24}
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-3 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-4 py-2 min-h-[40px] bg-[#523018] hover:bg-[#3F2412] disabled:opacity-60 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                    >
                      {savingProfile ? 'Saving...' : 'Save Pass Details'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProfile(false)}
                      className="px-3 py-2 min-h-[40px] border border-zinc-300 text-xs font-medium text-zinc-700 rounded-md hover:border-[#141413] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-2 pt-3 border-t border-zinc-200 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-zinc-500">Member</span>
                    <span className="font-medium text-[#141413] truncate">
                      {memberPass.displayName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-zinc-500">Email</span>
                    <span className="text-xs text-zinc-700 truncate">{memberPass.email}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-zinc-500">Phone Number</span>
                    <span className="font-medium text-[#141413] tabular-nums">
                      {memberPass.phone || 'Not added yet'}
                    </span>
                  </div>
                  {profileNotice && (
                    <p className="text-xs text-[#523018] font-medium pt-1">{profileNotice}</p>
                  )}
                  {passEmailNotice && (
                    <div className="bg-[#F8F8F6] border border-zinc-200 rounded-md px-3 py-2 text-xs text-zinc-700 leading-relaxed">
                      {passEmailNotice}
                    </div>
                  )}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditName(memberPass.displayName);
                          setEditPhone(memberPass.phone || '');
                          setEditingProfile(true);
                        }}
                        className="text-xs font-semibold text-[#523018] hover:underline cursor-pointer"
                      >
                        Edit Member Details
                      </button>
                      <button
                        type="button"
                        disabled={sendingPassEmail}
                        onClick={() => {
                          void onResendPassEmail();
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-[#141413] disabled:opacity-60 cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
                        {sendingPassEmail ? 'Sending Email...' : 'Email My Pass'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void onSignOut();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-[#141413] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>

                  {/* Multi-Phone Account Linking & Home Screen Install */}
                  <div className="pt-3 mt-2 border-t border-zinc-200 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-zinc-500">Multi-Phone Sign-In</span>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            hasGoogleLinked
                              ? 'bg-[#F3EFEA] border-[#523018]/30 text-[#523018] font-medium'
                              : 'bg-zinc-50 border-zinc-200 text-zinc-500'
                          }`}
                        >
                          Google {hasGoogleLinked ? 'Linked' : 'Not linked'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            hasAppleLinked
                              ? 'bg-[#F3EFEA] border-[#523018]/30 text-[#523018] font-medium'
                              : 'bg-zinc-50 border-zinc-200 text-zinc-500'
                          }`}
                        >
                          Apple {hasAppleLinked ? 'Linked' : 'Not linked'}
                        </span>
                      </div>
                    </div>

                    {(!hasGoogleLinked || !hasAppleLinked) && (
                      <div className="flex flex-wrap items-center gap-2">
                        {!hasGoogleLinked && (
                          <button
                            type="button"
                            disabled={linkingProvider !== null}
                            onClick={async () => {
                              setLinkingProvider('google');
                              try {
                                await onLinkGoogle();
                              } finally {
                                setLinkingProvider(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] border border-zinc-300 bg-white hover:border-[#141413] disabled:opacity-60 text-xs font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
                          >
                            <Link2 className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
                            {linkingProvider === 'google'
                              ? 'Linking Google...'
                              : 'Link Google Account'}
                          </button>
                        )}
                        {!hasAppleLinked && (
                          <button
                            type="button"
                            disabled={linkingProvider !== null}
                            onClick={async () => {
                              setLinkingProvider('apple');
                              try {
                                await onLinkApple();
                              } finally {
                                setLinkingProvider(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] border border-zinc-300 bg-white hover:border-[#141413] disabled:opacity-60 text-xs font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
                          >
                            <Link2 className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
                            {linkingProvider === 'apple'
                              ? 'Linking Apple...'
                              : 'Link Apple Account'}
                          </button>
                        )}
                      </div>
                    )}

                    {linkNotice && (
                      <p className="text-xs font-medium text-[#523018] leading-relaxed">
                        {linkNotice}
                      </p>
                    )}
                    {linkError && (
                      <p role="alert" className="text-xs font-medium text-red-700 leading-relaxed">
                        {linkError}
                      </p>
                    )}

                    <div className="pt-1">
                      <PWAInstallButton variant="card" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-2">
              <div className="text-xs text-zinc-500">01. Dining at Sundaram Building</div>
              <h2 className="font-display text-xl font-semibold text-[#141413]">
                Show Your Pass ID at Billing
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Share your Tribe Pass ID (
                <span className="font-mono font-semibold text-[#141413]">
                  {memberPass.memberId}
                </span>
                ) at our counter after your meal. Staff will credit{' '}
                <span className="font-semibold text-[#141413] tabular-nums">
                  10 Tokens per ₹100
                </span>{' '}
                straight to your account.
              </p>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="text-xs text-zinc-500">02. Ordering Online &amp; By Call</div>
                <h2 className="font-display text-xl font-semibold text-[#141413]">
                  Include Your Pass ID When Ordering
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  When ordering online or by phone, your Tribe Pass ID attaches automatically so
                  counter staff can credit your delivery bill tokens.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenOrderOnline}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018] hover:underline cursor-pointer self-start"
              >
                Open Order Online Helper
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <MerchRewardsCatalog
            currentBalance={memberPass.balance}
            signedIn={true}
            onOpenMerchandise={onOpenMerchandise}
          />

          {/* Token Ledger */}
          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200 pb-3">
              <h2 className="font-display text-xl font-semibold text-[#141413]">
                Token Activity Ledger
              </h2>
              <span className="text-xs text-zinc-500 font-mono tabular-nums">
                {transactions.length} {transactions.length === 1 ? 'Entry' : 'Entries'}
              </span>
            </div>
            {transactions.length === 0 ? (
              <p className="text-sm text-zinc-500 py-4">No token transactions recorded yet.</p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {transactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[#141413] truncate">{tx.title}</div>
                      <div className="text-xs text-zinc-500 flex items-center gap-2">
                        <span>{formatShortDate(tx.createdAtIso)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{tx.reference}</span>
                        {tx.billAmount && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">Bill ₹{tx.billAmount}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <span className="font-mono font-semibold text-[#523018] tabular-nums shrink-0">
                      +{tx.tokens} Tokens
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        /* Counter Staff Console (Admin Only) */
        <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setStaffError('');
                setStaffStatus('');
                if (!lookupInput.trim()) {
                  setStaffTargetPass(null);
                  setStaffStatus('Reset target back to your own Tribe Pass.');
                  return;
                }
                setLookupBusy(true);
                try {
                  const found = await onLookupMember(lookupInput);
                  if (!found) {
                    setStaffError('No Tribe member found for that Pass ID or email.');
                  } else {
                    setStaffTargetPass(found);
                    setStaffStatus(`Loaded pass ${found.memberId} (${found.displayName}).`);
                  }
                } catch {
                  setStaffError('Failed to look up member pass.');
                } finally {
                  setLookupBusy(false);
                }
              }}
              className="bg-white border border-zinc-200 rounded-xl p-6 space-y-3"
            >
              <label
                htmlFor="staff-member-lookup"
                className="block text-xs font-semibold text-[#141413]"
              >
                Find Guest Pass by Pass ID or Email
              </label>
              <div className="flex gap-2">
                <input
                  id="staff-member-lookup"
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="TRB-7131-XXXX or email"
                  className="flex-1 min-w-0 px-3 py-2 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={lookupBusy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] bg-[#141413] hover:bg-zinc-800 disabled:opacity-60 text-white text-xs font-medium rounded-md transition-colors cursor-pointer shrink-0"
                >
                  <Search className="w-3.5 h-3.5" aria-hidden="true" />
                  {lookupBusy ? 'Searching...' : 'Find'}
                </button>
              </div>
              {staffTargetPass && (
                <button
                  type="button"
                  onClick={() => {
                    setStaffTargetPass(null);
                    setLookupInput('');
                  }}
                  className="text-xs font-medium text-[#523018] hover:underline cursor-pointer"
                >
                  Switch back to my pass ({memberPass.memberId})
                </button>
              )}
            </form>

            {activeStaffTarget && (
              <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                <div>
                  <div className="text-xs text-zinc-500">Selected Member Pass</div>
                  <div className="font-mono text-lg font-semibold text-[#141413] mt-0.5">
                    {activeStaffTarget.memberId}
                  </div>
                  <div className="text-sm text-zinc-600 mt-1">
                    {activeStaffTarget.displayName} · {activeStaffTarget.email}
                  </div>
                  <div className="text-sm font-semibold text-[#523018] tabular-nums mt-1">
                    Balance: {activeStaffTarget.balance} TR!BE Tokens
                  </div>
                </div>
                {staffStatus && (
                  <div className="bg-[#F3EFEA] border border-[#523018]/30 rounded-md px-3.5 py-2.5 text-xs font-medium text-[#523018]">
                    {staffStatus}
                  </div>
                )}
                {staffError && (
                  <div className="bg-[#FDF3F2] border border-red-200 rounded-md px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {staffError}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!activeStaffTarget) return;
                setStaffError('');
                setStaffStatus('');
                const amt = Number(billAmount);
                const tokens = calculateTokensForBill(amt);
                if (!Number.isFinite(amt) || tokens <= 0) {
                  setStaffError('Enter a valid bill amount of at least ₹10.');
                  return;
                }
                setStaffBusy(true);
                try {
                  const credited = await onCreditBill(
                    activeStaffTarget.uid,
                    amt,
                    billRef.trim() || 'Counter Dining Bill'
                  );
                  if (staffTargetPass) {
                    setStaffTargetPass((prev) =>
                      prev
                        ? {
                            ...prev,
                            balance: prev.balance + credited,
                            lifetimeEarned: prev.lifetimeEarned + credited,
                          }
                        : null
                    );
                  }
                  setStaffStatus(
                    `Credited +${credited} TR!BE Tokens to ${activeStaffTarget.memberId} for ₹${amt} bill.`
                  );
                } catch {
                  setStaffError('Could not credit bill tokens.');
                } finally {
                  setStaffBusy(false);
                }
              }}
              className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#141413]">
                  Credit Tokens from Cafe Bill
                </h3>
                <span className="text-xs font-mono text-zinc-500">10 Tokens / ₹100</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="staff-bill-amt"
                    className="block text-xs font-semibold text-[#141413] mb-1.5"
                  >
                    Bill Amount (₹)
                  </label>
                  <input
                    id="staff-bill-amt"
                    type="number"
                    min={10}
                    value={billAmount}
                    onChange={(e) => setBillAmount(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="staff-bill-ref"
                    className="block text-xs font-semibold text-[#141413] mb-1.5"
                  >
                    Bill Reference / Table
                  </label>
                  <input
                    id="staff-bill-ref"
                    type="text"
                    value={billRef}
                    onChange={(e) => setBillRef(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs text-zinc-600 tabular-nums">
                  Preview: +{calculateTokensForBill(Number(billAmount))} TR!BE Tokens
                </span>
                <button
                  type="submit"
                  disabled={staffBusy || !activeStaffTarget}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] bg-[#523018] hover:bg-[#3F2412] disabled:opacity-60 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" aria-hidden="true" />
                  Credit Bill Tokens
                </button>
              </div>
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!activeStaffTarget) return;
                setStaffError('');
                setStaffStatus('');
                const tokens = Number(bonusTokens);
                if (!Number.isFinite(tokens) || tokens < 1) {
                  setStaffError('Enter at least 1 bonus token.');
                  return;
                }
                setStaffBusy(true);
                try {
                  await onAwardBonus(
                    activeStaffTarget.uid,
                    tokens,
                    bonusNote.trim() || 'Counter Bonus'
                  );
                  if (staffTargetPass) {
                    setStaffTargetPass((prev) =>
                      prev
                        ? {
                            ...prev,
                            balance: prev.balance + tokens,
                            lifetimeEarned: prev.lifetimeEarned + tokens,
                          }
                        : null
                    );
                  }
                  setStaffStatus(
                    `Awarded +${tokens} bonus TR!BE Tokens to ${activeStaffTarget.memberId}.`
                  );
                } catch {
                  setStaffError('Could not award bonus tokens.');
                } finally {
                  setStaffBusy(false);
                }
              }}
              className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
            >
              <h3 className="font-display text-xl font-semibold text-[#141413]">
                Award Goodwill / Event Bonus
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="staff-bonus-amt"
                    className="block text-xs font-semibold text-[#141413] mb-1.5"
                  >
                    Bonus Tokens
                  </label>
                  <input
                    id="staff-bonus-amt"
                    type="number"
                    min={1}
                    max={1000}
                    value={bonusTokens}
                    onChange={(e) => setBonusTokens(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="staff-bonus-reason"
                    className="block text-xs font-semibold text-[#141413] mb-1.5"
                  >
                    Occasion / Note
                  </label>
                  <input
                    id="staff-bonus-reason"
                    type="text"
                    maxLength={120}
                    value={bonusNote}
                    onChange={(e) => setBonusNote(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={staffBusy || !activeStaffTarget}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] border border-zinc-300 bg-white hover:border-[#141413] disabled:opacity-60 text-sm font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#523018]" aria-hidden="true" />
                  Award Bonus Tokens
                </button>
              </div>
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setStaffError('');
                setStaffStatus('');
                const cleanUpi = upiId.trim();
                const cleanPayee = payeeName.trim() || 'The Tribe';
                if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(cleanUpi)) {
                  setStaffError('Enter a valid merchant UPI ID (e.g. thetribe@okaxis).');
                  return;
                }
                setStaffBusy(true);
                try {
                  await onSaveUpiSettings({
                    upiId: cleanUpi,
                    payeeName: cleanPayee,
                    updatedAtIso: new Date().toISOString(),
                  });
                  setStaffStatus(`Saved official UPI QR (${cleanUpi}) for the Ordering System.`);
                } catch {
                  setStaffError('Could not update UPI QR settings.');
                } finally {
                  setStaffBusy(false);
                }
              }}
              className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
            >
              <div className="space-y-0.5">
                <div className="text-xs text-zinc-500">Ordering System Payment QR</div>
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  Official Cafe UPI ID
                </h3>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Save The Tribe&apos;s verified merchant UPI ID to render live amount-encoded UPI QR
                codes in Step 03 of the Order page.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="merchant-upi@bank"
                  aria-label="Official Cafe UPI ID"
                  className="sm:col-span-2 px-3 py-2 min-h-[42px] text-xs font-mono bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                />
                <input
                  type="text"
                  value={payeeName}
                  onChange={(e) => setPayeeName(e.target.value)}
                  placeholder="The Tribe"
                  aria-label="Merchant Payee Name"
                  className="px-3 py-2 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={staffBusy}
                  className="px-4 py-2 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] disabled:opacity-60 text-xs font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
                >
                  Save Payment QR Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

function MerchRewardsCatalog({
  currentBalance,
  signedIn,
  onOpenMerchandise,
}: {
  currentBalance: number;
  signedIn: boolean;
  onOpenMerchandise: () => void;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs text-zinc-500">
            Merchandise Only · No Free Food or Drinks · Coming Soon
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
            Upcoming Free Merchandise Rewards
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenMerchandise}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018] hover:underline whitespace-nowrap cursor-pointer"
        >
          Preview Merch Lineup <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {REWARD_CATALOG.map((item) => {
          const goalMet = currentBalance >= item.tokenCost;
          const pct = Math.min(100, Math.round((currentBalance / item.tokenCost) * 100));
          return (
            <article
              key={item.id}
              className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>{item.category}</span>
                  <span className="font-medium text-[#523018] shrink-0">Coming Soon</span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-[#141413]">
                    {item.title}
                  </h3>
                  <span className="font-mono text-sm font-semibold text-[#523018] tabular-nums shrink-0">
                    {item.tokenCost} Tokens
                  </span>
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-4 border-t border-zinc-100 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-zinc-500">{item.specLabel}</span>
                  {signedIn && (
                    <span className="font-mono text-[#141413] tabular-nums shrink-0">
                      {Math.min(currentBalance, item.tokenCost)} / {item.tokenCost} Tokens
                    </span>
                  )}
                </div>
                {signedIn && (
                  <>
                    <div className="w-full h-1.5 bg-[#EFEFEA] rounded-sm overflow-hidden">
                      <div className="h-full bg-[#523018]" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-xs font-medium text-[#523018]">
                      {goalMet
                        ? 'Goal reached. Ready to claim when Tribe Merch launches.'
                        : `Collect ${item.tokenCost - currentBalance} more tokens before launch.`}
                    </div>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
