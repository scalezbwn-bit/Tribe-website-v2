import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEFEA] via-[#E6E6DF] to-[#DCDCD3] text-[#141413]/70 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <UtensilsCrossed
          className="w-7 h-7 stroke-[1.5] text-[#523018] mb-2"
          aria-hidden="true"
        />
        <span className="font-display text-sm font-semibold text-center text-[#141413]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
