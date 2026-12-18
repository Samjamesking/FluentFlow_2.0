import React, { useState } from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

/**
 * Preserves the official FluentFlow logo file at /fluentflow-logo.png
 * without recreating or distorting its aspect ratio.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  const [imgMissing, setImgMissing] = useState(false);

  const heightClass =
    size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';

  const textColor = variant === 'light' ? 'text-white' : 'text-navy';
  const subColor = variant === 'light' ? 'text-aqua' : 'text-teal-700';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {!imgMissing ? (
        <img
          src="/fluentflow-logo.png"
          alt="FluentFlow Official Logo"
          onError={() => setImgMissing(true)}
          className={`${heightClass} w-auto max-w-[180px] object-contain shrink-0`}
        />
      ) : (
        <div
          className={`${heightClass} px-2.5 rounded-xl border border-dashed ${
            variant === 'light' ? 'border-aqua/60 bg-white/10 text-white' : 'border-navy/30 bg-navy/5 text-navy'
          } flex items-center justify-center text-xs font-semibold tracking-wide shrink-0`}
          title="Place your official logo file at public/fluentflow-logo.png"
        >
          FF Logo
        </div>
      )}
      <div className="flex flex-col leading-tight">
        <span className={`font-heading font-bold tracking-tight text-lg ${textColor}`}>
          Fluent<span className="text-teal">Flow</span>
        </span>
        {showTagline && (
          <span className={`text-[11px] font-medium ${subColor}`}>
            From Hesitation to Conversation
          </span>
        )}
      </div>
    </div>
  );
};
