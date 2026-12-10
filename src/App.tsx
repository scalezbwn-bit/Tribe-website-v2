import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { Component, ErrorInfo, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { CookieBanner } from './components/CookieBanner';
import { EventsPage } from './components/EventsPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { PrivacyPage, TermsPage } from './components/LegalPages';
import { MenuPage } from './components/MenuPage';
import { MerchandisePage } from './components/MerchandisePage';
import { OrderPage } from './components/OrderPage';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ReservePage } from './components/ReservePage';
import { RewardsPage } from './components/RewardsPage';
import {
  auth,
  awardMemberBonusInFirestore,
  checkUserIsAdmin,
  consumePendingRedirectEmailFlag,
  creditMemberBillInFirestore,
  db,
  ensureMemberPassForUser,
  fetchUpiSettingsFromFirestore,
  handleFirestoreError,
  linkAppleAccount,
  linkGoogleAccount,
  lookupMemberPassForAdmin,
  mapMemberPassDoc,
  mapTransactionDoc,
  OperationType,
  resolveAuthRedirectResult,
  saveUpiSettingsInFirestore,
  sendTribePassEmail,
  signInWithApple,
  signInWithGoogle,
  signOutMember,
  updateMemberProfileInFirestore,
} from './firebase';
import {
  MemberPass,
  MenuKind,
  PageId,
  TableReservation,
  TokenTransaction,
  UpiSettings,
} from './types';

const RESERVATION_KEY = 'tribe_cafe_reservation_v1';
const COOKIE_CONSENT_KEY = 'tribe_cookie_consent_v1';

