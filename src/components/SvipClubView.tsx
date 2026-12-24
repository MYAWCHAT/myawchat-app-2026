import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Settings,
  X,
  Check,
  Briefcase,
  Sparkles,
  Crown,
  Shield,
  Megaphone,
} from 'lucide-react';
import { ProfileSettingsData } from './MeInnerPages';
import { BackpackItem } from '../data/backpackData';

export interface SvipTierConfig {
  level: number;
  code: string;
  guardianName: string;
  vehicleName: string;
  pointsTarget: number;
  pointsTargetLabel: string;
  monthlyCoins: number;
  monthlyCoinsLabel: string;
  heroImage: string;
  crestImage: string;
  nameplateImage: string;
  badgeImage: string;
  frameImage: string;
  roomCardImage: string;
  vehicleImage: string;
  sheetTop: string;
  sheetBottom: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentLight: string;
  accentGlow: string;
  dividerGold: string;
  perksSummary: string[];
}

export const SVIP_COINS_IMAGE = '/assets/svip/svip_coins.png';

export const SVIP_TIERS: SvipTierConfig[] = [
  {
    level: 1,
    code: 'SVIP1',
    guardianName: 'ROYAL WHITE STAG',
    vehicleName: 'Forest Sylvan Stag',
    pointsTarget: 500_000,
    pointsTargetLabel: '500,000 points',
    monthlyCoins: 500_000,
    monthlyCoinsLabel: '500K',
    heroImage: '/assets/svip/svip1_hero.jpg',
    crestImage: '/assets/svip/svip1_crest.jpg',
    nameplateImage: '/assets/svip/svip1_nameplate.png',
    badgeImage: '/assets/svip/svip1_badge.png',
    frameImage: '/assets/svip/svip1_frame.png',
    roomCardImage: '/assets/svip/svip1_roomcard.png',
    vehicleImage: '/assets/svip/svip1_vehicle.jpg',
    sheetTop: '#362116',
    sheetBottom: '#1C100A',
    cardBg: 'rgba(68, 41, 28, 0.78)',
    cardBorder: 'rgba(243, 194, 153, 0.24)',
    accent: '#C97A4B',
    accentLight: '#F3C299',
    accentGlow: 'rgba(201, 122, 75, 0.68)',
    dividerGold: '#E8B87E',
    perksSummary: ['500,000 Monthly Coins', 'Royal Stag Nameplate & Badge', 'Priority Mic Queue'],
  },
  {
    level: 2,
    code: 'SVIP2',
    guardianName: 'EMERALD EAGLE',
    vehicleName: 'Stormwing Emerald Eagle',
    pointsTarget: 900_000,
    pointsTargetLabel: '900,000 points',
    monthlyCoins: 1_000_000,
    monthlyCoinsLabel: '1M',
    heroImage: '/assets/svip/svip2_hero.jpg',
    crestImage: '/assets/svip/svip2_crest.jpg',
    nameplateImage: '/assets/svip/svip2_nameplate.png',
    badgeImage: '/assets/svip/svip2_badge.png',
    frameImage: '/assets/svip/svip2_frame.png',
    roomCardImage: '/assets/svip/svip2_roomcard.png',
    vehicleImage: '/assets/svip/svip2_vehicle.jpg',
    sheetTop: '#074433',
    sheetBottom: '#04271D',
    cardBg: 'rgba(11, 82, 61, 0.78)',
    cardBorder: 'rgba(110, 231, 183, 0.25)',
    accent: '#10B981',
    accentLight: '#A7F3D0',
    accentGlow: 'rgba(16, 185, 129, 0.72)',
    dividerGold: '#F4C97A',
    perksSummary: ['1,000,000 Monthly Coins', 'Emerald Eagle Crest & Frame', 'Stealth Room Entry'],
  },
  {
    level: 3,
    code: 'SVIP3',
    guardianName: 'AZURE STORM WOLF',
    vehicleName: 'Thunderclad Alpha Wolf',
    pointsTarget: 3_000_000,
    pointsTargetLabel: '3M points',
    monthlyCoins: 3_000_000,
    monthlyCoinsLabel: '3M',
    heroImage: '/assets/svip/svip3_hero.jpg',
    crestImage: '/assets/svip/svip3_crest.jpg',
    nameplateImage: '/assets/svip/svip3_nameplate.png',
    badgeImage: '/assets/svip/svip3_badge.png',
    frameImage: '/assets/svip/svip3_frame.png',
    roomCardImage: '/assets/svip/svip3_roomcard.png',
    vehicleImage: '/assets/svip/svip3_vehicle.jpg',
    sheetTop: '#0B2454',
    sheetBottom: '#061533',
    cardBg: 'rgba(16, 48, 108, 0.78)',
    cardBorder: 'rgba(147, 197, 253, 0.26)',
    accent: '#3B82F6',
    accentLight: '#BFDBFE',
    accentGlow: 'rgba(59, 130, 246, 0.76)',
    dividerGold: '#F4C97A',
    perksSummary: ['3,000,000 Monthly Coins', 'Storm Wolf Winged Frame', 'Sapphire Room Info Card'],
  },
  {
    level: 4,
    code: 'SVIP4',
    guardianName: 'AMETHYST BEAR',
    vehicleName: 'Imperial Titan Bear',
    pointsTarget: 7_000_000,
    pointsTargetLabel: '7M points',
    monthlyCoins: 5_000_000,
    monthlyCoinsLabel: '5M',
    heroImage: '/assets/svip/svip4_hero.jpg',
    crestImage: '/assets/svip/svip4_crest.jpg',
    nameplateImage: '/assets/svip/svip4_nameplate.png',
    badgeImage: '/assets/svip/svip4_badge.png',
    frameImage: '/assets/svip/svip4_frame.png',
    roomCardImage: '/assets/svip/svip4_roomcard.png',
    vehicleImage: '/assets/svip/svip4_vehicle.jpg',
    sheetTop: '#3B1157',
    sheetBottom: '#210833',
    cardBg: 'rgba(72, 22, 105, 0.78)',
    cardBorder: 'rgba(216, 180, 254, 0.26)',
    accent: '#A855F7',
    accentLight: '#E9D5FF',
    accentGlow: 'rgba(168, 85, 247, 0.78)',
    dividerGold: '#F4C97A',
    perksSummary: ['5,000,000 Monthly Coins', 'Amethyst Bear Crown Crest', 'Imperial Broadcast Flair'],
  },
  {
    level: 5,
    code: 'SVIP5',
    guardianName: 'INFERNO GOLDEN TIGER',
    vehicleName: 'Sunfire Armored Tiger',
    pointsTarget: 15_000_000,
    pointsTargetLabel: '15M points',
    monthlyCoins: 10_000_000,
    monthlyCoinsLabel: '10M',
    heroImage: '/assets/svip/svip5_hero.jpg',
    crestImage: '/assets/svip/svip5_crest.jpg',
    nameplateImage: '/assets/svip/svip5_nameplate.png',
    badgeImage: '/assets/svip/svip5_badge.png',
    frameImage: '/assets/svip/svip5_frame.png',
    roomCardImage: '/assets/svip/svip5_roomcard.png',
    vehicleImage: '/assets/svip/svip5_vehicle.jpg',
    sheetTop: '#3C230D',
    sheetBottom: '#221307',
    cardBg: 'rgba(76, 44, 16, 0.78)',
    cardBorder: 'rgba(253, 186, 116, 0.28)',
    accent: '#EA580C',
    accentLight: '#FED7AA',
    accentGlow: 'rgba(234, 88, 12, 0.78)',
    dividerGold: '#F5C469',
    perksSummary: ['10,000,000 Monthly Coins', 'Golden Tiger Shield & Frame', 'Flame Entrance Vehicle'],
  },
  {
    level: 6,
    code: 'SVIP6',
    guardianName: 'CRIMSON SOVEREIGN LION',
    vehicleName: 'Royal Crimson War Lion',
    pointsTarget: 30_000_000,
    pointsTargetLabel: '30M points',
    monthlyCoins: 20_000_000,
    monthlyCoinsLabel: '20M',
    heroImage: '/assets/svip/svip6_hero.jpg',
    crestImage: '/assets/svip/svip6_crest.jpg',
    nameplateImage: '/assets/svip/svip6_nameplate.png',
    badgeImage: '/assets/svip/svip6_badge.png',
    frameImage: '/assets/svip/svip6_frame.png',
    roomCardImage: '/assets/svip/svip6_roomcard.png',
    vehicleImage: '/assets/svip/svip6_vehicle.jpg',
    sheetTop: '#420F13',
    sheetBottom: '#240709',
    cardBg: 'rgba(84, 20, 25, 0.78)',
    cardBorder: 'rgba(252, 165, 165, 0.28)',
    accent: '#DC2626',
    accentLight: '#FECACA',
    accentGlow: 'rgba(220, 38, 38, 0.8)',
    dividerGold: '#F5C469',
    perksSummary: ['20,000,000 Monthly Coins', 'Crimson Crowned Lion Frame', 'All-Room VIP Seat Lock'],
  },
  {
    level: 7,
    code: 'SVIP7',
    guardianName: 'CELESTIAL FROST GORILLA',
    vehicleName: 'Gold-Armored Silverback',
    pointsTarget: 54_000_000,
    pointsTargetLabel: '54M points',
    monthlyCoins: 35_000_000,
    monthlyCoinsLabel: '35M',
    heroImage: '/assets/svip/svip7_hero.jpg',
    crestImage: '/assets/svip/svip7_crest.jpg',
    nameplateImage: '/assets/svip/svip7_nameplate.png',
    badgeImage: '/assets/svip/svip7_badge.png',
    frameImage: '/assets/svip/svip7_frame.png',
    roomCardImage: '/assets/svip/svip7_roomcard.png',
    vehicleImage: '/assets/svip/svip7_vehicle.jpg',
    sheetTop: '#161F36',
    sheetBottom: '#0B101E',
    cardBg: 'rgba(28, 40, 68, 0.78)',
    cardBorder: 'rgba(186, 230, 253, 0.28)',
    accent: '#38BDF8',
    accentLight: '#BAE6FD',
    accentGlow: 'rgba(56, 189, 248, 0.82)',
    dividerGold: '#F5C469',
    perksSummary: ['35,000,000 Monthly Coins', 'Frost Gorilla Platinum Crest', 'Starlight Sapphire Card'],
  },
  {
    level: 8,
    code: 'SVIP8',
    guardianName: 'IMPERIAL WAR ELEPHANT',
    vehicleName: 'Gold-Crowned War Elephant',
    pointsTarget: 81_000_000,
    pointsTargetLabel: '81M points',
    monthlyCoins: 50_000_000,
    monthlyCoinsLabel: '50M',
    heroImage: '/assets/svip/svip8_hero.jpg',
    crestImage: '/assets/svip/svip8_crest.jpg',
    nameplateImage: '/assets/svip/svip8_nameplate.png',
    badgeImage: '/assets/svip/svip8_badge.png',
    frameImage: '/assets/svip/svip8_frame.png',
    roomCardImage: '/assets/svip/svip8_roomcard.png',
    vehicleImage: '/assets/svip/svip8_vehicle.jpg',
    sheetTop: '#241D1F',
    sheetBottom: '#130F10',
    cardBg: 'rgba(46, 36, 40, 0.78)',
    cardBorder: 'rgba(253, 224, 71, 0.28)',
    accent: '#D97706',
    accentLight: '#FDE68A',
    accentGlow: 'rgba(217, 119, 6, 0.82)',
    dividerGold: '#F5C469',
    perksSummary: ['50,000,000 Monthly Coins', 'Ruby-Gold Elephant Crest', 'Royal Entrance Parade'],
  },
  {
    level: 9,
    code: 'SVIP9',
    guardianName: 'SOLAR GOLDEN DRAGON',
    vehicleName: '24K Celestial Dragon',
    pointsTarget: 120_000_000,
    pointsTargetLabel: '120M points',
    monthlyCoins: 80_000_000,
    monthlyCoinsLabel: '80M',
    heroImage: '/assets/svip/svip9_hero.jpg',
    crestImage: '/assets/svip/svip9_crest.jpg',
    nameplateImage: '/assets/svip/svip9_nameplate.png',
    badgeImage: '/assets/svip/svip9_badge.png',
    frameImage: '/assets/svip/svip9_frame.png',
    roomCardImage: '/assets/svip/svip9_roomcard.png',
    vehicleImage: '/assets/svip/svip9_vehicle.jpg',
    sheetTop: '#452E09',
    sheetBottom: '#241704',
    cardBg: 'rgba(84, 57, 12, 0.78)',
    cardBorder: 'rgba(254, 240, 138, 0.34)',
    accent: '#FACC15',
    accentLight: '#FEF08A',
    accentGlow: 'rgba(250, 204, 21, 0.88)',
    dividerGold: '#FFE483',
    perksSummary: ['80,000,000 Monthly Coins', 'Supreme 24K Dragon Crest', 'Full Server Golden Glory'],
  },
];

