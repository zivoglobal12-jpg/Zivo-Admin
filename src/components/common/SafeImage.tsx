import React, { useState } from 'react';
import { Image as ImageIcon, User } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackType?: 'artwork' | 'avatar' | 'generic';
}

const FALLBACK_ARTWORKS = [
  'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
];

const FALLBACK_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackType = 'artwork',
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [attemptedFallback, setAttemptedFallback] = useState(false);

  const handleError = () => {
    if (!attemptedFallback) {
      setAttemptedFallback(true);
    } else {
      setHasError(true);
    }
  };

  if (hasError || !src) {
    if (fallbackType === 'avatar') {
      return (
        <div className={`bg-neutral-200 dark:bg-zinc-800 text-neutral-500 dark:text-neutral-400 flex items-center justify-center rounded-full ${className}`}>
          <User size={16} />
        </div>
      );
    }

    return (
      <div className={`bg-gradient-to-br from-neutral-100 via-neutral-200 to-brand-100 dark:from-zinc-800 dark:via-zinc-900 dark:to-zinc-800 text-neutral-500 dark:text-zinc-400 flex flex-col items-center justify-center p-4 text-center ${className}`}>
        <ImageIcon size={24} className="opacity-60 mb-1" />
        <span className="text-[10px] font-medium opacity-70 line-clamp-1">{alt || 'Masterwork Image'}</span>
      </div>
    );
  }

  const currentSrc = attemptedFallback
    ? (fallbackType === 'avatar' ? FALLBACK_AVATAR : FALLBACK_ARTWORKS[0])
    : src;

  return (
    <img
      src={currentSrc}
      alt={alt}
      onError={handleError}
      className={className}
      {...props}
    />
  );
};
