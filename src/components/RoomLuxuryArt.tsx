import React from 'react';

/**
 * Ornate Royal Gold Throne Chair SVG matching the luxury room seats
 * - variant="crimson": Host center throne (crimson velvet cushion + gold frame)
 * - variant="emerald": No.1 - No.8 mic seats (emerald velvet circle + gold frame)
 */
export function RoyalThroneChair({
  variant = 'emerald',
  size = 44,
}: {
  variant?: 'crimson' | 'emerald';
  size?: number;
}) {
  const velvetFill = variant === 'crimson' ? '#8B111C' : '#086336';
  const velvetShade = variant === 'crimson' ? '#52060D' : '#033A1E';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`throneGold-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7C2" />
          <stop offset="40%" stopColor="#F5C84B" />
          <stop offset="75%" stopColor="#B88016" />
          <stop offset="100%" stopColor="#FFE89E" />
        </linearGradient>
      </defs>

      {/* Crown top finial */}
      <path
        d="M24 11 L28 6 L32 10 L36 6 L40 11 L37 15 L27 15 Z"
        fill={`url(#throneGold-${variant})`}
        stroke="#5C3B04"
        strokeWidth="1"
      />
      <circle cx="32" cy="5.5" r="2" fill="#FFF3B0" />

      {/* Ornate outer backrest frame */}
      <path
        d="M17 20 C17 14 47 14 47 20 L45 38 L19 38 Z"
        fill={`url(#throneGold-${variant})`}
        stroke="#5C3B04"
        strokeWidth="1.2"
      />
      {/* Velvet backrest cushion */}
      <path
        d="M21 21 C21 17 43 17 43 21 L41.5 36 L22.5 36 Z"
        fill={velvetFill}
        stroke="#D49B27"
        strokeWidth="1"
      />
      {/* Tufted button accents */}
      <circle cx="28" cy="24" r="1.1" fill="#F5C84B" opacity="0.85" />
      <circle cx="36" cy="24" r="1.1" fill="#F5C84B" opacity="0.85" />
      <circle cx="32" cy="29" r="1.2" fill="#F5C84B" opacity="0.85" />

      {/* Carved armrests */}
      <path
        d="M13 33 C11 33 11 39 15 40 L20 40 L20 35 Z"
        fill={`url(#throneGold-${variant})`}
        stroke="#5C3B04"
        strokeWidth="1"
      />
      <path
        d="M51 33 C53 33 53 39 49 40 L44 40 L44 35 Z"
        fill={`url(#throneGold-${variant})`}
        stroke="#5C3B04"
        strokeWidth="1"
      />

      {/* Seat cushion */}
      <rect
        x="17"
        y="36"
        width="30"
        height="8"
        rx="3"
        fill={velvetShade}
        stroke={`url(#throneGold-${variant})`}
        strokeWidth="2"
      />

      {/* Base apron & royal legs */}
      <path
        d="M18 44 L46 44 L44 49 L20 49 Z"
        fill={`url(#throneGold-${variant})`}
        stroke="#5C3B04"
        strokeWidth="1"
      />
      <rect x="19" y="49" width="4.5" height="7" rx="1.5" fill={`url(#throneGold-${variant})`} stroke="#5C3B04" strokeWidth="0.9" />
      <rect x="40.5" y="49" width="4.5" height="7" rx="1.5" fill={`url(#throneGold-${variant})`} stroke="#5C3B04" strokeWidth="0.9" />
    </svg>
  );
}

/**
 * Custom high-craft illustrated Gift Artwork for the luxury gift grid
 */
