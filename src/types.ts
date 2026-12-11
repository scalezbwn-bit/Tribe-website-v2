export type PageId =
  | 'home'
  | 'menu'
  | 'reserve'
  | 'rewards'
  | 'events'
  | 'order'
  | 'merchandise'
  | 'about'
  | 'admin'
  | 'privacy'
  | 'terms';

export type MenuKind = 'food' | 'beverages';
export type DietaryType = 'veg' | 'nonveg' | 'neutral';

export interface MenuItemEntry {
  name: string;
  price: string;
  note?: string;
  dietary?: DietaryType;
}

export interface MenuSubSection {
  label?: string;
  dietary?: DietaryType;
  items: MenuItemEntry[];
}

export interface MatrixRow {
  name: string;
  prices: (number | null)[];
  note?: string;
  dietary?: DietaryType;
}

export interface MenuFooterNote {
  heading: string;
  items: string[];
}

export interface MenuGroup {
  id: string;
  title: string;
  filterGroup: string;
  layout: 'single' | 'matrix';
  subSections?: MenuSubSection[];
  columns?: string[];
  matrixRows?: MatrixRow[];
  footerNotes?: MenuFooterNote[];
}

export interface OrderVariant {
  key: string;
  label: string;
  price: number;
}

export interface OrderableMenuItem {
  id: string;
  menuKind: MenuKind;
  groupTitle: string;
  filterGroup: string;
  name: string;
  dietary?: DietaryType;
  note?: string;
  variants: OrderVariant[];
}

export interface CartEntry {
  variantKey: string;
  itemId: string;
  itemName: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface FeaturedDish {
  id: string;
  name: string;
  category: string;
  originMeta: string;
  description: string;
  tastingNotes: string;
  price: number;
  image: string;
  imageAlt: string;
}

export interface TableReservation {
  confirmationCode: string;
  name: string;
  email: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seating: string;
}

export interface MemberPass {
  uid: string;
  memberId: string;
  displayName: string;
  email: string;
  photoURL?: string;
  phone: string;
  balance: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  createdAtIso: string;
}

export interface TokenTransaction {
  id: string;
  tokens: number;
  title: string;
  category: 'welcome' | 'dining' | 'bonus' | 'redeem';
  reference: string;
  billAmount?: number;
  createdAtIso: string;
}

export interface UpiSettings {
  upiId: string;
  payeeName: string;
  updatedAtIso: string;
}

export interface EventEntry {
  id: string;
  title: string;
  scheduleNote: string;
  description: string;
  format: string;
}

export interface MerchItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  spec: string;
  variant: 'tee' | 'mug' | 'tote' | 'coaster';
}

export interface RewardTierItem {
  id: string;
  title: string;
  category: string;
  tokenCost: number;
  specLabel: string;
  description: string;
  comingSoon: boolean;
}

export type TestimonialCategory = 'all' | 'dining' | 'beverages' | 'ambience';

export interface CustomerTestimonial {
  id: string;
  guestName: string;
  guestContext: string;
  rating: number;
  visitDate: string;
  orderedItem: string;
  category: Exclude<TestimonialCategory, 'all'>;
  categoryLabel: string;
  quote: string;
  featured?: boolean;
}

export type OrderStatus = 'pending' | 'preparing' | 'out_for_delivery' | 'completed' | 'cancelled';
export type ReservationStatus = 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';

export interface OnlineOrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  address: string;
  notes: string;
  memberId?: string;
  memberUid?: string;
  items: CartEntry[];
  subtotal: number;
  gstAmount: number;
  billingTotal: number;
  paymentMethod: 'upi-qr' | 'upi-doorstep' | 'cod';
  status: OrderStatus;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface TableReservationRecord {
  id: string;
  confirmationCode: string;
  name: string;
  email: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seating: string;
  memberId?: string;
  memberUid?: string;
  status: ReservationStatus;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface MenuOverrideEntry {
  itemId: string;
  available: boolean;
  customPriceText?: string;
  variantPrices?: Record<string, number>;
  updatedAtIso: string;
}

export interface AdminStaffUser {
  uid: string;
  email: string;
  createdAtIso: string;
}