function parseHashPage(): PageId {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash;
  if (hash === '#/menu' || hash === '#/beverages') return 'menu';
  if (hash === '#/reserve') return 'reserve';
  if (hash === '#/rewards') return 'rewards';
  if (hash === '#/events') return 'events';
  if (hash === '#/order') return 'order';
  if (hash === '#/merchandise') return 'merchandise';
  if (hash === '#/about') return 'about';
  if (hash === '#/privacy') return 'privacy';
  if (hash === '#/terms') return 'terms';
  return 'home';
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function formatOAuthError(err: unknown, providerLabel: 'Google' | 'Apple'): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
    if (providerLabel === 'Apple') {
      return 'Apple sign-in is not enabled yet in Firebase Authentication. Enable Apple under Firebase Console -> Authentication -> Sign-in method.';
    }
    return 'Google sign-in is not enabled in Firebase Authentication.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return `${providerLabel} sign-in was closed before completing. Please try again.`;
  }
  if (code === 'auth/popup-blocked') {
    return `Browser blocked the ${providerLabel} sign-in popup. Please allow popups for this site and try again.`;
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'An account already exists with the same email using another sign-in provider. Sign in with the original provider, then link your other account on your Tribe Pass.';
  }
  if (code === 'auth/credential-already-in-use') {
    return `That ${providerLabel} account is already linked to a different Tribe Pass.`;
  }
  if (code === 'auth/provider-already-linked') {
    return `${providerLabel} is already linked to this Tribe Pass.`;
  }
  if (code === 'auth/network-request-failed') {
    return `Network error while connecting to ${providerLabel}. Check your connection and try again.`;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return `Unable to sign in with ${providerLabel} right now. Please try again.`;
}

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F8F6] text-[#141413] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-zinc-200 rounded-xl p-8 space-y-4">
            <div className="text-xs text-zinc-500">The Tribe · Sundaram Building</div>
            <h1 className="font-display text-2xl font-semibold text-[#141413]">
              Unable to Complete Request
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Something went wrong while loading The Tribe website. Please reload and try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 min-h-[44px] bg-[#523018] hover:bg-[#3F2412] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(parseHashPage);
  const [menuKind, setMenuKind] = useState<MenuKind>(() =>
    typeof window !== 'undefined' && window.location.hash === '#/beverages' ? 'beverages' : 'food'
  );
  const [savedReservation, setSavedReservation] = useState<TableReservation | null>(() =>
    loadJson<TableReservation | null>(RESERVATION_KEY, null)
  );
  const [cookiesAccepted, setCookiesAccepted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COOKIE_CONSENT_KEY) === 'accepted';
    } catch {
      return false;
    }
  });

  // Firebase Auth & Firestore membership state
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [memberPass, setMemberPass] = useState<MemberPass | null>(null);
  const [transactions, setTransactions] = useState<TokenTransaction[]>([]);
  const [upiSettings, setUpiSettings] = useState<UpiSettings | null>(null);
  const [passEmailNotice, setPassEmailNotice] = useState('');
  const [sendingPassEmail, setSendingPassEmail] = useState(false);
  const [linkedProviders, setLinkedProviders] = useState<string[]>([]);
  const [linkNotice, setLinkNotice] = useState('');
  const [linkError, setLinkError] = useState('');
  const pendingSignInEmailRef = useRef(false);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parseHashPage());
      if (window.location.hash === '#/beverages') {
        setMenuKind('beverages');
      } else if (window.location.hash === '#/menu') {
        setMenuKind('food');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Load public merchant UPI QR settings once on boot
  useEffect(() => {
    let active = true;
    fetchUpiSettingsFromFirestore()
      .then((settings) => {
        if (active && settings) {
          setUpiSettings(settings);
        }
      })
      .catch((error) => {
        console.error('Failed to load merchant UPI settings:', error);
      });
    return () => {
      active = false;
    };
  }, []);

  const triggerPassEmail = useCallback(async (pass: MemberPass, force: boolean) => {
    setSendingPassEmail(true);
    try {
      const result = await sendTribePassEmail(pass, force);
      if (result.sent) {
        setPassEmailNotice(
          `Your Digital Tribe Pass was emailed to ${result.recipient || pass.email}.`
        );
      } else if (!result.configured) {
        setPassEmailNotice(
          'Email delivery is not configured yet on the server. Add SMTP or Resend credentials in Settings -> Secrets to enable automatic Tribe Pass emails.'
        );
      } else if (!result.skippedCooldown && (result.error || result.message)) {
        setPassEmailNotice(result.error || result.message || 'Unable to email Tribe Pass right now.');
      }
    } catch {
      setPassEmailNotice('Unable to connect to the email service right now.');
    } finally {
      setSendingPassEmail(false);
    }
  }, []);

  // Auth Readiness Gate, mobile redirect completion, & initial Tribe Pass provisioning
  useEffect(() => {
    let active = true;

    resolveAuthRedirectResult()
      .then((redirectUser) => {
        if (!active || !redirectUser) return;
        setLinkedProviders(redirectUser.providerData.map((p) => p.providerId));
      })
      .catch((error) => {
        if (!active) return;
        setAuthError(formatOAuthError(error, 'Google'));
      });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthError('');

      if (!user) {
        pendingSignInEmailRef.current = false;
        consumePendingRedirectEmailFlag();
        setMemberPass(null);
        setTransactions([]);
        setIsAdmin(false);
        setLinkedProviders([]);
        setLinkNotice('');
        setLinkError('');
        setPassEmailNotice('');
        setAuthLoading(false);
        setAuthReady(true);
        return;
      }

      setLinkedProviders(user.providerData.map((p) => p.providerId));
      if (consumePendingRedirectEmailFlag()) {
        pendingSignInEmailRef.current = true;
      }

      setAuthLoading(true);
      try {
        const [pass, adminFlag] = await Promise.all([
          ensureMemberPassForUser(user),
          checkUserIsAdmin(user),
        ]);
        setMemberPass(pass);
        setIsAdmin(adminFlag);
        if (pendingSignInEmailRef.current) {
          pendingSignInEmailRef.current = false;
          void triggerPassEmail(pass, false);
        }
      } catch (error) {
        pendingSignInEmailRef.current = false;
        setAuthError(formatOAuthError(error, 'Google'));
      } finally {
        setAuthLoading(false);
        setAuthReady(true);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [triggerPassEmail]);

  // Live Firestore sync for authenticated member's Tribe Pass & token ledger
  const uid = currentUser?.uid || null;
  useEffect(() => {
    if (!authReady || !uid) return;

    const memberPath = `members/${uid}`;
    const unsubscribeMember = onSnapshot(
      doc(db, 'members', uid),
      (snap) => {
        if (snap.exists()) {
          setMemberPass(mapMemberPassDoc(snap.data() as Record<string, unknown>, snap.id));
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, memberPath);
      }
    );

    const txPath = `members/${uid}/transactions`;
    const txQuery = query(
      collection(db, 'members', uid, 'transactions'),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const unsubscribeTx = onSnapshot(
      txQuery,
      (snap) => {
        setTransactions(
          snap.docs.map((d) => mapTransactionDoc(d.data() as Record<string, unknown>, d.id))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, txPath);
      }
    );

    return () => {
      unsubscribeMember();
      unsubscribeTx();
    };
  }, [authReady, uid]);

  const navigate = useCallback((page: PageId, sectionId?: string) => {
    setActivePage(page);
    if (page !== 'home') {
      const nextHash = `#/${page}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      window.scrollTo(0, 0);
    } else {
      if (window.location.hash.startsWith('#/')) {
        window.history.pushState(null, '', sectionId ? `#${sectionId}` : '#top');
      }
      window.setTimeout(() => {
        if (!sectionId || sectionId === 'top') {
          window.scrollTo(0, 0);
          return;
        }
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 20);
    }
  }, []);

  const handleSaveReservation = (reservation: TableReservation) => {
    setSavedReservation(reservation);
    try {
      localStorage.setItem(RESERVATION_KEY, JSON.stringify(reservation));
    } catch {
      // Ignore storage denial
    }
  };

  const handleCancelReservation = () => {
    setSavedReservation(null);
    try {
      localStorage.removeItem(RESERVATION_KEY);
    } catch {
      // Ignore storage denial
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setPassEmailNotice('');
    pendingSignInEmailRef.current = true;
    try {
      await signInWithGoogle();
    } catch (error) {
      pendingSignInEmailRef.current = false;
      setAuthError(formatOAuthError(error, 'Google'));
    }
  };

  const handleAppleSignIn = async () => {
    setAuthError('');
    setPassEmailNotice('');
    pendingSignInEmailRef.current = true;
    try {
      await signInWithApple();
    } catch (error) {
      pendingSignInEmailRef.current = false;
      setAuthError(formatOAuthError(error, 'Apple'));
    }
  };

  const handleLinkGoogle = async () => {
    setLinkError('');
    setLinkNotice('');
    try {
      const updated = await linkGoogleAccount();
      if (updated) {
        setLinkedProviders(updated);
        setLinkNotice('Google account linked. Both Google and Apple now open this same Tribe Pass.');
      }
    } catch (error) {
      setLinkError(formatOAuthError(error, 'Google'));
    }
  };

  const handleLinkApple = async () => {
    setLinkError('');
    setLinkNotice('');
    try {
      const updated = await linkAppleAccount();
      if (updated) {
        setLinkedProviders(updated);
        setLinkNotice('Apple account linked. Both Google and Apple now open this same Tribe Pass.');
      }
    } catch (error) {
      setLinkError(formatOAuthError(error, 'Apple'));
    }
  };

  const handleSignOut = async () => {
    pendingSignInEmailRef.current = false;
    setPassEmailNotice('');
    setLinkNotice('');
    setLinkError('');
    await signOutMember();
  };

  const handleResendPassEmail = async () => {
    if (!memberPass) return;
    await triggerPassEmail(memberPass, true);
  };

  const handleUpdateProfile = async (displayName: string, phone: string) => {
    if (!currentUser) return;
    await updateMemberProfileInFirestore(currentUser.uid, displayName, phone);
  };

  const handleCreditBill = async (targetUid: string, billAmount: number, note: string) => {
    return creditMemberBillInFirestore(targetUid, billAmount, note);
  };

  const handleAwardBonus = async (targetUid: string, tokens: number, note: string) => {
    await awardMemberBonusInFirestore(targetUid, tokens, note);
  };

  const handleSaveUpiSettings = async (settings: UpiSettings) => {
    const saved = await saveUpiSettingsInFirestore(settings.upiId, settings.payeeName);
    setUpiSettings(saved);
  };

  const handleAcceptCookies = () => {
    setCookiesAccepted(true);
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    } catch {
      // Ignore storage denial
    }
  };

  return (
    <ErrorBoundary>
      <div
        id="top"
        className={`min-h-screen flex flex-col bg-[#F8F8F6] text-[#141413] ${
          cookiesAccepted ? '' : 'pb-14 sm:pb-12'
        }`}
      >
        <Header activePage={activePage} memberPass={memberPass} onNavigate={navigate} />

        <main className="flex-1">
          {activePage === 'menu' && (
            <MenuPage
              menuKind={menuKind}
              onSwitchMenuKind={(kind) => setMenuKind(kind)}
              onBackHome={(sectionId) => navigate('home', sectionId)}
              onOpenOrderOnline={() => navigate('order')}
              onOpenReserve={() => navigate('reserve')}
            />
          )}

          {activePage === 'reserve' && (
            <ReservePage
              savedReservation={savedReservation}
              memberPass={memberPass}
              onNavigate={navigate}
              onReserve={handleSaveReservation}
              onCancelReservation={handleCancelReservation}
            />
          )}

          {activePage === 'rewards' && (
            <RewardsPage
              authReady={authReady}
              authLoading={authLoading}
              authError={authError}
              isAdmin={isAdmin}
              memberPass={memberPass}
              transactions={transactions}
              upiSettings={upiSettings}
              passEmailNotice={passEmailNotice}
              sendingPassEmail={sendingPassEmail}
              linkedProviders={linkedProviders}
              linkNotice={linkNotice}
              linkError={linkError}
              onGoogleSignIn={handleGoogleSignIn}
              onAppleSignIn={handleAppleSignIn}
              onLinkGoogle={handleLinkGoogle}
              onLinkApple={handleLinkApple}
              onResendPassEmail={handleResendPassEmail}
              onUpdateProfile={handleUpdateProfile}
              onSignOut={handleSignOut}
              onLookupMember={lookupMemberPassForAdmin}
              onCreditBill={handleCreditBill}
              onAwardBonus={handleAwardBonus}
              onSaveUpiSettings={handleSaveUpiSettings}
              onOpenMerchandise={() => navigate('merchandise')}
              onOpenOrderOnline={() => navigate('order')}
              onBackHome={(sectionId) => navigate('home', sectionId)}
            />
          )}

          {activePage === 'events' && (
            <EventsPage onBackHome={(sectionId) => navigate('home', sectionId)} />
          )}

          {activePage === 'order' && (
            <OrderPage
              memberId={memberPass?.memberId || null}
              memberName={memberPass?.displayName || null}
              memberPhone={memberPass?.phone || null}
              isAdmin={isAdmin}
              upiSettings={upiSettings}
              onSaveUpiSettings={handleSaveUpiSettings}
              onBackHome={(sectionId) => navigate('home', sectionId)}
              onOpenRewards={() => navigate('rewards')}
            />
          )}

          {activePage === 'merchandise' && (
            <MerchandisePage onBackHome={(sectionId) => navigate('home', sectionId)} />
          )}

          {activePage === 'about' && (
            <AboutPage
              onBackHome={(sectionId) => navigate('home', sectionId)}
              onOpenReserve={() => navigate('reserve')}
            />
          )}

          {activePage === 'privacy' && (
            <PrivacyPage onBackHome={(sectionId) => navigate('home', sectionId)} />
          )}

          {activePage === 'terms' && (
            <TermsPage onBackHome={(sectionId) => navigate('home', sectionId)} />
          )}

          {activePage === 'home' && <HomePage onNavigate={navigate} />}
        </main>

        <Footer onNavigate={navigate} />

        <CookieBanner
          visible={!cookiesAccepted}
          onAccept={handleAcceptCookies}
          onOpenPrivacy={() => navigate('privacy')}
        />

        <OfflineIndicator />
      </div>
    </ErrorBoundary>
  );
}
