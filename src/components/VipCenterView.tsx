import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  X,
  Check,
  Briefcase,
  ImagePlus,
  Smile,
  Crown,
  Gift,
  Calendar,
  Coins,
  Lock,
} from 'lucide-react';
import { ProfileSettingsData } from './MeInnerPages';
import {
  VipOrnateWingFrame,
  getVipFramePalette,
} from './VipOrnateFrame';
import { SvipNameplateBadge, getSvipTierConfig } from './SvipClubView';
import { BackpackItem } from '../data/backpackData';
import {
  VIP_PRICES,
  WEEKLY_RECHARGE_REWARDS,
  MONTHLY_RECHARGE_REWARDS,
  UserRechargeRewardLedger,
  WeeklyRechargeReward,
  MonthlyRechargeReward,
  formatShortCoins,
} from '../data/vipRewardsData';

export const RARE_MOUNT_IMAGE = '/src/assets/images/vip_rare_mount_1796591071521.jpg';
export const VIP_SEVEN_FRAMES_SHOWCASE = '/src/assets/images/vip_seven_frames_clean_1796595980562.jpg';
export const VIP_VELVET_PODIUM_IMAGE = '/src/assets/images/vip_velvet_podium_4k_1796597191909.jpg';
export const VIP_WINGED_DIVIDER_IMAGE = '/src/assets/images/vip_winged_divider_4k_1796597193096.jpg';

export interface VipTierConfig {
  level: number;
  code: string;
  guardianName: string;
  color: string;
  usernameColor: string;
  profileCardBackground: string;
  entranceShow: string;
  entranceVideo: string;
  entrancePoster: string;
  profileFrame: string;
  tokenImage: string;
  privilegesCount: number;
  nobleUnlockedCount: number;
  totalBonusCoins: number;
  dailyClaimCoins: number;
  dailyCoinsShort: string;
  rechargeTargetCoins: number;
  rechargeTargetLabel: string;
  rechargeRemainingFormatted: string;
  taskBonusPct: number;
  mallDiscountPct: number;
  expAccel: string | null;
  priceText: string;
  priceUSD: number;
  bonusCoins: number;
  bonusText: string;
  days: number;
  canBuy: boolean;
  curtainTop: string;
  curtainMid: string;
  curtainDark: string;
  accent: string;
  accentLight: string;
  accentGlow: string;
}

export const VIP_TIERS: VipTierConfig[] = [
  {
    level: 1,
    code: 'VIP1',
    guardianName: 'WOLF',
    color: '#00C853',
    usernameColor: '#00C853',
    profileCardBackground: '/assets/vip/card_1.png',
    entranceShow: '/assets/vip/entrance_1.jpg',
    entranceVideo: '/assets/aistudio/VID-20261223-WA0020_a69e45e1.mp4',
    entrancePoster: '/assets/frames/vip1_wolf_poster.jpg',
    profileFrame: '/assets/vip/frame_1.png',
    tokenImage: '/assets/vip/frame_1.png',
    privilegesCount: 6,
    nobleUnlockedCount: 7,
    totalBonusCoins: 600_000_000,
    dailyClaimCoins: 20_000_000,
    dailyCoinsShort: '600M',
    rechargeTargetCoins: 19 * 500_000_000,
    rechargeTargetLabel: '9.5B',
    rechargeRemainingFormatted: '9,500,000,000',
    taskBonusPct: 10,
    mallDiscountPct: 5,
    expAccel: '5%Exp',
    priceText: '$19/30 days',
    priceUSD: 19,
    bonusCoins: 600_000_000,
    bonusText: '600M',
    days: 30,
    canBuy: true,
    curtainTop: '#052E16',
    curtainMid: '#0A4D24',
    curtainDark: '#031209',
    accent: '#00C853',
    accentLight: '#69F0AE',
    accentGlow: 'rgba(0,200,83,0.75)',
  },
  {
    level: 2,
    code: 'VIP2',
    guardianName: 'EAGLE',
    color: '#2196F3',
    usernameColor: '#2196F3',
    profileCardBackground: '/assets/vip/card_2.png',
    entranceShow: '/assets/vip/entrance_2.jpg',
    entranceVideo: '/assets/aistudio/VID-20261223-WA0017_78067cf8.mp4',
    entrancePoster: '/assets/frames/vip2_eagle_poster.jpg',
    profileFrame: '/assets/vip/frame_2.png',
    tokenImage: '/assets/vip/frame_2.png',
    privilegesCount: 7,
    nobleUnlockedCount: 8,
    totalBonusCoins: 1_600_000_000,
    dailyClaimCoins: 53_000_000,
    dailyCoinsShort: '1.6B',
    rechargeTargetCoins: 49 * 500_000_000,
    rechargeTargetLabel: '24.5B',
    rechargeRemainingFormatted: '24,500,000,000',
    taskBonusPct: 20,
    mallDiscountPct: 10,
    expAccel: '8%Exp',
    priceText: '$49/30 days',
    priceUSD: 49,
    bonusCoins: 1_600_000_000,
    bonusText: '1.6B',
    days: 30,
    canBuy: true,
    curtainTop: '#071B3B',
    curtainMid: '#0D47A1',
    curtainDark: '#040C1C',
    accent: '#2196F3',
    accentLight: '#64B5F6',
    accentGlow: 'rgba(33,150,243,0.78)',
  },
  {
    level: 3,
    code: 'VIP3',
    guardianName: 'PANTHER',
    color: '#9C27B0',
    usernameColor: '#9C27B0',
    profileCardBackground: '/assets/vip/card_3.png',
    entranceShow: '/assets/vip/entrance_3.jpg',
    entranceVideo: '/assets/aistudio/VID-20261223-WA0022_068b40c0.mp4',
    entrancePoster: '/assets/frames/vip3_panther_poster.jpg',
    profileFrame: '/assets/vip/frame_3.png',
    tokenImage: '/assets/vip/frame_3.png',
    privilegesCount: 8,
    nobleUnlockedCount: 9,
    totalBonusCoins: 3_200_000_000,
    dailyClaimCoins: 106_000_000,
    dailyCoinsShort: '3.2B',
    rechargeTargetCoins: 79 * 500_000_000,
    rechargeTargetLabel: '39.5B',
    rechargeRemainingFormatted: '39,500,000,000',
    taskBonusPct: 35,
    mallDiscountPct: 12,
    expAccel: '10%Exp',
    priceText: '$79/30 days',
    priceUSD: 79,
    bonusCoins: 3_200_000_000,
    bonusText: '3.2B',
    days: 30,
    canBuy: true,
    curtainTop: '#24083B',
    curtainMid: '#4A148C',
    curtainDark: '#10041C',
    accent: '#9C27B0',
    accentLight: '#CE93D8',
    accentGlow: 'rgba(156,39,176,0.80)',
  },
  {
    level: 4,
    code: 'VIP4',
    guardianName: 'FIRE TIGER',
    color: '#E91E63',
    usernameColor: '#E91E63',
    profileCardBackground: '/assets/vip/card_4.png',
    entranceShow: '/assets/vip/entrance_4.jpg',
    entranceVideo: '/assets/aistudio/VID-20261223-WA0019_d61653d1.mp4',
    entrancePoster: '/assets/frames/vip4_tiger_poster.jpg',
    profileFrame: '/assets/vip/frame_4.png',
    tokenImage: '/assets/vip/frame_4.png',
    privilegesCount: 9,
    nobleUnlockedCount: 10,
    totalBonusCoins: 5_400_000_000,
    dailyClaimCoins: 180_000_000,
    dailyCoinsShort: '5.4B',
    rechargeTargetCoins: 119 * 500_000_000,
    rechargeTargetLabel: '59.5B',
    rechargeRemainingFormatted: '59,500,000,000',
    taskBonusPct: 50,
    mallDiscountPct: 15,
    expAccel: '12%Exp',
    priceText: '$119/30 days',
    priceUSD: 119,
    bonusCoins: 5_400_000_000,
    bonusText: '5.4B',
    days: 30,
    canBuy: true,
    curtainTop: '#3B061B',
    curtainMid: '#7A0E38',
    curtainDark: '#18030B',
    accent: '#E91E63',
    accentLight: '#F48FB1',
    accentGlow: 'rgba(233,30,99,0.82)',
  },
  {
    level: 5,
    code: 'VIP5',
    guardianName: 'ICE DRAGON',
    color: '#00BCD4',
    usernameColor: '#00BCD4',
    profileCardBackground: '/assets/vip/card_5.png',
    entranceShow: '/assets/vip/entrance_5.jpg',
    entranceVideo: '/assets/aistudio/VID-20261223-WA0021_bdd86a52.mp4',
    entrancePoster: '/assets/frames/vip5_ice_dragon_poster.jpg',
    profileFrame: '/assets/vip/frame_5.png',
    tokenImage: '/assets/vip/frame_5.png',
    privilegesCount: 10,
    nobleUnlockedCount: 11,
    totalBonusCoins: 8_100_000_000,
    dailyClaimCoins: 270_000_000,
    dailyCoinsShort: '8.1B',
    rechargeTargetCoins: 149 * 500_000_000,
    rechargeTargetLabel: '74.5B',
    rechargeRemainingFormatted: '74,500,000,000',
    taskBonusPct: 75,
    mallDiscountPct: 20,
    expAccel: '15%Exp',
    priceText: '$149/30 days',
    priceUSD: 149,
    bonusCoins: 8_100_000_000,
    bonusText: '8.1B',
    days: 30,
    canBuy: true,
    curtainTop: '#032930',
    curtainMid: '#006064',
    curtainDark: '#021216',
    accent: '#00BCD4',
    accentLight: '#4DD0E1',
    accentGlow: 'rgba(0,188,212,0.82)',
  },
  {
    level: 6,
    code: 'VIP6',
    guardianName: 'FIRE DRAGON',
    color: '#FF80AB',
    usernameColor: '#FF80AB',
    profileCardBackground: '/assets/vip/card_6.png',
    entranceShow: '/assets/vip/entrance_6.jpg',
    entranceVideo: '/assets/aistudio/VID-20261223-WA0018_aacd6503.mp4',
    entrancePoster: '/assets/frames/vip6_fire_dragon_poster.jpg',
    profileFrame: '/assets/vip/frame_6.png',
    tokenImage: '/assets/vip/frame_6.png',
    privilegesCount: 11,
    nobleUnlockedCount: 12,
    totalBonusCoins: 13_500_000_000,
    dailyClaimCoins: 450_000_000,
    dailyCoinsShort: '13.5B',
    rechargeTargetCoins: 199 * 500_000_000,
    rechargeTargetLabel: '99.5B',
    rechargeRemainingFormatted: '99,500,000,000',
    taskBonusPct: 100,
    mallDiscountPct: 25,
    expAccel: '18%Exp',
    priceText: '$199/30 days',
    priceUSD: 199,
    bonusCoins: 13_500_000_000,
    bonusText: '13.5B',
    days: 30,
    canBuy: true,
    curtainTop: '#400D22',
    curtainMid: '#881B4C',
    curtainDark: '#1C0610',
    accent: '#FF80AB',
    accentLight: '#FFD1E1',
    accentGlow: 'rgba(255,128,171,0.84)',
  },
  {
    level: 7,
    code: 'VIP7',
    guardianName: 'WHITE LION',
    color: '#000000',
    usernameColor: '#FFD700',
    profileCardBackground: '/assets/vip/card_7.png',
    entranceShow: '/assets/vip/entrance_7.jpg',
    entranceVideo: '/assets/aistudio/VID-20261210-WA0031_1__b640443b.mp4',
    entrancePoster: '/assets/frames/vip7_white_lion_poster.jpg',
    profileFrame: '/assets/vip/frame_7.png',
    tokenImage: '/assets/vip/frame_7.png',
    privilegesCount: 13,
    nobleUnlockedCount: 13,
    totalBonusCoins: 20_000_000_000,
    dailyClaimCoins: 666_000_000,
    dailyCoinsShort: '20B',
    rechargeTargetCoins: 249 * 500_000_000,
    rechargeTargetLabel: '124.5B',
    rechargeRemainingFormatted: '124,500,000,000',
    taskBonusPct: 150,
    mallDiscountPct: 35,
    expAccel: '25%Exp',
    priceText: '$249/30 days',
    priceUSD: 249,
    bonusCoins: 20_000_000_000,
    bonusText: '20B',
    days: 30,
    canBuy: true,
    curtainTop: '#14110A',
    curtainMid: '#261D07',
    curtainDark: '#000000',
    accent: '#FFD700',
    accentLight: '#FFF3B0',
    accentGlow: 'rgba(255,215,0,0.90)',
  },
];

