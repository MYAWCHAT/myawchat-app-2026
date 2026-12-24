import React from 'react';

interface WingedHeaderProps {
  title: string;
  variant?: 'wealth' | 'charm';
}

export function WingedHeader({ title, variant = 'wealth' }: WingedHeaderProps) {
  const isWealth = variant === 'wealth';
  const strokeColor = isWealth ? '#F4CE6A' : '#F472B6';
  const accentColor = isWealth ? '#B7841E' : '#C084FC';

  return (
    <div className="flex items-center justify-center gap-3 py-1">
      {/* Left Wing */}
      <svg viewBox="0 0 64 24" className="w-12 h-5 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`wingL-${variant}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={strokeColor} />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <path
          d="M62 12 C48 4, 24 2, 4 6 C14 10, 26 11, 38 12 C24 13, 14 14, 10 17 C24 18, 42 17, 62 14 Z"
          fill={`url(#wingL-${variant})`}
        />
        <path
          d="M56 16 C40 16, 26 17, 16 21 C30 21, 45 19, 58 17 Z"
          fill={strokeColor}
          fillOpacity="0.65"
        />
      </svg>

      <h2
        className={`font-display text-lg sm:text-xl font-bold tracking-wider uppercase ${
          isWealth ? 'text-gold-metallic' : 'text-charm-metallic'
        }`}
      >
        {title}
      </h2>

      {/* Right Wing */}
      <svg viewBox="0 0 64 24" className="w-12 h-5 shrink-0 scale-x-[-1]" aria-hidden="true">
        <path
          d="M62 12 C48 4, 24 2, 4 6 C14 10, 26 11, 38 12 C24 13, 14 14, 10 17 C24 18, 42 17, 62 14 Z"
          fill={`url(#wingL-${variant})`}
        />
        <path
          d="M56 16 C40 16, 26 17, 16 21 C30 21, 45 19, 58 17 Z"
          fill={strokeColor}
          fillOpacity="0.65"
        />
      </svg>
    </div>
  );
}

interface TierMedalEmblemProps {
  tierIndex: number; // 0..4 for wealth, or 0..9 for charm
  variant: 'wealth' | 'charm';
  label: string;
  unlocked: boolean;
}

export function TierMedalEmblem({ tierIndex, variant, label, unlocked }: TierMedalEmblemProps) {
  const isWealth = variant === 'wealth';
  const wealthPalettes = [
    ['#FDE68A', '#D97706', '#78350F'],
    ['#F3F4F6', '#9CA3AF', '#374151'],
    ['#93C5FD', '#2563EB', '#1E3A8A'],
    ['#FDA4AF', '#E11D48', '#881337'],
    ['#FEF08A', '#EAB308', '#713F12'],
  ];
  const charmPalettes = [
    ['#FBCFE8', '#EC4899', '#831843'],
    ['#E9D5FF', '#A855F7', '#581C87'],
    ['#FDE68A', '#F472B6', '#7E22CE'],
  ];

  const [c1, c2, c3] = isWealth
    ? wealthPalettes[tierIndex % wealthPalettes.length]
    : charmPalettes[tierIndex % charmPalettes.length];

  const gradId = `medal-${variant}-${tierIndex}`;

  return (
    <div className={`relative flex items-center justify-center ${unlocked ? '' : 'opacity-65 grayscale-[35%]'}`}>
      <svg viewBox="0 0 80 80" className="w-14 h-14 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c1} />
            <stop offset="55%" stopColor={c2} />
            <stop offset="100%" stopColor={c3} />
          </linearGradient>
        </defs>
        {/* Outer winged shield */}
        <path
          d="M12 28 L26 22 L40 10 L54 22 L68 28 L60 54 L40 70 L20 54 Z"
          fill={`url(#${gradId})`}
          stroke={c1}
          strokeWidth="1.5"
        />
        {/* Inner crest */}
        <path
          d="M24 31 L40 20 L56 31 L50 51 L40 60 L30 51 Z"
          fill="#0F0D0B"
          fillOpacity="0.65"
          stroke={c1}
          strokeOpacity="0.7"
          strokeWidth="1"
        />
        {/* Crown top accent */}
        <path d="M32 20 L36 13 L40 17 L44 13 L48 20 Z" fill={c1} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center pt-1 font-mono text-[10px] font-bold tracking-tight text-white drop-shadow">
        {label.replace('Lv.', '')}
      </span>
    </div>
  );
}