export function getSvipTierConfig(level: number): SvipTierConfig {
  const clamped = Math.max(1, Math.min(9, level || 1));
  return SVIP_TIERS.find((t) => t.level === clamped) ?? SVIP_TIERS[0];
}

export interface SvipRoomCardTheme {
  headerTop: string;
  headerMid: string;
  bodyGradient: string;
  borderGradient: string;
  wingUseGold: boolean;
  wingFilter: string;
  pillGradient: string;
  pillText: string;
  accentInk: string;
}

export function getSvipRoomCardTheme(level: number): SvipRoomCardTheme {
  switch (Math.max(1, Math.min(9, level || 1))) {
    case 1:
      return {
        headerTop: '#B85D3B',
        headerMid: '#E89B7A',
        bodyGradient:
          'linear-gradient(180deg, #C76A47 0%, #ECA88B 19%, #FFF4EC 34%, #FFFFFF 64%, #FFF8F2 100%)',
        borderGradient: 'linear-gradient(180deg, #FFF7ED 0%, #F3B28E 40%, #B85D3B 78%, #FDE68A 100%)',
        wingUseGold: true,
        wingFilter: 'hue-rotate(-14deg) saturate(0.95) brightness(1.12)',
        pillGradient: 'linear-gradient(90deg, #7C2D12, #C2410C, #7C2D12)',
        pillText: '#FFF7ED',
        accentInk: '#9A3412',
      };
    case 2:
      return {
        headerTop: '#059669',
        headerMid: '#34D399',
        bodyGradient:
          'linear-gradient(180deg, #059669 0%, #34D399 19%, #ECFDF5 34%, #FFFFFF 64%, #F0FDF4 100%)',
        borderGradient: 'linear-gradient(180deg, #ECFDF5 0%, #6EE7B7 38%, #047857 78%, #FDE047 100%)',
        wingUseGold: false,
        wingFilter: 'hue-rotate(-52deg) saturate(1.32) brightness(1.12)',
        pillGradient: 'linear-gradient(90deg, #064E3B, #059669, #064E3B)',
        pillText: '#ECFDF5',
        accentInk: '#065F46',
      };
    case 3:
      return {
        headerTop: '#1D4ED8',
        headerMid: '#60A5FA',
        bodyGradient:
          'linear-gradient(180deg, #1D4ED8 0%, #60A5FA 19%, #EFF6FF 34%, #FFFFFF 64%, #F0F9FF 100%)',
        borderGradient: 'linear-gradient(180deg, #EFF6FF 0%, #93C5FD 38%, #1D4ED8 78%, #DBEAFE 100%)',
        wingUseGold: false,
        wingFilter: 'hue-rotate(10deg) saturate(1.26) brightness(1.15)',
        pillGradient: 'linear-gradient(90deg, #1E3A8A, #2563EB, #1E3A8A)',
        pillText: '#EFF6FF',
        accentInk: '#1E40AF',
      };
    case 4:
      return {
        headerTop: '#9333EA',
        headerMid: '#D8B4FE',
        bodyGradient:
          'linear-gradient(180deg, #9333EA 0%, #D88CFF 19%, #FAF5FF 34%, #FFFFFF 64%, #FDF4FF 100%)',
        borderGradient: 'linear-gradient(180deg, #FAF5FF 0%, #E879F9 38%, #7E22CE 78%, #FDE047 100%)',
        wingUseGold: false,
        wingFilter: 'hue-rotate(72deg) saturate(1.38) brightness(1.14)',
        pillGradient: 'linear-gradient(90deg, #4C1D95, #9333EA, #4C1D95)',
        pillText: '#FAF5FF',
        accentInk: '#6B21A8',
      };
    case 5:
      return {
        headerTop: '#EA580C',
        headerMid: '#FDBA74',
        bodyGradient:
          'linear-gradient(180deg, #C2410C 0%, #FB923C 19%, #FFF7ED 34%, #FFFFFF 64%, #FFFBEB 100%)',
        borderGradient: 'linear-gradient(180deg, #FFF7ED 0%, #FDBA74 38%, #C2410C 78%, #FACC15 100%)',
        wingUseGold: true,
        wingFilter: 'hue-rotate(-14deg) saturate(1.25) brightness(1.1)',
        pillGradient: 'linear-gradient(90deg, #7C2D12, #EA580C, #7C2D12)',
        pillText: '#FFF7ED',
        accentInk: '#9A3412',
      };
    case 6:
      return {
        headerTop: '#B91C1C',
        headerMid: '#F87171',
        bodyGradient:
          'linear-gradient(180deg, #B91C1C 0%, #FB7185 19%, #FFF1F2 34%, #FFFFFF 64%, #FEF2F2 100%)',
        borderGradient: 'linear-gradient(180deg, #FFF1F2 0%, #FDE047 38%, #B91C1C 78%, #FCA5A5 100%)',
        wingUseGold: true,
        wingFilter: 'hue-rotate(-22deg) saturate(1.3) brightness(1.08)',
        pillGradient: 'linear-gradient(90deg, #7F1D1D, #DC2626, #7F1D1D)',
        pillText: '#FFF1F2',
        accentInk: '#991B1B',
      };
    case 7:
      return {
        headerTop: '#0284C7',
        headerMid: '#7DD3FC',
        bodyGradient:
          'linear-gradient(180deg, #0369A1 0%, #38BDF8 19%, #F0F9FF 34%, #FFFFFF 64%, #ECFEFF 100%)',
        borderGradient: 'linear-gradient(180deg, #ECFEFF 0%, #7DD3FC 38%, #0284C7 78%, #FDE68A 100%)',
        wingUseGold: false,
        wingFilter: 'saturate(1.22) brightness(1.16)',
        pillGradient: 'linear-gradient(90deg, #0C4A6E, #0284C7, #0C4A6E)',
        pillText: '#F0F9FF',
        accentInk: '#075985',
      };
    case 8:
      return {
        headerTop: '#B45309',
        headerMid: '#F59E0B',
        bodyGradient:
          'linear-gradient(180deg, #92400E 0%, #F59E0B 19%, #FFFBEB 34%, #FFFFFF 64%, #FEFCE8 100%)',
        borderGradient: 'linear-gradient(180deg, #FFFBEB 0%, #FBBF24 38%, #92400E 78%, #FDE047 100%)',
        wingUseGold: true,
        wingFilter: 'contrast(1.1) saturate(1.15) brightness(1.12)',
        pillGradient: 'linear-gradient(90deg, #451A03, #B45309, #451A03)',
        pillText: '#FFFBEB',
        accentInk: '#92400E',
      };
    case 9:
    default:
      return {
        headerTop: '#D97706',
        headerMid: '#FBBF24',
        bodyGradient:
          'linear-gradient(180deg, #D97706 0%, #FBBF24 19%, #FFFBEB 34%, #FFFFFF 64%, #FEF9C3 100%)',
        borderGradient: 'linear-gradient(180deg, #FFFDF0 0%, #FACC15 36%, #B45309 76%, #FEF08A 100%)',
        wingUseGold: true,
        wingFilter: 'brightness(1.14) contrast(1.06) saturate(1.18)',
        pillGradient: 'linear-gradient(90deg, #5C3304, #D97706, #5C3304)',
        pillText: '#FFFBEB',
        accentInk: '#92400E',
      };
  }
}