export function getVipTierConfig(level: number): VipTierConfig {
  const clamped = Math.min(7, Math.max(1, Math.round(level || 1)));
  return VIP_TIERS.find((t) => t.level === clamped) ?? VIP_TIERS[0];
}

export function getUsernameColor(vipLevel: number): string {
  if (!vipLevel || vipLevel < 1) return '#FFFFFF';
  return getVipTierConfig(vipLevel).usernameColor;
}

/**
 * Generates ALL active VIP items synced directly into My Backpack
 * whenever a user activates ANY VIP level (VIP1..VIP7).
 */
export function buildVipBackpackItems(tier: VipTierConfig): BackpackItem[] {
  const palette = getVipFramePalette(tier.level);
  const bubbleVariant =
    tier.level === 1
      ? 'bub_clover'
      : tier.level === 2 || tier.level === 5
      ? 'bub_cyber'
      : tier.level === 4 || tier.level === 6
      ? 'bub_pink'
      : tier.level === 3
      ? 'bub_bear'
      : 'bub_whale';

  const entranceVariant =
    tier.level === 6
      ? 'ent_ribbon'
      : tier.level === 2 || tier.level === 5
      ? 'ent_cyber'
      : tier.level === 7
      ? 'ent_aurora'
      : 'ent_supercar';

  const titleVariant =
    tier.level === 1 || tier.level === 5
      ? 'ttl_morocco'
      : tier.level >= 6
      ? 'ttl_millionaire'
      : 'ttl_palace';

  const ringVariant =
    tier.level === 1
      ? 'ring_flora'
      : tier.level === 6
      ? 'ring_angel'
      : tier.level === 2 || tier.level === 5
      ? 'ring_galaxy'
      : 'ring_castle';

  return [
    {
      id: `vip-pack-frame`,
      category: 'frame',
      name: `${tier.code} ${tier.guardianName} Frame`,
      subtitle: `${tier.code} Exclusive Animal Frame`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.profileFrame,
      visualVariant: 'golden_lion',
      accentFrom: tier.usernameColor,
      accentTo: tier.color === '#000000' ? '#FFD700' : tier.color,
      glowColor: tier.accentGlow,
    },
    {
      id: `vip-pack-bubble`,
      category: 'bubble',
      name: `${tier.code} Chat Bubble`,
      subtitle: `${tier.guardianName} Styled Bubble`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.profileFrame,
      visualVariant: bubbleVariant,
      accentFrom: tier.color === '#000000' ? '#1A1405' : tier.color,
      accentTo: tier.level === 7 ? '#000000' : tier.curtainDark,
      glowColor: tier.accentGlow,
      textColor: tier.level === 7 ? '#FFD700' : '#FFFFFF',
    },
    {
      id: `vip-pack-entrance`,
      category: 'entrance',
      name: tier.code,
      subtitle: `${tier.guardianName} Entrance`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.entrancePoster,
      videoUrl: tier.entranceVideo,
      visualVariant: entranceVariant,
      accentFrom: tier.usernameColor,
      accentTo: tier.accent,
      glowColor: tier.accentGlow,
    },
    {
      id: `vip-pack-bg`,
      category: 'background',
      name: `${tier.code} Profile Skin`,
      subtitle: `${tier.guardianName} Card Background`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.profileCardBackground,
      visualVariant: 'bg_vip',
      accentFrom: tier.accent,
      accentTo: tier.curtainDark,
      glowColor: tier.accentGlow,
    },
    {
      id: `vip-pack-title`,
      category: 'title',
      name: `${tier.code} · ${tier.guardianName}`,
      subtitle: `${tier.code} Official Honor Tag`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.profileFrame,
      visualVariant: titleVariant,
      accentFrom: palette.goldHighlight,
      accentTo: tier.accent,
      glowColor: tier.accentGlow,
    },
    {
      id: `vip-pack-car`,
      category: 'car',
      name: tier.code,
      subtitle: `${tier.guardianName} Entrance`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.entrancePoster,
      videoUrl: tier.entranceVideo,
      visualVariant: 'vip_mount',
      accentFrom: palette.goldHighlight,
      accentTo: tier.accent,
      glowColor: tier.accentGlow,
    },
    {
      id: `vip-pack-ring`,
      category: 'ring',
      name: `${tier.code} Sovereign Crown Ring`,
      subtitle: `${tier.code} Exclusive Bond Jewel`,
      durationLabel: '30 days left',
      owned: true,
      priceCoins: 0,
      image: tier.tokenImage,
      visualVariant: ringVariant,
      accentFrom: tier.accentLight,
      accentTo: tier.accent,
      glowColor: tier.accentGlow,
    },
  ];
}

