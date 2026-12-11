import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Phone, Search, X } from 'lucide-react';
import {
  BEVERAGE_FILTER_GROUPS,
  BEVERAGE_MENU,
  CAFE_INFO,
  FOOD_FILTER_GROUPS,
  FOOD_MENU,
  getMenuItemId,
  ORDERABLE_ITEMS,
} from '../data/tribeData';
import { MenuKind, MenuOverrideEntry } from '../types';
import { DietaryMark } from './DietaryMark';
import { ResilientImage } from './ResilientImage';

interface MenuPageProps {
  menuKind: MenuKind;
  menuOverrides?: Record<string, MenuOverrideEntry>;
  onSwitchMenuKind: (kind: MenuKind) => void;
  onBackHome: (sectionId?: string) => void;
  onOpenOrderOnline: () => void;
  onOpenReserve: () => void;
}

const ORDERABLE_BY_ID = new Map(ORDERABLE_ITEMS.map((item) => [item.id, item]));

export function MenuPage({
  menuKind,
  menuOverrides = {},
  onSwitchMenuKind,
  onBackHome,
  onOpenOrderOnline,
  onOpenReserve,
}: MenuPageProps) {
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedGroup('All');
    setSearchQuery('');
  }, [menuKind]);

  const isFood = menuKind === 'food';
  const filterGroups = isFood ? FOOD_FILTER_GROUPS : BEVERAGE_FILTER_GROUPS;
  const groups = isFood ? FOOD_MENU : BEVERAGE_MENU;

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return groups
      .filter((group) => selectedGroup === 'All' || group.filterGroup === selectedGroup)
      .map((group) => {
        if (!q || group.title.toLowerCase().includes(q)) return group;

        if (group.layout === 'single' && group.subSections) {
          const matchingSubs = group.subSections
            .map((sub) => ({
              ...sub,
              items: sub.items.filter(
                (item) =>
                  item.name.toLowerCase().includes(q) ||
                  (item.note && item.note.toLowerCase().includes(q))
              ),
            }))
            .filter((sub) => sub.items.length > 0);
          return matchingSubs.length === 0 ? null : { ...group, subSections: matchingSubs };
        }

        if (group.layout === 'matrix' && group.matrixRows) {
          const matchingRows = group.matrixRows.filter(
            (row) =>
              row.name.toLowerCase().includes(q) ||
              (row.note && row.note.toLowerCase().includes(q))
          );
          return matchingRows.length === 0 ? null : { ...group, matrixRows: matchingRows };
        }

        return null;
      })
      .filter((group): group is NonNullable<typeof group> => group !== null);
  }, [groups, selectedGroup, searchQuery]);

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-8 print:hidden">
        <button
          type="button"
          onClick={() => onBackHome('top')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#141413] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      {/* Menu Folder Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 print:hidden">
        <button
          type="button"
          onClick={() => onSwitchMenuKind('food')}
          className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
            isFood
              ? 'bg-[#523018] border-[#523018] text-white'
              : 'bg-white border-zinc-200 text-[#141413] hover:border-[#523018]'
          }`}
        >
          <div className={`text-xs font-mono tabular-nums ${isFood ? 'text-white/80' : 'text-zinc-500'}`}>
            Menu 01
          </div>
          <div className="font-display text-lg font-semibold mt-0.5">Food &amp; Dining Menu</div>
          <div className={`text-xs mt-1 ${isFood ? 'text-white/85' : 'text-zinc-600'}`}>
            Appetizers, Soups, Dimsum, Tandoor, Pasta, Pizza, Chinese, Indian Mains &amp; Desserts
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSwitchMenuKind('beverages')}
          className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
            !isFood
              ? 'bg-[#523018] border-[#523018] text-white'
              : 'bg-white border-zinc-200 text-[#141413] hover:border-[#523018]'
          }`}
        >
          <div className={`text-xs font-mono tabular-nums ${!isFood ? 'text-white/80' : 'text-zinc-500'}`}>
            Menu 02
          </div>
          <div className="font-display text-lg font-semibold mt-0.5">Beverages Menu</div>
          <div className={`text-xs mt-1 ${!isFood ? 'text-white/85' : 'text-zinc-600'}`}>
            Hot Brews, Cold Coffees, Shakes, Boba Drinks, Mocktails, Cold Brew &amp; Iced Tea
          </div>
        </button>
      </div>

      {/* Menu Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-200">
        <div className="space-y-3 max-w-2xl">
          <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
            <span>The Tribe</span>
            <span aria-hidden="true">·</span>
            <span>Birhata More, Burdwan</span>
            <span aria-hidden="true">·</span>
            <span>5% GST to be added as per Govt Regulations</span>
          </div>
          <h1 className="font-display text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-[#141413] text-balance">
            {isFood ? 'Food & Dining Menu' : 'Beverages Menu'}
          </h1>
          <p className="text-base text-zinc-600 leading-relaxed">
            {isFood
              ? 'Appetizers, soups, dimsums, tandoor kebabs, wraps, pastas, pizzas, Chinese noodles and rice, Indian main courses, chef specials, sizzlers, and desserts.'
              : 'Artisanal teas, hot brews and lattes, cold coffees, thick ice cream shakes, boba drinks, signature mocktails, cold brews, and iced teas.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0 print:hidden">
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={`Search ${isFood ? 'food' : 'beverages'} menu`}
              placeholder={
                isFood ? 'Search tandoor, pizza, momos...' : 'Search latte, boba, mojito...'
              }
              className="w-full pl-10 pr-9 py-2.5 min-h-[44px] text-sm bg-white border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Menu sections"
        className="flex items-center gap-2 overflow-x-auto py-6 print:hidden"
      >
        {filterGroups.map((groupName) => {
          const isSelected = selectedGroup === groupName;
          return (
            <button
              key={groupName}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedGroup(groupName)}
              className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-md border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-[#523018] border-[#523018] text-white'
                  : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:text-[#141413]'
              }`}
            >
              {groupName}
            </button>
          );
        })}
      </div>

      {/* Beverage Bar Visual Highlight when viewing Beverages */}
      {!isFood && selectedGroup === 'All' && !searchQuery && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print:hidden">
          <article className="bg-white border border-zinc-200 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#EFEFEA]">
              <ResilientImage
                src="/src/assets/images/tribe_coffee_cappuccino_1796914988726.jpg"
                alt="Hot cappuccino with rosetta foam art beside a tall iced cold coffee glass on an oak table"
                fallbackLabel="House Cappuccino & Cold Coffee"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-2">
              <div className="space-y-1.5">
                <div className="text-xs text-zinc-500">Espresso Bar · Hot or Chilled</div>
                <h2 className="font-display text-lg font-semibold text-[#141413]">
                  House Cappuccino &amp; Cold Coffee
                </h2>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Freshly pulled espresso with steamed microfoam or blended thick over ice.
                </p>
              </div>
              <div className="text-xs font-semibold text-[#523018] tabular-nums">
                From ₹149 · Hot Brews &amp; Cold Beverages
              </div>
            </div>
          </article>

          <article className="bg-white border border-zinc-200 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#EFEFEA]">
              <ResilientImage
                src="/src/assets/images/tribe_mint_mojito_1796914991096.jpg"
                alt="Tall glass of fresh mint virgin mojito mocktail with crushed ice and lime wedges"
                fallbackLabel="Fresh Mint Virgin Mojito"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-2">
              <div className="space-y-1.5">
                <div className="text-xs text-zinc-500">Chilled Mocktail · Muddled to Order</div>
                <h2 className="font-display text-lg font-semibold text-[#141413]">
                  Fresh Mint Virgin Mojito
                </h2>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Garden mint leaves, fresh lime wedges, cane syrup, and sparkling fizz over crushed
                  ice.
                </p>
              </div>
              <div className="text-xs font-semibold text-[#523018] tabular-nums">
                ₹159 · Signature Mocktails
              </div>
            </div>
          </article>
        </div>
      )}

      {/* Menu Cards Grid */}
      {filteredGroups.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#141413]">
            No items match “{searchQuery}”
          </p>
          <p className="text-sm text-zinc-600">
            Clear your search or switch between the Food &amp; Dining and Beverages menus.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedGroup('All');
              setSearchQuery('');
            }}
            className="mt-2 px-4 py-2 min-h-[44px] bg-[#523018] text-white text-xs font-medium rounded-md hover:bg-[#3F2412] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {filteredGroups.map((group) => (
            <article
              key={group.id}
              className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-7 space-y-5 break-inside-avoid"
            >
              <div className="pb-3 border-b border-zinc-200 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-2xl font-semibold text-[#523018]">
                  {group.title}
                </h2>
                <span className="text-xs text-zinc-500">INR (₹)</span>
              </div>

              {group.layout === 'single' && group.subSections && (
                <div className="space-y-6">
                  {group.subSections.map((sub, idx) => (
                    <div key={`${group.id}-sub-${idx}`} className="space-y-3">
                      {sub.label && (
                        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-zinc-500">
                          <DietaryMark type={sub.dietary} />
                          <span>{sub.label}</span>
                        </div>
                      )}
                      <ul className="divide-y divide-zinc-100">
                        {sub.items.map((item) => {
                          const itemId = getMenuItemId(menuKind, group.id, item.name);
                          const override = menuOverrides[itemId];
                          const isUnavailable = override?.available === false;
                          const orderable = ORDERABLE_BY_ID.get(itemId);
                          let displayPrice = override?.customPriceText || item.price;
                          if (!override?.customPriceText && override?.variantPrices && orderable) {
                            displayPrice = orderable.variants
                              .map((v) => override.variantPrices?.[v.key] ?? v.price)
                              .join(' / ');
                          }

                          return (
                            <li
                              key={`${group.id}-${item.name}`}
                              className={`py-2.5 flex items-baseline justify-between gap-4 ${
                                isUnavailable ? 'opacity-60' : ''
                              }`}
                            >
                              <div className="space-y-0.5 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <DietaryMark type={item.dietary} />
                                  <span
                                    className={`text-sm font-medium ${
                                      isUnavailable
                                        ? 'line-through text-zinc-500'
                                        : 'text-[#141413]'
                                    }`}
                                  >
                                    {item.name}
                                  </span>
                                  {isUnavailable && (
                                    <span className="text-[11px] font-medium text-red-700">
                                      Out of Stock
                                    </span>
                                  )}
                                </div>
                                {item.note && (
                                  <p className="text-xs text-zinc-500 leading-relaxed">{item.note}</p>
                                )}
                              </div>
                              <span className="text-sm font-semibold text-[#141413] tabular-nums shrink-0">
                                ₹{displayPrice}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {group.layout === 'matrix' && group.columns && group.matrixRows && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-200 text-xs text-zinc-500">
                        <th className="py-2 pr-4 font-medium">Item</th>
                        {group.columns.map((col) => (
                          <th
                            key={col}
                            className="py-2 px-2 text-right font-medium whitespace-nowrap"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {group.matrixRows.map((row) => {
                        const itemId = getMenuItemId(menuKind, group.id, row.name);
                        const override = menuOverrides[itemId];
                        const isUnavailable = override?.available === false;
                        const orderable = ORDERABLE_BY_ID.get(itemId);

                        return (
                          <tr
                            key={`${group.id}-${row.name}`}
                            className={isUnavailable ? 'opacity-60' : ''}
                          >
                            <td className="py-2.5 pr-4">
                              <div className="flex items-center gap-2 flex-wrap">
                                <DietaryMark type={row.dietary} />
                                <span
                                  className={`text-sm font-medium ${
                                    isUnavailable
                                      ? 'line-through text-zinc-500'
                                      : 'text-[#141413]'
                                  }`}
                                >
                                  {row.name}
                                </span>
                                {isUnavailable && (
                                  <span className="text-[11px] font-medium text-red-700">
                                    Out of Stock
                                  </span>
                                )}
                              </div>
                            </td>
                            {row.prices.map((price, idx) => {
                              const colLabel = group.columns?.[idx] || '';
                              const matchingVariant = orderable?.variants.find(
                                (v) => v.label === colLabel
                              );
                              const overriddenPrice =
                                matchingVariant && override?.variantPrices
                                  ? override.variantPrices[matchingVariant.key]
                                  : undefined;
                              const resolvedPrice =
                                typeof overriddenPrice === 'number' ? overriddenPrice : price;

                              return (
                                <td
                                  key={`${row.name}-${idx}`}
                                  className="py-2.5 px-2 text-right text-sm font-semibold text-[#141413] tabular-nums whitespace-nowrap"
                                >
                                  {resolvedPrice === null ? '-' : `₹${resolvedPrice}`}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {group.footerNotes && (
                <div className="pt-4 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-zinc-600">
                  {group.footerNotes.map((noteBlock) => (
                    <div key={noteBlock.heading} className="space-y-1">
                      <div className="font-semibold text-[#141413]">{noteBlock.heading}</div>
                      <div>{noteBlock.items.join(' · ')}</div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Bottom Order & Reservation Bar */}
      <div className="mt-14 pt-8 border-t border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <p className="text-sm text-zinc-600">
          5% GST to be added as per Govt Regulations. For home delivery, call{' '}
          <a
            href={CAFE_INFO.phoneHref}
            className="font-semibold text-[#523018] hover:underline tabular-nums"
          >
            {CAFE_INFO.phoneDisplay}
          </a>{' '}
          and share your address on WhatsApp.
        </p>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenOrderOnline}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-zinc-300 bg-white hover:border-[#141413] text-sm font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            Order Online / By Call
          </button>
          <button
            type="button"
            onClick={onOpenReserve}
            className="px-5 py-2.5 min-h-[44px] bg-[#523018] hover:bg-[#3F2412] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            Reserve a Table
          </button>
        </div>
      </div>
    </section>
  );
}
