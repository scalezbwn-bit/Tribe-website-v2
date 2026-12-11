import { initializeApp } from 'firebase/app';
import {
  AuthProvider,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  linkWithPopup,
  linkWithRedirect,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { calculateTokensForBill } from './data/tribeData';
import {
  AdminStaffUser,
  CartEntry,
  CustomerTestimonial,
  MemberPass,
  MenuOverrideEntry,
  OnlineOrderRecord,
  OrderStatus,
  ReservationStatus,
  TableReservationRecord,
  TokenTransaction,
  UpiSettings,
} from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Validate connection to Firestore on startup
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return new Date().toISOString();
}

export function generateTribeMemberId(displayName: string, uid: string): string {
  const namePart = displayName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4)
    .padEnd(4, 'T');
  const uidPart = uid
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(-4)
    .padStart(4, '0');
  return `TRB-7131-${namePart}${uidPart}`;
}

export function mapMemberPassDoc(data: Record<string, unknown>, docId: string): MemberPass {
  return {
    uid: typeof data.uid === 'string' ? data.uid : docId,
    memberId: typeof data.memberId === 'string' ? data.memberId : `TRB-7131-${docId.slice(0, 6).toUpperCase()}`,
    displayName: typeof data.displayName === 'string' ? data.displayName : 'Tribe Member',
    email: typeof data.email === 'string' ? data.email : '',
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
    phone: typeof data.phone === 'string' ? data.phone : '',
    balance: typeof data.balance === 'number' ? data.balance : 0,
    lifetimeEarned: typeof data.lifetimeEarned === 'number' ? data.lifetimeEarned : 0,
    lifetimeRedeemed: typeof data.lifetimeRedeemed === 'number' ? data.lifetimeRedeemed : 0,
    createdAtIso: timestampToIso(data.createdAt),
  };
}

export function mapTransactionDoc(data: Record<string, unknown>, docId: string): TokenTransaction {
  const rawCategory = data.category;
  const category: TokenTransaction['category'] =
    rawCategory === 'welcome' ||
    rawCategory === 'dining' ||
    rawCategory === 'bonus' ||
    rawCategory === 'redeem'
      ? rawCategory
      : 'dining';

  return {
    id: docId,
    tokens: typeof data.tokens === 'number' ? data.tokens : 0,
    title: typeof data.title === 'string' ? data.title : 'TR!BE Token Entry',
    category,
    reference: typeof data.reference === 'string' ? data.reference : 'TRB-TX',
    billAmount: typeof data.billAmount === 'number' ? data.billAmount : undefined,
    createdAtIso: timestampToIso(data.createdAt),
  };
}

const PENDING_REDIRECT_EMAIL_KEY = 'tribe_pending_redirect_email_v1';

function isMobileInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Instagram|FBAN|FBAV|Line\/|MicroMessenger|Snapchat|Twitter|LinkedInApp|; wv\)/i.test(ua);
}

function shouldFallbackToRedirect(err: unknown): boolean {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  return code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment';
}

function markPendingRedirectEmail() {
  try {
    sessionStorage.setItem(PENDING_REDIRECT_EMAIL_KEY, '1');
  } catch {
    // Ignore storage denial
  }
}

export function consumePendingRedirectEmailFlag(): boolean {
  try {
    const has = sessionStorage.getItem(PENDING_REDIRECT_EMAIL_KEY) === '1';
    if (has) {
      sessionStorage.removeItem(PENDING_REDIRECT_EMAIL_KEY);
    }
    return has;
  } catch {
    return false;
  }
}

function buildGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