/**
 * 1. VIP Title Badge — shown next to username across Profile, Rooms, and Chat
 */
export function VipTitleBadge({
  tierLevel,
  size = 'sm',
}: {
  tierLevel: number;
  size?: 'xs' | 'sm' | 'md';
}) {
  if (!tierLevel || tierLevel < 1) return null;
  const tier = getVipTierConfig(tierLevel);
  const p = getVipFramePalette(tierLevel);
  const isCompact = size === 'xs';

  const isVip7 = tier.level === 7;
  return (
    <span
      className={`relative inline-flex items-center gap-1 rounded-full border font-black tracking-wide overflow-hidden shrink-0 select-none ${
        isCompact
          ? 'px-1.5 py-[1px] text-[9px]'
          : size === 'md'
          ? 'px-2.5 py-0.5 text-[11px]'
          : 'px-2 py-[2px] text-[10px]'
      }`}
      style={{
        borderColor: isVip7 ? '#FFD700' : tier.accentLight,
        background: isVip7
          ? 'linear-gradient(135deg, #171408 0%, #000000 100%)'
          : `linear-gradient(135deg, ${tier.color} 0%, ${tier.curtainDark} 100%)`,
        color: isVip7 ? '#FFD700' : '#FFFFFF',
        boxShadow: `0 0 10px ${tier.accentGlow}`,
      }}
    >
      <img
        src={tier.profileFrame}
        alt={tier.code}
        referrerPolicy="no-referrer"
        className={`${
          isCompact ? 'w-3.5 h-3.5' : 'w-4 h-4'
        } object-contain shrink-0`}
      />
      <span
        className="relative z-10 font-display"
        style={{ textShadow: `0 0 6px ${tier.accentGlow}` }}
      >
        {tier.code}
      </span>
      <span className="animate-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
    </span>
  );
}

/**
 * 7. VIP Name Effect — glowing animated gradient text for ADAM_ROYAL across Profile, Rooms & Chat
 */
export function VipStyledUserName({
  name,
  vipLevel,
  svipLevel = 0,
  isGoldRole = false,
  className = '',
}: {
  name: string;
  vipLevel: number;
  svipLevel?: number;
  isGoldRole?: boolean;
  className?: string;
}) {
  if (isGoldRole) {
    return (
      <span
        className={`font-extrabold ${className}`}
        style={{
          color: '#FFD700',
          textShadow: '0 0 12px rgba(255,215,0,0.85), 0 1px 2px rgba(0,0,0,0.92)',
        }}
      >
        {name}
      </span>
    );
  }
  if (svipLevel && svipLevel > 0) {
    const s = getSvipTierConfig(svipLevel);
    const svipGradient = `linear-gradient(90deg, #FFFFFF 0%, ${s.accentLight} 38%, ${s.accent} 78%, #FFFFFF 100%)`;
    return (
      <span
        className={`bg-clip-text text-transparent font-extrabold ${className}`}
        style={{
          backgroundImage: svipGradient,
          filter: `drop-shadow(0 0 8px ${s.accentGlow})`,
        }}
      >
        {name}
      </span>
    );
  }
  if (!vipLevel || vipLevel < 1) {
    return <span className={className}>{name}</span>;
  }
  const tier = getVipTierConfig(vipLevel);
  const nameColor = getUsernameColor(vipLevel);
  const isVip7 = tier.level === 7;

  return (
    <span
      className={`font-extrabold ${className}`}
      style={{
        color: nameColor,
        textShadow: isVip7
          ? '0 0 10px rgba(255,215,0,0.85), 0 1px 2px rgba(0,0,0,0.95)'
          : `0 0 10px ${tier.accentGlow}, 0 1px 2px rgba(0,0,0,0.85)`,
      }}
    >
      {name}
    </span>
  );
}

/**
 * 8. SVIP Badge — reflects active VIP/SVIP level across Profile & Mini Profile Card
 */
export function VipSvipLevelBadge({
  vipLevel,
  svipLevel,
}: {
  vipLevel: number;
  svipLevel: number;
}) {
  if (svipLevel > 0) {
    return <SvipNameplateBadge level={Math.min(9, svipLevel)} height={26} />;
  }
  const effectiveLevel = Math.min(7, Math.max(vipLevel, svipLevel));
  if (effectiveLevel <= 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F4CE6A] text-[#003B3F] text-[11px] font-extrabold shadow">
        VIP
      </span>
    );
  }
  const tier = getVipTierConfig(effectiveLevel);
  return (
    <span
      className="relative inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-extrabold overflow-hidden shadow"
      style={{
        borderColor: tier.usernameColor,
        background:
          tier.level === 7
            ? 'linear-gradient(135deg, #171408 0%, #000000 100%)'
            : `linear-gradient(135deg, ${tier.color}, ${tier.curtainDark})`,
        color: tier.level === 7 ? '#FFD700' : '#FFFFFF',
        boxShadow: `0 0 12px ${tier.accentGlow}`,
      }}
    >
      <img
        src={tier.profileFrame}
        alt={tier.code}
        className="w-4 h-4 object-contain shrink-0"
      />
      <span>{tier.code}</span>
      <span className="animate-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />
    </span>
  );
}

/**
 * 3. VIP Chat Bubble — styled dynamically with each VIP tier's exact hex color
 */
