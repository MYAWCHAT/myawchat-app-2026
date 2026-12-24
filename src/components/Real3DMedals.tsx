import React from 'react';
import { motion } from 'motion/react';
import { MEDAL_CATALOG } from '../data/medalData';
import { getMedalColorSpec } from './MedalColorEngine';

export interface MedalDefinition {
  id: 'm-founder' | 'm-bestie' | 'm-cat' | 'm-jackpot';
  name: string;
  desc: string;
  image: string;
  glow: string;
  ringGradient: string;
  stars: number;
}

export const MEDAL_DEFS: MedalDefinition[] = [
  {
    id: 'm-founder',
    name: 'Palace Founder',
    desc: 'Room 1063 Owner',
    image: '/src/assets/images/medal_palace_founder_3d_1796632167587.jpg',
    glow: 'rgba(250, 204, 21, 0.72)',
    ringGradient: 'conic-gradient(from 0deg, #fff6b3, #eab308, #dc2626, #facc15, #fff6b3)',
    stars: 5,
  },
  {
    id: 'm-bestie',
    name: 'Bestie #1',
    desc: 'Top CP Ranking',
    image: '/src/assets/images/medal_bestie_trophy_3d_1796632168445.jpg',
    glow: 'rgba(245, 158, 11, 0.72)',
    ringGradient: 'conic-gradient(from 0deg, #fef08a, #f59e0b, #fbbf24, #d97706, #fef08a)',
    stars: 5,
  },
  {
    id: 'm-cat',
    name: 'SMIXE Cat Hero',
    desc: 'Official Mascot Fan',
    image: '/src/assets/images/medal_cat_hero_3d_1796632168986.jpg',
    glow: 'rgba(168, 85, 247, 0.75)',
    ringGradient: 'conic-gradient(from 0deg, #f5d0fe, #a855f7, #facc15, #7e22ce, #f5d0fe)',
    stars: 5,
  },
  {
    id: 'm-jackpot',
    name: 'Jackpot Legend',
    desc: '50x Slot Winner',
    image: '/src/assets/images/medal_jackpot_legend_3d_1796632170023.jpg',
    glow: 'rgba(56, 189, 248, 0.76)',
    ringGradient: 'conic-gradient(from 0deg, #bae6fd, #2563eb, #facc15, #0284c7, #bae6fd)',
    stars: 4,
  },
];

export const WINGED_PROFILE_MEDAL_IMAGE =
  '/src/assets/images/medal_winged_honor_3d_1796632171285.jpg';

export function getMedalDef(medalId?: string): MedalDefinition {
  const catalogMatch = MEDAL_CATALOG.find((m) => m.id === medalId);
  if (catalogMatch) {
    return {
      id: 'm-founder',
      name: catalogMatch.titleEn,
      desc: catalogMatch.titleAr,
      image: catalogMatch.showcaseImage ?? catalogMatch.colorImage,
      glow: catalogMatch.glowColor,
      ringGradient:
        'conic-gradient(from 0deg, #fff6b3, #eab308, #3b82f6, #facc15, #fff6b3)',
      stars: catalogMatch.stars,
    };
  }
  return MEDAL_DEFS.find((m) => m.id === medalId) ?? MEDAL_DEFS[0];
}

/**
 * 4K 3D Animated Honor Medal — used in Honor Medals grid, Profile, Rooms & Chat
 */
