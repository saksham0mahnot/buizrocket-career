import React from 'react';
import { SITE_CONFIG } from '@/config/siteConfig';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  compact = false,
  className = '',
}) => {
  const isDark = variant === 'dark';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
      <div
        className={`relative shrink-0 overflow-hidden rounded-xl shadow-sm ring-1 ${
          isDark ? 'ring-white/15 bg-[#042416]' : 'ring-[#071512]/10 bg-[#05351F]'
        } ${compact ? 'h-9 w-9' : 'h-10 w-10 sm:h-11 sm:w-11'}`}
      >
        <img
          src="/buizrocket-emblem.png"
          alt="BuizRocket official B-shaped rocket emblem"
          width={44}
          height={44}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-black tracking-tight ${
            compact ? 'text-[17px]' : 'text-[18px] sm:text-[20px]'
          } ${isDark ? 'text-white' : 'text-[#071512]'}`}
        >
          <span>Buiz</span>
          <span className={isDark ? 'text-[#3ECF6F]' : 'text-[#1A7A3C]'}>Rocket</span>
        </span>
        <span
          className={`mt-1 font-bold uppercase tracking-[0.09em] whitespace-nowrap ${
            compact ? 'text-[7.5px]' : 'text-[8px] sm:text-[8.5px]'
          } ${isDark ? 'text-white/65' : 'text-[#071512]/60'}`}
        >
          {SITE_CONFIG.tagline}
        </span>
      </div>
    </div>
  );
};