/**
 * Generates ALL active SVIP items synced directly into My Backpack ("folder on browser")
 * whenever a user activates ANY SVIP level (SVIP1..SVIP9).
 */
export function buildSvipBackpackItems(tier: SvipTierConfig): BackpackItem[] {
  return [
    {
      id: 'svip-pack-frame',
      category: 'frame',
      name: `${tier.code} ${tier.guardianName} Frame`,
      subtitle: `${tier.code} Sculpted Avatar Frame`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.frameImage,
      visualVariant: 'golden_lion',
      accentFrom: tier.accentLight,
      accentTo: tier.accent,
      glowColor: tier.accentGlow,
    },
    {
      id: 'svip-pack-vehicle',
      category: 'car',
      name: `${tier.code} ${tier.vehicleName}`,
      subtitle: `${tier.code} Exclusive Entrance Vehicle`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.vehicleImage,
      visualVariant: 'vip_mount',
      accentFrom: tier.accentLight,
      accentTo: tier.accent,
      glowColor: tier.accentGlow,
    },
    {
      id: 'svip-pack-title',
      category: 'title',
      name: `${tier.code} · ${tier.guardianName}`,
      subtitle: `${tier.code} Nameplate & Shield Badge`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.badgeImage,
      visualVariant: 'ttl_palace',
      accentFrom: tier.accentLight,
      accentTo: tier.accent,
      glowColor: tier.accentGlow,
    },
    {
      id: 'svip-pack-bg',
      category: 'background',
      name: `${tier.code} Room Info Card`,
      subtitle: `${tier.guardianName} Room Card Skin`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.roomCardImage,
      visualVariant: 'bg_vip',
      accentFrom: tier.accent,
      accentTo: tier.sheetBottom,
      glowColor: tier.accentGlow,
    },
    {
      id: 'svip-pack-entrance',
      category: 'entrance',
      name: `${tier.code} Temple Entrance`,
      subtitle: `${tier.guardianName} Royal Arrival`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.crestImage,
      visualVariant: 'ent_aurora',
      accentFrom: tier.accentLight,
      accentTo: tier.accent,
      glowColor: tier.accentGlow,
    },
    {
      id: 'svip-pack-bubble',
      category: 'bubble',
      name: `${tier.code} Palace Bubble`,
      subtitle: `${tier.guardianName} Broadcast Chat Skin`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.badgeImage,
      visualVariant: 'bub_vip',
      accentFrom: tier.accent,
      accentTo: tier.sheetBottom,
      glowColor: tier.accentGlow,
      textColor: '#FFFBEB',
    },
  ];
}