export function Real3DMedal({
  medalId = 'greedy-king',
  size = 76,
  animated = true,
  showStars = false,
  className = '',
}: {
  medalId?: string;
  size?: number;
  animated?: boolean;
  showStars?: boolean;
  className?: string;
}) {
  const catalogMatch = MEDAL_CATALOG.find((m) => m.id === medalId);
  const medal = getMedalDef(medalId);
  const isLarge = size >= 52;

  return (
    <div className={`inline-flex flex-col items-center shrink-0 select-none ${className}`}>
      <motion.div
        animate={animated ? { y: [0, isLarge ? -3.5 : -1.5, 0] } : undefined}
        transition={
          animated ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' } : undefined
        }
        style={{ width: size, height: size }}
        className="relative flex items-center justify-center"
      >
        {catalogMatch ? (() => {
          const colorSpec = catalogMatch.isSilverBase
            ? getMedalColorSpec(catalogMatch)
            : null;
          return (
            <div className="relative z-10 w-full h-full isolate">
              <img
                src={medal.image}
                alt={medal.name}
                referrerPolicy="no-referrer"
                style={{
                  filter: colorSpec
                    ? `url(#${colorSpec.filterId}) saturate(1.22) brightness(1.06) contrast(1.06) drop-shadow(0 0 ${isLarge ? 10 : 5}px ${medal.glow})`
                    : `drop-shadow(0 0 ${isLarge ? 10 : 5}px ${medal.glow})`,
                }}
                className="w-full h-full object-contain brightness-110 contrast-105"
              />
              {colorSpec && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                  style={{
                    background: colorSpec.spatialOverlay,
                    mixBlendMode: 'color',
                    opacity: colorSpec.overlayOpacity,
                    WebkitMaskImage: `url(${medal.image})`,
                    maskImage: `url(${medal.image})`,
                    WebkitMaskSize: 'contain',
                    maskSize: 'contain',
                    WebkitMaskRepeat: 'no-repeat',
                    maskRepeat: 'no-repeat',
                    WebkitMaskPosition: 'center',
                    maskPosition: 'center',
                  }}
                />
              )}
            </div>
          );
        })() : (
          <>
            {/* Rotating metallic light ring */}
            {animated && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 7.5, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full opacity-85 pointer-events-none"
                style={{ background: medal.ringGradient }}
              />
            )}

            {/* Inner 3D medal photo */}
            <div
              className="relative z-10 rounded-full overflow-hidden bg-[#0b0e14] flex items-center justify-center"
              style={{
                width: Math.max(16, size - (isLarge ? 5 : 3)),
                height: Math.max(16, size - (isLarge ? 5 : 3)),
                boxShadow: `0 0 ${isLarge ? 16 : 8}px ${medal.glow}`,
              }}
            >
              <img
                src={medal.image}
                alt={medal.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.06] brightness-110 contrast-105"
              />
              {animated && (
                <span className="animate-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
              )}
            </div>
          </>
        )}

        {/* Twinkling light stars */}
        {animated && isLarge && (
          <>
            <motion.span
              animate={{ scale: [0.65, 1.25, 0.65], opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-0.5 right-1 z-20 text-[10px] text-white pointer-events-none"
            >
              ✦
            </motion.span>
            <motion.span
              animate={{ scale: [0.65, 1.2, 0.65], opacity: [0.35, 0.95, 0.35] }}
              transition={{ duration: 2.2, delay: 0.7, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute bottom-0.5 left-1 z-20 text-[9px] text-[#FEF08A] pointer-events-none"
            >
              ✦
            </motion.span>
          </>
        )}
      </motion.div>

      {showStars && (
        <div className="flex items-center justify-center gap-0.5 mt-1 text-[10px] text-[#FACC15]">
          {Array.from({ length: medal.stars }).map((_, i) => (
            <span key={i}>★</span>
          ))}
        </div>
      )}
    </div>
  );
}

export interface OfficialAccountBadgeDef {
  id: string;
  label: string;
  subtitle: string;
  image: string;
  bgTone: 'dark' | 'light';
  accentBorder: string;
  glow: string;
}

export const OFFICIAL_ACCOUNT_BADGES: OfficialAccountBadgeDef[] = [
  {
    id: 'official',
    label: 'Official',
    subtitle: 'Verified Official Account',
    image: '/assets/badges/official.png',
    bgTone: 'dark',
    accentBorder: '#22C55E',
    glow: 'rgba(34, 197, 94, 0.72)',
  },
  {
    id: 'super_admin',
    label: 'Super Admin',
    subtitle: 'MYAW CHAT Supreme Authority',
    image: '/assets/badges/superadmin.png',
    bgTone: 'dark',
    accentBorder: '#FACC15',
    glow: 'rgba(250, 204, 21, 0.78)',
  },
  {
    id: 'coinseller',
    label: 'Coinseller',
    subtitle: 'Official Coin Merchant',
    image: '/assets/badges/coinseller.png',
    bgTone: 'dark',
    accentBorder: '#3B82F6',
    glow: 'rgba(59, 130, 246, 0.72)',
  },
  {
    id: 'first_recharge',
    label: 'First Recharge',
    subtitle: 'Founder Recharge Honor',
    image: '/assets/badges/firstrecharge.png',
    bgTone: 'dark',
    accentBorder: '#10B981',
    glow: 'rgba(16, 185, 129, 0.72)',
  },
  {
    id: 'milestone_500m',
    label: '500M Shield',
    subtitle: '500M Sapphire 6-Star Crest',
    image: '/assets/badges/500m.png',
    bgTone: 'dark',
    accentBorder: '#60A5FA',
    glow: 'rgba(59, 130, 246, 0.78)',
  },
  {
    id: 'coins_seller_pro',
    label: 'Coin Crown',
    subtitle: 'Official Crown Coins Seller',
    image: '/assets/badges/coincrown.png',
    bgTone: 'dark',
    accentBorder: '#EF4444',
    glow: 'rgba(239, 68, 68, 0.74)',
  },
];

/**
 * Icon-Only Transparent Official Account Badge with golden glow
 */
export function AnimatedOfficialBadge({
  badge,
  size = 42,
  onClick,
}: {
  badge: OfficialAccountBadgeDef;
  size?: number;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={badge.label}
      aria-label={badge.label}
      className="bg-transparent border-0 outline-none shadow-none rounded-none p-0 cursor-pointer select-none shrink-0 transition-transform active:scale-95 hover:scale-110 flex items-center justify-center"
    >
      <img
        src={badge.image}
        alt={badge.label}
        loading="eager"
        decoding="sync"
        referrerPolicy="no-referrer"
        style={{
          width: size,
          height: size,
          filter: 'drop-shadow(0 0 6px rgba(255,215,0,0.8))',
        }}
        className="object-contain bg-transparent border-0 outline-none shadow-none rounded-none p-0 block"
      />
    </button>
  );
}
