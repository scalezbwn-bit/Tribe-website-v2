import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  Check,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CAFE_INFO,
  calculateTokensForBill,
  ORDERABLE_ITEMS,
  PAYMENT_OPTIONS,
} from '../data/tribeData';
import {
  deleteCustomerFeedbackInFirestore,
  deleteMenuOverrideInFirestore,
  deleteOnlineOrderInFirestore,
  deleteReservationInFirestore,
  fetchAdminUsersFromFirestore,
  fetchAllMembersForAdmin,
  fetchOnlineOrdersForAdmin,
  fetchReservationsForAdmin,
  grantAdminAccessInFirestore,
  revokeAdminAccessInFirestore,
  updateOnlineOrderStatusInFirestore,
  updateReservationStatusInFirestore,
  upsertMenuOverrideInFirestore,
} from '../firebase';
import {
  AdminStaffUser,
  CustomerTestimonial,
  MemberPass,
  MenuKind,
  MenuOverrideEntry,
  OnlineOrderRecord,
  OrderStatus,
  PageId,
  ReservationStatus,
  TableReservationRecord,
  UpiSettings,
} from '../types';
import { DietaryMark } from './DietaryMark';

type AdminTabId = 'overview' | 'orders' | 'reservations' | 'menu' | 'reviews' | 'members';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  seated: 'Seated',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const PRIMARY_ADMIN_EMAIL = 'scalez.bwn@gmail.com';

function formatDateTimeShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface AdminPageProps {
  authReady: boolean;
  authLoading: boolean;
  authError: string;
  isAdmin: boolean;
  currentUserEmail: string | null;
  memberPass: MemberPass | null;
  upiSettings: UpiSettings | null;
  menuOverrides: Record<string, MenuOverrideEntry>;
  liveFeedback: CustomerTestimonial[];
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onCreditBill: (targetUid: string, billAmount: number, note: string) => Promise<number>;
  onAwardBonus: (targetUid: string, tokens: number, note: string) => Promise<void>;
  onSaveUpiSettings: (settings: UpiSettings) => Promise<void>;
  onMenuOverrideSaved: (entry: MenuOverrideEntry) => void;
  onMenuOverrideRemoved: (itemId: string) => void;
  onFeedbackRemoved: (feedbackId: string) => void;
  onNavigate: (page: PageId, sectionId?: string) => void;
}