/**
 * Glossy SVIP Nameplate — renders the exact sculpted SVIP1..SVIP9 metallic bar
 */
export function SvipNameplateBadge({
  level,
  height = 24,
  className = '',
}: {
  level: number;
  height?: number;
  className?: string;
}) {
  if (!level || level < 1) return null;
  const tier = getSvipTierConfig(level);
  return (
    <span className={`relative inline-flex items-center shrink-0 select-none ${className}`}>
      <img
        src={tier.nameplateImage}
        alt={tier.code}
        referrerPolicy="no-referrer"
        style={{ height, filter: `drop-shadow(0 0 8px ${tier.accentGlow})` }}
        className="w-auto object-contain brightness-110 contrast-105"
      />
    </span>
  );
}

/**
 * Glossy 3D SVIP Shield Badge — renders the sculpted SVIP1..SVIP9 shield crest
 */
export function SvipShieldBadge({
  level,
  size = 28,
  className = '',
}: {
  level: number;
  size?: number;
  className?: string;
}) {
  if (!level || level < 1) return null;
  const tier = getSvipTierConfig(level);
  return (
    <span
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      title={`${tier.code} · ${tier.guardianName}`}
    >
      <img
        src={tier.badgeImage}
        alt={`${tier.code} Badge`}
        referrerPolicy="no-referrer"
        style={{ filter: `drop-shadow(0 2px 8px ${tier.accentGlow})` }}
        className="w-full h-full object-contain brightness-110 contrast-105"
      />
    </span>
  );
}

/**
 * Animated SVIP Avatar Frame — wraps user's live avatar inside the exact hollowed SVIP1..SVIP9 frame
 */