export function LuxuryGiftArtwork({
  giftId,
  fallbackIcon,
  image,
}: {
  giftId: string;
  fallbackIcon: string;
  image?: string;
}) {
  if (image) {
    const isRebateProAsset = image.includes('/assets/rebate_pro/');
    if (isRebateProAsset) {
      const needsScreenBlend = image.includes('diamond_poster') || image.includes('sword_girl_poster');
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <img
            src={image}
            alt={giftId}
            referrerPolicy="no-referrer"
            style={needsScreenBlend ? { mixBlendMode: 'screen' } : undefined}
            className="relative z-10 w-14 h-14 object-contain drop-shadow-[0_4px_12px_rgba(250,204,21,0.5)]"
          />
        </div>
      );
    }
    const isMedalAsset = image.includes('/assets/medals/');
    if (isMedalAsset) {
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-1 rounded-full bg-gradient-to-tr from-[#38BDF8]/30 via-[#FACC15]/25 to-[#F472B6]/30 blur-sm"
          />
          <img
            src={image}
            alt={giftId}
            referrerPolicy="no-referrer"
            className="relative z-10 w-13 h-13 object-contain drop-shadow-[0_4px_10px_rgba(250,204,21,0.45)]"
          />
        </div>
      );
    }
    return (
      <div className="relative w-14 h-14 rounded-2xl overflow-hidden shadow-[0_6px_16px_rgba(212,175,55,0.35)]">
        <img
          src={image}
          alt={giftId}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
      </div>
    );
  }

  switch (giftId) {
    case 'g-royal-watch':
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-1 rounded-full bg-gradient-to-tr from-[#FACC15]/35 via-[#FFFBEB]/20 to-[#A855F7]/30 blur-sm"
          />
          <img
            src="/assets/aistudio/royal_watch_thumb.png"
            alt="Royal Watch"
            referrerPolicy="no-referrer"
            className="relative z-10 w-14 h-14 object-contain drop-shadow-[0_4px_12px_rgba(250,204,21,0.65)]"
          />
        </div>
      );

    case 'g-lucky':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(250,204,21,0.55)]" aria-hidden="true">
          <path d="M22 22 C16 26 14 48 22 52 L42 52 C50 48 48 26 42 22 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
          <path d="M24 22 C20 14 26 11 32 15 C38 11 44 14 40 22 Z" fill="#FDE047" />
          <rect x="23" y="21" width="18" height="4" rx="2" fill="#DC2626" />
          <circle cx="32" cy="38" r="8" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" />
          <text x="32" y="42" textAnchor="middle" fill="#78350F" fontSize="11" fontWeight="900">$</text>
        </svg>
      );

    case 'g-whale':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_0_12px_rgba(56,189,248,0.65)]" aria-hidden="true">
          <path d="M32 52 C32 52 11 38 11 23 C11 16 17 11 23.5 11 C27.5 11 30.5 13.5 32 16.5 C33.5 13.5 36.5 11 40.5 11 C47 11 53 16 53 23 C53 38 32 52 32 52 Z" fill="none" stroke="#38BDF8" strokeWidth="3.2" />
          <polygon points="32,20 42,30 32,43 22,30" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="1.5" />
          <circle cx="17" cy="20" r="2" fill="#FFF" />
          <circle cx="47" cy="18" r="2" fill="#FFF" />
        </svg>
      );

    case 'g-water':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(0,194,168,0.5)]" aria-hidden="true">
          <defs>
            <linearGradient id="waterGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#00C2A8" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="52" height="52" rx="14" fill="url(#waterGrad)" />
          <path d="M12 40 Q22 30 32 40 T52 40 L52 54 L12 54 Z" fill="#BAE6FD" opacity="0.65" />
          <circle cx="25" cy="25" r="5" fill="#FDE68A" />
          <circle cx="39" cy="25" r="5" fill="#FFF" />
          <path d="M29 19 L35 19" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'rb-grape-soda':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(168,85,247,0.65)]" aria-hidden="true">
          <defs>
            <linearGradient id="sodaGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E879F9" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <rect x="20" y="18" width="24" height="36" rx="6" fill="url(#sodaGrad)" stroke="#F5D0FE" strokeWidth="1.5" />
          <path d="M24 18 L28 10 L36 10 L40 18" fill="#C084FC" />
          <path d="M36 10 L43 5" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="28" cy="34" r="3.5" fill="#F5D0FE" opacity="0.85" />
          <circle cx="35" cy="38" r="3.5" fill="#E9D5FF" opacity="0.85" />
          <circle cx="32" cy="44" r="3.5" fill="#DDD6FE" opacity="0.85" />
        </svg>
      );

    case 'rb-super-car':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(56,189,248,0.6)]" aria-hidden="true">
          <path d="M10 38 L16 26 C20 21 30 19 42 22 L52 30 L56 38 Z" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="1.5" />
          <path d="M21 26 L39 26 L45 32 L18 32 Z" fill="#E0F2FE" opacity="0.85" />
          <circle cx="20" cy="41" r="6" fill="#0F172A" stroke="#FACC15" strokeWidth="2" />
          <circle cx="46" cy="41" r="6" fill="#0F172A" stroke="#FACC15" strokeWidth="2" />
        </svg>
      );

    case 'rb-matching-rings':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(244,114,182,0.65)]" aria-hidden="true">
          <circle cx="26" cy="36" r="11" fill="none" stroke="#FDE047" strokeWidth="3.5" />
          <circle cx="38" cy="36" r="11" fill="none" stroke="#F472B6" strokeWidth="3.5" />
          <polygon points="32,12 38,20 32,26 26,20" fill="#BAE6FD" stroke="#FFF" strokeWidth="1.2" />
        </svg>
      );

    case 'rb-celestial-harp':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(52,211,153,0.55)]" aria-hidden="true">
          <path d="M20 50 L20 14 C28 10 44 16 46 28 C48 40 34 48 20 50 Z" fill="none" stroke="#FDE047" strokeWidth="3.5" />
          <line x1="26" y1="15" x2="26" y2="48" stroke="#A7F3D0" strokeWidth="1.3" />
          <line x1="31" y1="16" x2="31" y2="46" stroke="#A7F3D0" strokeWidth="1.3" />
          <line x1="36" y1="18" x2="36" y2="43" stroke="#A7F3D0" strokeWidth="1.3" />
        </svg>
      );

    case 'rb-golden-bouquet':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(250,204,21,0.55)]" aria-hidden="true">
          <polygon points="22,34 42,34 32,56" fill="#B45309" stroke="#FDE68A" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="7" fill="#FB7185" />
          <circle cx="40" cy="24" r="7" fill="#F43F5E" />
          <circle cx="32" cy="18" r="8" fill="#FDE047" />
          <circle cx="32" cy="29" r="6" fill="#FDA4AF" />
        </svg>
      );

    case 'rb-phonograph':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(251,146,60,0.55)]" aria-hidden="true">
          <rect x="16" y="40" width="32" height="12" rx="3" fill="#92400E" stroke="#FCD34D" strokeWidth="1.5" />
          <path d="M28 40 L28 28 C28 18 42 12 48 16 C50 22 44 32 32 32" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
          <ellipse cx="47" cy="19" rx="5" ry="9" transform="rotate(-25 47 19)" fill="#FDE047" />
        </svg>
      );

    case 'rb-magic-carpet':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(96,165,250,0.6)]" aria-hidden="true">
          <path d="M10 38 Q32 22 54 30 L46 46 Q26 38 10 48 Z" fill="#7C3AED" stroke="#FDE047" strokeWidth="2" />
          <path d="M18 38 Q32 29 44 33" stroke="#38BDF8" strokeWidth="2" fill="none" />
        </svg>
      );

    case 'rb-ice-cream':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(251,113,133,0.6)]" aria-hidden="true">
          <polygon points="22,30 42,30 32,56" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.4" />
          <circle cx="26" cy="24" r="8" fill="#F472B6" />
          <circle cx="38" cy="24" r="8" fill="#A855F7" />
          <circle cx="32" cy="17" r="8" fill="#FDE68A" />
        </svg>
      );

    case 'rb-little-lion':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(245,158,11,0.6)]" aria-hidden="true">
          <circle cx="32" cy="34" r="18" fill="#D97706" />
          <circle cx="32" cy="34" r="12" fill="#FDE047" />
          <circle cx="27" cy="32" r="2" fill="#1F2937" />
          <circle cx="37" cy="32" r="2" fill="#1F2937" />
          <polygon points="32,35 29,38 35,38" fill="#92400E" />
        </svg>
      );

    case 'rb-money-tree-bag':
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_0_14px_rgba(250,204,21,0.75)]" aria-hidden="true">
            <defs>
              <linearGradient id="rbBagGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF3C7" />
                <stop offset="55%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
              <linearGradient id="rbBagCoin" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFBEB" />
                <stop offset="45%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            {/* Golden branches & coin leaves */}
            <path d="M32 33 L32 13 M32 23 L22 15 M32 25 L42 16 M32 19 L25 10 M32 19 L39 10" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="21" cy="14" r="3.5" fill="url(#rbBagCoin)" stroke="#92400E" strokeWidth="0.8" />
            <circle cx="25" cy="9" r="3" fill="url(#rbBagCoin)" stroke="#92400E" strokeWidth="0.8" />
            <circle cx="32" cy="8" r="3.8" fill="url(#rbBagCoin)" stroke="#92400E" strokeWidth="0.8" />
            <circle cx="39" cy="10" r="3.2" fill="url(#rbBagCoin)" stroke="#92400E" strokeWidth="0.8" />
            <circle cx="43" cy="16" r="3.5" fill="url(#rbBagCoin)" stroke="#92400E" strokeWidth="0.8" />
            <circle cx="19" cy="21" r="2.8" fill="url(#rbBagCoin)" stroke="#92400E" strokeWidth="0.8" />
            <circle cx="44" cy="23" r="2.8" fill="url(#rbBagCoin)" stroke="#92400E" strokeWidth="0.8" />
            {/* Burlap pouch with crimson tie */}
            <path d="M23 32 C17 36 16 52 24 55 L40 55 C48 52 47 36 41 32 Z" fill="url(#rbBagGrad)" stroke="#FDE68A" strokeWidth="1.4" />
            <rect x="24" y="30" width="16" height="4" rx="2" fill="#DC2626" stroke="#FDE047" strokeWidth="0.9" />
            <circle cx="32" cy="44" r="6" fill="url(#rbBagCoin)" stroke="#78350F" strokeWidth="1" />
            <text x="32" y="47" textAnchor="middle" fill="#78350F" fontSize="8.5" fontWeight="900">$</text>
          </svg>
          <span className="absolute -top-0.5 left-1 text-[10px] text-[#FFFBEB] animate-pulse">✦</span>
          <span className="absolute bottom-1 right-0.5 text-[9px] text-[#FDE047] animate-ping">✦</span>
        </div>
      );

    case 'rb-gold-tree':
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_0_16px_rgba(253,224,71,0.9)]" aria-hidden="true">
            <defs>
              <radialGradient id="rbTreeGlow" cx="50%" cy="38%" r="50%">
                <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#FACC15" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="rbTreeLeaf" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFBEB" />
                <stop offset="50%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            <circle cx="32" cy="27" r="24" fill="url(#rbTreeGlow)" />
            {/* Gold Trunk & Pot */}
            <path d="M29 50 L29 33 L35 33 L35 50 Z" fill="#B45309" stroke="#FDE68A" strokeWidth="1" />
            <ellipse cx="32" cy="52" rx="14" ry="4.5" fill="#D97706" stroke="#FEF08A" strokeWidth="1.2" />
            {/* Lush Golden Canopy of Coins */}
            <circle cx="32" cy="21" r="11" fill="url(#rbTreeLeaf)" stroke="#F59E0B" strokeWidth="1" />
            <circle cx="21" cy="27" r="9" fill="url(#rbTreeLeaf)" stroke="#F59E0B" strokeWidth="1" />
            <circle cx="43" cy="27" r="9" fill="url(#rbTreeLeaf)" stroke="#F59E0B" strokeWidth="1" />
            <circle cx="26" cy="17" r="7" fill="#FEF08A" opacity="0.9" />
            <circle cx="38" cy="18" r="7" fill="#FDE047" opacity="0.9" />
            <circle cx="32" cy="29" r="8" fill="#FACC15" stroke="#FFFBEB" strokeWidth="0.9" />
            <circle cx="23" cy="26" r="3" fill="#FFFBEB" opacity="0.85" />
            <circle cx="39" cy="24" r="3" fill="#FFFBEB" opacity="0.85" />
            <circle cx="32" cy="15" r="3.2" fill="#FFFBEB" opacity="0.9" />
          </svg>
          <span className="absolute top-0 left-1 text-[10px] text-[#FFFBEB] animate-pulse">✨</span>
          <span className="absolute bottom-2 right-0 text-[10px] text-[#FEF08A] animate-ping">✦</span>
        </div>
      );

    case 'rb-gold-bar':
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_0_14px_rgba(245,158,11,0.85)]" aria-hidden="true">
            <defs>
              <linearGradient id="rbIngotGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFBEB" />
                <stop offset="45%" stopColor="#FACC15" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            {/* Colorful jewels & coins behind bar */}
            <polygon points="20,18 26,23 20,29 14,23" fill="#EF4444" stroke="#FECACA" strokeWidth="1.2" />
            <polygon points="41,17 47,22 41,28 35,22" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="1.2" />
            <circle cx="31" cy="20" r="5" fill="#FDE047" stroke="#92400E" strokeWidth="1" />
            <circle cx="49" cy="30" r="4.5" fill="#FDE047" stroke="#92400E" strokeWidth="1" />
            <polygon points="29,26 35,29 32,35 25,31" fill="#10B981" stroke="#A7F3D0" strokeWidth="1" />
            {/* Stacked 3D Gold Bullion Bars */}
            <polygon points="10,43 32,33 50,41 28,51" fill="url(#rbIngotGrad)" stroke="#FEF08A" strokeWidth="1.2" />
            <polygon points="10,43 28,51 28,57 10,49" fill="#B45309" stroke="#FDE68A" strokeWidth="1" />
            <polygon points="28,51 50,41 50,47 28,57" fill="#D97706" stroke="#FDE68A" strokeWidth="1" />
            <polygon points="20,30 39,23 53,30 34,37" fill="url(#rbIngotGrad)" stroke="#FFFBEB" strokeWidth="1.2" />
          </svg>
          <span className="absolute top-0 right-1 text-[10px] text-[#FFFBEB] animate-pulse">✦</span>
        </div>
      );

    case 'rb-gold-star':
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_0_16px_rgba(253,224,71,0.92)]" aria-hidden="true">
            <defs>
              <linearGradient id="rbStarFace" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFBEB" />
                <stop offset="45%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            {/* Shooting gold light streaks */}
            <line x1="12" y1="52" x2="28" y2="36" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            <line x1="52" y1="12" x2="38" y2="26" stroke="#FFFBEB" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
            <circle cx="32" cy="32" r="20" fill="#FACC15" opacity="0.18" />
            <path
              d="M32 7 L38.8 23.2 L56 24.8 L42.8 36.2 L46.8 53.2 L32 44.2 L17.2 53.2 L21.2 36.2 L8 24.8 L25.2 23.2 Z"
              fill="url(#rbStarFace)"
              stroke="#FFFBEB"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M32 11 L36.2 24 L32 32 L27.8 24 Z" fill="#FFFBEB" opacity="0.6" />
          </svg>
          <span className="absolute top-0 left-1 text-[10px] text-[#FFFBEB] animate-ping">✦</span>
          <span className="absolute bottom-1 right-1 text-[10px] text-[#FDE047] animate-pulse">✨</span>
        </div>
      );

    case 'rb-gold-bells':
      return (
        <div className="relative w-14 h-14 flex items-center justify-center">
          <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_0_16px_rgba(251,191,36,0.9)]" aria-hidden="true">
            <defs>
              <linearGradient id="rbBellGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFBEB" />
                <stop offset="45%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            {/* Left Bell */}
            <g transform="rotate(-14 25 32)">
              <path d="M18 18 C18 11 32 11 32 18 L36 38 L14 38 Z" fill="url(#rbBellGrad)" stroke="#FFFBEB" strokeWidth="1.2" />
              <ellipse cx="25" cy="39" rx="11" ry="3.5" fill="#D97706" stroke="#FEF08A" strokeWidth="1" />
              <circle cx="25" cy="43" r="3" fill="#FDE047" />
            </g>
            {/* Right Bell */}
            <g transform="rotate(14 40 34)">
              <path d="M33 20 C33 13 47 13 47 20 L51 40 L29 40 Z" fill="url(#rbBellGrad)" stroke="#FFFBEB" strokeWidth="1.2" />
              <ellipse cx="40" cy="41" rx="11" ry="3.5" fill="#D97706" stroke="#FEF08A" strokeWidth="1" />
              <circle cx="40" cy="45" r="3" fill="#FDE047" />
            </g>
            {/* Red Ribbon Bow */}
            <circle cx="32" cy="14" r="3.5" fill="#EF4444" stroke="#FECACA" strokeWidth="1" />
          </svg>
          <span className="absolute top-1 left-1 text-[10px] text-[#FFFBEB] animate-pulse">✨</span>
          <span className="absolute bottom-1 right-1 text-[10px] text-[#FDE047] animate-ping">✦</span>
        </div>
      );

    case 'rb-locked-bear':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 opacity-40 grayscale-[35%]" aria-hidden="true">
          <circle cx="18" cy="18" r="7" fill="#FB7185" />
          <circle cx="46" cy="18" r="7" fill="#F472B6" />
          <circle cx="24" cy="28" r="5" fill="#FDE68A" />
          <circle cx="40" cy="28" r="5" fill="#FDE68A" />
          <circle cx="32" cy="38" r="13" fill="#FDE68A" />
          <circle cx="28" cy="36" r="1.8" fill="#475569" />
          <circle cx="36" cy="36" r="1.8" fill="#475569" />
          <ellipse cx="32" cy="41" rx="4" ry="3" fill="#FDA4AF" />
        </svg>
      );

    case 'rb-locked-crest':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 opacity-40 grayscale-[35%]" aria-hidden="true">
          <path d="M8 22 C16 18 24 26 28 36 L14 38 Z" fill="#F472B6" />
          <path d="M56 22 C48 18 40 26 36 36 L50 38 Z" fill="#F472B6" />
          <polygon points="32,14 42,30 32,50 22,30" fill="#FBBF24" />
          <circle cx="32" cy="30" r="6" fill="#F43F5E" />
        </svg>
      );

    case 'rb-locked-roses':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 opacity-40 grayscale-[35%]" aria-hidden="true">
          <polygon points="22,36 42,36 32,56" fill="#FDA4AF" />
          <circle cx="26" cy="24" r="7" fill="#FB7185" />
          <circle cx="38" cy="24" r="7" fill="#F43F5E" />
          <circle cx="32" cy="18" r="7.5" fill="#FDA4AF" />
          <circle cx="32" cy="30" r="6.5" fill="#E11D48" />
        </svg>
      );

    default:
      return (
        <span className="text-4xl leading-none py-1.5 drop-shadow-[0_4px_10px_rgba(255,215,0,0.4)]">
          {fallbackIcon}
        </span>
      );
  }
}