export function AdminPage({
  authReady,
  authLoading,
  authError,
  isAdmin,
  currentUserEmail,
  upiSettings,
  menuOverrides,
  liveFeedback,
  onGoogleSignIn,
  onSignOut,
  onCreditBill,
  onAwardBonus,
  onSaveUpiSettings,
  onMenuOverrideSaved,
  onMenuOverrideRemoved,
  onFeedbackRemoved,
  onNavigate,
}: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  // Core Admin Collections
  const [orders, setOrders] = useState<OnlineOrderRecord[]>([]);
  const [reservations, setReservations] = useState<TableReservationRecord[]>([]);
  const [members, setMembers] = useState<MemberPass[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminStaffUser[]>([]);

  // Filters & Confirmations
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);

  const [reservationStatusFilter, setReservationStatusFilter] = useState<'all' | ReservationStatus>(
    'all'
  );
  const [reservationSearch, setReservationSearch] = useState('');
  const [confirmDeleteReservationId, setConfirmDeleteReservationId] = useState<string | null>(null);

  const [menuTabKind, setMenuTabKind] = useState<MenuKind>('food');
  const [menuSearch, setMenuSearch] = useState('');
  const [showUnavailableOnly, setShowUnavailableOnly] = useState(false);
  const [editingPriceItemId, setEditingPriceItemId] = useState<string | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [savingItemId, setSavingItemId] = useState<string | null>(null);

  const [confirmDeleteFeedbackId, setConfirmDeleteFeedbackId] = useState<string | null>(null);

  const [memberSearch, setMemberSearch] = useState('');
  const [selectedMemberUid, setSelectedMemberUid] = useState<string>('');
  const [billAmount, setBillAmount] = useState('500');
  const [billRef, setBillRef] = useState('Counter Dining Bill');
  const [bonusTokens, setBonusTokens] = useState('10');
  const [bonusNote, setBonusNote] = useState('Counter Bonus');
  const [creditBusy, setCreditBusy] = useState(false);
  const [staffBusyUid, setStaffBusyUid] = useState<string | null>(null);

  // UPI Settings Draft
  const [upiId, setUpiId] = useState(upiSettings?.upiId || '');
  const [payeeName, setPayeeName] = useState(upiSettings?.payeeName || 'The Tribe');
  const [savingUpi, setSavingUpi] = useState(false);

  useEffect(() => {
    if (upiSettings) {
      setUpiId(upiSettings.upiId);
      setPayeeName(upiSettings.payeeName);
    }
  }, [upiSettings]);

  const loadAdminData = useCallback(async () => {
    if (!authReady || authLoading || !isAdmin) return;
    setLoadingData(true);
    setDataError('');
    try {
      const [fetchedOrders, fetchedReservations, fetchedMembers, fetchedAdmins] =
        await Promise.all([
          fetchOnlineOrdersForAdmin(),
          fetchReservationsForAdmin(),
          fetchAllMembersForAdmin(),
          fetchAdminUsersFromFirestore(),
        ]);
      setOrders(fetchedOrders);
      setReservations(fetchedReservations);
      setMembers(fetchedMembers);
      setAdminUsers(fetchedAdmins);
      if (fetchedMembers.length > 0) {
        setSelectedMemberUid((prev) => prev || fetchedMembers[0].uid);
      }
    } catch {
      setDataError('Unable to load some admin records. Please refresh and verify access.');
    } finally {
      setLoadingData(false);
    }
  }, [authReady, authLoading, isAdmin]);

  useEffect(() => {
    if (!isAdmin) {
      setOrders([]);
      setReservations([]);
      setMembers([]);
      setAdminUsers([]);
      return;
    }
    if (authReady && !authLoading) {
      void loadAdminData();
    }
  }, [authReady, authLoading, isAdmin, loadAdminData]);

  // Stats
  const activeOrdersCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === 'pending' || o.status === 'preparing' || o.status === 'out_for_delivery'
      ).length,
    [orders]
  );

  const pendingReservationsCount = useMemo(
    () => reservations.filter((r) => r.status === 'pending' || r.status === 'confirmed').length,
    [reservations]
  );

  const outOfStockCount = useMemo(
    () => Object.values(menuOverrides).filter((o) => !o.available).length,
    [menuOverrides]
  );

  const adminUidSet = useMemo(() => new Set(adminUsers.map((a) => a.uid)), [adminUsers]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderStatusFilter !== 'all' && order.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.address.toLowerCase().includes(q)
      );
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const filteredReservations = useMemo(() => {
    const q = reservationSearch.trim().toLowerCase();
    return reservations.filter((res) => {
      if (reservationStatusFilter !== 'all' && res.status !== reservationStatusFilter) return false;
      if (!q) return true;
      return (
        res.confirmationCode.toLowerCase().includes(q) ||
        res.name.toLowerCase().includes(q) ||
        res.email.toLowerCase().includes(q) ||
        res.date.toLowerCase().includes(q)
      );
    });
  }, [reservations, reservationStatusFilter, reservationSearch]);

  const filteredMenuItems = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return ORDERABLE_ITEMS.filter((item) => {
      if (item.menuKind !== menuTabKind) return false;
      const override = menuOverrides[item.id];
      if (showUnavailableOnly && override?.available !== false) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.groupTitle.toLowerCase().includes(q) ||
        item.filterGroup.toLowerCase().includes(q)
      );
    });
  }, [menuTabKind, menuSearch, showUnavailableOnly, menuOverrides]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.displayName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.memberId.toLowerCase().includes(q)
    );
  }, [members, memberSearch]);

  const selectedMember = useMemo(
    () => members.find((m) => m.uid === selectedMemberUid) || null,
    [members, selectedMemberUid]
  );

  // Access Gate: Loading
  if (!authReady || authLoading) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white border border-zinc-200 rounded-xl p-10 max-w-lg mx-auto text-center space-y-2">
          <div className="text-xs text-zinc-500">The Tribe · Counter Operations</div>
          <h1 className="font-display text-2xl font-semibold text-[#141413]">
            Verifying Staff Access...
          </h1>
          <p className="text-sm text-zinc-600">Checking your Tribe account permissions.</p>
        </div>
      </section>
    );
  }

  // Access Gate: Signed Out
  if (!currentUserEmail) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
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

        <div className="bg-white border border-zinc-200 rounded-xl p-8 sm:p-10 max-w-lg mx-auto space-y-5">
          <div className="space-y-1.5">
            <div className="text-xs text-zinc-500">Sundaram Building · Staff Operations</div>
            <h1 className="font-display text-3xl font-semibold text-[#141413]">
              Cafe Admin Panel
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Sign in with your authorized Gmail (Google) account to manage live orders, table
              bookings, menu stock, reviews, and TR!BE Reward Tokens.
            </p>
          </div>

          {authError && (
            <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={authLoading}
            onClick={() => {
              void onGoogleSignIn();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] bg-[#523018] hover:bg-[#3F2412] disabled:opacity-60 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
          >
            {authLoading ? 'Signing in...' : 'Continue with Gmail (Google)'}
          </button>
        </div>
      </section>
    );
  }

  // Access Gate: Signed in but Not Admin
  if (!isAdmin) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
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

        <div className="bg-white border border-zinc-200 rounded-xl p-8 sm:p-10 max-w-lg mx-auto space-y-5">
          <div className="space-y-1.5">
            <div className="text-xs text-zinc-500">Restricted Workspace</div>
            <h1 className="font-display text-2xl font-semibold text-[#141413]">
              Admin Access Required
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              You are signed in as <span className="font-mono text-[#141413]">{currentUserEmail}</span>, which
              does not have counter staff permissions. Ask the cafe owner to grant staff access from
              the Members tab.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('rewards')}
              className="px-4 py-2.5 min-h-[42px] bg-[#523018] hover:bg-[#3F2412] text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
            >
              Open My Tribe Pass
            </button>
            <button
              type="button"
              onClick={() => {
                void onSignOut();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Switch Account
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Action Handlers
  const handleOrderStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setDataError('');
    try {
      await updateOnlineOrderStatusInFirestore(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: nextStatus, updatedAtIso: new Date().toISOString() } : o
        )
      );
      setActionNotice(`Updated order status to ${ORDER_STATUS_LABELS[nextStatus]}.`);
    } catch {
      setDataError('Could not update order status.');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setDataError('');
    try {
      await deleteOnlineOrderInFirestore(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setConfirmDeleteOrderId(null);
      setActionNotice('Order entry deleted.');
    } catch {
      setDataError('Could not delete order.');
    }
  };

  const handleReservationStatusChange = async (
    reservationId: string,
    nextStatus: ReservationStatus
  ) => {
    setDataError('');
    try {
      await updateReservationStatusInFirestore(reservationId, nextStatus);
      setReservations((prev) =>
        prev.map((r) =>
          r.id === reservationId
            ? { ...r, status: nextStatus, updatedAtIso: new Date().toISOString() }
            : r
        )
      );
      setActionNotice(`Updated reservation status to ${RESERVATION_STATUS_LABELS[nextStatus]}.`);
    } catch {
      setDataError('Could not update reservation status.');
    }
  };

  const handleDeleteReservation = async (reservationId: string) => {
    setDataError('');
    try {
      await deleteReservationInFirestore(reservationId);
      setReservations((prev) => prev.filter((r) => r.id !== reservationId));
      setConfirmDeleteReservationId(null);
      setActionNotice('Reservation removed.');
    } catch {
      setDataError('Could not remove reservation.');
    }
  };

  const handleToggleStock = async (itemId: string) => {
    const existing = menuOverrides[itemId];
    const nextAvailable = existing ? !existing.available : false;
    setSavingItemId(itemId);
    setDataError('');
    try {
      if (nextAvailable && !existing?.variantPrices && !existing?.customPriceText) {
        await deleteMenuOverrideInFirestore(itemId);
        onMenuOverrideRemoved(itemId);
        setActionNotice('Item restored to In Stock.');
      } else {
        const saved = await upsertMenuOverrideInFirestore({
          itemId,
          available: nextAvailable,
          customPriceText: existing?.customPriceText,
          variantPrices: existing?.variantPrices,
        });
        onMenuOverrideSaved(saved);
        setActionNotice(nextAvailable ? 'Marked item In Stock.' : 'Marked item Out of Stock.');
      }
    } catch {
      setDataError('Failed to update menu stock state.');
    } finally {
      setSavingItemId(null);
    }
  };

  const handleSaveItemPrices = async (itemId: string) => {
    const item = ORDERABLE_ITEMS.find((i) => i.id === itemId);
    if (!item) return;
    const existing = menuOverrides[itemId];
    const nextVariantPrices: Record<string, number> = {};
    for (const v of item.variants) {
      const raw = priceDrafts[v.key];
      const parsed = Number(raw);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 100000) {
        setDataError(`Enter a valid INR price for ${item.name} (${v.label}).`);
        return;
      }
      nextVariantPrices[v.key] = Math.round(parsed);
    }
    const priceText = item.variants.map((v) => nextVariantPrices[v.key]).join(' / ');

    setSavingItemId(itemId);
    setDataError('');
    try {
      const saved = await upsertMenuOverrideInFirestore({
        itemId,
        available: existing?.available ?? true,
        customPriceText: priceText,
        variantPrices: nextVariantPrices,
      });
      onMenuOverrideSaved(saved);
      setEditingPriceItemId(null);
      setActionNotice(`Updated live price for ${item.name}.`);
    } catch {
      setDataError('Failed to save item price override.');
    } finally {
      setSavingItemId(null);
    }
  };

  const handleResetMenuOverride = async (itemId: string) => {
    setSavingItemId(itemId);
    setDataError('');
    try {
      await deleteMenuOverrideInFirestore(itemId);
      onMenuOverrideRemoved(itemId);
      if (editingPriceItemId === itemId) setEditingPriceItemId(null);
      setActionNotice('Restored default menu price & stock.');
    } catch {
      setDataError('Failed to reset menu item.');
    } finally {
      setSavingItemId(null);
    }
  };

  const handleDeleteReview = async (feedbackId: string) => {
    setDataError('');
    try {
      await deleteCustomerFeedbackInFirestore(feedbackId);
      onFeedbackRemoved(feedbackId);
      setConfirmDeleteFeedbackId(null);
      setActionNotice('Removed visitor review.');
    } catch {
      setDataError('Could not delete review.');
    }
  };

  const handleQuickBillCredit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMember) {
      setDataError('Select a Tribe Pass member first.');
      return;
    }
    const amt = Number(billAmount);
    if (!Number.isFinite(amt) || calculateTokensForBill(amt) <= 0) {
      setDataError('Bills must be ₹500 or above to earn 20 tokens per ₹500 spent.');
      return;
    }
    setCreditBusy(true);
    setDataError('');
    try {
      const tokens = await onCreditBill(
        selectedMember.uid,
        amt,
        billRef.trim() || 'Counter Dining Bill'
      );
      setMembers((prev) =>
        prev.map((m) =>
          m.uid === selectedMember.uid
            ? { ...m, balance: m.balance + tokens, lifetimeEarned: m.lifetimeEarned + tokens }
            : m
        )
      );
      setActionNotice(
        `Credited +${tokens} TR!BE Tokens to ${selectedMember.displayName} (${selectedMember.memberId}).`
      );
    } catch {
      setDataError('Failed to credit bill tokens.');
    } finally {
      setCreditBusy(false);
    }
  };

  const handleQuickBonusCredit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMember) {
      setDataError('Select a Tribe Pass member first.');
      return;
    }
    const tokens = Number(bonusTokens);
    if (!Number.isFinite(tokens) || tokens < 1) {
      setDataError('Enter at least 1 bonus token.');
      return;
    }
    setCreditBusy(true);
    setDataError('');
    try {
      await onAwardBonus(selectedMember.uid, tokens, bonusNote.trim() || 'Counter Bonus');
      setMembers((prev) =>
        prev.map((m) =>
          m.uid === selectedMember.uid
            ? { ...m, balance: m.balance + tokens, lifetimeEarned: m.lifetimeEarned + tokens }
            : m
        )
      );
      setActionNotice(
        `Awarded +${tokens} bonus tokens to ${selectedMember.displayName} (${selectedMember.memberId}).`
      );
    } catch {
      setDataError('Failed to award bonus tokens.');
    } finally {
      setCreditBusy(false);
    }
  };

  const handleSaveUpiForm = async (e: FormEvent) => {
    e.preventDefault();
    const cleanUpi = upiId.trim();
    const cleanPayee = payeeName.trim() || 'The Tribe';
    if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(cleanUpi)) {
      setDataError('Enter a valid merchant UPI ID (e.g. thetribe@okaxis).');
      return;
    }
    setSavingUpi(true);
    setDataError('');
    try {
      await onSaveUpiSettings({
        upiId: cleanUpi,
        payeeName: cleanPayee,
        updatedAtIso: new Date().toISOString(),
      });
      setActionNotice(`Saved official UPI QR (${cleanUpi}).`);
    } catch {
      setDataError('Could not update UPI QR settings.');
    } finally {
      setSavingUpi(false);
    }
  };

  const handleToggleStaffAdmin = async (member: MemberPass) => {
    if (member.email.toLowerCase() === PRIMARY_ADMIN_EMAIL) return;
    setStaffBusyUid(member.uid);
    setDataError('');
    try {
      if (adminUidSet.has(member.uid)) {
        await revokeAdminAccessInFirestore(member.uid);
        setAdminUsers((prev) => prev.filter((a) => a.uid !== member.uid));
        setActionNotice(`Revoked staff admin access for ${member.email}.`);
      } else {
        const added = await grantAdminAccessInFirestore(member.uid, member.email);
        setAdminUsers((prev) => [...prev.filter((a) => a.uid !== added.uid), added]);
        setActionNotice(`Granted staff admin access to ${member.email}.`);
      }
    } catch {
      setDataError('Could not update staff admin role.');
    } finally {
      setStaffBusyUid(null);
    }
  };

  const NAV_ITEMS: { id: AdminTabId; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview & Settings', icon: LayoutDashboard },
    { id: 'orders', label: 'Online Orders', icon: ShoppingBag, count: activeOrdersCount },
    { id: 'reservations', label: 'Reservations', icon: CalendarClock, count: pendingReservationsCount },
    { id: 'menu', label: 'Menu & Stock', icon: UtensilsCrossed, count: outOfStockCount },
    { id: 'reviews', label: 'Visitor Reviews', icon: MessageSquare, count: liveFeedback.length },
    { id: 'members', label: 'Members & Staff', icon: Users, count: members.length },
  ];

  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      {/* Contextual Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <button
              type="button"
              onClick={() => onNavigate('home', 'top')}
              className="inline-flex items-center gap-1 hover:text-[#141413] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Website
            </button>
            <span aria-hidden="true">/</span>
            <span>Sundaram Building Operations</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#523018]">{currentUserEmail}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413] tracking-tight">
            The Tribe Admin Console
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={loadingData}
            onClick={() => {
              void loadAdminData();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] disabled:opacity-60 text-xs font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {loadingData ? 'Syncing...' : 'Refresh Data'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('rewards')}
            className="px-3.5 py-2 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
          >
            My Tribe Pass
          </button>
        </div>
      </div>

      {/* Feedback & Error Notices */}
      {(actionNotice || dataError) && (
        <div className="mt-4 space-y-2">
          {actionNotice && (
            <div className="bg-[#F3EFEA] border border-[#523018]/30 rounded-md px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-medium text-[#523018]">
              <span>{actionNotice}</span>
              <button
                type="button"
                onClick={() => setActionNotice('')}
                className="underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
          {dataError && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 rounded-md px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-medium text-red-700"
            >
              <span>{dataError}</span>
              <button
                type="button"
                onClick={() => setDataError('')}
                className="underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}

      {/* Workspace Layout: Sidebar + Main Canvas */}
      <div className="pt-6 grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)] gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="bg-white border border-zinc-200 rounded-xl p-2 lg:sticky lg:top-20">
          <nav aria-label="Admin sections" className="flex lg:flex-col gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 min-h-[42px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#523018] text-white'
                      : 'text-zinc-700 hover:bg-[#F8F8F6] hover:text-[#141413]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isSelected ? 'text-white/85' : 'text-zinc-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="min-w-0 space-y-6">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 4 KPI Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-1">
                  <div className="text-xs text-zinc-500">Active Delivery Orders</div>
                  <div className="font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                    {activeOrdersCount}
                  </div>
                  <div className="text-xs text-zinc-500 tabular-nums">
                    {orders.length} total recorded
                  </div>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-1">
                  <div className="text-xs text-zinc-500">Upcoming Bookings</div>
                  <div className="font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                    {pendingReservationsCount}
                  </div>
                  <div className="text-xs text-zinc-500 tabular-nums">
                    {reservations.length} total bookings
                  </div>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-1">
                  <div className="text-xs text-zinc-500">Registered Tribe Members</div>
                  <div className="font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                    {members.length}
                  </div>
                  <div className="text-xs text-zinc-500 tabular-nums">
                    {adminUsers.length + 1} counter staff active
                  </div>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-1">
                  <div className="text-xs text-zinc-500">Items Marked Out of Stock</div>
                  <div className="font-mono text-2xl font-semibold text-[#141413] tabular-nums">
                    {outOfStockCount}
                  </div>
                  <div className="text-xs text-zinc-500 tabular-nums">
                    Out of {ORDERABLE_ITEMS.length} menu entries
                  </div>
                </div>
              </div>

              {/* Counter Token Credit + Payment UPI Config */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
                  <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-zinc-200">
                    <h2 className="font-display text-xl font-semibold text-[#141413]">
                      Counter Token Crediting
                    </h2>
                    <span className="text-xs font-mono text-zinc-500 tabular-nums">
                      20 Tokens / ₹500
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-quick-member"
                      className="block text-xs font-semibold text-[#141413] mb-1.5"
                    >
                      Select Registered Member
                    </label>
                    <select
                      id="admin-quick-member"
                      value={selectedMemberUid}
                      onChange={(e) => setSelectedMemberUid(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                    >
                      {members.length === 0 ? (
                        <option value="">No members registered yet</option>
                      ) : (
                        members.map((m) => (
                          <option key={m.uid} value={m.uid}>
                            {m.displayName} · {m.memberId} ({m.balance} Tokens)
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <form onSubmit={handleQuickBillCredit} className="space-y-3 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label
                          htmlFor="admin-bill-amount"
                          className="block text-xs font-medium text-zinc-700 mb-1"
                        >
                          Bill Amount (₹)
                        </label>
                        <input
                          id="admin-bill-amount"
                          type="number"
                          min={100}
                          value={billAmount}
                          onChange={(e) => setBillAmount(e.target.value)}
                          className="w-full px-3 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="admin-bill-note"
                          className="block text-xs font-medium text-zinc-700 mb-1"
                        >
                          Bill / Table Reference
                        </label>
                        <input
                          id="admin-bill-note"
                          type="text"
                          value={billRef}
                          onChange={(e) => setBillRef(e.target.value)}
                          className="w-full px-3 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-zinc-600 tabular-nums">
                        {calculateTokensForBill(Number(billAmount)) > 0
                          ? `Credits +${calculateTokensForBill(Number(billAmount))} TR!BE Tokens`
                          : 'Below ₹500: 0 Tokens'}
                      </span>
                      <button
                        type="submit"
                        disabled={creditBusy || !selectedMember}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] bg-[#523018] hover:bg-[#3F2412] disabled:opacity-60 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Credit Dining Bill
                      </button>
                    </div>
                  </form>

                  <form
                    onSubmit={handleQuickBonusCredit}
                    className="space-y-3 pt-4 border-t border-zinc-200"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label
                          htmlFor="admin-bonus-tokens"
                          className="block text-xs font-medium text-zinc-700 mb-1"
                        >
                          Bonus Tokens
                        </label>
                        <input
                          id="admin-bonus-tokens"
                          type="number"
                          min={1}
                          max={1000}
                          value={bonusTokens}
                          onChange={(e) => setBonusTokens(e.target.value)}
                          className="w-full px-3 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="admin-bonus-note"
                          className="block text-xs font-medium text-zinc-700 mb-1"
                        >
                          Occasion / Reason
                        </label>
                        <input
                          id="admin-bonus-note"
                          type="text"
                          value={bonusNote}
                          onChange={(e) => setBonusNote(e.target.value)}
                          className="w-full px-3 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={creditBusy || !selectedMember}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] disabled:opacity-60 text-xs font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
                        Award Bonus Tokens
                      </button>
                    </div>
                  </form>
                </div>

                {/* Official Cafe UPI Payment Settings */}
                <form
                  onSubmit={handleSaveUpiForm}
                  className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-zinc-200">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#523018]" aria-hidden="true" />
                      <h2 className="font-display text-xl font-semibold text-[#141413]">
                        Official Cafe UPI QR
                      </h2>
                    </div>
                    <span className="text-xs text-zinc-500">Order Step 03</span>
                  </div>

                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Configure The Tribe&apos;s verified UPI ID used to generate exact amount-encoded
                    payment QR codes for online and WhatsApp delivery orders.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="admin-upi-id"
                        className="block text-xs font-semibold text-[#141413] mb-1"
                      >
                        Merchant UPI ID
                      </label>
                      <input
                        id="admin-upi-id"
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="merchant-upi@bank"
                        className="w-full px-3 py-2.5 min-h-[42px] text-xs font-mono bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-upi-payee"
                        className="block text-xs font-semibold text-[#141413] mb-1"
                      >
                        Payee Name
                      </label>
                      <input
                        id="admin-upi-payee"
                        type="text"
                        value={payeeName}
                        onChange={(e) => setPayeeName(e.target.value)}
                        placeholder={CAFE_INFO.name}
                        className="w-full px-3 py-2.5 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={savingUpi}
                      className="px-4 py-2 min-h-[40px] bg-[#141413] hover:bg-zinc-800 disabled:opacity-60 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                    >
                      {savingUpi ? 'Saving UPI...' : 'Save Payment QR Settings'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Quick Snapshots: Latest Orders & Latest Bookings */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200">
                    <h2 className="font-display text-lg font-semibold text-[#141413]">
                      Latest Online Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-[#523018] hover:underline cursor-pointer"
                    >
                      Manage All →
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-4">
                      No online orders recorded yet. Orders sent from the Order page appear here.
                    </p>
                  ) : (
                    <ul className="divide-y divide-zinc-100">
                      {orders.slice(0, 5).map((ord) => (
                        <li
                          key={ord.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[#141413] truncate">
                              <span className="font-mono text-[#523018] mr-1.5">
                                {ord.orderCode}
                              </span>
                              {ord.customerName}
                            </div>
                            <div className="text-zinc-500 truncate">
                              {ord.items.length} items · {ORDER_STATUS_LABELS[ord.status]}
                            </div>
                          </div>
                          <span className="font-mono font-semibold text-[#141413] tabular-nums shrink-0">
                            ₹{ord.billingTotal.toFixed(0)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200">
                    <h2 className="font-display text-lg font-semibold text-[#141413]">
                      Latest Table Reservations
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('reservations')}
                      className="text-xs font-semibold text-[#523018] hover:underline cursor-pointer"
                    >
                      Manage All →
                    </button>
                  </div>
                  {reservations.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-4">
                      No table bookings recorded yet. Guests reserving on the Reserve page appear
                      here.
                    </p>
                  ) : (
                    <ul className="divide-y divide-zinc-100">
                      {reservations.slice(0, 5).map((res) => (
                        <li
                          key={res.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[#141413] truncate">
                              <span className="font-mono text-[#523018] mr-1.5">
                                {res.confirmationCode}
                              </span>
                              {res.name}
                            </div>
                            <div className="text-zinc-500 truncate tabular-nums">
                              {res.date} at {res.timeSlot} · {res.partySize} Guests · {res.seating}
                            </div>
                          </div>
                          <span className="text-zinc-600 font-medium shrink-0">
                            {RESERVATION_STATUS_LABELS[res.status]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#141413]">
                    Online &amp; WhatsApp Orders
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Track incoming Bardhaman delivery orders and update kitchen fulfillment status.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search
                    className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search code, name, phone..."
                    className="w-full pl-9 pr-3 py-2 min-h-[38px] text-xs bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(['all', 'pending', 'preparing', 'out_for_delivery', 'completed', 'cancelled'] as const).map(
                  (statusKey) => (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => setOrderStatusFilter(statusKey)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer ${
                        orderStatusFilter === statusKey
                          ? 'bg-[#523018] border-[#523018] text-white'
                          : 'bg-[#F8F8F6] border-zinc-200 text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {statusKey === 'all' ? 'All Orders' : ORDER_STATUS_LABELS[statusKey]}
                    </button>
                  )
                )}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500 border border-dashed border-zinc-200 rounded-lg">
                  No orders match this filter.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((ord) => {
                    const eligibleTokens = calculateTokensForBill(ord.billingTotal);
                    const matchedMember = ord.memberId
                      ? members.find((m) => m.memberId === ord.memberId)
                      : undefined;
                    const payLabel =
                      PAYMENT_OPTIONS.find((opt) => opt.id === ord.paymentMethod)?.label ||
                      ord.paymentMethod;

                    return (
                      <article
                        key={ord.id}
                        className="border border-zinc-200 rounded-lg p-4 sm:p-5 space-y-3 bg-[#F8F8F6]/50"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-semibold text-[#523018]">
                                {ord.orderCode}
                              </span>
                              <span className="text-sm font-semibold text-[#141413]">
                                {ord.customerName}
                              </span>
                              <span className="text-xs font-mono text-zinc-600 tabular-nums">
                                {ord.phone}
                              </span>
                            </div>
                            <div className="text-xs text-zinc-500 tabular-nums">
                              {formatDateTimeShort(ord.createdAtIso)} · {payLabel}
                              {ord.memberId ? ` · Pass ${ord.memberId}` : ''}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <span className="font-mono text-base font-semibold text-[#141413] tabular-nums mr-1">
                              ₹{ord.billingTotal.toFixed(2)}
                            </span>
                            <select
                              aria-label={`Order status for ${ord.orderCode}`}
                              value={ord.status}
                              onChange={(e) => {
                                void handleOrderStatusChange(
                                  ord.id,
                                  e.target.value as OrderStatus
                                );
                              }}
                              className="px-2.5 py-1.5 min-h-[36px] text-xs font-medium bg-white border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none cursor-pointer"
                            >
                              {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((key) => (
                                <option key={key} value={key}>
                                  {ORDER_STATUS_LABELS[key]}
                                </option>
                              ))}
                            </select>

                            {confirmDeleteOrderId === ord.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    void handleDeleteOrder(ord.id);
                                  }}
                                  className="px-2.5 py-1.5 min-h-[36px] bg-red-700 text-white text-xs font-medium rounded-md cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteOrderId(null)}
                                  className="px-2 py-1.5 min-h-[36px] border border-zinc-300 bg-white text-xs rounded-md cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Delete order ${ord.orderCode}`}
                                onClick={() => setConfirmDeleteOrderId(ord.id)}
                                className="p-2 min-h-[36px] border border-zinc-300 bg-white hover:border-red-600 text-zinc-600 hover:text-red-700 rounded-md cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="text-xs text-zinc-700">
                          <span className="font-semibold">Address:</span> {ord.address}
                          {ord.notes && (
                            <span className="block mt-1 text-zinc-600">
                              <span className="font-semibold">Note:</span> {ord.notes}
                            </span>
                          )}
                        </div>

                        <div className="pt-2 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div className="text-zinc-700">
                            {ord.items
                              .map(
                                (it) =>
                                  `${it.itemName}${it.variantLabel ? ` (${it.variantLabel})` : ''} ×${it.quantity}`
                              )
                              .join(' · ')}
                          </div>

                          {matchedMember && eligibleTokens > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setCreditBusy(true);
                                void onCreditBill(
                                  matchedMember.uid,
                                  ord.billingTotal,
                                  `Order ${ord.orderCode}`
                                )
                                  .then((tokens) => {
                                    setMembers((prev) =>
                                      prev.map((m) =>
                                        m.uid === matchedMember.uid
                                          ? {
                                              ...m,
                                              balance: m.balance + tokens,
                                              lifetimeEarned: m.lifetimeEarned + tokens,
                                            }
                                          : m
                                      )
                                    );
                                    setActionNotice(
                                      `Credited +${tokens} tokens to ${matchedMember.memberId} for ${ord.orderCode}.`
                                    );
                                  })
                                  .catch(() => setDataError('Failed to credit order tokens.'))
                                  .finally(() => setCreditBusy(false));
                              }}
                              disabled={creditBusy}
                              className="inline-flex items-center gap-1 font-semibold text-[#523018] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              Credit +{eligibleTokens} Tokens to {matchedMember.memberId}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* RESERVATIONS TAB */}
          {activeTab === 'reservations' && (
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#141413]">
                    Table Reservations
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Confirm booth and group table bookings at Sundaram Building.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search
                    className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={reservationSearch}
                    onChange={(e) => setReservationSearch(e.target.value)}
                    placeholder="Search code, guest, date..."
                    className="w-full pl-9 pr-3 py-2 min-h-[38px] text-xs bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(['all', 'pending', 'confirmed', 'seated', 'completed', 'cancelled'] as const).map(
                  (statusKey) => (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => setReservationStatusFilter(statusKey)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer ${
                        reservationStatusFilter === statusKey
                          ? 'bg-[#523018] border-[#523018] text-white'
                          : 'bg-[#F8F8F6] border-zinc-200 text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {statusKey === 'all'
                        ? 'All Bookings'
                        : RESERVATION_STATUS_LABELS[statusKey]}
                    </button>
                  )
                )}
              </div>

              {filteredReservations.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500 border border-dashed border-zinc-200 rounded-lg">
                  No table reservations match this filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 text-zinc-500">
                        <th className="py-2.5 pr-3 font-medium">Code</th>
                        <th className="py-2.5 px-3 font-medium">Guest</th>
                        <th className="py-2.5 px-3 font-medium">Schedule</th>
                        <th className="py-2.5 px-3 font-medium">Seating &amp; Party</th>
                        <th className="py-2.5 px-3 font-medium">Status</th>
                        <th className="py-2.5 pl-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredReservations.map((res) => (
                        <tr key={res.id} className="align-middle">
                          <td className="py-3 pr-3 font-mono font-semibold text-[#523018] whitespace-nowrap">
                            {res.confirmationCode}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-medium text-[#141413]">{res.name}</div>
                            <div className="text-zinc-500">{res.email}</div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap tabular-nums">
                            <div className="font-medium text-[#141413]">{res.date}</div>
                            <div className="text-zinc-500">{res.timeSlot}</div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="text-[#141413]">{res.seating}</div>
                            <div className="text-zinc-500 tabular-nums">
                              {res.partySize} {res.partySize === 1 ? 'Guest' : 'Guests'}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <select
                              aria-label={`Reservation status for ${res.confirmationCode}`}
                              value={res.status}
                              onChange={(e) => {
                                void handleReservationStatusChange(
                                  res.id,
                                  e.target.value as ReservationStatus
                                );
                              }}
                              className="px-2.5 py-1.5 min-h-[34px] text-xs font-medium bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none cursor-pointer"
                            >
                              {(Object.keys(RESERVATION_STATUS_LABELS) as ReservationStatus[]).map(
                                (key) => (
                                  <option key={key} value={key}>
                                    {RESERVATION_STATUS_LABELS[key]}
                                  </option>
                                )
                              )}
                            </select>
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            {confirmDeleteReservationId === res.id ? (
                              <span className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    void handleDeleteReservation(res.id);
                                  }}
                                  className="px-2 py-1 bg-red-700 text-white rounded-sm cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteReservationId(null)}
                                  className="px-2 py-1 border border-zinc-300 bg-white rounded-sm cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Delete reservation ${res.confirmationCode}`}
                                onClick={() => setConfirmDeleteReservationId(res.id)}
                                className="p-1.5 border border-zinc-300 bg-white hover:border-red-600 text-zinc-600 hover:text-red-700 rounded-md cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* MENU & STOCK TAB */}
          {activeTab === 'menu' && (
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#141413]">
                    Live Menu Availability &amp; Pricing
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Toggle dishes Out of Stock or update prices live across both Menu and Order Online.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-1 p-1 bg-[#EFEFEA] rounded-md">
                    <button
                      type="button"
                      onClick={() => setMenuTabKind('food')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer ${
                        menuTabKind === 'food'
                          ? 'bg-[#523018] text-white'
                          : 'text-zinc-700 hover:text-[#141413]'
                      }`}
                    >
                      Food &amp; Dining
                    </button>
                    <button
                      type="button"
                      onClick={() => setMenuTabKind('beverages')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer ${
                        menuTabKind === 'beverages'
                          ? 'bg-[#523018] text-white'
                          : 'text-zinc-700 hover:text-[#141413]'
                      }`}
                    >
                      Beverages
                    </button>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer px-2">
                    <input
                      type="checkbox"
                      checked={showUnavailableOnly}
                      onChange={(e) => setShowUnavailableOnly(e.target.checked)}
                      className="w-3.5 h-3.5 accent-[#523018]"
                    />
                    <span>Out of Stock only</span>
                  </label>

                  <div className="relative w-full sm:w-56">
                    <Search
                      className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={menuSearch}
                      onChange={(e) => setMenuSearch(e.target.value)}
                      placeholder="Filter dish or section..."
                      className="w-full pl-9 pr-3 py-2 min-h-[38px] text-xs bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {filteredMenuItems.length === 0 ? (
                <div className="py-10 text-center text-sm text-zinc-500 border border-dashed border-zinc-200 rounded-lg">
                  No menu items match your filter.
                </div>
              ) : (
                <div className="divide-y divide-zinc-100">
                  {filteredMenuItems.map((item) => {
                    const override = menuOverrides[item.id];
                    const isAvailable = override?.available !== false;
                    const isEditing = editingPriceItemId === item.id;
                    const isBusy = savingItemId === item.id;

                    return (
                      <div key={item.id} className="py-3.5 space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <DietaryMark type={item.dietary} />
                              <span
                                className={`text-sm font-medium ${
                                  isAvailable ? 'text-[#141413]' : 'line-through text-zinc-500'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="text-xs text-zinc-500">· {item.groupTitle}</span>
                            </div>
                            <div className="text-xs text-zinc-600 tabular-nums">
                              {item.variants
                                .map((v) => {
                                  const livePrice = override?.variantPrices?.[v.key] ?? v.price;
                                  return `${v.label}: ₹${livePrice}`;
                                })
                                .join(' · ')}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                void handleToggleStock(item.id);
                              }}
                              className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                                isAvailable
                                  ? 'bg-white border-zinc-300 text-[#141413] hover:border-[#523018]'
                                  : 'bg-red-50 border-red-300 text-red-700 hover:bg-red-100'
                              }`}
                            >
                              {isAvailable ? 'In Stock (Mark Sold Out)' : 'Out of Stock (Restore)'}
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                if (isEditing) {
                                  setEditingPriceItemId(null);
                                } else {
                                  const drafts: Record<string, string> = {};
                                  for (const v of item.variants) {
                                    drafts[v.key] = String(
                                      override?.variantPrices?.[v.key] ?? v.price
                                    );
                                  }
                                  setPriceDrafts(drafts);
                                  setEditingPriceItemId(item.id);
                                }
                              }}
                              className="px-3 py-1.5 min-h-[34px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md cursor-pointer"
                            >
                              {isEditing ? 'Cancel Edit' : 'Edit Price'}
                            </button>

                            {override && (
                              <button
                                type="button"
                                disabled={isBusy}
                                title="Reset to menu default"
                                onClick={() => {
                                  void handleResetMenuOverride(item.id);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] border border-zinc-200 bg-[#F8F8F6] hover:border-zinc-400 text-xs text-zinc-700 rounded-md cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                                Reset
                              </button>
                            )}
                          </div>
                        </div>

                        {isEditing && (
                          <div className="bg-[#F8F8F6] border border-zinc-200 rounded-lg p-3.5 flex flex-wrap items-end gap-3">
                            {item.variants.map((v) => (
                              <div key={v.key}>
                                <label
                                  htmlFor={`price-${v.key}`}
                                  className="block text-[11px] font-medium text-zinc-600 mb-1"
                                >
                                  {v.label} (₹)
                                </label>
                                <input
                                  id={`price-${v.key}`}
                                  type="number"
                                  min={1}
                                  value={priceDrafts[v.key] ?? ''}
                                  onChange={(e) =>
                                    setPriceDrafts((prev) => ({
                                      ...prev,
                                      [v.key]: e.target.value,
                                    }))
                                  }
                                  className="w-28 px-2.5 py-1.5 text-xs font-mono bg-white border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
                                />
                              </div>
                            ))}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                void handleSaveItemPrices(item.id);
                              }}
                              className="inline-flex items-center gap-1 px-3.5 py-1.5 min-h-[34px] bg-[#523018] hover:bg-[#3F2412] text-white text-xs font-medium rounded-md cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Save Live Price
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* REVIEWS MODERATION TAB */}
          {activeTab === 'reviews' && (
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="pb-4 border-b border-zinc-200">
                <h2 className="font-display text-xl font-semibold text-[#141413]">
                  Visitor Feedback Moderation
                </h2>
                <p className="text-xs text-zinc-500">
                  Manage live guest reviews submitted from the website. Removing a review hides it
                  immediately from the home page.
                </p>
              </div>

              {liveFeedback.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500 border border-dashed border-zinc-200 rounded-lg">
                  No visitor-submitted reviews in Firestore yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {liveFeedback.map((fb) => (
                    <article
                      key={fb.id}
                      className="border border-zinc-200 rounded-lg p-4 space-y-2.5 bg-[#F8F8F6]/50"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-[#141413]">
                              {fb.guestName}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-mono text-[#523018]">
                              <Star className="w-3.5 h-3.5 fill-[#523018]" aria-hidden="true" />
                              {fb.rating}/5
                            </span>
                            <span className="text-xs text-zinc-500">· {fb.categoryLabel}</span>
                          </div>
                          <div className="text-xs text-zinc-500">
                            {fb.guestContext} · Ordered {fb.orderedItem} · {fb.visitDate}
                          </div>
                        </div>

                        {confirmDeleteFeedbackId === fb.id ? (
                          <div className="inline-flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                void handleDeleteReview(fb.id);
                              }}
                              className="px-3 py-1.5 bg-red-700 text-white text-xs font-medium rounded-md cursor-pointer"
                            >
                              Confirm Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteFeedbackId(null)}
                              className="px-2.5 py-1.5 border border-zinc-300 bg-white text-xs rounded-md cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteFeedbackId(fb.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-300 bg-white hover:border-red-600 text-xs font-medium text-zinc-700 hover:text-red-700 rounded-md cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-zinc-700 leading-relaxed">“{fb.quote}”</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MEMBERS & STAFF ACCESS TAB */}
          {activeTab === 'members' && (
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#141413]">
                    Tribe Members &amp; Counter Staff Roles
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Browse all digital Tribe Passes, select a member to credit tokens, or grant staff
                    access. New staff appear here after signing in once with Gmail on Rewards.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search
                    className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Search Pass ID, name, email..."
                    className="w-full pl-9 pr-3 py-2 min-h-[38px] text-xs bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                  />
                </div>
              </div>

              {filteredMembers.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500 border border-dashed border-zinc-200 rounded-lg">
                  No Tribe members match this search.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 text-zinc-500">
                        <th className="py-2.5 pr-3 font-medium">Pass ID</th>
                        <th className="py-2.5 px-3 font-medium">Member</th>
                        <th className="py-2.5 px-3 font-medium text-right">Balance</th>
                        <th className="py-2.5 px-3 font-medium text-right">Lifetime</th>
                        <th className="py-2.5 px-3 font-medium">Role</th>
                        <th className="py-2.5 pl-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredMembers.map((m) => {
                        const isPrimary = m.email.toLowerCase() === PRIMARY_ADMIN_EMAIL;
                        const isStaffAdmin = isPrimary || adminUidSet.has(m.uid);
                        return (
                          <tr key={m.uid} className="align-middle">
                            <td className="py-3 pr-3 font-mono font-semibold text-[#523018] whitespace-nowrap">
                              {m.memberId}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-medium text-[#141413]">{m.displayName}</div>
                              <div className="text-zinc-500">{m.email}</div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-semibold text-[#141413] tabular-nums whitespace-nowrap">
                              {m.balance}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-zinc-600 tabular-nums whitespace-nowrap">
                              {m.lifetimeEarned}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              {isPrimary ? (
                                <span className="inline-flex items-center gap-1 font-medium text-[#523018]">
                                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                  Primary Owner
                                </span>
                              ) : isStaffAdmin ? (
                                <span className="inline-flex items-center gap-1 font-medium text-[#141413]">
                                  <ChefHat className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
                                  Counter Staff Admin
                                </span>
                              ) : (
                                <span className="text-zinc-500">Member</span>
                              )}
                            </td>
                            <td className="py-3 pl-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedMemberUid(m.uid);
                                    setActiveTab('overview');
                                    setActionNotice(`Selected ${m.displayName} for token credit.`);
                                  }}
                                  className="px-2.5 py-1.5 border border-zinc-300 bg-white hover:border-[#523018] text-xs font-medium text-[#141413] rounded-md cursor-pointer"
                                >
                                  Credit Tokens
                                </button>
                                {!isPrimary && (
                                  <button
                                    type="button"
                                    disabled={staffBusyUid === m.uid}
                                    onClick={() => {
                                      void handleToggleStaffAdmin(m);
                                    }}
                                    className={`px-2.5 py-1.5 border text-xs font-medium rounded-md cursor-pointer disabled:opacity-60 ${
                                      isStaffAdmin
                                        ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                                        : 'border-zinc-300 bg-white text-[#141413] hover:border-[#141413]'
                                    }`}
                                  >
                                    {staffBusyUid === m.uid
                                      ? 'Updating...'
                                      : isStaffAdmin
                                        ? 'Revoke Staff'
                                        : 'Make Staff Admin'}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