export function AnimatedSvipAvatarFrame({
  tierLevel,
  size = 96,
  children,
}: {
  tierLevel: number;
  size?: number;
  children: React.ReactNode;
}) {
  const tier = getSvipTierConfig(tierLevel);
  const innerSize = Math.round(size * 0.54);

  return (
    <div
      style={{ width: size, height: size }}
      className="relative inline-flex items-center justify-center shrink-0 select-none"
    >
      <motion.div
        animate={{ scale: [0.94, 1.05, 0.94], opacity: [0.45, 0.85, 0.45] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-1 rounded-full"
        style={{
          background: `radial-gradient(circle, ${tier.accentGlow} 0%, transparent 72%)`,
        }}
      />

      <div
        style={{
          width: innerSize,
          height: innerSize,
          top: '47%',
          boxShadow: `0 0 0 1.5px ${tier.accentLight}, 0 0 10px ${tier.accentGlow}`,
        }}
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 rounded-full overflow-hidden bg-[#06090F] flex items-center justify-center"
      >
        {children}
      </div>

      <motion.div
        animate={{ scale: [1, 1.025, 1], y: [0, -1, 0] }}
        transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      >
        <img
          src={tier.frameImage}
          alt={`${tier.code} Frame`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain brightness-110 contrast-105"
          style={{
            WebkitMaskImage:
              'radial-gradient(circle at 50% 47%, transparent 0%, transparent 24%, rgba(0,0,0,0.92) 27.5%, black 31%)',
            maskImage:
              'radial-gradient(circle at 50% 47%, transparent 0%, transparent 24%, rgba(0,0,0,0.92) 27.5%, black 31%)',
          }}
        />
      </motion.div>
    </div>
  );
}

interface SvipIdentityFeatureDef {
  id:
    | 'coins'
    | 'nameplate'
    | 'badge'
    | 'frame'
    | 'room_card'
    | 'vehicle'
    | 'priority_mic'
    | 'broadcast'
    | 'stealth';
  title: string;
  desc: (tier: SvipTierConfig) => string;
}

const SVIP_IDENTITY_FEATURES: SvipIdentityFeatureDef[] = [
  {
    id: 'coins',
    title: 'SVIP Coins / Month',
    desc: (t) =>
      `Collect ${t.monthlyCoins.toLocaleString()} (${t.monthlyCoinsLabel}) bonus SVIP coins automatically when activating ${t.code}.`,
  },
  {
    id: 'nameplate',
    title: 'SVIP Nameplate',
    desc: (t) =>
      `Sculpted metallic ${t.guardianName} ${t.code} nameplate displayed beside your name in Profile, Rooms, and Chat.`,
  },
  {
    id: 'badge',
    title: 'SVIP Badge',
    desc: (t) =>
      `Glossy 3D ${t.code} ${t.guardianName} shield crest showcased in your account panel & Backpack Event Title folder.`,
  },
  {
    id: 'frame',
    title: 'SVIP Avatar Frame',
    desc: (t) =>
      `Animated sculpted ${t.code} twin-guardian avatar frame wrapping your photo across Profile, Rooms, and Gift Seats.`,
  },
  {
    id: 'room_card',
    title: 'Room Info Card',
    desc: (t) =>
      `High-gloss ${t.code} winged Room Info Card header personalized with your avatar and ${t.guardianName} palace skin.`,
  },
  {
    id: 'vehicle',
    title: 'Vehicle',
    desc: (t) =>
      `Exclusive ${t.vehicleName} 3D arrival ride added immediately to your Backpack Car folder for grand room entrances.`,
  },
  {
    id: 'priority_mic',
    title: 'Priority Mic Seat',
    desc: (t) =>
      `${t.code} unlocks instant priority mic seat queueing, locked-seat override badge, and elevated room host presence.`,
  },
  {
    id: 'broadcast',
    title: 'Palace Broadcast',
    desc: (t) =>
      `Send glowing golden ${t.code} server-wide entrance & gift announcements across all live rooms.`,
  },
  {
    id: 'stealth',
    title: 'Stealth & Shield',
    desc: (t) =>
      `Anti-mute palace shield & stealth room entry toggle tailored for ${t.code} ${t.guardianName} members.`,
  },
];

interface SvipClubViewProps {
  profile: ProfileSettingsData;
  activeSvipLevel: number;
  userCoins: number;
  onActivateSvip: (tier: SvipTierConfig) => void;
  onEquipSvipFrame: (level: number) => void;
  onOpenBackpack?: () => void;
  onOpenWallet?: () => void;
  onShowToast: (msg: string) => void;
  onBack: () => void;
}

export function SvipClubView({
  profile,
  activeSvipLevel,
  onActivateSvip,
  onEquipSvipFrame,
  onOpenBackpack,
  onOpenWallet,
  onShowToast,
  onBack,
}: SvipClubViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<number>(
    activeSvipLevel > 0 ? Math.min(9, activeSvipLevel) : 1
  );
  const [selectedFeatureIdx, setSelectedFeatureIdx] = useState<number | null>(null);
  const [swipeDir, setSwipeDir] = useState<number>(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [recordOpen, setRecordOpen] = useState(false);
  const [displayPrefs, setDisplayPrefs] = useState({
    showNameplate: true,
    showAvatarFrame: true,
    showRoomCard: true,
    showVehicle: true,
  });

  const tabRowRef = useRef<HTMLDivElement | null>(null);
  const pointerStartXRef = useRef<number | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const activeBtn = tabRowRef.current?.querySelector(`[data-svip-tab="${selectedLevel}"]`);
    if (activeBtn && typeof (activeBtn as HTMLElement).scrollIntoView === 'function') {
      (activeBtn as HTMLElement).scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [selectedLevel]);

  const tier = getSvipTierConfig(selectedLevel);
  const effectiveActive = activeSvipLevel > 0 ? Math.min(9, activeSvipLevel) : 0;
  const currentActiveTier = getSvipTierConfig(effectiveActive || 1);
  const isCurrentActive = effectiveActive === tier.level;
  const isUnlocked = effectiveActive >= tier.level;
  const currentPoints = effectiveActive > 0 ? Math.max(500_000, currentActiveTier.pointsTarget) : 500_000;
  const progressPct = isUnlocked
    ? 100
    : Math.max(5, Math.min(96, Math.round((currentPoints / tier.pointsTarget) * 100)));

  const avatarSrc =
    profile.avatarType === 'custom' && profile.customAvatarUrl
      ? profile.customAvatarUrl
      : profile.avatarType === 'real_cat'
      ? '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg'
      : '/src/assets/images/vip_user_avatar_1796472708211.jpg';

  const activeFeature =
    selectedFeatureIdx !== null
      ? SVIP_IDENTITY_FEATURES[
          (selectedFeatureIdx + SVIP_IDENTITY_FEATURES.length) % SVIP_IDENTITY_FEATURES.length
        ]
      : null;

  const prevFeature =
    selectedFeatureIdx !== null
      ? SVIP_IDENTITY_FEATURES[
          (selectedFeatureIdx - 1 + SVIP_IDENTITY_FEATURES.length) % SVIP_IDENTITY_FEATURES.length
        ]
      : null;

  const nextFeature =
    selectedFeatureIdx !== null
      ? SVIP_IDENTITY_FEATURES[(selectedFeatureIdx + 1) % SVIP_IDENTITY_FEATURES.length]
      : null;

  const handlePrevFeature = () => {
    setSwipeDir(-1);
    setSelectedFeatureIdx((idx) =>
      idx === null ? 0 : (idx - 1 + SVIP_IDENTITY_FEATURES.length) % SVIP_IDENTITY_FEATURES.length
    );
  };

  const handleNextFeature = () => {
    setSwipeDir(1);
    setSelectedFeatureIdx((idx) =>
      idx === null ? 0 : (idx + 1) % SVIP_IDENTITY_FEATURES.length
    );
  };

  useEffect(() => {
    if (selectedFeatureIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrevFeature();
      else if (e.key === 'ArrowRight') handleNextFeature();
      else if (e.key === 'Escape') setSelectedFeatureIdx(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedFeatureIdx]);

  const renderFeatureVisual = (feat: SvipIdentityFeatureDef, spotlight = false) => {
    switch (feat.id) {
      case 'coins':
        return (
          <div className="relative flex flex-col items-center justify-center">
            <img
              src={SVIP_COINS_IMAGE}
              alt="SVIP Coins"
              referrerPolicy="no-referrer"
              className={`${spotlight ? 'w-24 h-24' : 'w-[74px] h-[64px]'} object-contain drop-shadow-[0_6px_14px_rgba(250,204,21,0.45)]`}
            />
            {spotlight && (
              <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#FACC15]/20 border border-[#FACC15]/60 text-[11px] font-black text-[#FEF08A] font-mono">
                +{tier.monthlyCoinsLabel} / month
              </span>
            )}
          </div>
        );

      case 'nameplate':
        return (
          <div className="relative flex items-center justify-center w-full px-1">
            <img
              src={tier.nameplateImage}
              alt={`${tier.code} Nameplate`}
              referrerPolicy="no-referrer"
              className={`${spotlight ? 'h-12' : 'h-9'} w-auto object-contain brightness-110`}
              style={{ filter: `drop-shadow(0 4px 12px ${tier.accentGlow})` }}
            />
          </div>
        );

      case 'badge':
        return (
          <motion.div
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="relative flex items-center justify-center"
          >
            <img
              src={tier.badgeImage}
              alt={`${tier.code} Badge`}
              referrerPolicy="no-referrer"
              className={`${spotlight ? 'w-28 h-24' : 'w-[86px] h-[72px]'} object-contain brightness-110 contrast-105`}
              style={{ filter: `drop-shadow(0 6px 14px ${tier.accentGlow})` }}
            />
          </motion.div>
        );

      case 'frame':
        return (
          <AnimatedSvipAvatarFrame tierLevel={tier.level} size={spotlight ? 104 : 80}>
            <img src={avatarSrc} alt={profile.name} className="w-full h-full object-cover" />
          </AnimatedSvipAvatarFrame>
        );

      case 'room_card':
        return (
          <div className={`relative ${spotlight ? 'w-28 h-24' : 'w-[86px] h-[70px]'} flex items-center justify-center`}>
            <img
              src={tier.roomCardImage}
              alt={`${tier.code} Room Info Card`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-lg shadow-md"
            />
            {/* Personalize center circular medallion with user avatar (mascot/profile) */}
            <div
              className="absolute left-1/2 -translate-x-1/2 rounded-full overflow-hidden border border-white/90 shadow"
              style={{
                top: '13%',
                width: spotlight ? 24 : 18,
                height: spotlight ? 24 : 18,
              }}
            >
              <img src={avatarSrc} alt={profile.name} className="w-full h-full object-cover" />
            </div>
          </div>
        );

      case 'vehicle':
        return (
          <div
            className={`relative ${
              spotlight ? 'w-28 h-24' : 'w-[82px] h-[70px]'
            } rounded-2xl overflow-hidden border shadow-lg`}
            style={{
              borderColor: `${tier.accentLight}75`,
              boxShadow: `0 6px 16px ${tier.accentGlow}`,
            }}
          >
            <img
              src={tier.vehicleImage}
              alt={tier.vehicleName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-105 brightness-110"
            />
            <span className="animate-shimmer pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          </div>
        );

      case 'priority_mic':
        return (
          <div
            className={`${spotlight ? 'w-20 h-20' : 'w-14 h-14'} rounded-2xl border flex items-center justify-center shadow-lg`}
            style={{
              borderColor: tier.dividerGold,
              background: `linear-gradient(145deg, ${tier.accent}55 0%, ${tier.sheetBottom} 100%)`,
              boxShadow: `0 0 16px ${tier.accentGlow}`,
            }}
          >
            <Crown className={`${spotlight ? 'w-9 h-9' : 'w-7 h-7'} text-[#FFE483]`} />
          </div>
        );

      case 'broadcast':
        return (
          <div
            className={`${spotlight ? 'w-20 h-20' : 'w-14 h-14'} rounded-2xl border flex items-center justify-center shadow-lg`}
            style={{
              borderColor: tier.dividerGold,
              background: `linear-gradient(145deg, ${tier.accent}55 0%, ${tier.sheetBottom} 100%)`,
              boxShadow: `0 0 16px ${tier.accentGlow}`,
            }}
          >
            <Megaphone className={`${spotlight ? 'w-9 h-9' : 'w-7 h-7'} text-[#FFE483]`} />
          </div>
        );

      case 'stealth':
      default:
        return (
          <div
            className={`${spotlight ? 'w-20 h-20' : 'w-14 h-14'} rounded-2xl border flex items-center justify-center shadow-lg`}
            style={{
              borderColor: tier.dividerGold,
              background: `linear-gradient(145deg, ${tier.accent}55 0%, ${tier.sheetBottom} 100%)`,
              boxShadow: `0 0 16px ${tier.accentGlow}`,
            }}
          >
            <Shield className={`${spotlight ? 'w-9 h-9' : 'w-7 h-7'} text-[#FFE483]`} />
          </div>
        );
    }
  };

  return (
    <div
      className="relative min-h-screen text-white select-none flex flex-col overflow-x-hidden"
      style={{ backgroundColor: tier.sheetBottom }}
    >
      {/* Top Temple Stage & Hero Crest (Matches SVIP1..SVIP9 Screenshots) */}
      <div className="relative w-full overflow-hidden">
        {/* Background Hero Stage Image */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tier.code}
            initial={{ opacity: 0.35, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: 0.28 }}
            className="relative w-full aspect-[1080/760] min-h-[300px] max-h-[370px] overflow-hidden"
          >
            <img
              src={tier.heroImage}
              alt={`${tier.code} ${tier.guardianName}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center brightness-105 contrast-105"
            />
            {/* Top scrim so header & tabs always pop with crisp legibility */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 via-black/45 to-transparent"
            />
            {/* Glossy animated light sweep over the sculpted 3D crest */}
            <span className="animate-shimmer pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            {/* Ambient floating golden dust */}
            {[
              { left: '18%', top: '34%', delay: 0 },
              { left: '82%', top: '30%', delay: 0.8 },
              { left: '26%', top: '70%', delay: 1.4 },
              { left: '74%', top: '66%', delay: 0.4 },
            ].map((dot, idx) => (
              <motion.span
                key={idx}
                animate={{ opacity: [0.25, 0.95, 0.25], y: [0, -7, 0] }}
                transition={{ duration: 2.8 + idx * 0.3, delay: dot.delay, repeat: Infinity }}
                style={{ left: dot.left, top: dot.top, boxShadow: `0 0 10px ${tier.accentGlow}` }}
                className="pointer-events-none absolute w-1.5 h-1.5 rounded-full bg-[#FEF08A]"
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Overlaid Header (< | SVIP Club | Gear | ?) */}
        <header className="absolute top-0 inset-x-0 z-30 max-w-lg mx-auto px-3.5 pt-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Profile"
            className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <h1
            className="text-lg font-extrabold tracking-wide"
            style={{
              background: 'linear-gradient(180deg, #FFF7CC 0%, #FACC15 55%, #D97706 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.85))',
            }}
          >
            SVIP Club
          </h1>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="SVIP Settings"
              className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 border border-white/20 flex items-center justify-center text-white/90 transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              aria-label="SVIP Rules"
              className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 border border-white/20 flex items-center justify-center text-white/90 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Overlaid SVIP1 .. SVIP9 Pill Selector Row */}
        <div
          ref={tabRowRef}
          className="absolute top-12 inset-x-0 z-30 max-w-lg mx-auto px-3 py-1.5 flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {SVIP_TIERS.map((t) => {
            const active = t.level === selectedLevel;
            return (
              <button
                key={t.code}
                data-svip-tab={t.level}
                type="button"
                onClick={() => setSelectedLevel(t.level)}
                className={`relative shrink-0 rounded-lg px-3 py-1 text-xs font-extrabold tracking-wide transition-all cursor-pointer overflow-hidden ${
                  active
                    ? 'text-[#1E1203] shadow-[0_4px_14px_rgba(250,204,21,0.5)] scale-[1.03]'
                    : 'text-white/90 bg-black/55 hover:bg-black/75 border border-white/15'
                }`}
                style={
                  active
                    ? {
                        background:
                          'linear-gradient(180deg, #FFF3B0 0%, #FACC15 55%, #D99B16 100%)',
                        border: '1px solid #FFF7CC',
                      }
                    : undefined
                }
              >
                <span className="relative z-10">{t.code}</span>
                {active && (
                  <span className="animate-shimmer pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Curved Translucent Glossy SVIP Identity Panel (Matches Screenshots) */}
      <div
        className="relative z-20 -mt-5 flex-1 rounded-t-[26px] border-t px-3.5 pt-4 pb-6 transition-colors duration-300"
        style={{
          borderColor: `${tier.accentLight}35`,
          background: `linear-gradient(180deg, ${tier.sheetTop}F2 0%, ${tier.sheetBottom}FF 45%, #0D0B0E 100%)`,
          boxShadow: '0 -12px 32px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.18)',
        }}
      >
        <div className="max-w-lg mx-auto space-y-4">
          {/* Ornate Filigree + Leaf Divider: SVIP Identity */}
          <div className="flex items-center justify-center gap-2.5 pt-0.5">
            <svg viewBox="0 0 64 14" className="w-12 h-3 shrink-0" fill="none">
              <path
                d="M2 7 H36 M36 7 C40 3, 45 3, 47 7 C49 11, 53 10, 54 6"
                stroke={tier.dividerGold}
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path d="M56 3 L62 7 L56 11 L58 7 Z" fill={tier.dividerGold} />
            </svg>
            <h2
              className="text-sm font-extrabold tracking-wide"
              style={{ color: tier.dividerGold }}
            >
              SVIP Identity
            </h2>
            <svg viewBox="0 0 64 14" className="w-12 h-3 shrink-0 -scale-x-100" fill="none">
              <path
                d="M2 7 H36 M36 7 C40 3, 45 3, 47 7 C49 11, 53 10, 54 6"
                stroke={tier.dividerGold}
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path d="M56 3 L62 7 L56 11 L58 7 Z" fill={tier.dividerGold} />
            </svg>
          </div>

          {/* Active Folder Quick Sync Banner */}
          {isCurrentActive && onOpenBackpack && (
            <button
              type="button"
              onClick={onOpenBackpack}
              className="w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-extrabold text-white shadow-lg cursor-pointer active:scale-[0.98] transition-transform"
              style={{
                borderColor: `${tier.accentLight}75`,
                background: `linear-gradient(90deg, ${tier.cardBg}, rgba(6, 78, 59, 0.72))`,
                boxShadow: `0 4px 16px ${tier.accentGlow}`,
              }}
            >
              <span className="flex items-center gap-2 truncate">
                <Briefcase className="w-4 h-4 text-[#FACC15] shrink-0" />
                <span className="truncate">{tier.code} perks synced inside My Backpack</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FACC15] text-black text-[10px] font-black shrink-0">
                Open Folder →
              </span>
            </button>
          )}

          {/* 3-Column Glossy SVIP Feature Cards Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            {SVIP_IDENTITY_FEATURES.map((feat, idx) => (
              <button
                key={feat.id}
                type="button"
                onClick={() => {
                  setSwipeDir(1);
                  setSelectedFeatureIdx(idx);
                }}
                className="group relative rounded-2xl border px-1.5 pt-2.5 pb-2.5 min-h-[124px] flex flex-col items-center justify-between gap-1.5 overflow-hidden transition-transform active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: tier.cardBg,
                  borderColor: tier.cardBorder,
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.16), 0 8px 18px rgba(0,0,0,0.38)',
                }}
              >
                {/* Glossy top sheen inside each card */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-white/[0.12] to-transparent"
                />

                {isUnlocked && (
                  <span
                    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full z-20"
                    style={{
                      backgroundColor: tier.accentLight,
                      boxShadow: `0 0 6px ${tier.accentGlow}`,
                    }}
                  />
                )}

                <div className="relative z-10 flex-1 w-full flex items-center justify-center">
                  {renderFeatureVisual(feat)}
                </div>

                <span
                  className="relative z-10 text-[11px] font-bold leading-tight text-center px-0.5"
                  style={{ color: tier.dividerGold }}
                >
                  {feat.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky Bottom SVIP Status, Points Progress & Recharge/Activate Dock (Matches Screenshots) */}
      <footer className="sticky bottom-0 z-30 bg-[#1B1817]/95 backdrop-blur-md border-t border-white/10 px-3.5 pt-2.5 pb-3 shrink-0 shadow-[0_-8px_24px_rgba(0,0,0,0.65)]">
        <div className="max-w-lg mx-auto space-y-2">
          {/* Top Status Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#D4AF37]/80 bg-[#A8431B] flex items-center justify-center shrink-0">
                <img
                  src={avatarSrc}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-semibold text-white/90 whitespace-nowrap">
                    {effectiveActive > 0 ? 'Expired: 2027-01-31' : 'Ready to Activate'}
                  </span>
                  <SvipNameplateBadge level={effectiveActive || 1} height={18} />
                </div>
                <p className="text-[11px] text-white/80 font-medium truncate">
                  This Month&apos;s SVIP Points:{' '}
                  <strong className="text-[#FACC15] font-mono tabular-nums">
                    {currentPoints.toLocaleString()}
                  </strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRecordOpen(true)}
              className="text-xs font-bold text-white/80 hover:text-white flex items-center gap-0.5 cursor-pointer shrink-0"
            >
              <span>Record</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bottom Progress Bar + Glossy Gold Action Pill */}
          <div className="flex items-center gap-3">
            <div className="flex-1 space-y-1">
              <div className="relative h-4 flex items-center">
                <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${progressPct}%`,
                      background: 'linear-gradient(90deg, #FACC15, #FDE047)',
                      boxShadow: '0 0 10px rgba(250, 204, 21, 0.7)',
                    }}
                  />
                </div>
                <span
                  className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#FEF08A] border-2 border-[#D97706] shadow-[0_0_10px_rgba(250,204,21,0.9)] transition-all duration-300"
                  style={{ left: `calc(${Math.min(progressPct, 96)}% - 7px)` }}
                />
                {/* Target Nameplate sitting cleanly at the right end of progress bar */}
                <div className="ml-2 shrink-0">
                  <SvipNameplateBadge level={tier.level} height={19} />
                </div>
              </div>
              <div className="flex items-center justify-between text-[10px] text-white/70 font-mono tabular-nums pr-2">
                <span>0</span>
                <span>{tier.pointsTargetLabel}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (isCurrentActive) {
                  if (onOpenWallet) {
                    onOpenWallet();
                  } else {
                    onShowToast(`${tier.code} is active!`);
                  }
                } else {
                  onActivateSvip(tier);
                }
              }}
              className="relative px-5 py-2 rounded-full font-extrabold text-xs text-[#231402] border border-[#FFF7CC] shadow-[0_4px_16px_rgba(250,204,21,0.45)] overflow-hidden cursor-pointer active:scale-95 transition-transform shrink-0"
              style={{
                background: 'linear-gradient(180deg, #FFF3B0 0%, #FACC15 55%, #D99B16 100%)',
              }}
            >
              <span className="relative z-10">
                {isCurrentActive ? 'Recharge' : isUnlocked ? `Switch ${tier.code}` : 'Activate'}
              </span>
              <span className="animate-shimmer pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
            </button>
          </div>
        </div>
      </footer>

      {/* Modals via Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="relative z-[95]">
            <AnimatePresence>
              {/* Swipeable SVIP Privilege Preview Carousel */}
              {activeFeature && selectedFeatureIdx !== null && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedFeatureIdx(null)}
                  className="fixed inset-0 z-[95] bg-black/80 flex items-end justify-center"
                >
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => {
                      pointerStartXRef.current = e.clientX;
                    }}
                    onPointerUp={(e) => {
                      if (pointerStartXRef.current === null) return;
                      const delta = e.clientX - pointerStartXRef.current;
                      pointerStartXRef.current = null;
                      if (delta < -38) handleNextFeature();
                      else if (delta > 38) handlePrevFeature();
                    }}
                    onPointerCancel={() => {
                      pointerStartXRef.current = null;
                    }}
                    className="relative w-full max-w-lg rounded-t-[28px] border-t px-4 pt-3 pb-7 text-center text-white shadow-[0_-14px_45px_rgba(0,0,0,0.85)] select-none overflow-hidden touch-pan-y"
                    style={{
                      borderColor: `${tier.accentLight}45`,
                      background: `linear-gradient(180deg, ${tier.sheetTop}F8 0%, ${tier.sheetBottom}FF 100%)`,
                    }}
                  >
                    <div
                      onClick={() => setSelectedFeatureIdx(null)}
                      className="w-10 h-1 rounded-full bg-white/30 mx-auto mb-4 cursor-pointer"
                    />

                    <h3
                      className="text-sm font-extrabold tracking-[0.2em] uppercase mb-5"
                      style={{
                        color: tier.accentLight,
                        textShadow: `0 0 12px ${tier.accentGlow}`,
                      }}
                    >
                      {tier.code} IDENTITY
                    </h3>

                    <div className="relative flex items-center justify-center h-36 mb-4">
                      <button
                        type="button"
                        onClick={handlePrevFeature}
                        aria-label="Previous SVIP feature"
                        className="absolute left-0 z-30 w-10 h-10 rounded-full flex items-center justify-center text-white cursor-pointer active:scale-90 transition-transform"
                        style={{
                          background: `radial-gradient(circle, ${tier.accent}45 0%, rgba(10,12,18,0.88) 100%)`,
                          border: `1.5px solid ${tier.accentLight}88`,
                          boxShadow: `0 0 14px ${tier.accentGlow}`,
                        }}
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>

                      {prevFeature && (
                        <button
                          type="button"
                          onClick={handlePrevFeature}
                          aria-label={prevFeature.title}
                          className="absolute -left-2 sm:left-4 z-10 w-24 h-24 flex items-center justify-center opacity-35 scale-75 cursor-pointer hover:opacity-55"
                        >
                          {renderFeatureVisual(prevFeature)}
                        </button>
                      )}

                      <div className="relative z-20 flex items-center justify-center w-36 h-32">
                        <div
                          className="pointer-events-none absolute inset-0 rounded-full"
                          style={{
                            background: `radial-gradient(circle, ${tier.accentGlow} 0%, transparent 70%)`,
                          }}
                        />
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={`${tier.code}-${activeFeature.id}`}
                            initial={{ opacity: 0, x: swipeDir * 44, scale: 1 }}
                            animate={{ opacity: 1, x: 0, scale: 1.08 }}
                            exit={{ opacity: 0, x: swipeDir * -44, scale: 1 }}
                            transition={{ duration: 0.22, ease: 'easeOut' }}
                            className="relative z-10 flex items-center justify-center"
                          >
                            {renderFeatureVisual(activeFeature, true)}
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      {nextFeature && (
                        <button
                          type="button"
                          onClick={handleNextFeature}
                          aria-label={nextFeature.title}
                          className="absolute -right-2 sm:right-4 z-10 w-24 h-24 flex items-center justify-center opacity-35 scale-75 cursor-pointer hover:opacity-55"
                        >
                          {renderFeatureVisual(nextFeature)}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleNextFeature}
                        aria-label="Next SVIP feature"
                        className="absolute right-0 z-30 w-10 h-10 rounded-full flex items-center justify-center text-white cursor-pointer active:scale-90 transition-transform"
                        style={{
                          background: `radial-gradient(circle, ${tier.accent}45 0%, rgba(10,12,18,0.88) 100%)`,
                          border: `1.5px solid ${tier.accentLight}88`,
                          boxShadow: `0 0 14px ${tier.accentGlow}`,
                        }}
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>

                    <h4 className="text-base font-extrabold text-white tracking-wide mb-2">
                      {activeFeature.title}
                    </h4>

                    <div
                      className="inline-flex items-center justify-center px-3.5 py-0.5 rounded-full text-[11px] font-bold mb-3 border"
                      style={{
                        color: tier.accentLight,
                        borderColor: `${tier.accentLight}45`,
                        background: `${tier.sheetBottom}CC`,
                      }}
                    >
                      {((selectedFeatureIdx % SVIP_IDENTITY_FEATURES.length) +
                        SVIP_IDENTITY_FEATURES.length) %
                        SVIP_IDENTITY_FEATURES.length +
                        1}
                      /{SVIP_IDENTITY_FEATURES.length}
                    </div>

                    <p className="text-xs text-white/80 max-w-xs mx-auto leading-relaxed mb-4">
                      {activeFeature.desc(tier)}
                    </p>

                    <div className="flex items-center justify-center gap-2 max-w-xs mx-auto">
                      {activeFeature.id === 'frame' && isUnlocked && (
                        <button
                          type="button"
                          onClick={() => {
                            onEquipSvipFrame(tier.level);
                            onShowToast(`✓ ${tier.code} Avatar Frame equipped!`);
                          }}
                          className="btn-gold flex-1 py-2.5 rounded-full text-xs cursor-pointer"
                        >
                          Equip {tier.code} Frame
                        </button>
                      )}
                      {!isCurrentActive && (
                        <button
                          type="button"
                          onClick={() => {
                            onActivateSvip(tier);
                            setSelectedFeatureIdx(null);
                          }}
                          className="btn-gold flex-1 py-2.5 rounded-full text-xs cursor-pointer"
                        >
                          Activate {tier.code}
                        </button>
                      )}
                      {isCurrentActive && onOpenBackpack && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFeatureIdx(null);
                            onOpenBackpack();
                          }}
                          className="px-5 py-2.5 rounded-full border text-xs font-extrabold text-white cursor-pointer"
                          style={{
                            borderColor: `${tier.accentLight}60`,
                            background: 'rgba(255,255,255,0.08)',
                          }}
                        >
                          Open in My Backpack →
                        </button>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Settings Modal */}
              {settingsOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSettingsOpen(false)}
                  className="fixed inset-0 z-[95] bg-black/80 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.92 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.92 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-sm rounded-3xl bg-[#151210] border-2 border-[#FACC15] p-5 space-y-3 text-white shadow-2xl"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-[#FACC15]">SVIP Display Settings</h3>
                      <button
                        type="button"
                        onClick={() => setSettingsOpen(false)}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {(
                      [
                        { key: 'showNameplate', label: 'Show SVIP Nameplate in Profile & Rooms' },
                        { key: 'showAvatarFrame', label: 'Use SVIP Avatar Frame' },
                        { key: 'showRoomCard', label: 'Show SVIP Room Info Card' },
                        { key: 'showVehicle', label: 'Enable SVIP Entrance Vehicle' },
                      ] as const
                    ).map((item) => (
                      <div key={item.key} className="flex items-center justify-between py-2 border-b border-white/10 last:border-none">
                        <span className="text-xs font-semibold text-white/90">{item.label}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setDisplayPrefs((p) => ({ ...p, [item.key]: !p[item.key] }));
                            onShowToast(`${item.label} updated ✓`);
                          }}
                          className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                            displayPrefs[item.key] ? 'bg-[#FACC15]' : 'bg-white/20'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full bg-black transition-transform ${
                              displayPrefs[item.key] ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </motion.div>
                </motion.div>
              )}

              {/* Rules Modal */}
              {rulesOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setRulesOpen(false)}
                  className="fixed inset-0 z-[95] bg-black/80 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.92 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.92 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-sm rounded-3xl bg-[#151210] border-2 border-[#FACC15] p-5 space-y-3 text-white shadow-2xl"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-[#FACC15]">SVIP Club Rules</h3>
                      <button
                        type="button"
                        onClick={() => setRulesOpen(false)}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-white/80 leading-relaxed">
                      • SVIP Club spans tiers <strong>SVIP1 (Royal White Stag)</strong> up to{' '}
                      <strong>SVIP9 (Solar Golden Dragon)</strong>.
                    </p>
                    <p className="text-xs text-white/80 leading-relaxed">
                      • Activating any SVIP tier awards monthly SVIP Coins and automatically places your SVIP Nameplate, Shield Badge, Avatar Frame, Room Info Card, and Entrance Vehicle inside <strong>My Backpack</strong>.
                    </p>
                  </motion.div>
                </motion.div>
              )}

              {/* Record Modal */}
              {recordOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setRecordOpen(false)}
                  className="fixed inset-0 z-[95] bg-black/80 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.92 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.92 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-sm rounded-3xl bg-[#151210] border-2 border-[#FACC15] p-5 space-y-3 text-white shadow-2xl"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-[#FACC15] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        SVIP Points Record
                      </h3>
                      <button
                        type="button"
                        onClick={() => setRecordOpen(false)}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="rounded-2xl bg-black/45 border border-white/10 p-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-white/65">Current Active Tier</p>
                        <p className="text-sm font-extrabold text-[#FACC15]">
                          {effectiveActive > 0 ? `${currentActiveTier.code} · ${currentActiveTier.guardianName}` : 'SVIP1 Ready'}
                        </p>
                      </div>
                      <SvipNameplateBadge level={effectiveActive || 1} height={22} />
                    </div>
                    <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                      {SVIP_TIERS.map((st) => {
                        const unlocked = effectiveActive >= st.level;
                        return (
                          <div
                            key={st.code}
                            className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <SvipNameplateBadge level={st.level} height={18} />
                              <span className="text-white/80 font-mono">{st.pointsTargetLabel}</span>
                            </div>
                            {unlocked ? (
                              <span className="text-[#34D399] font-extrabold flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Unlocked
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedLevel(st.level);
                                  onActivateSvip(st);
                                  setRecordOpen(false);
                                }}
                                className="px-2.5 py-0.5 rounded-full bg-[#FACC15] text-black text-[10px] font-black cursor-pointer"
                              >
                                Activate
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>,
          document.body
        )}
    </div>
  );
}
