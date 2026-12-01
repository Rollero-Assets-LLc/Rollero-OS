import { useState } from 'react';
import { Layers } from 'lucide-react';

interface MarketingImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle: string;
  className?: string;
}

export function MarketingImage({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  className = '',
}: MarketingImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`bg-slate-900 text-white flex flex-col justify-end p-8 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-6 h-6 text-slate-400 mb-3" aria-hidden="true" />
        <div className="font-display text-lg font-semibold text-white">{fallbackTitle}</div>
        <div className="text-xs text-slate-300 mt-1">{fallbackSubtitle}</div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