export function VipChatBubble({
  vipLevel,
  children,
  className = '',
}: {
  vipLevel: number;
  children: React.ReactNode;
  className?: string;
}) {
  if (!vipLevel || vipLevel < 1) {
    return <div className={className}>{children}</div>;
  }
  const tier = getVipTierConfig(vipLevel);
  const isVip7 = tier.level === 7;

  return (
    <div
      className={`relative p-[1.5px] rounded-2xl overflow-hidden ${className}`}
      style={{
        background: isVip7
          ? 'linear-gradient(135deg, #FFD700, #B8860B, #FFD700)'
          : `linear-gradient(135deg, ${tier.accentLight}, ${tier.color}, ${tier.curtainTop})`,
        boxShadow: `0 0 10px ${tier.accentGlow}`,
      }}
    >
      <div
        className="relative rounded-[14px] px-3 py-2 text-white overflow-hidden"
        style={{
          background: isVip7
            ? 'linear-gradient(135deg, #181408F2 0%, #050505FA 100%)'
            : `linear-gradient(135deg, ${tier.color}CC 0%, ${tier.curtainDark}F2 100%)`,
        }}
      >
        {children}
        <span
          className="ml-1.5 inline-block px-1.5 py-[1px] rounded text-[8px] font-black align-middle"
          style={{
            background: isVip7 ? '#FFD700' : tier.color,
            color: isVip7 ? '#000000' : '#FFFFFF',
          }}
        >
          {tier.code}
        </span>
        <span className="animate-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}

/**
 * 5. Special Gift Tassel — hanging luxury VIP ribbon tassel attached to gifts
 */
export function VipGiftTasselBadge({ vipLevel }: { vipLevel: number }) {
  if (!vipLevel || vipLevel < 1) return null;
  const tier = getVipTierConfig(vipLevel);
  const p = getVipFramePalette(vipLevel);

  return (
    <motion.div
      animate={{ rotate: [-2.5, 2.5, -2.5] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      className="inline-flex flex-col items-center select-none"
    >
      <div
        className="px-3 py-1 rounded-full border flex items-center gap-1.5 text-[11px] font-black text-white shadow-lg"
        style={{
          borderColor: p.goldHighlight,
          background: `linear-gradient(90deg, ${p.secondary}, ${p.primary}, ${p.secondary})`,
          boxShadow: `0 0 14px ${p.glow}`,
        }}
      >
        <img
          src={tier.tokenImage}
          alt={tier.code}
          referrerPolicy="no-referrer"
          className="w-4 h-4 rounded-full object-cover border border-white/70"
        />
        <span>🎀 {tier.code} Special Gift Tassel</span>
      </div>
      <div className="flex items-start justify-center gap-1 -mt-0.5">
        <span className="w-[2px] h-3 rounded-b-full" style={{ background: p.goldHighlight }} />
        <span className="w-[2.5px] h-4 rounded-b-full" style={{ background: p.rim }} />
        <span className="w-[2px] h-3 rounded-b-full" style={{ background: p.goldHighlight }} />
      </div>
    </motion.div>
  );
}

/**
 * 6. VIP Page Skin — background & border style for MeView Profile card
 */
export function getVipPageSkinStyle(vipLevel: number): React.CSSProperties | undefined {
  if (!vipLevel || vipLevel < 1) return undefined;
  const tier = getVipTierConfig(vipLevel);
  const p = getVipFramePalette(vipLevel);
  return {
    background: `linear-gradient(155deg, ${tier.curtainTop} 0%, ${tier.curtainMid} 48%, ${tier.curtainDark} 100%)`,
    borderColor: p.goldHighlight,
    boxShadow: `0 16px 38px ${p.glow}`,
  };
}

/**
 * Animated VIP Avatar Frame — renders the EXACT sculpted crown & winged header frame
 * of the active VIP tier directly around the user's real avatar in Free Frames, Profile & Rooms
 */
export function AnimatedVipAvatarFrame({
  tierLevel,
  size = 96,
  dimmed = false,
  children,
}: {
  tierLevel: number;
  size?: number;
  dimmed?: boolean;
  children: React.ReactNode;
}) {
  const tier = getVipTierConfig(tierLevel);
  const innerSize = Math.round(size * 0.62);

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        dimmed ? 'grayscale opacity-55 brightness-75' : ''
      }`}
    >
      {/* Subtle luminous halo behind the transparent animal frame */}
      {!dimmed && (
        <motion.div
          animate={{ scale: [0.94, 1.06, 0.94], opacity: [0.38, 0.72, 0.38] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-1 rounded-full"
          style={{
            background: `radial-gradient(circle, ${tier.accentGlow} 0%, transparent 72%)`,
          }}
        />
      )}

      {/* User Avatar centered inside the transparent shield opening */}
      <div
        style={{
          width: innerSize,
          height: innerSize,
          top: '46%',
        }}
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 rounded-full overflow-hidden bg-[#06090D] flex items-center justify-center"
      >
        {children}
      </div>

      {/* Real transparent PNG VIP1-VIP7 animal profile frame */}
      <motion.div
        animate={!dimmed ? { scale: [1, 1.025, 1] } : undefined}
        transition={!dimmed ? { duration: 3.0, repeat: Infinity, ease: 'easeInOut' } : undefined}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      >
        <img
          src={tier.profileFrame}
          alt={`${tier.code} ${tier.guardianName} Frame`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
          style={{
            filter: dimmed ? undefined : `drop-shadow(0 0 8px ${tier.accentGlow})`,
          }}
        />
      </motion.div>
    </div>
  );
}

/**
 * Clean Minimal Wing Vector for Active Tier Pill & VIP PRIVILEGES Divider (matches Reference Screenshots)
 */
function MiniWingGlyph({ flip = false, color }: { flip?: boolean; color: string }) {
  return (
    <svg
      viewBox="0 0 24 14"
      className={`w-4 h-2.5 shrink-0 ${flip ? '-scale-x-100' : ''}`}
      fill="none"
    >
      <path
        d="M2 2 C7 3, 14 5, 22 10 C15 11, 9 11, 4 9 C9 8, 12 7, 15 6 C10 6, 6 5, 2 2 Z"
        fill={color}
      />
      <path
        d="M5 10 C9 12, 14 13, 19 12 C14 10, 10 9, 5 10 Z"
        fill={color}
        opacity="0.72"
      />
    </svg>
  );
}

interface YaraPrivilegeCardDef {
  id: string;
  title: string;
  minTier: number;
  backpackCat?: string;
  desc: (tier: VipTierConfig) => string;
}

const YARA_PRIVILEGE_CARDS: YaraPrivilegeCardDef[] = [
  {
    id: 'daily_coins',
    title: 'Daily Reward Coins',
    minTier: 1,
    desc: (t) => `Collect ${t.dailyClaimCoins.toLocaleString()} (${t.dailyCoinsShort}) coins every day.`,
  },
  {
    id: 'vip_tag',
    title: 'Vip Tag',
    minTier: 1,
    backpackCat: 'Event Title',
    desc: (t) => `Exclusive metallic ${t.code} tag displayed next to your name in Profile, Rooms, and Chat. Synced to your Backpack!`,
  },
  {
    id: 'premium_badge',
    title: 'Premium Vip Badge',
    minTier: 1,
    backpackCat: 'Event Title',
    desc: (t) => `Animated 3D ${t.guardianName} crest badge showcased on your account & mini profile.`,
  },
  {
    id: 'free_frames',
    title: 'Free Frames',
    minTier: 1,
    backpackCat: 'Profile photo frame',
    desc: (t) => `Ornate animated ${t.code} winged frame applied directly around your avatar & saved inside Backpack.`,
  },
  {
    id: 'chat_bubble',
    title: 'Chat Bubble',
    minTier: 1,
    backpackCat: 'Bubble',
    desc: (t) => `Glowing ${t.code} ${t.guardianName} speech bubble for Room & Direct Chat — synced into your Backpack Bubble folder.`,
  },
  {
    id: 'entry_tag',
    title: 'Entry Tag',
    minTier: 1,
    backpackCat: 'Entrance Show',
    desc: (t) => `Luxury ${t.code} entrance nameplate announcement banner when entering any live room.`,
  },
  {
    id: 'special_entry',
    title: 'Special Entry Effects',
    minTier: 2,
    backpackCat: 'Entrance Show',
    desc: (t) => `Full-width glowing ${t.guardianName} portal archway animation on room entrance — saved to Entrance Show in Backpack!`,
  },
  {
    id: 'crown',
    title: 'Crown',
    minTier: 2,
    backpackCat: 'Ring',
    desc: (t) => `Jeweled ${t.code} winged sovereign crown emblem & Backpack crown jewel.`,
  },
  {
    id: 'room_card',
    title: 'Room Card + 1 Custome Card',
    minTier: 3,
    backpackCat: 'Profile card background',
    desc: (t) => `Golden wreath Room Card & custom ${t.code} Profile Card background synced to your Backpack.`,
  },
  {
    id: 'royal_mount',
    title: 'Royal Mount',
    minTier: 3,
    backpackCat: 'Car',
    desc: (t) => `Exclusive ${t.code} parade mount added immediately to the Car folder in your Backpack.`,
  },
  {
    id: 'visitors',
    title: 'Unlimited Profile Visitors',
    minTier: 1,
    desc: () => 'View full unlimited profile visitor history & royal admirer logs.',
  },
  {
    id: 'emoji_feat',
    title: 'Emoji Feature',
    minTier: 1,
    desc: () => 'Unlocks all expressive animated emoji & SMIXE Cat stickers in Rooms and Direct Chat.',
  },
  {
    id: 'send_pictures',
    title: 'Send Pictures Feature',
    minTier: 1,
    desc: () => 'Unlocks sending photos & rich image cards directly in Rooms and Direct Chat.',
  },
];

interface VipCenterViewProps {
  profile: ProfileSettingsData;
  activeVipTier: number;
  equippedVipFrameTier: number;
  isOfficialOwner?: boolean;
  rechargeLedger?: UserRechargeRewardLedger;
  onPurchaseVip: (tier: VipTierConfig) => void;
  onClaimWeeklyReward?: (reward: WeeklyRechargeReward) => { ok: boolean; message: string };
  onClaimMonthlyReward?: (reward: MonthlyRechargeReward) => { ok: boolean; message: string };
  onEquipVipFrame: (tierLevel: number) => void;
  onOpenBackpack?: () => void;
  onOpenWallet?: () => void;
  onShowToast: (msg: string) => void;
  onBack: () => void;
}

export function VipCenterView({
  profile,
  activeVipTier,
  equippedVipFrameTier,
  isOfficialOwner = false,
  onPurchaseVip,
  onEquipVipFrame,
  onOpenBackpack,
  onOpenWallet,
  onShowToast,
  onBack,
}: VipCenterViewProps) {
  const activeHubTab = 'vip' as const;
  const [confirmBuyTier, setConfirmBuyTier] = useState<VipTierConfig | null>(null);
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardName, setCardName] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCvv, setCardCvv] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<number>(
    activeVipTier > 0 ? Math.min(7, activeVipTier) : 1
  );
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [selectedPrivilegeIdx, setSelectedPrivilegeIdx] = useState<number | null>(null);
  const [swipeDir, setSwipeDir] = useState<number>(1);
  const pointerStartXRef = useRef<number | null>(null);
  const tabRowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const activeBtn = tabRowRef.current?.querySelector(`[data-vip-tab="${selectedLevel}"]`);
    if (activeBtn && typeof (activeBtn as HTMLElement).scrollIntoView === 'function') {
      (activeBtn as HTMLElement).scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selectedLevel]);

  const tier = getVipTierConfig(selectedLevel);
  const palette = getVipFramePalette(tier.level);
  const isCurrentActive = activeVipTier === tier.level;
  const isOwned = activeVipTier >= tier.level;
  const isFrameEquipped = equippedVipFrameTier === tier.level;

  const avatarSrc =
    profile.avatarType === 'custom' && profile.customAvatarUrl
      ? profile.customAvatarUrl
      : profile.avatarType === 'real_cat'
      ? '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg'
      : '/src/assets/images/vip_user_avatar_1796472708211.jpg';

  const visiblePrivileges = YARA_PRIVILEGE_CARDS.filter((c) => tier.level >= c.minTier);

  const activePrivilegeCard =
    selectedPrivilegeIdx !== null && visiblePrivileges.length > 0
      ? visiblePrivileges[(selectedPrivilegeIdx + visiblePrivileges.length) % visiblePrivileges.length]
      : null;

  const prevPrivilegeCard =
    selectedPrivilegeIdx !== null && visiblePrivileges.length > 1
      ? visiblePrivileges[
          (selectedPrivilegeIdx - 1 + visiblePrivileges.length) % visiblePrivileges.length
        ]
      : null;

  const nextPrivilegeCard =
    selectedPrivilegeIdx !== null && visiblePrivileges.length > 1
      ? visiblePrivileges[(selectedPrivilegeIdx + 1) % visiblePrivileges.length]
      : null;

  const handlePrevPrivilege = () => {
    if (visiblePrivileges.length <= 1) return;
    setSwipeDir(-1);
    setSelectedPrivilegeIdx((idx) =>
      idx === null ? 0 : (idx - 1 + visiblePrivileges.length) % visiblePrivileges.length
    );
  };

  const handleNextPrivilege = () => {
    if (visiblePrivileges.length <= 1) return;
    setSwipeDir(1);
    setSelectedPrivilegeIdx((idx) =>
      idx === null ? 0 : (idx + 1) % visiblePrivileges.length
    );
  };

  useEffect(() => {
    if (selectedPrivilegeIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrevPrivilege();
      else if (e.key === 'ArrowRight') handleNextPrivilege();
      else if (e.key === 'Escape') setSelectedPrivilegeIdx(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPrivilegeIdx, visiblePrivileges.length]);

  const renderPrivilegeVisual = (card: YaraPrivilegeCardDef) => {
    switch (card.id) {
      case 'daily_coins':
        return (
          <div className="flex flex-col items-center justify-center gap-1">
            <div className="relative flex items-end justify-center h-12">
              <div className="flex items-end gap-0.5">
                <div className="w-4 h-8 rounded-sm bg-gradient-to-b from-[#FFF7B0] via-[#FACC15] to-[#B45309] border border-[#FEF08A] shadow-[0_0_12px_rgba(250,204,21,0.5)]" />
                <div className="w-5 h-10 rounded-sm bg-gradient-to-b from-[#FFF7B0] via-[#FACC15] to-[#92400E] border border-[#FEF08A] shadow-[0_0_14px_rgba(250,204,21,0.6)] flex items-center justify-center">
                  <span className="text-[10px] font-black text-[#78350F]">$</span>
                </div>
                <div className="w-4 h-6 rounded-sm bg-gradient-to-b from-[#FFF7B0] via-[#FACC15] to-[#B45309] border border-[#FEF08A]" />
              </div>
              <motion.span
                animate={{ scale: [0.8, 1.25, 0.8], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="absolute -top-1 right-0 text-[10px] text-[#FFF7B0]"
              >
                ✦
              </motion.span>
            </div>
            <span className="text-[11px] font-extrabold text-[#6EE7B7] font-mono tabular-nums">
              {tier.dailyCoinsShort}
            </span>
          </div>
        );

      case 'vip_tag':
        return (
          <div className="relative flex items-center justify-center w-full px-1">
            <div
              className="relative flex items-center gap-1.5 rounded-full pl-1 pr-3 py-1 border shadow-lg overflow-hidden"
              style={{
                borderColor: palette.goldHighlight,
                background: `linear-gradient(90deg, ${tier.curtainMid}, ${tier.accent}CC, ${tier.curtainMid})`,
                boxShadow: `0 0 14px ${tier.accentGlow}`,
              }}
            >
              <img
                src={tier.tokenImage}
                alt={tier.code}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover border border-[#FFE999] shrink-0"
              />
              <span className="font-display italic font-black text-[11px] text-[#FFF7AE] tracking-wide whitespace-nowrap">
                VIP-{tier.level}
              </span>
              <span className="animate-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />
            </div>
          </div>
        );

      case 'premium_badge':
        return (
          <motion.div
            animate={{ y: [0, -2.5, 0], scale: [1, 1.04, 1] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="relative w-16 h-16 flex items-center justify-center"
          >
            <div
              className="absolute inset-0 rounded-full opacity-55"
              style={{ background: `radial-gradient(circle, ${tier.accentGlow} 0%, transparent 72%)` }}
            />
            <img
              src={tier.tokenImage}
              alt={tier.guardianName}
              referrerPolicy="no-referrer"
              className="relative z-10 w-16 h-16 rounded-full object-cover brightness-110 contrast-105"
              style={{
                maskImage: 'radial-gradient(circle, black 55%, transparent 96%)',
                WebkitMaskImage: 'radial-gradient(circle, black 55%, transparent 96%)',
              }}
            />
          </motion.div>
        );

      case 'free_frames':
        return (
          <AnimatedVipAvatarFrame tierLevel={tier.level} size={78}>
            <img src={avatarSrc} alt={profile.name} className="w-full h-full object-cover" />
          </AnimatedVipAvatarFrame>
        );

      case 'chat_bubble':
        return (
          <div className="relative w-full px-1 flex items-center justify-center">
            <div
              className="relative w-full max-w-[92px] h-11 rounded-2xl border-2 px-2 flex items-center justify-between overflow-hidden shadow-lg"
              style={{
                borderColor: tier.usernameColor,
                background:
                  tier.level === 7
                    ? 'linear-gradient(135deg, #171408F2 0%, #000000FA 100%)'
                    : `linear-gradient(135deg, ${tier.color}D8 0%, ${tier.curtainDark}FA 100%)`,
                boxShadow: `0 0 14px ${tier.accentGlow}`,
              }}
            >
              <img
                src={tier.profileFrame}
                alt={tier.code}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain"
              />
              <span
                className="text-[9px] font-black"
                style={{ color: tier.level === 7 ? '#FFD700' : '#FFFFFF' }}
              >
                {tier.code}
              </span>
              <span className="animate-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
            </div>
            <div
              className="absolute -bottom-1 left-4 w-2.5 h-2.5 rotate-45 border-r-2 border-b-2"
              style={{
                borderColor: tier.usernameColor,
                background: tier.curtainDark,
              }}
            />
          </div>
        );

      case 'entry_tag':
      case 'profile_entry':
        return (
          <div className="w-full px-0.5 flex items-center justify-center">
            <div className="relative w-full rounded-lg bg-black overflow-hidden flex items-center justify-center px-0.5 py-1">
              <img
                src={tier.entranceShow}
                alt={`${tier.code} Entry Show`}
                referrerPolicy="no-referrer"
                className="w-full h-9 object-contain"
              />
            </div>
          </div>
        );

      case 'special_entry':
        return (
          <div className="w-full px-0.5 flex items-center justify-center">
            <div
              className="relative w-full rounded-xl border bg-black overflow-hidden flex flex-col items-center justify-center p-1 shadow-lg"
              style={{
                borderColor: `${tier.usernameColor}99`,
                boxShadow: `0 0 14px ${tier.accentGlow}`,
              }}
            >
              <img
                src={tier.entranceShow}
                alt={`${tier.code} Entrance Show`}
                referrerPolicy="no-referrer"
                className="w-full h-10 object-contain"
              />
              <span
                className="text-[8px] font-black tracking-wider mt-0.5"
                style={{ color: tier.usernameColor }}
              >
                {tier.code} SHOW
              </span>
            </div>
          </div>
        );

      case 'crown':
        return (
          <div className="relative flex flex-col items-center justify-center">
            <motion.div
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 2.4, repeat: Infinity }}
              className="px-2.5 py-1.5 rounded-2xl border flex items-center gap-1 shadow-lg"
              style={{
                borderColor: palette.goldHighlight,
                background: `radial-gradient(circle, ${tier.accent}45 0%, #090D14 85%)`,
                boxShadow: `0 0 14px ${tier.accentGlow}`,
              }}
            >
              <MiniWingGlyph color={tier.accentLight} />
              <span className="text-xl drop-shadow">👑</span>
              <MiniWingGlyph flip color={tier.accentLight} />
            </motion.div>
          </div>
        );

      case 'room_card':
        return (
          <div className="relative w-14 h-16 flex items-center justify-center">
            <img
              src={tier.profileCardBackground}
              alt={`${tier.code} Card`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain drop-shadow"
            />
          </div>
        );

      case 'royal_mount':
        return (
          <div className="w-14 h-14 rounded-xl overflow-hidden border border-[#D4AF37]/70 shadow-lg">
            <img
              src={RARE_MOUNT_IMAGE}
              alt="Royal Mount"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        );

      case 'visitors':
        return (
          <div className="flex flex-col items-center justify-center">
            <div className="px-2.5 py-1 rounded-xl bg-gradient-to-b from-[#38BDF8] to-[#1D4ED8] border-2 border-[#FDE047] shadow-[0_4px_12px_rgba(56,189,248,0.45)]">
              <span className="text-[10px] font-black tracking-wider text-white">VISITOR</span>
            </div>
          </div>
        );

      case 'emoji_feat':
        return (
          <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#FDE047] to-[#EA580C] border-2 border-white/40 flex items-center justify-center shadow-lg">
            <Smile className="w-7 h-7 text-[#431407]" />
          </div>
        );

      case 'send_pictures':
      default:
        return (
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#38BDF8] to-[#4F46E5] border border-white/40 flex items-center justify-center shadow-lg">
            <ImagePlus className="w-6 h-6 text-white" />
          </div>
        );
    }
  };

  return (
    <div
      className="relative min-h-screen text-white select-none flex flex-col overflow-x-hidden"
      style={{
        background: `radial-gradient(circle at 50% 18%, ${tier.curtainMid} 0%, ${tier.curtainTop} 36%, ${tier.curtainDark} 100%)`,
      }}
    >
      {/* Atmospheric Fine Square Grid & Luminous Floating Dust (Matches Screen Record VIP UI) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Ambient Floating Sparkle Dust */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-14 h-80 overflow-hidden">
        {[
          { left: '16%', top: '18%', delay: 0 },
          { left: '84%', top: '14%', delay: 0.7 },
          { left: '24%', top: '62%', delay: 1.3 },
          { left: '78%', top: '54%', delay: 0.4 },
          { left: '50%', top: '8%', delay: 1.0 },
        ].map((dot, i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.25, 0.95, 0.25], y: [0, -8, 0] }}
            transition={{ duration: 2.8 + i * 0.3, delay: dot.delay, repeat: Infinity }}
            style={{ left: dot.left, top: dot.top, boxShadow: `0 0 8px ${tier.accentGlow}` }}
            className="absolute w-1.5 h-1.5 rounded-full bg-white"
          />
        ))}
      </div>

      {/* Top Header (< | SMIXE VIP | ?) */}
      <header className="relative z-20 max-w-lg w-full mx-auto px-4 pt-3 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Profile"
          className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <h1 className="text-base sm:text-lg font-extrabold italic tracking-widest text-white drop-shadow">
          MYAW VIP
        </h1>

        <button
          type="button"
          onClick={() => setRulesModalOpen(true)}
          aria-label="VIP Rules"
          className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 flex items-center justify-center text-white/80 transition-colors cursor-pointer"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </header>

      {/* Clean Rate Bar (Weekly & Monthly Rewards live inside the Recharge Event page) */}
      <div className="relative z-20 max-w-lg w-full mx-auto px-4 pt-1 pb-2">
        <div className="flex items-center justify-between text-[11px] text-white/75 px-1">
          <span className="font-bold text-[#FFE999]">Rate: 1$ = 500M Coins</span>
          {onOpenWallet && (
            <button
              type="button"
              onClick={onOpenWallet}
              className="font-extrabold text-[#6EE7B7] hover:text-white underline underline-offset-2 cursor-pointer"
            >
              Recharge Coins →
            </button>
          )}
        </div>
      </div>

      {/* Winged Tier Selector Pills (VIP1 through VIP7) */}
      {activeHubTab === 'vip' && (
        <div
          ref={tabRowRef}
          className="relative z-20 max-w-lg w-full mx-auto px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
        {VIP_TIERS.map((t) => {
          const active = t.level === selectedLevel;
          return (
            <button
              key={t.code}
              data-vip-tab={t.level}
              type="button"
              onClick={() => setSelectedLevel(t.level)}
              className={`relative shrink-0 rounded-full px-4 py-1.5 text-xs font-extrabold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'text-white border-2 scale-105'
                  : 'text-white/55 hover:text-white/85 bg-white/[0.06] border border-white/10'
              }`}
              style={
                active
                  ? {
                      borderColor: t.accentLight,
                      background: `radial-gradient(circle, ${t.accent}55 0%, ${t.curtainMid}CC 100%)`,
                      boxShadow: `0 0 18px ${t.accentGlow}`,
                    }
                  : undefined
              }
            >
              {active && <MiniWingGlyph color={t.accentLight} />}
              <span>{t.code}</span>
              {active && <MiniWingGlyph flip color={t.accentLight} />}
            </button>
          );
        })}
        </div>
      )}

      {/* Main Content */}
      {activeHubTab === 'vip' && (
        <div className="flex-1 max-w-lg w-full mx-auto relative z-10 px-3.5 pb-6 space-y-5">
        {/* Hero Centerpiece: Breathing 3D Crest + Spinning Dotted Orbitals + Title Pill */}
        <div className="relative pt-2 pb-1 flex flex-col items-center justify-center">
          {/* Glowing Tier Aura Behind Medallion */}
          <motion.div
            animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.5, 0.88, 0.5] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute top-4 w-56 h-56 rounded-full"
            style={{
              background: `radial-gradient(circle, ${tier.accentGlow} 0%, transparent 70%)`,
            }}
          />

          {/* Orbital Dotted Gold Rings Underneath Crest */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute bottom-9 w-64 h-16 rounded-full border border-dashed opacity-45"
            style={{ borderColor: tier.accentLight }}
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute bottom-8 w-72 h-20 rounded-full border border-dotted opacity-30"
            style={{ borderColor: '#FACC15' }}
          />

          {/* Attractive & Elegant Floating 3D Guardian Model */}
          <motion.div
            key={tier.code}
            initial={{ opacity: 0, scale: 0.88, y: 10 }}
            animate={{
              opacity: 1,
              scale: [1, 1.035, 1],
              y: [0, -7, 0],
              rotate: [-1.2, 1.2, -1.2],
            }}
            transition={{
              opacity: { duration: 0.28 },
              scale: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="relative z-10 w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center"
          >
            <AnimatedVipAvatarFrame tierLevel={tier.level} size={208}>
              <img
                src={avatarSrc}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </AnimatedVipAvatarFrame>
          </motion.div>

          {/* Dark Label Pill: VIP7 · AWESOME DRAGON */}
          <div
            className="relative z-20 -mt-2 px-5 py-1.5 rounded-full bg-black/80 border flex items-center gap-2 shadow-xl"
            style={{
              borderColor: `${tier.usernameColor}AA`,
              boxShadow: `0 4px 18px ${tier.accentGlow}`,
            }}
          >
            <span className="text-xs font-black tracking-wider" style={{ color: tier.usernameColor }}>
              {tier.code}
            </span>
            <span className="text-white/40">•</span>
            <span
              className="text-xs font-extrabold tracking-widest uppercase"
              style={{ color: tier.usernameColor }}
            >
              {tier.guardianName}
            </span>
          </div>
          {/* Live VIP Entrance Show Preview Banner */}
          <div className="relative z-10 mt-3 w-full max-w-sm rounded-xl overflow-hidden flex items-center justify-center">
            <img
              src={tier.entranceShow}
              alt={`${tier.code} Entrance Show`}
              referrerPolicy="no-referrer"
              className="w-full h-auto object-contain"
              style={{ mixBlendMode: 'screen' }}
            />
          </div>
        </div>

        {/* Section Divider: <wing> VIP PRIVILEGES <wing> */}
        <div className="flex items-center justify-center gap-3 pt-1">
          <MiniWingGlyph color={tier.accentLight} />
          <h2 className="text-xs sm:text-sm font-extrabold tracking-[0.2em] uppercase text-[#FACC15]">
            VIP PRIVILEGES
          </h2>
          <MiniWingGlyph flip color={tier.accentLight} />
        </div>

        {/* If Active, Direct Quick Jump to Backpack Folder ("Folder on the Browser") */}
        {isCurrentActive && (
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => {
                if (onOpenBackpack) {
                  onOpenBackpack();
                } else {
                  onBack();
                }
              }}
              className="w-full max-w-sm rounded-2xl border px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-extrabold text-white shadow-lg transition-transform active:scale-95 cursor-pointer"
              style={{
                borderColor: tier.accentLight,
                background: `linear-gradient(90deg, ${tier.curtainMid}, #064E3B)`,
                boxShadow: `0 6px 20px ${tier.accentGlow}`,
              }}
            >
              <span className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#FACC15]" />
                <span>All {tier.code} items synced inside My Backpack</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FACC15] text-black text-[10px] font-black whitespace-nowrap">
                Open Folder →
              </span>
            </button>
          </div>
        )}

        {/* 3-Column Dark Luxury Privilege Cards (Exact YARA VIP Card Aesthetic) */}
        <div className="grid grid-cols-3 gap-2.5">
          {visiblePrivileges.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setSwipeDir(1);
                setSelectedPrivilegeIdx(idx);
              }}
              className="group relative rounded-2xl bg-[#0D1318]/92 border border-white/10 hover:border-white/30 px-2 pt-3 pb-2.5 min-h-[126px] flex flex-col items-center justify-between gap-2 shadow-[0_8px_22px_rgba(0,0,0,0.45)] transition-all active:scale-95 cursor-pointer"
              style={{
                boxShadow: isCurrentActive
                  ? `0 6px 18px rgba(0,0,0,0.48), inset 0 1px 0 ${tier.accentLight}28`
                  : undefined,
              }}
            >
              {isCurrentActive && (
                <span
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                  style={{ backgroundColor: tier.accentLight, boxShadow: `0 0 6px ${tier.accentGlow}` }}
                />
              )}

              <div className="flex-1 w-full flex items-center justify-center">
                {renderPrivilegeVisual(card)}
              </div>

              <span className="text-[11px] font-bold text-white/95 leading-tight text-center">
                {card.title}
              </span>
            </button>
          ))}
        </div>

      </div>
      )}

      {/* Sticky Bottom VIP Buy Bar (VIP tab only) */}
      {activeHubTab === 'vip' && (
      <footer
        className="sticky bottom-0 z-30 border-t border-white/10 px-4 pt-2.5 pb-3 shrink-0"
        style={{ background: `${tier.curtainDark}F8` }}
      >
        <div className="max-w-lg mx-auto space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              {isCurrentActive ? (
                <p className="font-extrabold text-[#6EE7B7] flex items-center gap-1 truncate">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{tier.code} Active · Bonus +{tier.bonusText} Coins</span>
                </p>
              ) : (
                <p className="text-white/85 font-semibold truncate">
                  <strong style={{ color: tier.accentLight }}>{tier.code}</strong> · {tier.days} Days · Bonus{' '}
                  <strong className="text-[#FFE999]">{tier.bonusText}</strong> Coins
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-mono tabular-nums font-bold text-[#FFE999]">
                ${tier.priceUSD}
              </span>
              <button
                type="button"
                onClick={() => setConfirmBuyTier(tier)}
                className="relative px-4 py-1.5 rounded-full font-black text-xs text-black border border-[#FFF7AE] shadow-lg overflow-hidden cursor-pointer active:scale-95 transition-transform"
                style={{
                  background: isCurrentActive
                    ? 'linear-gradient(180deg, #A7F3D0 0%, #10B981 100%)'
                    : 'linear-gradient(180deg, #FFF7AE 0%, #FACC15 58%, #D97706 100%)',
                }}
              >
                <span className="relative z-10">
                  {isCurrentActive ? `Renew $${tier.priceUSD}` : `Buy ${tier.code} · $${tier.priceUSD}`}
                </span>
                <span className="animate-shimmer absolute inset-y-0 w-1/2 bg-white/45 pointer-events-none" />
              </button>
            </div>
          </div>

          {/* Glowing Progress Track */}
          <div className="relative h-1.5 rounded-full bg-white/10 overflow-visible">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: isOwned ? '100%' : '5%',
                background: `linear-gradient(90deg, ${tier.accent}, ${tier.accentLight})`,
                boxShadow: `0 0 10px ${tier.accentGlow}`,
              }}
            />
            <span
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow"
              style={{
                left: isOwned ? 'calc(100% - 10px)' : '0%',
                backgroundColor: tier.accentLight,
                boxShadow: `0 0 10px ${tier.accentGlow}`,
              }}
            />
          </div>
        </div>
      </footer>
      )}

      {/* Modals via Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="relative z-[95]">
            <AnimatePresence>
              {activePrivilegeCard && selectedPrivilegeIdx !== null && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedPrivilegeIdx(null)}
                  className="fixed inset-0 z-[95] bg-black/78 flex items-end justify-center"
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
                      if (delta < -38) {
                        handleNextPrivilege();
                      } else if (delta > 38) {
                        handlePrevPrivilege();
                      }
                    }}
                    onPointerCancel={() => {
                      pointerStartXRef.current = null;
                    }}
                    className="relative w-full max-w-lg rounded-t-[28px] border-t px-4 pt-3 pb-7 text-center text-white shadow-[0_-14px_45px_rgba(0,0,0,0.85)] select-none overflow-hidden touch-pan-y"
                    style={{
                      borderColor: `${tier.accentLight}45`,
                      background: `linear-gradient(180deg, ${tier.curtainMid}F8 0%, ${tier.curtainTop}FC 42%, ${tier.curtainDark}FF 100%)`,
                    }}
                  >
                    {/* Top Drag Handle */}
                    <div
                      onClick={() => setSelectedPrivilegeIdx(null)}
                      className="w-10 h-1 rounded-full bg-white/30 mx-auto mb-4 cursor-pointer"
                    />

                    {/* Sheet Header: VIP3 PRIVILEGE */}
                    <h3
                      className="text-sm font-extrabold tracking-[0.22em] uppercase mb-5"
                      style={{
                        color: tier.accentLight,
                        textShadow: `0 0 12px ${tier.accentGlow}`,
                      }}
                    >
                      {tier.code} PRIVILEGE
                    </h3>

                    {/* 3-Item Horizontal Peeking Showcase + Swipe Left/Right & Circular < > Arrows */}
                    <div className="relative flex items-center justify-center h-36 mb-4">
                      {/* Left Circular Arrow */}
                      <button
                        type="button"
                        onClick={handlePrevPrivilege}
                        aria-label="Previous privilege"
                        className="absolute left-0 z-30 w-10 h-10 rounded-full flex items-center justify-center text-white transition-transform active:scale-90 cursor-pointer"
                        style={{
                          background: `radial-gradient(circle, ${tier.accent}40 0%, rgba(10,12,18,0.85) 100%)`,
                          border: `1.5px solid ${tier.accentLight}88`,
                          boxShadow: `0 0 14px ${tier.accentGlow}`,
                        }}
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>

                      {/* Left Peeking Neighbor */}
                      {prevPrivilegeCard && (
                        <button
                          type="button"
                          onClick={handlePrevPrivilege}
                          aria-label={prevPrivilegeCard.title}
                          className="absolute -left-2 sm:left-4 z-10 w-24 h-24 flex items-center justify-center opacity-35 scale-75 pointer-events-auto cursor-pointer transition-opacity hover:opacity-55"
                        >
                          {renderPrivilegeVisual(prevPrivilegeCard)}
                        </button>
                      )}

                      {/* Center Spotlight Privilege */}
                      <div className="relative z-20 flex items-center justify-center w-36 h-32">
                        <div
                          className="pointer-events-none absolute inset-0 rounded-full"
                          style={{
                            background: `radial-gradient(circle, ${tier.accentGlow} 0%, transparent 70%)`,
                          }}
                        />
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={`${tier.code}-${activePrivilegeCard.id}`}
                            initial={{ opacity: 0, x: swipeDir * 44, scale: 1.05 }}
                            animate={{ opacity: 1, x: 0, scale: 1.24 }}
                            exit={{ opacity: 0, x: swipeDir * -44, scale: 1.05 }}
                            transition={{ duration: 0.22, ease: 'easeOut' }}
                            className="relative z-10 flex items-center justify-center"
                          >
                            {renderPrivilegeVisual(activePrivilegeCard)}
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      {/* Right Peeking Neighbor */}
                      {nextPrivilegeCard && (
                        <button
                          type="button"
                          onClick={handleNextPrivilege}
                          aria-label={nextPrivilegeCard.title}
                          className="absolute -right-2 sm:right-4 z-10 w-24 h-24 flex items-center justify-center opacity-35 scale-75 pointer-events-auto cursor-pointer transition-opacity hover:opacity-55"
                        >
                          {renderPrivilegeVisual(nextPrivilegeCard)}
                        </button>
                      )}

                      {/* Right Circular Arrow */}
                      <button
                        type="button"
                        onClick={handleNextPrivilege}
                        aria-label="Next privilege"
                        className="absolute right-0 z-30 w-10 h-10 rounded-full flex items-center justify-center text-white transition-transform active:scale-90 cursor-pointer"
                        style={{
                          background: `radial-gradient(circle, ${tier.accent}40 0%, rgba(10,12,18,0.85) 100%)`,
                          border: `1.5px solid ${tier.accentLight}88`,
                          boxShadow: `0 0 14px ${tier.accentGlow}`,
                        }}
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Active Feature Title */}
                    <h4 className="text-base font-extrabold text-white tracking-wide mb-2">
                      {activePrivilegeCard.title}
                    </h4>

                    {/* Index Counter Pill (e.g., 2/10) */}
                    <div
                      className="inline-flex items-center justify-center px-3.5 py-0.5 rounded-full text-[11px] font-bold mb-3 border"
                      style={{
                        color: tier.accentLight,
                        borderColor: `${tier.accentLight}45`,
                        background: `${tier.curtainDark}B8`,
                      }}
                    >
                      {((selectedPrivilegeIdx % visiblePrivileges.length) + visiblePrivileges.length) %
                        visiblePrivileges.length +
                        1}
                      /{visiblePrivileges.length}
                    </div>

                    {/* Feature Description */}
                    <p className="text-xs text-white/75 max-w-xs mx-auto leading-relaxed mb-4">
                      {activePrivilegeCard.desc(tier)}
                    </p>

                    {/* Optional Quick Action Row */}
                    <div className="flex items-center justify-center gap-2 max-w-xs mx-auto">
                      {activePrivilegeCard.id === 'free_frames' && isOwned && (
                        <button
                          type="button"
                          onClick={() => {
                            onEquipVipFrame(tier.level);
                            onShowToast(`✓ ${tier.code} Header Frame equipped on your avatar!`);
                          }}
                          className="btn-gold flex-1 py-2.5 rounded-full text-xs cursor-pointer"
                        >
                          {isFrameEquipped ? `${tier.code} Frame Equipped ✓` : `Equip ${tier.code} Frame`}
                        </button>
                      )}
                      {!isCurrentActive && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPrivilegeIdx(null);
                            setConfirmBuyTier(tier);
                          }}
                          className="btn-gold flex-1 py-2.5 rounded-full text-xs cursor-pointer"
                        >
                          Buy {tier.code} · ${tier.priceUSD}
                        </button>
                      )}
                      {isCurrentActive && activePrivilegeCard.backpackCat && onOpenBackpack && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPrivilegeIdx(null);
                            onOpenBackpack();
                          }}
                          className="px-5 py-2 rounded-full border text-xs font-extrabold text-white transition-transform active:scale-95 cursor-pointer"
                          style={{
                            borderColor: `${tier.accentLight}60`,
                            background: 'rgba(255,255,255,0.08)',
                          }}
                        >
                          Open {activePrivilegeCard.backpackCat} in Backpack →
                        </button>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {rulesModalOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setRulesModalOpen(false)}
                  className="fixed inset-0 z-[95] bg-black/80 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.92 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.92 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-sm rounded-3xl bg-[#11151C] border-2 border-[#FFD700] p-5 space-y-3 text-white shadow-2xl"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-[#FFD700]">MYAW VIP Privileges</h3>
                      <button
                        type="button"
                        onClick={() => setRulesModalOpen(false)}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-white/80 leading-relaxed">
                      • Activate any tier from VIP1 (Wolf) up to VIP7 (Awesome Dragon) to immediately equip its transparent animal frame, profile card background, entrance show banner, colored username, matching chat bubble, and VIP tag.
                    </p>
                    <p className="text-xs text-white/80 leading-relaxed">
                      • Exchange policy: 1$ = 500,000,000 Coins. VIP plans last 30 days and include their exact coin bonus. Weekly & Monthly Recharge Rewards reset automatically each period.
                    </p>
                  </motion.div>
                </motion.div>
              )}

              {confirmBuyTier && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setConfirmBuyTier(null)}
                  className="fixed inset-0 z-[96] bg-black/82 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.92, y: 14 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.92, y: 14 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-sm rounded-3xl bg-[#11151C] border-2 border-[#FFD700] p-5 space-y-4 text-white shadow-2xl"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-[#FFD700]">
                        Buy VIP {confirmBuyTier.level}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setConfirmBuyTier(null)}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-white/70">Plan</span>
                        <span className="font-extrabold text-white">
                          VIP {confirmBuyTier.level} · {confirmBuyTier.days} Days
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white/70">Price</span>
                        <span className="font-black text-[#FFD700]">
                          ${confirmBuyTier.priceUSD} USD
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white/70">Bonus Coins</span>
                        <span className="font-black text-[#6EE7B7]">
                          +{confirmBuyTier.bonusText} Coins
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[11px] text-white/60">
                        <span>Policy Rate</span>
                        <span>1$ = 500M Coins</span>
                      </div>
                    </div>

                    {isOfficialOwner ? (
                      <div className="space-y-3" dir="rtl">
                        <div className="rounded-xl bg-[#122A1A] border border-emerald-500/45 p-3 text-center text-xs font-extrabold text-emerald-300">
                          👑 Official Owner - تفعيل مجاني بدون أداء
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const bought = confirmBuyTier;
                            setConfirmBuyTier(null);
                            onPurchaseVip(bought);
                            onShowToast(`👑 تم تفعيل VIP ${bought.level} مجاناً - Official Owner`);
                          }}
                          className="w-full py-3 rounded-xl bg-gradient-to-b from-[#34D399] to-[#059669] text-white font-black text-sm cursor-pointer active:scale-95 transition-transform shadow-lg"
                        >
                          تفعيل مجاني - Activate Free
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5" dir="rtl">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="رقم البطاقة البنكية - Card Number"
                          className="w-full px-3.5 py-3 rounded-xl bg-[#1E2235] border border-white/15 text-white placeholder:text-white/45 text-xs font-bold focus:outline-none focus:border-[#FFD700]"
                        />
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="الاسم على البطاقة"
                          className="w-full px-3.5 py-3 rounded-xl bg-[#1E2235] border border-white/15 text-white placeholder:text-white/45 text-xs font-bold focus:outline-none focus:border-[#FFD700]"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM / YY"
                            className="w-full px-3.5 py-3 rounded-xl bg-[#1E2235] border border-white/15 text-white placeholder:text-white/45 text-xs font-bold focus:outline-none focus:border-[#FFD700]"
                          />
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="CVV"
                            className="w-full px-3.5 py-3 rounded-xl bg-[#1E2235] border border-white/15 text-white placeholder:text-white/45 text-xs font-bold focus:outline-none focus:border-[#FFD700]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (cardNumber.replace(/\s+/g, '').length < 12 || !cardName.trim() || !cardExpiry.trim() || cardCvv.trim().length < 3) {
                              onShowToast('المرجو إدخال معلومات البطاقة البنكية كاملة');
                              return;
                            }
                            setConfirmBuyTier(null);
                            setCardNumber('');
                            setCardName('');
                            setCardExpiry('');
                            setCardCvv('');
                            onShowToast('سيتم ربط الطلب مع بوابة الدفع بالبطاقة البنكية قريباً');
                          }}
                          className="w-full py-3 rounded-xl bg-gradient-to-b from-[#FFF3A1] via-[#FFD700] to-[#C88A00] text-[#1A1200] font-black text-xs sm:text-sm cursor-pointer active:scale-95 transition-transform shadow-lg"
                        >
                          تخلص بالبطاقة البنكية - Pay Now
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setConfirmBuyTier(null)}
                      className="w-full py-2.5 rounded-xl bg-white/10 text-white/85 font-bold text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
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
