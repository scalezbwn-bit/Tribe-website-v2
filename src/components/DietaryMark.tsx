import { DietaryType } from '../types';

export function DietaryMark({ type }: { type?: DietaryType }) {
  if (!type || type === 'neutral') return null;
  const isVeg = type === 'veg';
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-[2px] shrink-0 ${
        isVeg ? 'border-emerald-700' : 'border-red-700'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isVeg ? 'bg-emerald-700' : 'bg-red-700'
        }`}
      />
    </span>
  );
}
