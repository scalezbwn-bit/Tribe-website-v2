import { initializeApp } from 'firebase/app';
import {
  AuthProvider,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  linkWithPopup,
  linkWithRedirect,
  OAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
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
import { MemberPass, TokenTransaction, UpiSettings } from './types';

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

function buildAppleProvider(): OAuthProvider {
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');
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

export async function signInWithApple(): Promise<User | null> {
  return signInWithPopupOrRedirect(buildAppleProvider());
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

export async function linkAppleAccount(): Promise<string[] | null> {
  return linkWithPopupOrRedirect(buildAppleProvider());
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
    balance: 50,
    lifetimeEarned: 50,
    lifetimeRedeemed: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(welcomeTxRef, {
    ownerUid: user.uid,
    tokens: 50,
    title: 'Tribe Pass Welcome Bonus',
    category: 'welcome',
    reference: 'WELCOME-50',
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
    balance: 50,
    lifetimeEarned: 50,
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
  const adminPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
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
  if (tokens <= 0 || cleanBill < 1) {
    throw new Error('Enter a valid bill amount.');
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
