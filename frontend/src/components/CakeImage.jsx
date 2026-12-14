import { CakeSlice } from 'lucide-react';
import { useEffect, useState } from 'react';

export function CakeImage({ src, alt, className = '' }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-warm via-blush/50 to-surface-warm text-cocoa p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <CakeSlice className="w-8 h-8 text-rose/80" aria-hidden="true" />
        <span className="font-display text-sm font-medium text-ink">{alt}</span>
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
