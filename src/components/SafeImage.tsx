import React, { useState } from 'react';
import { Icon } from './Icon';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  fallbackBgClass?: string;
  fallbackColorClass?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackIcon = 'image',
  fallbackLabel,
  fallbackBgClass = 'bg-light-primary-container',
  fallbackColorClass = 'text-light-on-primary-container',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center ${fallbackBgClass} ${fallbackColorClass} ${className}`}
      >
        {fallbackLabel ? (
          <span className="font-headline text-headline-md leading-none">{fallbackLabel}</span>
        ) : (
          <Icon name={fallbackIcon} size={28} />
        )}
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
};
