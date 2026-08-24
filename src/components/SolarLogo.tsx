import React from 'react';

interface SolarLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark';
  showText?: boolean;
}

export const SolarLogo: React.FC<SolarLogoProps> = ({
  size = 'md',
  variant = 'light',
  showText = true,
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-4xl',
  };

  const subtitleSizes = {
    sm: 'text-[11px]',
    md: 'text-xs',
    lg: 'text-sm',
    xl: 'text-lg',
  };

  return (
    <div className="flex items-center gap-2.5 select-none group">
      {/* Solar Emblem Icon */}
      <div className={`relative flex items-center justify-center ${iconSizes[size]} shrink-0`}>
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
          {/* Sun Rays */}
          <path d="M50 8 L50 2" stroke="#84cc16" strokeWidth="4" strokeLinecap="round" />
          <path d="M68 15 L73 10" stroke="#84cc16" strokeWidth="4" strokeLinecap="round" />
          <path d="M82 28 L88 25" stroke="#84cc16" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 15 L27 10" stroke="#84cc16" strokeWidth="4" strokeLinecap="round" />
          <path d="M18 28 L12 25" stroke="#84cc16" strokeWidth="4" strokeLinecap="round" />
          <path d="M90 46 L97 46" stroke="#84cc16" strokeWidth="4" strokeLinecap="round" />
          <path d="M10 46 L3 46" stroke="#84cc16" strokeWidth="4" strokeLinecap="round" />

          {/* Half Sun Golden Glow */}
          <path d="M22 50 A28 28 0 0 1 78 50 Z" fill="url(#sunGradient)" />

          {/* Solar Panel Perspective Grid */}
          <path d="M50 48 L14 74 L50 96 L86 74 Z" fill="url(#panelGradient)" />
          
          {/* Grid lines on Solar Panel */}
          <line x1="50" y1="48" x2="50" y2="96" stroke="#c5a059" strokeWidth="1.8" strokeOpacity="0.8" />
          <line x1="32" y1="61" x2="68" y2="85" stroke="#c5a059" strokeWidth="1.2" strokeOpacity="0.6" />
          <line x1="68" y1="61" x2="32" y2="85" stroke="#c5a059" strokeWidth="1.2" strokeOpacity="0.6" />
          <line x1="22" y1="68" x2="78" y2="68" stroke="#c5a059" strokeWidth="1.2" strokeOpacity="0.6" />
          <line x1="35" y1="80" x2="65" y2="80" stroke="#c5a059" strokeWidth="1.2" strokeOpacity="0.6" />

          {/* Gradients */}
          <defs>
            <linearGradient id="sunGradient" x1="50" y1="22" x2="50" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#dfc28c" />
              <stop offset="100%" stopColor="#c5a059" />
            </linearGradient>
            <linearGradient id="panelGradient" x1="50" y1="48" x2="50" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1c1917" />
              <stop offset="100%" stopColor="#0a0a0a" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Brand Text */}
      {showText && (
        <div className="flex flex-col leading-tight">
          <div className={`font-black tracking-tight font-heading flex items-center gap-1 ${titleSizes[size]} text-white`}>
            <span>SolarPower</span>
          </div>
          <span className={`font-semibold tracking-wider font-heading uppercase text-[#c5a059] ${subtitleSizes[size]}`}>
            Society
          </span>
        </div>
      )}
    </div>
  );
};
