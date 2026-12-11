import { FormEvent, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  QrCode,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  BEVERAGE_FILTER_GROUPS,
  CAFE_INFO,
  calculateTokensForBill,
  FOOD_FILTER_GROUPS,
  ORDERABLE_ITEMS,
  PAYMENT_OPTIONS,
} from '../data/tribeData';
import {
  CartEntry,
  MenuKind,
  MenuOverrideEntry,
  OnlineOrderRecord,
  OrderableMenuItem,
  OrderVariant,
  UpiSettings,
} from '../types';
import { DietaryMark } from './DietaryMark';

interface CreateOrderInput {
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
}

interface OrderPageProps {
  memberId: string | null;
  memberName: string | null;
  memberPhone: string | null;
  isAdmin: boolean;
  upiSettings: UpiSettings | null;
  menuOverrides?: Record<string, MenuOverrideEntry>;
  onCreateOrder?: (payload: CreateOrderInput) => Promise<OnlineOrderRecord>;
  onSaveUpiSettings: (settings: UpiSettings) => Promise<void> | void;
  onBackHome: (sectionId?: string) => void;
  onOpenRewards: () => void;
}

export function OrderPage({
  memberId,
  memberName,
  memberPhone,
  isAdmin,
  upiSettings,
  menuOverrides = {},
  onCreateOrder,
  onSaveUpiSettings,
  onBackHome,
  onOpenRewards,
}: OrderPageProps) {
  const [menuKind, setMenuKind] = useState<MenuKind>('food');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<Record<string, CartEntry>>({});

  const [fullName, setFullName] = useState(memberName || '');
  const [phone, setPhone] = useState(memberPhone || '');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [linkMemberPass, setLinkMemberPass] = useState(Boolean(memberId));
  const [paymentMethod, setPaymentMethod] = useState<'upi-qr' | 'upi-doorstep' | 'cod'>('upi-qr');
  const [formError, setFormError] = useState('');
  const [copiedBill, setCopiedBill] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [lastOrderCode, setLastOrderCode] = useState('');

  const [qrDataUrl, setQrDataUrl] = useState('');
  const [editingUpi, setEditingUpi] = useState(false);
  const [upiInput, setUpiInput] = useState(upiSettings?.upiId || '');
  const [payeeInput, setPayeeInput] = useState(upiSettings?.payeeName || 'The Tribe');
  const [upiMessage, setUpiMessage] = useState('');

  useEffect(() => {
    setCategoryFilter('All');
    setSearch('');
  }, [menuKind]);

  useEffect(() => {
    if (memberName && !fullName) setFullName(memberName);
    if (memberPhone && !phone) setPhone(memberPhone);
    if (memberId) setLinkMemberPass(true);
  }, [memberId, memberName, memberPhone, fullName, phone]);

  useEffect(() => {
    if (upiSettings) {
      setUpiInput(upiSettings.upiId);
      setPayeeInput(upiSettings.payeeName);
    }
  }, [upiSettings]);

  const filterGroups = menuKind === 'food' ? FOOD_FILTER_GROUPS : BEVERAGE_FILTER_GROUPS;

  const liveOrderableItems = useMemo(() => {
    return ORDERABLE_ITEMS.map((item) => {
      const override = menuOverrides[item.id];
      if (!override) return item;
      const updatedVariants = item.variants.map((variant) => {
        const overriddenPrice = override.variantPrices?.[variant.key];
        return typeof overriddenPrice === 'number' && overriddenPrice > 0
          ? { ...variant, price: overriddenPrice }
          : variant;
      });
      return {
        ...item,
        variants: updatedVariants,
      };
    });
  }, [menuOverrides]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return liveOrderableItems.filter((item) => {
      if (item.menuKind !== menuKind) return false;
      if (categoryFilter !== 'All' && item.filterGroup !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.groupTitle.toLowerCase().includes(q) ||
        (item.note && item.note.toLowerCase().includes(q))
      );
    });
  }, [liveOrderableItems, menuKind, categoryFilter, search]);

  const getActiveVariant = (item: OrderableMenuItem): OrderVariant => {
    const chosenKey = selectedVariants[item.id];
    return item.variants.find((v) => v.key === chosenKey) || item.variants[0];
  };

  const addItem = (item: OrderableMenuItem) => {
    if (menuOverrides[item.id]?.available === false) return;
    const variant = getActiveVariant(item);
    setFormError('');
    setLastOrderCode('');
    setCart((prev) => {
      const existing = prev[variant.key];
      const nextQty = (existing?.quantity || 0) + 1;
      return {
        ...prev,
        [variant.key]: {
          variantKey: variant.key,
          itemId: item.id,
          itemName: item.name,
          variantLabel: item.variants.length > 1 ? variant.label : '',
          unitPrice: variant.price,
          quantity: nextQty,
        },
      };
    });
  };

  const adjustQuantity = (variantKey: string, delta: number) => {
    setFormError('');
    setCart((prev) => {
      const existing = prev[variantKey];
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[variantKey];
        return next;
      }
      return {
        ...prev,
        [variantKey]: { ...existing, quantity: nextQty },
      };
    });
  };

  const cartEntries = useMemo(() => Object.values(cart), [cart]);
  const totalCount = useMemo(
    () => cartEntries.reduce((acc, item) => acc + item.quantity, 0),
    [cartEntries]
  );
  const subtotal = useMemo(
    () => cartEntries.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [cartEntries]
  );
  const gstAmount = useMemo(() => Number((subtotal * 0.05).toFixed(2)), [subtotal]);
  const billingTotal = useMemo(() => Number((subtotal + gstAmount).toFixed(2)), [subtotal, gstAmount]);
  const estimatedTokens = useMemo(() => calculateTokensForBill(billingTotal), [billingTotal]);

  const upiLink = useMemo(() => {
    if (!upiSettings?.upiId || billingTotal <= 0) return '';
    const params = new URLSearchParams({
      pa: upiSettings.upiId,
      pn: upiSettings.payeeName || 'The Tribe',
      am: billingTotal.toFixed(2),
      cu: 'INR',
      tn: 'The Tribe Bardhaman Order',
    });
    return `upi://pay?${params.toString()}`;
  }, [upiSettings, billingTotal]);

  useEffect(() => {
    let active = true;
    if (!upiLink) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(upiLink, { width: 220, margin: 1 })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [upiLink]);

  const formattedBillText = useMemo(() => {
    const lines = [
      'THE TRIBE — BARDHAMAN ORDER',
      `Customer: ${fullName.trim() || 'Guest'}`,
      `Phone: ${phone.trim() || 'Not provided'}`,
      `Delivery Address: ${address.trim() || 'To be confirmed'}`,
    ];
    if (notes.trim()) lines.push(`Cooking Note: ${notes.trim()}`);
    if (memberId && linkMemberPass) lines.push(`Tribe Pass ID: ${memberId}`);
    lines.push('', 'Items Ordered:');
    cartEntries.forEach((entry) => {
      const variantText = entry.variantLabel ? ` (${entry.variantLabel})` : '';
      lines.push(
        `- ${entry.itemName}${variantText} x${entry.quantity} = ₹${(
          entry.unitPrice * entry.quantity
        ).toFixed(2)}`
      );
    });
    lines.push(
      '',
      `Items Subtotal: ₹${subtotal.toFixed(2)}`,
      `5% GST: ₹${gstAmount.toFixed(2)}`,
      `Billing Amount: ₹${billingTotal.toFixed(2)}`,
      `Payment Option: ${
        PAYMENT_OPTIONS.find((opt) => opt.id === paymentMethod)?.label || 'Payment QR (UPI)'
      }`
    );
    return lines.join('\n');
  }, [
    fullName,
    phone,
    address,
    notes,
    memberId,
    linkMemberPass,
    cartEntries,
    subtotal,
    gstAmount,
    billingTotal,
    paymentMethod,
  ]);

  const validateOrder = (): boolean => {
    if (cartEntries.length === 0) {
      setFormError('Please add at least one menu item (+) before sending your order.');
      return false;
    }
    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name in Step 02.');
      return false;
    }
    if (phone.trim().replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit phone or WhatsApp number in Step 02.');
      return false;
    }
    if (address.trim().length < 8) {
      setFormError('Please enter your Bardhaman street address and landmark in Step 02.');
      return false;
    }
    setFormError('');
    return true;
  };

  const handleSaveUpi = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedUpi = upiInput.trim();
    const cleanedPayee = payeeInput.trim() || 'The Tribe';
    if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(cleanedUpi)) {
      setUpiMessage('Enter a valid UPI ID (e.g. thetribe@okaxis).');
      return;
    }
    try {
      await onSaveUpiSettings({
        upiId: cleanedUpi,
        payeeName: cleanedPayee,
        updatedAtIso: new Date().toISOString(),
      });
      setEditingUpi(false);
      setUpiMessage('Official Cafe UPI QR updated.');
    } catch {
      setUpiMessage('Only cafe admin accounts can update the official UPI ID.');
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => onBackHome('top')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#141413] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      {/* Header & Cart Summary */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-200">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
            <span>The Tribe Ordering System</span>
            <span aria-hidden="true">·</span>
            <span>Bardhaman Delivery</span>
          </div>
          <h1 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[#141413]">
            Menu, Address &amp; Payment QR
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
            Tap + next to dishes from the Menu, fill in your Bardhaman Address, and complete
            payment or dispatch your bill in Step 03.
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-lg px-4 py-3 flex items-center gap-5 shrink-0">
          <div>
            <div className="text-xs text-zinc-500">Selected Items</div>
            <div className="font-mono text-base font-semibold text-[#141413] tabular-nums">
              {totalCount} {totalCount === 1 ? 'Item' : 'Items'}
            </div>
          </div>
          <div className="h-8 w-px bg-zinc-200" aria-hidden="true" />
          <div>
            <div className="text-xs text-zinc-500">Billing Total (incl. GST)</div>
            <div className="font-mono text-base font-semibold text-[#523018] tabular-nums">
              ₹{billingTotal.toFixed(2)}
            </div>
          </div>
          {totalCount > 0 && (
            <>
              <div className="h-8 w-px bg-zinc-200" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setCart({})}
                className="text-xs font-medium text-zinc-600 hover:text-red-700 cursor-pointer whitespace-nowrap"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>

      {/* 3-Step Grid */}
      <div className="pt-8 grid grid-cols-1 xl:grid-cols-[minmax(0,1.25fr)_24px_minmax(0,0.95fr)_24px_minmax(0,1.1fr)] gap-6 xl:gap-3 items-start">
        {/* Step 01: Menu */}
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col">
          <div className="p-5 border-b border-zinc-200 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono text-zinc-500 tabular-nums">Step 01</div>
                <h2 className="font-display text-2xl font-semibold text-[#141413]">Menu.</h2>
              </div>

              <div
                role="tablist"
                aria-label="Choose menu type"
                className="inline-flex items-center gap-1 p-1 bg-[#EFEFEA] rounded-md"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={menuKind === 'food'}
                  onClick={() => setMenuKind('food')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    menuKind === 'food'
                      ? 'bg-[#523018] text-white'
                      : 'text-zinc-700 hover:text-[#141413]'
                  }`}
                >
                  Food &amp; Dining
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={menuKind === 'beverages'}
                  onClick={() => setMenuKind('beverages')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    menuKind === 'beverages'
                      ? 'bg-[#523018] text-white'
                      : 'text-zinc-700 hover:text-[#141413]'
                  }`}
                >
                  Beverages
                </button>
              </div>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search dishes or beverages"
                placeholder={
                  menuKind === 'food'
                    ? 'Search pasta, tandoor, pizza, momos...'
                    : 'Search coffee, boba, mojito, iced tea...'
                }
                className="w-full pl-9 pr-8 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear menu search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {filterGroups.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setCategoryFilter(grp)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-sm border whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === grp
                      ? 'bg-[#523018] border-[#523018] text-white'
                      : 'bg-[#F8F8F6] border-zinc-200 text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[560px] overflow-y-auto divide-y divide-zinc-100 px-5">
            {filteredItems.length === 0 ? (
              <div className="py-10 text-center text-sm text-zinc-500">
                No menu items match “{search}”.
              </div>
            ) : (
              filteredItems.map((item) => {
                const activeVariant = getActiveVariant(item);
                const qty = cart[activeVariant.key]?.quantity || 0;
                const isUnavailable = menuOverrides[item.id]?.available === false;

                return (
                  <div
                    key={item.id}
                    className={`py-3.5 flex items-start justify-between gap-3 ${
                      isUnavailable ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <DietaryMark type={item.dietary} />
                        <span className="text-sm font-medium text-[#141413]">{item.name}</span>
                        {isUnavailable && (
                          <span className="text-[11px] font-medium text-red-700">
                            Out of Stock
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>{item.groupTitle}</span>
                        {item.note && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.note}</span>
                          </>
                        )}
                      </div>

                      {item.variants.length > 1 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {item.variants.map((variant) => {
                            const isSelected = variant.key === activeVariant.key;
                            const variantQty = cart[variant.key]?.quantity || 0;
                            return (
                              <button
                                key={variant.key}
                                type="button"
                                disabled={isUnavailable}
                                onClick={() =>
                                  setSelectedVariants((prev) => ({
                                    ...prev,
                                    [item.id]: variant.key,
                                  }))
                                }
                                className={`px-2 py-1 text-[11px] font-medium rounded-sm border tabular-nums whitespace-nowrap ${
                                  isUnavailable
                                    ? 'cursor-not-allowed bg-zinc-100 border-zinc-200 text-zinc-500'
                                    : isSelected
                                      ? 'cursor-pointer bg-[#141413] border-[#141413] text-white'
                                      : 'cursor-pointer bg-[#F8F8F6] border-zinc-300 text-zinc-700 hover:border-zinc-500'
                                }`}
                              >
                                {variant.label} ₹{variant.price}
                                {variantQty > 0 ? ` (${variantQty})` : ''}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 pt-0.5">
                      <span className="text-sm font-semibold text-[#141413] tabular-nums">
                        ₹{activeVariant.price}
                      </span>

                      {isUnavailable ? (
                        <span className="px-2 py-1 text-[11px] font-medium text-zinc-500 border border-zinc-200 rounded-md">
                          Sold Out
                        </span>
                      ) : qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addItem(item)}
                          aria-label={`Add ${item.name} (${activeVariant.label}) to order`}
                          className="w-9 h-9 inline-flex items-center justify-center bg-[#523018] hover:bg-[#3F2412] text-white rounded-md transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <div className="inline-flex items-center border border-[#523018] rounded-md overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => adjustQuantity(activeVariant.key, -1)}
                            aria-label={`Remove one ${item.name}`}
                            className="w-8 h-9 inline-flex items-center justify-center text-[#523018] hover:bg-[#F3EFEA] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="px-2 text-xs font-mono font-semibold text-[#141413] tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustQuantity(activeVariant.key, 1)}
                            aria-label={`Add one more ${item.name}`}
                            className="w-8 h-9 inline-flex items-center justify-center bg-[#523018] text-white hover:bg-[#3F2412] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="hidden xl:flex items-center justify-center pt-56 text-zinc-400" aria-hidden="true">
          <ArrowRight className="w-5 h-5" />
        </div>

        {/* Step 02: Address */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="pb-3 border-b border-zinc-200 flex items-baseline justify-between gap-2">
            <div>
              <div className="text-xs font-mono text-zinc-500 tabular-nums">Step 02</div>
              <h2 className="font-display text-2xl font-semibold text-[#141413]">Address</h2>
            </div>
            <span className="text-xs text-zinc-500">Bardhaman Delivery</span>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#141413]">Items Added ({totalCount})</div>
            {cartEntries.length === 0 ? (
              <div className="bg-[#F8F8F6] border border-zinc-200 rounded-md p-3.5 text-xs text-zinc-600">
                Tap the + icon on any item in Menu to add it to your order.
              </div>
            ) : (
              <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-md max-h-48 overflow-y-auto px-3 bg-[#F8F8F6]">
                {cartEntries.map((entry) => (
                  <li
                    key={entry.variantKey}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[#141413] truncate">
                        {entry.itemName}
                        {entry.variantLabel ? ` (${entry.variantLabel})` : ''}
                      </div>
                      <div className="text-zinc-500 tabular-nums">
                        ₹{entry.unitPrice} × {entry.quantity} = ₹
                        {(entry.unitPrice * entry.quantity).toFixed(0)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustQuantity(entry.variantKey, -1)}
                        aria-label={`Decrease quantity for ${entry.itemName}`}
                        className="w-6 h-6 inline-flex items-center justify-center border border-zinc-300 bg-white rounded-sm text-zinc-700 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustQuantity(entry.variantKey, 1)}
                        aria-label={`Increase quantity for ${entry.itemName}`}
                        className="w-6 h-6 inline-flex items-center justify-center border border-zinc-300 bg-white rounded-sm text-zinc-700 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustQuantity(entry.variantKey, -entry.quantity)}
                        aria-label={`Remove ${entry.itemName}`}
                        className="w-6 h-6 inline-flex items-center justify-center text-zinc-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-3.5">
            <div>
              <label htmlFor="order-name" className="block text-xs font-semibold text-[#141413] mb-1">
                Full Name
              </label>
              <input
                id="order-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                className="w-full px-3 py-2.5 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="order-phone"
                className="block text-xs font-semibold text-[#141413] mb-1"
              >
                Phone / WhatsApp Number
              </label>
              <input
                id="order-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="w-full px-3 py-2.5 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="order-address"
                className="block text-xs font-semibold text-[#141413] mb-1"
              >
                Delivery Address &amp; Landmark
              </label>
              <textarea
                id="order-address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / Flat No., Street, Landmark near Perbirhata / Alisha, Bardhaman"
                className="w-full px-3 py-2.5 text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="order-notes"
                className="block text-xs font-semibold text-[#141413] mb-1"
              >
                Crust, Flavour or Cooking Note (Optional)
              </label>
              <input
                id="order-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Thin Crust pizza, medium spice"
                className="w-full px-3 py-2.5 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
              />
            </div>

            {memberId ? (
              <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={linkMemberPass}
                  onChange={(e) => setLinkMemberPass(e.target.checked)}
                  className="w-4 h-4 accent-[#523018] rounded cursor-pointer"
                />
                <span>
                  Link Tribe Pass (<span className="font-mono font-semibold">{memberId}</span>)
                </span>
              </label>
            ) : (
              <div className="pt-1 text-xs text-zinc-500">
                Have a Tribe Pass?{' '}
                <button
                  type="button"
                  onClick={onOpenRewards}
                  className="font-semibold text-[#523018] hover:underline cursor-pointer"
                >
                  Activate on Rewards
                </button>{' '}
                to collect tokens on orders.
              </div>
            )}
          </div>
        </div>

        <div className="hidden xl:flex items-center justify-center pt-56 text-zinc-400" aria-hidden="true">
          <ArrowRight className="w-5 h-5" />
        </div>

        {/* Step 03: Payment QR / Billing */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="pb-3 border-b border-zinc-200">
            <div className="text-xs font-mono text-zinc-500 tabular-nums">Step 03</div>
            <h2 className="font-display text-2xl font-semibold text-[#141413]">
              Payment QR / Option of Billing Amount
            </h2>
          </div>

          <div className="bg-[#F8F8F6] border border-zinc-200 rounded-lg p-4 space-y-2 text-sm tabular-nums">
            <div className="flex items-center justify-between text-zinc-600">
              <span>Items Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-600">
              <span>5% GST (Govt Regulations)</span>
              <span>₹{gstAmount.toFixed(2)}</span>
            </div>
            <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-base font-semibold text-[#141413]">
              <span>Billing Amount</span>
              <span className="text-[#523018]">₹{billingTotal.toFixed(2)}</span>
            </div>
            {memberId && linkMemberPass && estimatedTokens > 0 && (
              <div className="text-xs text-zinc-600 pt-1">
                Estimated Tribe Reward: +{estimatedTokens} TR!BE Tokens
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#141413]">Select Payment Option</div>
            <div className="space-y-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const isSelected = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#F3EFEA] border-[#523018] text-[#141413]'
                        : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#141413]">{opt.label}</div>
                    <div className="text-[11px] text-zinc-600 mt-0.5">{opt.detail}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {paymentMethod === 'upi-qr' && (
            <div className="border border-zinc-200 bg-[#F8F8F6] rounded-lg p-4 flex flex-col items-center text-center gap-3">
              {upiSettings?.upiId ? (
                billingTotal > 0 && qrDataUrl ? (
                  <>
                    <div className="bg-white p-2.5 border border-zinc-200 rounded-md">
                      <img
                        src={qrDataUrl}
                        alt={`UPI Payment QR for INR ${billingTotal.toFixed(2)}`}
                        className="w-44 h-44 object-contain"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[#141413] tabular-nums">
                        Scan to pay ₹{billingTotal.toFixed(2)} to {upiSettings.payeeName}
                      </div>
                      <div className="flex items-center justify-center gap-2 text-xs font-mono text-zinc-600">
                        <span>{upiSettings.upiId}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(upiSettings.upiId);
                              setCopiedUpi(true);
                              window.setTimeout(() => setCopiedUpi(false), 2000);
                            } catch {
                              // Ignore clipboard denial
                            }
                          }}
                          className="text-[#523018] hover:underline cursor-pointer"
                        >
                          {copiedUpi ? 'Copied' : 'Copy UPI'}
                        </button>
                      </div>
                    </div>
                    <a
                      href={upiLink}
                      className="px-4 py-2 text-xs font-medium bg-[#141413] hover:bg-zinc-800 text-white rounded-md transition-colors"
                    >
                      Open UPI App
                    </a>
                  </>
                ) : (
                  <div className="py-6 space-y-2">
                    <QrCode className="w-10 h-10 text-zinc-400 mx-auto" aria-hidden="true" />
                    <div className="text-xs font-medium text-zinc-700">
                      Add menu items (+) to generate the Payment QR for your exact bill.
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500">
                      Merchant UPI: {upiSettings.upiId}
                    </div>
                  </div>
                )
              ) : (
                <div className="py-5 px-2 space-y-2">
                  <QrCode className="w-10 h-10 text-zinc-400 mx-auto" aria-hidden="true" />
                  <div className="text-xs font-semibold text-[#141413]">Counter UPI Payment QR</div>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Once you tap Send Order below, our Perbirhata counter replies with our official
                    UPI QR for your ₹{billingTotal.toFixed(2)} bill, or choose UPI Scanner at
                    Doorstep / Cash on Delivery.
                  </p>
                </div>
              )}

              {/* Counter / Merchant UPI Config (Admin Only) */}
              {isAdmin && (
                <div className="w-full pt-3 border-t border-zinc-200 text-left space-y-2">
                  {editingUpi ? (
                    <form onSubmit={handleSaveUpi} className="space-y-2">
                      <div className="text-[11px] font-semibold text-[#523018]">
                        Configure Official Cafe UPI QR
                      </div>
                      <input
                        type="text"
                        value={upiInput}
                        onChange={(e) => setUpiInput(e.target.value)}
                        placeholder="merchant-upi@bank"
                        aria-label="Official Cafe UPI ID"
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-zinc-300 rounded-sm focus:border-[#523018] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={payeeInput}
                        onChange={(e) => setPayeeInput(e.target.value)}
                        placeholder="Payee Name"
                        aria-label="Merchant Payee Name"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-zinc-300 rounded-sm focus:border-[#523018] focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="px-3 py-1.5 text-xs font-medium bg-[#523018] text-white rounded-sm cursor-pointer"
                        >
                          Save UPI QR
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingUpi(false)}
                          className="px-2.5 py-1.5 text-xs border border-zinc-300 bg-white rounded-sm cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-zinc-600">
                        {upiMessage ||
                          (upiSettings?.upiId
                            ? `Live QR active: ${upiSettings.upiId}`
                            : 'Set cafe UPI ID to preview live QR')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingUpi(true)}
                        className="font-semibold text-[#523018] hover:underline cursor-pointer shrink-0"
                      >
                        {upiSettings?.upiId ? 'Edit UPI ID' : 'Set UPI ID'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {formError && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {formError}
            </p>
          )}

          {lastOrderCode && (
            <div className="bg-[#F3EFEA] border border-[#523018]/30 rounded-md px-3.5 py-2.5 text-xs text-[#523018] font-medium">
              Order recorded in cafe counter queue (<span className="font-mono">{lastOrderCode}</span>).
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={savingOrder}
              onClick={() => {
                if (!validateOrder()) return;
                const url = `https://wa.me/${CAFE_INFO.whatsappNumber}?text=${encodeURIComponent(
                  formattedBillText
                )}`;
                const anchor = document.createElement('a');
                anchor.href = url;
                anchor.target = '_blank';
                anchor.rel = 'noopener noreferrer';
                anchor.click();

                if (onCreateOrder) {
                  setSavingOrder(true);
                  void onCreateOrder({
                    customerName: fullName.trim(),
                    phone: phone.trim(),
                    address: address.trim(),
                    notes: notes.trim(),
                    memberId: memberId && linkMemberPass ? memberId : undefined,
                    items: cartEntries,
                    subtotal,
                    gstAmount,
                    billingTotal,
                    paymentMethod,
                  })
                    .then((saved) => {
                      setLastOrderCode(saved.orderCode);
                    })
                    .catch((err) => {
                      console.error('Failed to record order in Firestore:', err);
                    })
                    .finally(() => {
                      setSavingOrder(false);
                    });
                }
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] bg-[#523018] hover:bg-[#3F2412] disabled:opacity-60 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              {savingOrder ? 'Recording Order...' : 'Send Order & Address on WhatsApp'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={CAFE_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                Call Counter
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(formattedBillText);
                    setCopiedBill(true);
                    window.setTimeout(() => setCopiedBill(false), 2000);
                  } catch {
                    // Ignore clipboard denial
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedBill ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
                    Copied Bill
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copy Order Bill
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
