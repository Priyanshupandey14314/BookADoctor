import { useState } from 'react';
import { MaterialIcon } from './MaterialIcon';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'medical_services',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sky-tint via-white to-sky-border/40 text-sky-action ${className}`}
        role="img"
        aria-label={alt}
      >
        <MaterialIcon name={fallbackIcon} className="text-[32px] text-sky-primary mb-1" />
        <span className="text-label-sm font-label text-on-surface/70 px-2 text-center truncate max-w-full">
          {alt}
        </span>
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