async function signInWithPopupOrRedirect(provider: AuthProvider): Promise<User | null> {
  if (isMobileInAppBrowser()) {
    markPendingRedirectEmail();
    await signInWithRedirect(auth, provider);
    return null;
  }

  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (err) {
    if (shouldFallbackToRedirect(err)) {
      markPendingRedirectEmail();
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function signInWithGoogle(): Promise<User | null> {
  return signInWithPopupOrRedirect(buildGoogleProvider());
}

async function linkWithPopupOrRedirect(provider: AuthProvider): Promise<string[] | null> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in to your Tribe Pass before linking another account.');
  }

  if (isMobileInAppBrowser()) {
    await linkWithRedirect(user, provider);
    return null;
  }

  try {
    const result = await linkWithPopup(user, provider);
    return result.user.providerData.map((p) => p.providerId);
  } catch (err) {
    if (shouldFallbackToRedirect(err)) {
      await linkWithRedirect(user, provider);
      return null;
    }
    throw err;
  }
}

export async function linkGoogleAccount(): Promise<string[] | null> {
  return linkWithPopupOrRedirect(buildGoogleProvider());
}

export async function resolveAuthRedirectResult(): Promise<User | null> {
  const result = await getRedirectResult(auth);
  return result?.user ?? null;
}

export async function signOutMember(): Promise<void> {
  await signOut(auth);
}

export async function ensureMemberPassForUser(user: User): Promise<MemberPass> {
  const memberPath = `members/${user.uid}`;
  const memberRef = doc(db, 'members', user.uid);

  let existingSnap;
  try {
    existingSnap = await getDoc(memberRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, memberPath);
  }

  if (existingSnap.exists()) {
    return mapMemberPassDoc(existingSnap.data() as Record<string, unknown>, existingSnap.id);
  }

  const email = (user.email || '').trim().slice(0, 160);
  if (!email) {
    throw new Error('Your account must include a verified email address to activate a Tribe Pass.');
  }
  const fallbackName = email.split('@')[0] || 'Tribe Member';
  const displayName = (user.displayName || fallbackName).trim().slice(0, 80) || 'Tribe Member';
  const photoURL = (user.photoURL || '').trim().slice(0, 500);
  const memberId = generateTribeMemberId(displayName, user.uid);

  const welcomeTxRef = doc(db, 'members', user.uid, 'transactions', 'welcome');
  const batch = writeBatch(db);

  batch.set(memberRef, {
    uid: user.uid,
    memberId,
    displayName,
    email,
    photoURL,
    phone: '',
    balance: 10,
    lifetimeEarned: 10,
    lifetimeRedeemed: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(welcomeTxRef, {
    ownerUid: user.uid,
    tokens: 10,
    title: 'Tribe Pass Welcome Bonus',
    category: 'welcome',
    reference: 'WELCOME-10',
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, memberPath);
  }

  return {
    uid: user.uid,
    memberId,
    displayName,
    email,
    photoURL: photoURL || undefined,
    phone: '',
    balance: 10,
    lifetimeEarned: 10,
    lifetimeRedeemed: 0,
    createdAtIso: new Date().toISOString(),
  };
}

export async function updateMemberProfileInFirestore(
  uid: string,
  displayName: string,
  phone: string
): Promise<void> {
  const cleanName = displayName.trim().slice(0, 80);
  const cleanPhone = phone.trim().slice(0, 24);
  if (cleanName.length < 1) {
    throw new Error('Display name is required.');
  }

  const path = `members/${uid}`;
  try {
    await updateDoc(doc(db, 'members', uid), {
      displayName: cleanName,
      phone: cleanPhone,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function checkUserIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === 'scalez.bwn@gmail.com') return true;
  try {
    const snap = await getDocFromServer(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    // Non-admins reading their own missing admin doc may be allowed; any error defaults safely to false
    return false;
  }
}

export async function lookupMemberPassForAdmin(searchInput: string): Promise<MemberPass | null> {
  const trimmed = searchInput.trim();
  if (!trimmed) return null;

  const isEmail = trimmed.includes('@');
  const membersCol = collection(db, 'members');
  const q = isEmail
    ? query(membersCol, where('email', '==', trimmed), limit(1))
    : query(membersCol, where('memberId', '==', trimmed.toUpperCase()), limit(1));

  try {
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const first = snap.docs[0];
    return mapMemberPassDoc(first.data() as Record<string, unknown>, first.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'members');
  }
}

export async function creditMemberBillInFirestore(
  targetUid: string,
  billAmount: number,
  note: string
): Promise<number> {
  const cleanBill = Math.round(billAmount);
  const tokens = calculateTokensForBill(cleanBill);
  if (tokens <= 0 || cleanBill < 500) {
    throw new Error(
      'Bills must be ₹500 or above to earn 20 TR!BE Tokens (20 tokens per ₹500 spent).'
    );
  }

  const memberPath = `members/${targetUid}`;
  const txId = `tx-${Date.now()}`;
  const txRef = doc(db, 'members', targetUid, 'transactions', txId);
  const memberRef = doc(db, 'members', targetUid);

  const batch = writeBatch(db);
  batch.update(memberRef, {
    balance: increment(tokens),
    lifetimeEarned: increment(tokens),
    updatedAt: serverTimestamp(),
  });
  batch.set(txRef, {
    ownerUid: targetUid,
    tokens,
    title: note.trim().slice(0, 140) || 'Counter Dining Bill',
    category: 'dining',
    reference: `BILL-${Math.floor(100 + Math.random() * 900)}`,
    billAmount: cleanBill,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, memberPath);
  }
  return tokens;
}

export async function awardMemberBonusInFirestore(
  targetUid: string,
  tokens: number,
  note: string
): Promise<void> {
  const cleanTokens = Math.round(tokens);
  if (cleanTokens < 1 || cleanTokens > 100000) {
    throw new Error('Enter a valid bonus token count.');
  }

  const memberPath = `members/${targetUid}`;
  const txId = `tx-${Date.now()}`;
  const txRef = doc(db, 'members', targetUid, 'transactions', txId);
  const memberRef = doc(db, 'members', targetUid);

  const batch = writeBatch(db);
  batch.update(memberRef, {
    balance: increment(cleanTokens),
    lifetimeEarned: increment(cleanTokens),
    updatedAt: serverTimestamp(),
  });
  batch.set(txRef, {
    ownerUid: targetUid,
    tokens: cleanTokens,
    title: note.trim().slice(0, 140) || 'Counter Bonus',
    category: 'bonus',
    reference: 'STAFF-BONUS',
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, memberPath);
  }
}

const CATEGORY_LABELS: Record<'dining' | 'beverages' | 'ambience', string> = {
  dining: 'Food & Kitchen',
  beverages: 'Coffee & Bar',
  ambience: 'Lounge & Vibe',
};

export async function fetchCustomerFeedbackFromFirestore(): Promise<CustomerTestimonial[]> {
  const feedbackPath = 'feedback';
  try {
    const q = query(
      collection(db, 'feedback'),
      where('tokensAwarded', '==', 5),
      limit(15)
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const rawCategory = data.category;
      const category: CustomerTestimonial['category'] =
        rawCategory === 'dining' || rawCategory === 'beverages' || rawCategory === 'ambience'
          ? rawCategory
          : 'dining';
      const createdAtMs =
        data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
      return {
        createdAtMs,
        testimonial: {
          id: docSnap.id,
          guestName: typeof data.guestName === 'string' ? data.guestName : 'Tribe Guest',
          guestContext:
            typeof data.guestContext === 'string'
              ? data.guestContext
              : 'Sundaram Building Visitor',
          rating: typeof data.rating === 'number' ? data.rating : 5,
          visitDate: typeof data.visitDate === 'string' ? data.visitDate : 'Recent Visit',
          orderedItem:
            typeof data.orderedItem === 'string' ? data.orderedItem : 'Cafe Dining',
          category,
          categoryLabel:
            typeof data.categoryLabel === 'string'
              ? data.categoryLabel
              : CATEGORY_LABELS[category],
          quote: typeof data.quote === 'string' ? data.quote : '',
        } satisfies CustomerTestimonial,
      };
    });
    rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return rows.map((r) => r.testimonial);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, feedbackPath);
  }
}

export async function submitCustomerFeedbackInFirestore(params: {
  memberPass: MemberPass;
  guestContext: string;
  category: 'dining' | 'beverages' | 'ambience';
  orderedItem: string;
  rating: number;
  quote: string;
}): Promise<CustomerTestimonial> {
  const user = auth.currentUser;
  if (!user || user.uid !== params.memberPass.uid) {
    throw new Error('Please sign in with your Gmail (Google) account to submit feedback.');
  }

  const cleanQuote = params.quote.trim().slice(0, 500);
  if (cleanQuote.length < 10) {
    throw new Error('Please share at least 10 characters in your visit feedback.');
  }

  const cleanGuestName = params.memberPass.displayName.trim().slice(0, 80) || 'Tribe Member';
  const cleanContext =
    params.guestContext.trim().slice(0, 80) || 'Sundaram Building · Tribe Member';
  const cleanItem = params.orderedItem.trim().slice(0, 100) || 'Dine-In Experience';
  const cleanRating = Math.min(5, Math.max(1, Math.round(params.rating)));
  const categoryLabel = CATEGORY_LABELS[params.category];
  const visitDate = new Date().toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const feedbackId = `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const feedbackRef = doc(db, 'feedback', feedbackId);
  const memberRef = doc(db, 'members', user.uid);
  const txRef = doc(db, 'members', user.uid, 'transactions', feedbackId);

  const batch = writeBatch(db);
  batch.set(feedbackRef, {
    uid: user.uid,
    guestName: cleanGuestName,
    guestContext: cleanContext,
    category: params.category,
    categoryLabel,
    orderedItem: cleanItem,
    rating: cleanRating,
    quote: cleanQuote,
    visitDate,
    tokensAwarded: 5,
    createdAt: serverTimestamp(),
  });
  batch.update(memberRef, {
    balance: increment(5),
    lifetimeEarned: increment(5),
    lastFeedbackId: feedbackId,
    updatedAt: serverTimestamp(),
  });
  batch.set(txRef, {
    ownerUid: user.uid,
    tokens: 5,
    title: `Visit Feedback (${cleanRating}/5★) — ${categoryLabel}`,
    category: 'bonus',
    reference: 'FEEDBACK-5',
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `feedback/${feedbackId}`);
  }

  return {
    id: feedbackId,
    guestName: cleanGuestName,
    guestContext: cleanContext,
    rating: cleanRating,
    visitDate,
    orderedItem: cleanItem,
    category: params.category,
    categoryLabel,
    quote: cleanQuote,
  };
}

export async function fetchUpiSettingsFromFirestore(): Promise<UpiSettings | null> {
  const path = 'settings/upi';
  try {
    const snap = await getDoc(doc(db, 'settings', 'upi'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    if (typeof data.upiId !== 'string' || typeof data.payeeName !== 'string') return null;
    return {
      upiId: data.upiId,
      payeeName: data.payeeName,
      updatedAtIso: timestampToIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUpiSettingsInFirestore(
  upiId: string,
  payeeName: string
): Promise<UpiSettings> {
  const cleanUpi = upiId.trim().slice(0, 100);
  const cleanPayee = (payeeName.trim() || 'The Tribe').slice(0, 80);
  const path = 'settings/upi';
  try {
    await setDoc(doc(db, 'settings', 'upi'), {
      upiId: cleanUpi,
      payeeName: cleanPayee,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return {
    upiId: cleanUpi,
    payeeName: cleanPayee,
    updatedAtIso: new Date().toISOString(),
  };
}

// ==========================================
// Online Orders (Guest Submit + Admin Track)
// ==========================================

export async function createOnlineOrderInFirestore(params: {
  customerName: string;
  phone: string;
  address: string;
  notes: string;
  memberId?: string | null;
  items: CartEntry[];
  subtotal: number;
  gstAmount: number;
  billingTotal: number;
  paymentMethod: 'upi-qr' | 'upi-doorstep' | 'cod';
}): Promise<OnlineOrderRecord> {
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const orderCode = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
  const cleanName = params.customerName.trim().slice(0, 80);
  const cleanPhone = params.phone.trim().slice(0, 24);
  const cleanAddress = params.address.trim().slice(0, 300);
  const cleanNotes = params.notes.trim().slice(0, 300);
  const cleanMemberId = params.memberId ? params.memberId.trim().slice(0, 24) : '';
  const memberUid = auth.currentUser?.uid || '';

  const safeItems = params.items.slice(0, 50).map((entry) => ({
    variantKey: entry.variantKey.slice(0, 140),
    itemId: entry.itemId.slice(0, 128),
    itemName: entry.itemName.slice(0, 120),
    variantLabel: entry.variantLabel.slice(0, 60),
    unitPrice: Number(entry.unitPrice) || 0,
    quantity: Math.max(1, Math.round(entry.quantity || 1)),
  }));

  const path = `orders/${orderId}`;
  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderCode,
      customerName: cleanName,
      phone: cleanPhone,
      address: cleanAddress,
      notes: cleanNotes,
      memberId: cleanMemberId,
      memberUid,
      items: safeItems,
      subtotal: Number(params.subtotal.toFixed(2)),
      gstAmount: Number(params.gstAmount.toFixed(2)),
      billingTotal: Number(params.billingTotal.toFixed(2)),
      paymentMethod: params.paymentMethod,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const nowIso = new Date().toISOString();
  return {
    id: orderId,
    orderCode,
    customerName: cleanName,
    phone: cleanPhone,
    address: cleanAddress,
    notes: cleanNotes,
    memberId: cleanMemberId || undefined,
    memberUid: memberUid || undefined,
    items: safeItems,
    subtotal: Number(params.subtotal.toFixed(2)),
    gstAmount: Number(params.gstAmount.toFixed(2)),
    billingTotal: Number(params.billingTotal.toFixed(2)),
    paymentMethod: params.paymentMethod,
    status: 'pending',
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };
}

export async function fetchOnlineOrdersForAdmin(): Promise<OnlineOrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), limit(120));
    const snap = await getDocs(q);
    const list = snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const rawStatus = data.status;
      const status: OrderStatus =
        rawStatus === 'pending' ||
        rawStatus === 'preparing' ||
        rawStatus === 'out_for_delivery' ||
        rawStatus === 'completed' ||
        rawStatus === 'cancelled'
          ? rawStatus
          : 'pending';
      const rawPay = data.paymentMethod;
      const paymentMethod: OnlineOrderRecord['paymentMethod'] =
        rawPay === 'upi-qr' || rawPay === 'upi-doorstep' || rawPay === 'cod'
          ? rawPay
          : 'upi-qr';
      const createdAtMs =
        data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
      const rawItems = Array.isArray(data.items) ? data.items : [];
      const items: CartEntry[] = rawItems.map((entry) => {
        const obj = (entry || {}) as Record<string, unknown>;
        return {
          variantKey: typeof obj.variantKey === 'string' ? obj.variantKey : '',
          itemId: typeof obj.itemId === 'string' ? obj.itemId : '',
          itemName: typeof obj.itemName === 'string' ? obj.itemName : 'Menu Item',
          variantLabel: typeof obj.variantLabel === 'string' ? obj.variantLabel : '',
          unitPrice: typeof obj.unitPrice === 'number' ? obj.unitPrice : 0,
          quantity: typeof obj.quantity === 'number' ? obj.quantity : 1,
        };
      });

      return {
        createdAtMs,
        record: {
          id: docSnap.id,
          orderCode: typeof data.orderCode === 'string' ? data.orderCode : docSnap.id,
          customerName: typeof data.customerName === 'string' ? data.customerName : 'Guest',
          phone: typeof data.phone === 'string' ? data.phone : '',
          address: typeof data.address === 'string' ? data.address : '',
          notes: typeof data.notes === 'string' ? data.notes : '',
          memberId: typeof data.memberId === 'string' && data.memberId ? data.memberId : undefined,
          memberUid:
            typeof data.memberUid === 'string' && data.memberUid ? data.memberUid : undefined,
          items,
          subtotal: typeof data.subtotal === 'number' ? data.subtotal : 0,
          gstAmount: typeof data.gstAmount === 'number' ? data.gstAmount : 0,
          billingTotal: typeof data.billingTotal === 'number' ? data.billingTotal : 0,
          paymentMethod,
          status,
          createdAtIso: timestampToIso(data.createdAt),
          updatedAtIso: timestampToIso(data.updatedAt),
        } satisfies OnlineOrderRecord,
      };
    });
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return list.map((item) => item.record);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOnlineOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOnlineOrderInFirestore(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Table Reservations (Guest Submit + Admin)
// ==========================================

export async function createReservationInFirestore(params: {
  confirmationCode: string;
  name: string;
  email: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seating: string;
  memberId?: string | null;
}): Promise<TableReservationRecord> {
  const reservationId = `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const cleanCode = params.confirmationCode.trim().slice(0, 24);
  const cleanName = params.name.trim().slice(0, 80);
  const cleanEmail = params.email.trim().slice(0, 160);
  const cleanDate = params.date.trim().slice(0, 20);
  const cleanSlot = params.timeSlot.trim().slice(0, 20);
  const cleanParty = Math.min(20, Math.max(1, Math.round(params.partySize || 1)));
  const cleanSeating = params.seating.trim().slice(0, 60);
  const cleanMemberId = params.memberId ? params.memberId.trim().slice(0, 24) : '';
  const memberUid = auth.currentUser?.uid || '';

  const path = `reservations/${reservationId}`;
  try {
    await setDoc(doc(db, 'reservations', reservationId), {
      confirmationCode: cleanCode,
      name: cleanName,
      email: cleanEmail,
      date: cleanDate,
      timeSlot: cleanSlot,
      partySize: cleanParty,
      seating: cleanSeating,
      memberId: cleanMemberId,
      memberUid,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const nowIso = new Date().toISOString();
  return {
    id: reservationId,
    confirmationCode: cleanCode,
    name: cleanName,
    email: cleanEmail,
    date: cleanDate,
    timeSlot: cleanSlot,
    partySize: cleanParty,
    seating: cleanSeating,
    memberId: cleanMemberId || undefined,
    memberUid: memberUid || undefined,
    status: 'pending',
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };
}

export async function fetchReservationsForAdmin(): Promise<TableReservationRecord[]> {
  const path = 'reservations';
  try {
    const q = query(collection(db, 'reservations'), limit(120));
    const snap = await getDocs(q);
    const list = snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const rawStatus = data.status;
      const status: ReservationStatus =
        rawStatus === 'pending' ||
        rawStatus === 'confirmed' ||
        rawStatus === 'seated' ||
        rawStatus === 'completed' ||
        rawStatus === 'cancelled'
          ? rawStatus
          : 'pending';
      const createdAtMs =
        data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
      return {
        createdAtMs,
        record: {
          id: docSnap.id,
          confirmationCode:
            typeof data.confirmationCode === 'string' ? data.confirmationCode : docSnap.id,
          name: typeof data.name === 'string' ? data.name : 'Guest',
          email: typeof data.email === 'string' ? data.email : '',
          date: typeof data.date === 'string' ? data.date : '',
          timeSlot: typeof data.timeSlot === 'string' ? data.timeSlot : '',
          partySize: typeof data.partySize === 'number' ? data.partySize : 2,
          seating: typeof data.seating === 'string' ? data.seating : 'Cushioned Booth',
          memberId: typeof data.memberId === 'string' && data.memberId ? data.memberId : undefined,
          memberUid:
            typeof data.memberUid === 'string' && data.memberUid ? data.memberUid : undefined,
          status,
          createdAtIso: timestampToIso(data.createdAt),
          updatedAtIso: timestampToIso(data.updatedAt),
        } satisfies TableReservationRecord,
      };
    });
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return list.map((item) => item.record);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateReservationStatusInFirestore(
  reservationId: string,
  status: ReservationStatus
): Promise<void> {
  const path = `reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'reservations', reservationId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReservationInFirestore(reservationId: string): Promise<void> {
  const path = `reservations/${reservationId}`;
  try {
    await deleteDoc(doc(db, 'reservations', reservationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Live Menu Stock & Price Overrides
// ==========================================

export async function fetchMenuOverridesFromFirestore(): Promise<Record<string, MenuOverrideEntry>> {
  const path = 'menuOverrides';
  try {
    const q = query(
      collection(db, 'menuOverrides'),
      where('isActiveOverride', '==', true),
      limit(200)
    );
    const snap = await getDocs(q);
    const result: Record<string, MenuOverrideEntry> = {};
    for (const docSnap of snap.docs) {
      const data = docSnap.data() as Record<string, unknown>;
      const rawVariants =
        data.variantPrices && typeof data.variantPrices === 'object'
          ? (data.variantPrices as Record<string, unknown>)
          : undefined;
      const variantPrices: Record<string, number> | undefined = rawVariants
        ? Object.fromEntries(
            Object.entries(rawVariants).filter(
              (entry): entry is [string, number] =>
                typeof entry[1] === 'number' && Number.isFinite(entry[1])
            )
          )
        : undefined;

      result[docSnap.id] = {
        itemId: typeof data.itemId === 'string' ? data.itemId : docSnap.id,
        available: typeof data.available === 'boolean' ? data.available : true,
        customPriceText:
          typeof data.customPriceText === 'string' && data.customPriceText
            ? data.customPriceText
            : undefined,
        variantPrices: variantPrices && Object.keys(variantPrices).length > 0 ? variantPrices : undefined,
        updatedAtIso: timestampToIso(data.updatedAt),
      };
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertMenuOverrideInFirestore(params: {
  itemId: string;
  available: boolean;
  customPriceText?: string;
  variantPrices?: Record<string, number>;
}): Promise<MenuOverrideEntry> {
  const path = `menuOverrides/${params.itemId}`;
  const payload: Record<string, unknown> = {
    itemId: params.itemId,
    isActiveOverride: true,
    available: params.available,
    updatedAt: serverTimestamp(),
  };
  const cleanPriceText = params.customPriceText?.trim().slice(0, 40) || '';
  if (cleanPriceText) {
    payload.customPriceText = cleanPriceText;
  }
  if (params.variantPrices && Object.keys(params.variantPrices).length > 0) {
    payload.variantPrices = params.variantPrices;
  }

  try {
    await setDoc(doc(db, 'menuOverrides', params.itemId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return {
    itemId: params.itemId,
    available: params.available,
    customPriceText: cleanPriceText || undefined,
    variantPrices:
      params.variantPrices && Object.keys(params.variantPrices).length > 0
        ? params.variantPrices
        : undefined,
    updatedAtIso: new Date().toISOString(),
  };
}

export async function deleteMenuOverrideInFirestore(itemId: string): Promise<void> {
  const path = `menuOverrides/${itemId}`;
  try {
    await deleteDoc(doc(db, 'menuOverrides', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Admin Review Moderation, Members & Staff
// ==========================================

export async function deleteCustomerFeedbackInFirestore(feedbackId: string): Promise<void> {
  const path = `feedback/${feedbackId}`;
  try {
    await deleteDoc(doc(db, 'feedback', feedbackId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllMembersForAdmin(): Promise<MemberPass[]> {
  const path = 'members';
  try {
    const q = query(collection(db, 'members'), limit(150));
    const snap = await getDocs(q);
    const list = snap.docs.map((docSnap) => ({
      createdAtMs:
        docSnap.data().createdAt instanceof Timestamp
          ? (docSnap.data().createdAt as Timestamp).toMillis()
          : 0,
      member: mapMemberPassDoc(docSnap.data() as Record<string, unknown>, docSnap.id),
    }));
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return list.map((entry) => entry.member);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminUsersFromFirestore(): Promise<AdminStaffUser[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, 'admins'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      return {
        uid: typeof data.uid === 'string' ? data.uid : docSnap.id,
        email: typeof data.email === 'string' ? data.email : '',
        createdAtIso: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function grantAdminAccessInFirestore(uid: string, email: string): Promise<AdminStaffUser> {
  const path = `admins/${uid}`;
  const cleanEmail = email.trim().slice(0, 160);
  try {
    await setDoc(doc(db, 'admins', uid), {
      uid,
      email: cleanEmail,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return {
    uid,
    email: cleanEmail,
    createdAtIso: new Date().toISOString(),
  };
}

export async function revokeAdminAccessInFirestore(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface TribePassEmailResult {
  sent: boolean;
  configured: boolean;
  recipient?: string;
  skippedCooldown?: boolean;
  message?: string;
  error?: string;
}

export async function sendTribePassEmail(
  pass: MemberPass,
  force = false
): Promise<TribePassEmailResult> {
  const user = auth.currentUser;
  if (!user) {
    return { sent: false, configured: true, error: 'Please sign in first.' };
  }

  const idToken = await user.getIdToken();
  const response = await fetch('/api/send-tribe-pass-email', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      memberId: pass.memberId,
      displayName: pass.displayName,
      balance: pass.balance,
      phone: pass.phone,
      force,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as TribePassEmailResult;
  if (!response.ok) {
    return {
      sent: false,
      configured: data.configured ?? true,
      error: data.error || 'Unable to send Tribe Pass email right now.',
    };
  }
  return data;
}
