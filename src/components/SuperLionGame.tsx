import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, HelpCircle, Volume2, VolumeX, X, Trophy, Crown } from 'lucide-react';
import {
  playCoinSound,
  playCoinWinShowerSound,
  playCountdownTickSound,
  playSuperLionWinnerFanfare,
  playWheelHopSound,
  setSuperLionAudioMuted,
  unlockGameAudio,
} from '../utils/soundFx';

export type SuperLionFoodId =
  | 'broccoli'
  | 'chicken'
  | 'fish'
  | 'chicken-leg'
  | 'hot-dog'
  | 'corn'
  | 'strawberry'
  | 'eggplant';

export type SuperLionResultId = SuperLionFoodId | 'salad' | 'pizza';

export interface SuperLionHouse {
  id: SuperLionFoodId;
  name: string;
  multiplier: number;
  weight: number;
  ringIndex: number; // Clockwise 0..7 around the 3x3 perimeter
  gridArea: string; // CSS grid placement in 3x3
  group: 'veg' | 'meat';
  tint: string;
}

export interface SuperLionGameProps {
  coins: number;
  userName?: string;
  userAvatar?: string;
  embedded?: boolean;
  onBack: () => void;
  onOpenWallet?: () => void;
  onSpinResult: (bet: number, win: number, label: string, isJackpot?: boolean) => void;
  onRoundWinner?: (winner: {
    winnerName: string;
    winnerAvatar: string;
    winAmount: number;
    gameName: string;
  }) => void;
}

export const VEG_FOOD_IDS: SuperLionFoodId[] = ['broccoli', 'eggplant', 'corn', 'strawberry'];
export const MEAT_FOOD_IDS: SuperLionFoodId[] = ['chicken', 'chicken-leg', 'hot-dog', 'fish'];

// Exact 8 Houses clockwise around the center Lion (Row 2 Col 2):
// Top-Left -> Top-Center -> Top-Right -> Mid-Right -> Bot-Right -> Bot-Center -> Bot-Left -> Mid-Left
export const SUPER_LION_HOUSES: SuperLionHouse[] = [
  {
    id: 'broccoli',
    name: 'Broccoli',
    multiplier: 5,
    weight: 18,
    ringIndex: 0,
    gridArea: 'col-start-1 row-start-1',
    group: 'veg',
    tint: '#22C55E',
  },
  {
    id: 'chicken',
    name: 'Chicken',
    multiplier: 45,
    weight: 2.5,
    ringIndex: 1,
    gridArea: 'col-start-2 row-start-1',
    group: 'meat',
    tint: '#F59E0B',
  },
  {
    id: 'fish',
    name: 'Fish',
    multiplier: 25,
    weight: 5,
    ringIndex: 2,
    gridArea: 'col-start-3 row-start-1',
    group: 'meat',
    tint: '#38BDF8',
  },
  {
    id: 'chicken-leg',
    name: 'Chicken leg',
    multiplier: 15,
    weight: 8.5,
    ringIndex: 3,
    gridArea: 'col-start-3 row-start-2',
    group: 'meat',
    tint: '#FB923C',
  },
  {
    id: 'hot-dog',
    name: 'Hot dog',
    multiplier: 10,
    weight: 12,
    ringIndex: 4,
    gridArea: 'col-start-3 row-start-3',
    group: 'meat',
    tint: '#EF4444',
  },
  {
    id: 'corn',
    name: 'Corn',
    multiplier: 5,
    weight: 18,
    ringIndex: 5,
    gridArea: 'col-start-2 row-start-3',
    group: 'veg',
    tint: '#FACC15',
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    multiplier: 5,
    weight: 18,
    ringIndex: 6,
    gridArea: 'col-start-1 row-start-3',
    group: 'veg',
    tint: '#F43F5E',
  },
  {
    id: 'eggplant',
    name: 'Eggplant',
    multiplier: 5,
    weight: 18,
    ringIndex: 7,
    gridArea: 'col-start-1 row-start-2',
    group: 'veg',
    tint: '#A855F7',
  },
];

const CHIP_OPTIONS = [
  { amount: 5_000_000, label: '5M', bg: 'from-[#2DD4BF] to-[#0D9488]' },
  { amount: 20_000_000, label: '20M', bg: 'from-[#C084FC] to-[#7E22CE]' },
  { amount: 100_000_000, label: '100M', bg: 'from-[#60A5FA] to-[#1D4ED8]' },
  { amount: 250_000_000, label: '250M', bg: 'from-[#FB7185] to-[#E11D48]' },
] as const;

const INITIAL_HISTORY: SuperLionResultId[] = [
  'corn',
  'strawberry',
  'hot-dog',
  'broccoli',
  'fish',
  'eggplant',
  'chicken-leg',
  'corn',
];

const SUPER_LION_ROUND_DURATION_MS = 20_000;
const SUPER_LION_SETTLE_MS = 6_500;

const SPECIAL_SCHEDULE_STORAGE_KEY = 'smixe_super_lion_special_schedule_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

interface SpecialScheduleState {
  saladHits: number[]; // timestamps within last 24h (max 10-12 per 24h)
  pizzaHits: number[]; // timestamps within last 24h (max 5-6 per 24h)
  nextSaladEligibleAt: number; // 1-2h spacing
  nextPizzaEligibleAt: number; // 1-2h spacing
  dailySaladCap: number; // 10..12
  dailyPizzaCap: number; // 5..6
  lastWasSpecial: boolean; // never 2 times in a row
}

function loadSpecialSchedule(): SpecialScheduleState {
  const now = Date.now();
  try {
    const raw = window.localStorage.getItem(SPECIAL_SCHEDULE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SpecialScheduleState>;
      const saladHits = Array.isArray(parsed.saladHits)
        ? parsed.saladHits.filter((t) => typeof t === 'number' && now - t < DAY_MS)
        : [];
      const pizzaHits = Array.isArray(parsed.pizzaHits)
        ? parsed.pizzaHits.filter((t) => typeof t === 'number' && now - t < DAY_MS)
        : [];
      return {
        saladHits,
        pizzaHits,
        nextSaladEligibleAt: typeof parsed.nextSaladEligibleAt === 'number' ? parsed.nextSaladEligibleAt : 0,
        nextPizzaEligibleAt: typeof parsed.nextPizzaEligibleAt === 'number' ? parsed.nextPizzaEligibleAt : 0,
        dailySaladCap:
          typeof parsed.dailySaladCap === 'number' && parsed.dailySaladCap >= 10 && parsed.dailySaladCap <= 12
            ? parsed.dailySaladCap
            : 10 + Math.floor(Math.random() * 3),
        dailyPizzaCap:
          typeof parsed.dailyPizzaCap === 'number' && parsed.dailyPizzaCap >= 5 && parsed.dailyPizzaCap <= 6
            ? parsed.dailyPizzaCap
            : 5 + Math.floor(Math.random() * 2),
        lastWasSpecial: Boolean(parsed.lastWasSpecial),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    saladHits: [],
    pizzaHits: [],
    nextSaladEligibleAt: 0,
    nextPizzaEligibleAt: 0,
    dailySaladCap: 10 + Math.floor(Math.random() * 3),
    dailyPizzaCap: 5 + Math.floor(Math.random() * 2),
    lastWasSpecial: false,
  };
}

function saveSpecialSchedule(next: SpecialScheduleState) {
  try {
    window.localStorage.setItem(SPECIAL_SCHEDULE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

function formatCompactChip(val: number): string {
  if (val >= 1_000_000) {
    const m = val / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  if (val >= 1_000) {
    const k = val / 1_000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}K`;
  }
  return val.toLocaleString();
}

function pickWeightedHouseIndex(): number {
  const total = SUPER_LION_HOUSES.reduce((acc, h) => acc + h.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < SUPER_LION_HOUSES.length; i++) {
    r -= SUPER_LION_HOUSES[i].weight;
    if (r <= 0) return i;
  }
  return 0;
}

// Compute live flame count (0..3) per card based on current bets:
// Highest bet => 3 flames, middle => 2 flames, low => 1 flame, no bet => 0 flames
function computeLiveFlames(
  bets: Partial<Record<SuperLionFoodId, number>>
): Record<SuperLionFoodId, 0 | 1 | 2 | 3> {
  const result: Record<SuperLionFoodId, 0 | 1 | 2 | 3> = {
    broccoli: 0,
    chicken: 0,
    fish: 0,
    'chicken-leg': 0,
    'hot-dog': 0,
    corn: 0,
    strawberry: 0,
    eggplant: 0,
  };

  const positiveValues = Array.from(
    new Set(
      Object.values(bets).filter((v): v is number => typeof v === 'number' && v > 0)
    )
  ).sort((a, b) => a - b);

  if (positiveValues.length === 0) return result;

  const minVal = positiveValues[0];
  const maxVal = positiveValues[positiveValues.length - 1];

  for (const house of SUPER_LION_HOUSES) {
    const v = bets[house.id] ?? 0;
    if (v <= 0) {
      result[house.id] = 0;
    } else if (positiveValues.length === 1) {
      result[house.id] = 3;
    } else if (v === maxVal) {
      result[house.id] = 3;
    } else if (positiveValues.length === 2) {
      result[house.id] = 1;
    } else if (v === minVal) {
      result[house.id] = 1;
    } else {
      result[house.id] = 2;
    }
  }

  return result;
}

function SmallFlameIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 20 24"
      width={11}
      height={13}
      aria-hidden="true"
      className={active ? 'drop-shadow-[0_0_5px_rgba(251,146,60,0.95)]' : 'opacity-25'}
    >
      <path
        d="M10.5 1.5 C12.5 5.5, 17 8.5, 16.5 14.5 C16.2 18.8, 13.5 22, 10 22 C6.5 22, 3.8 18.8, 3.5 14.5 C3.1 10.2, 6.2 7.5, 7 5.2 C7.8 7.4, 9.2 7.5, 9.4 5.3 C9.6 3.5, 10 2.4, 10.5 1.5 Z"
        fill={active ? '#F97316' : '#1F0B02'}
        stroke={active ? '#FEF08A' : '#5C2A0B'}
        strokeWidth="1.2"
      />
      {active && (
        <path
          d="M10 10.5 C12 13, 13 15.5, 12.2 18 C11.5 19.6, 8.5 19.6, 7.8 18 C7 15.5, 8.2 13, 10 10.5 Z"
          fill="#FDE047"
        />
      )}
    </svg>
  );
}

// Crisp glossy cartoon food sprites + Salad Bowl + Pizza Slice
export function SuperLionFoodArt({
  foodId,
  size = 56,
  className = '',
}: {
  foodId: SuperLionResultId;
  size?: number;
  className?: string;
}) {
  switch (foodId) {
    case 'salad':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_3px_4px_rgba(0,0,0,0.55)] ${className}`}>
          {/* Salad Bowl */}
          <path d="M14 42 C14 60, 26 68, 40 68 C54 68, 66 60, 66 42 Z" fill="#15803D" stroke="#052E16" strokeWidth="2.5" />
          <ellipse cx="40" cy="42" rx="26" ry="7" fill="#4ADE80" stroke="#052E16" strokeWidth="2" />
          {/* Lettuce leaves */}
          <circle cx="27" cy="36" r="10" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
          <circle cx="52" cy="36" r="10" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
          <circle cx="40" cy="31" r="11" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
          {/* Cherry tomatoes & cucumber */}
          <circle cx="31" cy="35" r="4.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
          <circle cx="48" cy="34" r="4.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
          <circle cx="40" cy="40" r="4" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
        </svg>
      );
    case 'pizza':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_3px_4px_rgba(0,0,0,0.55)] ${className}`}>
          {/* Pizza Slice */}
          <path d="M16 26 Q40 12 64 26 L40 68 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Crust */}
          <path d="M13 24 Q40 8 67 24 Q64 31 58 29 Q40 19 22 29 Q16 31 13 24 Z" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.2" />
          {/* Pepperoni & Basil */}
          <circle cx="34" cy="34" r="5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
          <circle cx="48" cy="36" r="4.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
          <circle cx="40" cy="50" r="4.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />
          <ellipse cx="42" cy="29" rx="3.5" ry="2" fill="#22C55E" />
        </svg>
      );
    case 'broccoli':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)] ${className}`}>
          <path d="M32 45 C32 58, 28 69, 35 72 C41 74, 48 73, 49 68 C50 61, 47 52, 48 45 Z" fill="#84CC16" stroke="#365314" strokeWidth="2.5" />
          <path d="M36 48 L36 67" stroke="#BEF264" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="36" r="14" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="56" cy="36" r="14" fill="#15803D" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="40" cy="24" r="16" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="31" cy="31" r="11" fill="#4ADE80" />
          <circle cx="49" cy="30" r="10" fill="#22C55E" />
          <circle cx="40" cy="19" r="7" fill="#86EFAC" opacity="0.65" />
        </svg>
      );
    case 'chicken':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_4px_5px_rgba(0,0,0,0.5)] ${className}`}>
          <ellipse cx="40" cy="61" rx="33" ry="11" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
          <ellipse cx="40" cy="60" rx="25" ry="7" fill="#FDE68A" />
          <circle cx="17" cy="57" r="5" fill="#22C55E" stroke="#14532D" strokeWidth="1.5" />
          <circle cx="63" cy="57" r="5" fill="#22C55E" stroke="#14532D" strokeWidth="1.5" />
          <path
            d="M19 49 C16 32, 28 21, 44 22 C59 23, 65 36, 61 50 C57 59, 24 59, 19 49 Z"
            fill="#D97706"
            stroke="#78350F"
            strokeWidth="2.5"
          />
          <ellipse cx="38" cy="34" rx="14" ry="8" fill="#F59E0B" />
          <ellipse cx="34" cy="30" rx="7" ry="3.5" fill="#FDE68A" opacity="0.7" />
          <path
            d="M44 43 C51 39, 60 44, 57 52 C54 57, 45 55, 42 50 Z"
            fill="#B45309"
            stroke="#78350F"
            strokeWidth="2"
          />
          <path d="M56 49 L65 52" stroke="#FEF3C7" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="66" cy="52" r="3" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.5" />
          <circle cx="48" cy="27" r="2.2" fill="#FFFBEB" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)] ${className}`}>
          <path d="M55 40 L72 25 L68 40 L72 55 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M31 24 C36 13, 48 14, 50 25 Z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2.2" />
          <path
            d="M11 40 C17 23, 44 19, 60 40 C44 61, 17 57, 11 40 Z"
            fill="#0EA5E9"
            stroke="#0C4A6E"
            strokeWidth="2.5"
          />
          <path d="M16 42 C24 51, 43 52, 54 42 C44 46, 26 46, 16 42 Z" fill="#BAE6FD" />
          <path d="M35 33 Q40 37 35 41 M43 32 Q48 37 43 42 M49 35 Q53 39 49 43" fill="none" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" />
          <circle cx="22" cy="36" r="4.5" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="2" />
          <circle cx="21" cy="36" r="2.1" fill="#0F172A" />
          <circle cx="20" cy="35" r="0.9" fill="#FFFFFF" />
        </svg>
      );
    case 'chicken-leg':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)] ${className}`}>
          <path d="M50 50 L64 64" stroke="#FEF3C7" strokeWidth="9" strokeLinecap="round" />
          <circle cx="67" cy="61" r="4.5" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <circle cx="61" cy="67" r="4.5" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <path
            d="M16 25 C12 36, 21 53, 38 56 C48 58, 56 50, 52 38 C49 27, 29 12, 16 25 Z"
            fill="#EA580C"
            stroke="#7C2D12"
            strokeWidth="2.5"
          />
          <ellipse cx="30" cy="31" rx="10" ry="6" transform="rotate(-25 30 31)" fill="#FB923C" />
          <ellipse cx="26" cy="27" rx="5" ry="2.5" transform="rotate(-25 26 27)" fill="#FED7AA" opacity="0.8" />
          <circle cx="38" cy="44" r="2.2" fill="#9A3412" />
          <circle cx="44" cy="38" r="1.8" fill="#9A3412" />
        </svg>
      );
    case 'hot-dog':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)] ${className}`}>
          <g transform="rotate(-28 40 40)">
            <rect x="10" y="25" width="60" height="28" rx="14" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" />
            <rect x="6" y="31" width="68" height="16" rx="8" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
            <rect x="11" y="42" width="58" height="13" rx="6.5" fill="#F59E0B" stroke="#92400E" strokeWidth="2.2" />
            <path
              d="M15 39 Q21 33 27 39 T39 39 T51 39 T63 39"
              fill="none"
              stroke="#FACC15"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );
    case 'corn':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)] ${className}`}>
          <ellipse cx="40" cy="33" rx="14" ry="24" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" />
          <path d="M34 15 V50 M40 12 V53 M46 15 V50" stroke="#CA8A04" strokeWidth="1.8" />
          <path d="M29 23 H51 M27 31 H53 M28 39 H52 M30 47 H50" stroke="#CA8A04" strokeWidth="1.8" />
          <ellipse cx="35" cy="24" rx="3" ry="6" fill="#FEF08A" opacity="0.65" />
          <path d="M26 36 C16 44, 19 64, 38 69 C32 58, 30 47, 26 36 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2.3" />
          <path d="M54 36 C64 44, 61 64, 42 69 C48 58, 50 47, 54 36 Z" fill="#16A34A" stroke="#14532D" strokeWidth="2.3" />
          <path d="M32 51 C36 63, 44 63, 48 51 C44 58, 36 58, 32 51 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)] ${className}`}>
          <path
            d="M40 70 C24 63, 15 44, 18 30 C21 20, 31 18, 40 20 C49 18, 59 20, 62 30 C65 44, 56 63, 40 70 Z"
            fill="#F43F5E"
            stroke="#881337"
            strokeWidth="2.5"
          />
          <ellipse cx="30" cy="34" rx="5" ry="9" transform="rotate(-15 30 34)" fill="#FDA4AF" opacity="0.55" />
          <path
            d="M40 12 L45 20 L56 17 L48 25 L55 31 L42 26 L38 33 L35 25 L23 28 L31 22 L25 15 L36 19 Z"
            fill="#22C55E"
            stroke="#14532D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="29" cy="40" r="1.6" fill="#FEF08A" />
          <circle cx="40" cy="36" r="1.6" fill="#FEF08A" />
          <circle cx="51" cy="40" r="1.6" fill="#FEF08A" />
          <circle cx="34" cy="50" r="1.6" fill="#FEF08A" />
          <circle cx="46" cy="50" r="1.6" fill="#FEF08A" />
          <circle cx="40" cy="59" r="1.6" fill="#FEF08A" />
        </svg>
      );
    case 'eggplant':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} className={`drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)] ${className}`}>
          <path
            d="M47 21 C56 26, 61 45, 52 59 C44 71, 25 72, 20 60 C16 50, 26 42, 33 32 C37 26, 40 19, 47 21 Z"
            fill="#7E22CE"
            stroke="#3B0764"
            strokeWidth="2.5"
          />
          <path
            d="M45 30 C49 36, 49 48, 43 56"
            fill="none"
            stroke="#D8B4FE"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M35 25 C39 17, 50 18, 53 26 L48 29 L43 26 L38 30 Z"
            fill="#22C55E"
            stroke="#14532D"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M44 19 C45 14, 48 11, 52 12" fill="none" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
  }
}

export function SuperLionGame({
  coins,
  userName = 'Adam_Royal',
  userAvatar = '/src/assets/images/vip_user_avatar_1796472708211.jpg',
  embedded = false,
  onBack,
  onOpenWallet,
  onSpinResult,
  onRoundWinner,
}: SuperLionGameProps) {
  // 1. Loading Screen State (0 -> 100%)
  const [loadingPct, setLoadingPct] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // 2. Game State Machine
  const [phase, setPhase] = useState<'betting' | 'spinning' | 'result'>('betting');
  const [roundNumber, setRoundNumber] = useState<number>(792);
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const [selectedChip, setSelectedChip] = useState<number>(5_000_000);
  const [muted, setMuted] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);

  // Bets placed in current round by food id
  const [bets, setBets] = useState<Partial<Record<SuperLionFoodId, number>>>({});
  const [lastRoundBets, setLastRoundBets] = useState<Partial<Record<SuperLionFoodId, number>>>({});
  const [autoRepeat, setAutoRepeat] = useState<boolean>(false);
  const [todaysPrize, setTodaysPrize] = useState<number>(0);
  const [resultHistory, setResultHistory] = useState<SuperLionResultId[]>(INITIAL_HISTORY);

  // Active light ring index (0..7) during spinning and settled win
  const [litHouseIdx, setLitHouseIdx] = useState<number | null>(null);
  const [winningHouseIdx, setWinningHouseIdx] = useState<number | null>(null);
  const [specialWinType, setSpecialWinType] = useState<'salad' | 'pizza' | null>(null);
  const [flyingResult, setFlyingResult] = useState<{
    id: SuperLionResultId;
    label: string;
  } | null>(null);

  // Result modal payload
  const [roundResult, setRoundResult] = useState<{
    round: number;
    resultId: SuperLionResultId;
    title: string;
    multiplierText: string;
    totalBet: number;
    earnings: number;
    podium: { rank: 1 | 2 | 3; name: string; avatar: string; amount: number }[];
  } | null>(null);
  const [inlineToast, setInlineToast] = useState<string | null>(null);

  // Refs for clean async timers without stale closures
  const coinsRef = useRef(coins);
  coinsRef.current = coins;
  const betsRef = useRef(bets);
  betsRef.current = bets;
  const lastBetsRef = useRef(lastRoundBets);
  lastBetsRef.current = lastRoundBets;
  const autoRepeatRef = useRef(autoRepeat);
  autoRepeatRef.current = autoRepeat;
  const roundRef = useRef(roundNumber);
  roundRef.current = roundNumber;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const onRoundWinnerRef = useRef(onRoundWinner);
  onRoundWinnerRef.current = onRoundWinner;
  const timersRef = useRef<number[]>([]);
  // Server-authoritative timer refs (survives phone stalls/sleeps without drifting)
  const serverOffsetMsRef = useRef<number>(0);
  const roundEndAtRef = useRef<number>(Date.now() + SUPER_LION_ROUND_DURATION_MS);
  const lastTickSecondRef = useRef<number>(20);
  const spinningRoundRef = useRef<number | null>(null);
  const phaseRef = useRef<'betting' | 'spinning' | 'result'>('betting');
  phaseRef.current = phase;
  const betSeqRef = useRef<number>(0);

  const getServerNow = () => Date.now() + serverOffsetMsRef.current;

  const syncTimerFromServer = async () => {
    try {
      const res = await fetch('/api/super-lion/state', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        serverNow?: number;
        roundNumber?: number;
        endAt?: number;
        status?: 'betting' | 'settling';
      };
      if (!data.ok || typeof data.serverNow !== 'number' || typeof data.endAt !== 'number') {
        return;
      }
      serverOffsetMsRef.current = data.serverNow - Date.now();
      roundEndAtRef.current = data.endAt;
      if (typeof data.roundNumber === 'number') {
        if (phaseRef.current === 'betting' && data.roundNumber !== roundRef.current) {
          roundRef.current = data.roundNumber;
          setRoundNumber(data.roundNumber);
          setBets({});
          setWinningHouseIdx(null);
          setSpecialWinType(null);
          setFlyingResult(null);
          spinningRoundRef.current = null;
        } else if (phaseRef.current !== 'betting' && data.roundNumber > roundRef.current + 1) {
          // Device slept through multiple rounds -> jump directly to live server round
          clearAllTimers();
          roundRef.current = data.roundNumber;
          setRoundResult(null);
          setFlyingResult(null);
          setWinningHouseIdx(null);
          setSpecialWinType(null);
          setLitHouseIdx(null);
          setBets({});
          setRoundNumber(data.roundNumber);
          spinningRoundRef.current = null;
          setPhase(data.status === 'betting' ? 'betting' : 'spinning');
        }
      }
      const remain = Math.max(0, Math.ceil((roundEndAtRef.current - getServerNow()) / 1000));
      setTimeLeft(remain);
      lastTickSecondRef.current = remain;
    } catch {
      // Keep local wall-clock endAt fallback if offline
    }
  };

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    setSuperLionAudioMuted(muted);
  }, [muted]);

  useEffect(() => {
    return () => {
      clearAllTimers();
      setSuperLionAudioMuted(true);
    };
  }, []);

  const showQuickNotice = (msg: string) => {
    setInlineToast(msg);
    const id = window.setTimeout(() => setInlineToast(null), 1800);
    timersRef.current.push(id);
  };

  // Loading screen animation (~1.8 seconds smooth fill)
  useEffect(() => {
    if (isLoaded) return;
    let pct = 0;
    const interval = window.setInterval(() => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 14 + 8));
      setLoadingPct(pct);
      if (pct >= 100) {
        window.clearInterval(interval);
        const doneTimer = window.setTimeout(() => setIsLoaded(true), 220);
        timersRef.current.push(doneTimer);
      }
    }, 110);
    return () => window.clearInterval(interval);
  }, [isLoaded]);

  const totalRoundBet = useMemo(
    () => Object.values(bets).reduce<number>((sum, val) => sum + (val ?? 0), 0),
    [bets]
  );

  // Dynamic live flame levels (0, 1, 2, 3) based on card bets
  const liveFlames = useMemo(() => computeLiveFlames(bets), [bets]);

  // Place a bet on one of the 8 food houses (non-blocking + server time verified + idempotent)
  const handlePlaceBet = (house: SuperLionHouse) => {
    if (phaseRef.current !== 'betting') return;
    if (getServerNow() >= roundEndAtRef.current) {
      setTimeLeft(0);
      showQuickNotice('Betting time ended!');
      return;
    }
    if (coinsRef.current < selectedChip) {
      showQuickNotice('Coins not enough — top up or lower chip!');
      return;
    }
    const betAmount = selectedChip;
    const betRound = roundRef.current;
    betSeqRef.current += 1;
    const idempotencyKey = `${betRound}-${house.id}-${Date.now()}-${betSeqRef.current}`;

    // Optimistic non-blocking UI update so tapping feels instantaneous
    playCoinSound(muted);
    onSpinResult(betAmount, 0, '');
    setBets((prev) => ({
      ...prev,
      [house.id]: (prev[house.id] ?? 0) + betAmount,
    }));

    // Background server validation (never blocks UI; refunds cleanly if round closed)
    void fetch('/api/super-lion/bet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roundNumber: betRound,
        choice: house.id,
        amount: betAmount,
        idempotencyKey,
      }),
    })
      .then(async (res) => {
        if (res.status === 409) {
          const errData = (await res.json()) as {
            serverNow?: number;
            endAt?: number;
            roundNumber?: number;
          };
          if (typeof errData.serverNow === 'number') {
            serverOffsetMsRef.current = errData.serverNow - Date.now();
          }
          if (typeof errData.endAt === 'number') {
            roundEndAtRef.current = errData.endAt;
          }
          // Refund rejected late bet cleanly
          onSpinResult(0, betAmount, '');
          setBets((prev) => ({
            ...prev,
            [house.id]: Math.max(0, (prev[house.id] ?? 0) - betAmount),
          }));
          showQuickNotice('Betting time ended!');
        }
      })
      .catch(() => {
        // Ignore transient offline error; optimistic bet remains active
      });
  };

  // Apply AUTO repeat bets when a new betting round begins
  const applyAutoRepeatIfEnabled = () => {
    if (!autoRepeatRef.current) return;
    const prev = lastBetsRef.current;
    const entries = Object.entries(prev) as [SuperLionFoodId, number][];
    const needed = entries.reduce((sum, [, v]) => sum + (v || 0), 0);
    if (needed <= 0) return;
    if (coinsRef.current < needed) {
      setAutoRepeat(false);
      showQuickNotice('AUTO paused — insufficient coins');
      return;
    }
    onSpinResult(needed, 0, '');
    const restored: Partial<Record<SuperLionFoodId, number>> = {};
    entries.forEach(([k, v]) => {
      if (v > 0) restored[k] = v;
    });
    setBets(restored);
  };

  // Decide outcome: either SALAD (10-12/24h, 1-2h gap, never back-to-back),
  // PIZZA (5-6/24h, 1-2h gap, never back-to-back), or one of the 8 houses
  const pickRoundOutcome = (): { kind: 'salad' } | { kind: 'pizza' } | { kind: 'house'; houseIdx: number } => {
    const now = Date.now();
    const schedule = loadSpecialSchedule();

    if (!schedule.lastWasSpecial) {
      const canSalad =
        schedule.saladHits.length < schedule.dailySaladCap &&
        now >= schedule.nextSaladEligibleAt;
      const canPizza =
        schedule.pizzaHits.length < schedule.dailyPizzaCap &&
        now >= schedule.nextPizzaEligibleAt;

      const roll = Math.random();
      // Pizza is rarer (~2.5% when eligible, max 5-6 / 24h, 1-2h cooldown)
      if (canPizza && roll < 0.025) {
        const nextDelayMs = (60 + Math.random() * 60) * 60 * 1000; // 1 to 2 hours
        saveSpecialSchedule({
          ...schedule,
          pizzaHits: [...schedule.pizzaHits, now],
          nextPizzaEligibleAt: now + nextDelayMs,
          lastWasSpecial: true,
        });
        return { kind: 'pizza' };
      }

      // Salad is rare (~5% when eligible, max 10-12 / 24h, 1-2h cooldown)
      if (canSalad && roll >= 0.025 && roll < 0.075) {
        const nextDelayMs = (60 + Math.random() * 60) * 60 * 1000; // 1 to 2 hours
        saveSpecialSchedule({
          ...schedule,
          saladHits: [...schedule.saladHits, now],
          nextSaladEligibleAt: now + nextDelayMs,
          lastWasSpecial: true,
        });
        return { kind: 'salad' };
      }
    }

    if (schedule.lastWasSpecial) {
      saveSpecialSchedule({ ...schedule, lastWasSpecial: false });
    }
    return { kind: 'house', houseIdx: pickWeightedHouseIndex() };
  };

  // Trigger spinning chase when betting timer hits 0s
  const startSpinningPhase = () => {
    setPhase('spinning');
    setWinningHouseIdx(null);
    setSpecialWinType(null);
    setFlyingResult(null);

    const activeBetsSnapshot = { ...betsRef.current };
    const totalSpent = Object.values(activeBetsSnapshot).reduce<number>(
      (s, v) => s + (v ?? 0),
      0
    );
    if (totalSpent > 0) {
      setLastRoundBets(activeBetsSnapshot);
    }

    const outcome = pickRoundOutcome();
    // Visually land light on one of the matching group cards if Salad/Pizza hits
    const targetIdx =
      outcome.kind === 'house'
        ? outcome.houseIdx
        : outcome.kind === 'salad'
        ? SUPER_LION_HOUSES.findIndex((h) => h.id === 'strawberry')
        : SUPER_LION_HOUSES.findIndex((h) => h.id === 'chicken');

    const startIdx = litHouseIdx ?? 0;
    const deltaToTarget = (targetIdx - startIdx + 8) % 8;
    const totalHops = 24 + deltaToTarget;

    let hop = 0;
    const stepLight = () => {
      const currentIdx = (startIdx + hop) % 8;
      setLitHouseIdx(currentIdx);

      if (hop >= totalHops) {
        let winAmount = 0;
        let resultId: SuperLionResultId;
        let resultTitle: string;
        let multiplierText: string;
        let botBase = 500_000;
        let isBigWin = false;

        if (outcome.kind === 'salad') {
          setSpecialWinType('salad');
          setLitHouseIdx(null);
          resultId = 'salad';
          resultTitle = 'SALAD · All VEG ×4';
          multiplierText = 'All VEG ×4';
          setFlyingResult({ id: 'salad', label: 'SALAD · VEG ×4' });

          // Sum x4 across all VEG cards: Broccoli, Eggplant, Corn, Strawberry
          winAmount = VEG_FOOD_IDS.reduce(
            (sum, fid) => sum + (activeBetsSnapshot[fid] ?? 0) * 4,
            0
          );
          botBase = 600_000;
          isBigWin = true;
        } else if (outcome.kind === 'pizza') {
          setSpecialWinType('pizza');
          setLitHouseIdx(null);
          resultId = 'pizza';
          resultTitle = 'PIZZA · All MEAT ×4';
          multiplierText = 'All MEAT ×4';
          setFlyingResult({ id: 'pizza', label: 'PIZZA · MEAT ×4' });

          // Sum x4 across all MEAT cards: Chicken, Chicken leg, Hot dog, Fish
          winAmount = MEAT_FOOD_IDS.reduce(
            (sum, fid) => sum + (activeBetsSnapshot[fid] ?? 0) * 4,
            0
          );
          botBase = 900_000;
          isBigWin = true;
        } else {
          const winner = SUPER_LION_HOUSES[targetIdx];
          setWinningHouseIdx(targetIdx);
          resultId = winner.id;
          resultTitle = winner.name;
          multiplierText = `Multiplier ×${winner.multiplier}`;
          setFlyingResult({ id: winner.id, label: `${winner.name} ×${winner.multiplier}` });

          const winBet = activeBetsSnapshot[winner.id] ?? 0;
          winAmount = winBet * winner.multiplier;
          botBase = winner.multiplier * 100_000;
          isBigWin = winner.multiplier >= 15 || winAmount >= 500_000;
        }

        playSuperLionWinnerFanfare(mutedRef.current, isBigWin);

        if (winAmount > 0) {
          const extraCoinTimer = window.setTimeout(() => {
            playCoinWinShowerSound(mutedRef.current);
          }, 260);
          timersRef.current.push(extraCoinTimer);
          setTodaysPrize((p) => p + winAmount);
          onSpinResult(0, winAmount, '', false);
        }

        setResultHistory((prev) => [resultId, ...prev.slice(0, 7)]);

        // Show Result Podium Screen after the winning food flies to center (1.25s) — real winners only (no fake bots)
        const showModalTimer = window.setTimeout(() => {
          const realEntries: { name: string; avatar: string; amount: number }[] = [];
          if (winAmount > 0) {
            realEntries.push({
              name: userName,
              avatar: userAvatar,
              amount: winAmount,
            });
          }
          realEntries.sort((a, b) => b.amount - a.amount);

          if (realEntries.length > 0) {
            onRoundWinnerRef.current?.({
              winnerName: realEntries[0].name,
              winnerAvatar: realEntries[0].avatar,
              winAmount: realEntries[0].amount,
              gameName: 'Super Lion',
            });
          }

          setRoundResult({
            round: roundRef.current,
            resultId,
            title: resultTitle,
            multiplierText,
            totalBet: totalSpent,
            earnings: winAmount,
            podium: realEntries.map((entry, idx) => ({
              rank: (idx + 1) as 1 | 2 | 3,
              ...entry,
            })),
          });
          setPhase('result');

          // Auto advance to next round after 3.8s
          const nextRoundTimer = window.setTimeout(() => {
            advanceToNextRound();
          }, 3800);
          timersRef.current.push(nextRoundTimer);
        }, 1250);
        timersRef.current.push(showModalTimer);
        return;
      }

      if (hop < totalHops) {
        playWheelHopSound(mutedRef.current, hop, totalHops);
      }
      hop += 1;
      const progress = hop / totalHops;
      let delay = 52;
      if (progress > 0.88) delay = 320;
      else if (progress > 0.76) delay = 220;
      else if (progress > 0.62) delay = 145;
      else if (progress > 0.45) delay = 92;

      const t = window.setTimeout(stepLight, delay);
      timersRef.current.push(t);
    };

    stepLight();
  };

  const advanceToNextRound = () => {
    clearAllTimers();
    spinningRoundRef.current = null;
    setRoundResult(null);
    setFlyingResult(null);
    setWinningHouseIdx(null);
    setSpecialWinType(null);
    setLitHouseIdx(null);
    setBets({});
    const nextRound = roundRef.current + 1;
    roundRef.current = nextRound;
    setRoundNumber(nextRound);
    roundEndAtRef.current = getServerNow() + SUPER_LION_ROUND_DURATION_MS;
    lastTickSecondRef.current = 20;
    setTimeLeft(20);
    setPhase('betting');
    void syncTimerFromServer();
    window.setTimeout(() => applyAutoRepeatIfEnabled(), 80);
  };

  // Sync authoritative server endAt on mount, every 2s, and whenever the app/tab resumes
  useEffect(() => {
    if (!isLoaded) return;
    void syncTimerFromServer();
    const pollId = window.setInterval(() => {
      void syncTimerFromServer();
    }, 2000);
    const onResume = () => {
      if (document.visibilityState === 'visible') {
        void syncTimerFromServer();
      }
    };
    window.addEventListener('focus', onResume);
    document.addEventListener('visibilitychange', onResume);
    return () => {
      window.clearInterval(pollId);
      window.removeEventListener('focus', onResume);
      document.removeEventListener('visibilitychange', onResume);
    };
  }, [isLoaded]);

  // Server-timestamp countdown (recomputes endAt - serverNow every 250ms; jumps straight ahead if device freezes)
  useEffect(() => {
    if (!isLoaded || phase !== 'betting') return;
    const tick = () => {
      const remain = Math.max(0, Math.ceil((roundEndAtRef.current - getServerNow()) / 1000));
      setTimeLeft(remain);
      if (remain <= 0) {
        if (spinningRoundRef.current !== roundRef.current) {
          spinningRoundRef.current = roundRef.current;
          startSpinningPhase();
        }
        return;
      }
      if (remain !== lastTickSecondRef.current) {
        lastTickSecondRef.current = remain;
        const isUrgent = remain <= 5;
        playCountdownTickSound(mutedRef.current, isUrgent);
        if (isUrgent) {
          const sub = window.setTimeout(() => {
            playCountdownTickSound(mutedRef.current, true);
          }, 500);
          timersRef.current.push(sub);
        }
      }
    };
    tick();
    const intervalId = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [isLoaded, phase]);

  return (
    <div
      onPointerDown={() => unlockGameAudio()}
      className={
        embedded
          ? 'relative w-full max-w-[440px] h-[100dvh] max-h-[100dvh] mx-auto overflow-hidden sm:rounded-3xl sm:border-2 sm:border-[#F59E0B] shadow-[0_20px_60px_rgba(0,0,0,0.85)] select-none bg-[#2A1406] flex flex-col'
          : 'relative w-full max-w-[440px] h-[100dvh] max-h-[100dvh] mx-auto overflow-hidden sm:rounded-3xl sm:border-2 sm:border-[#F59E0B] shadow-[0_20px_60px_rgba(0,0,0,0.85)] select-none bg-[#2A1406] flex flex-col'
      }
    >
      {/* ==================== 1. LOADING SCREEN FIRST ==================== */}
      {!isLoaded ? (
        <div className="relative h-full w-full flex flex-col items-center justify-between px-4 py-4 overflow-hidden">
          <img
            src="/assets/super_lion/desert_bg.jpg"
            alt="Super Lion Desert"
            decoding="sync"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#7C2D12]/35 via-transparent to-[#451A03]/85" />

          <div className="relative z-10 w-full flex justify-start shrink-0">
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1.5 rounded-full bg-black/45 border border-white/25 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          </div>

          <div className="relative z-10 flex flex-col items-center text-center my-auto">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45 }}
              className="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center"
            >
              <div className="w-48 h-48 sm:w-60 sm:h-60 rounded-full overflow-hidden border-4 border-[#FDE047] shadow-[0_0_45px_rgba(250,204,21,0.75)]">
                <img
                  src="/assets/super_lion/loading_crest.jpg"
                  alt="Super Lion Foods Crest"
                  decoding="sync"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="absolute -bottom-2 inset-x-0 flex flex-col items-center pointer-events-none">
                <span
                  className="font-display text-3xl sm:text-5xl font-black tracking-wide leading-none text-[#FEF08A]"
                  style={{
                    WebkitTextStroke: '2.5px #78350F',
                    textShadow: '0 4px 0 #78350F, 0 8px 16px rgba(0,0,0,0.7)',
                  }}
                >
                  SUPER
                </span>
                <span
                  className="font-display text-4xl sm:text-6xl font-black tracking-wider leading-none -mt-1 text-[#FB923C]"
                  style={{
                    WebkitTextStroke: '3px #5C2205',
                    textShadow: '0 5px 0 #5C2205, 0 10px 20px rgba(0,0,0,0.75)',
                  }}
                >
                  LION
                </span>
              </div>
            </motion.div>
          </div>

          <div className="relative z-10 w-full max-w-[290px] space-y-1.5 pb-1 shrink-0">
            <div className="flex items-center justify-between text-xs font-extrabold text-white drop-shadow">
              <span>Loading...</span>
              <span className="font-mono tabular-nums">{loadingPct}%</span>
            </div>
            <div className="h-3.5 w-full rounded-full bg-[#2E1608]/90 border-2 border-[#F59E0B] p-0.5 shadow-inner overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#0EA5E9] to-[#2563EB] transition-all duration-150 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
                style={{ width: `${loadingPct}%` }}
              />
            </div>
          </div>
        </div>
      ) : (
        /* ==================== 2. MAIN SUPER LION ARENA (100dvh FIT, NO JACKPOT) ==================== */
        <div className="relative h-full w-full flex flex-col justify-between overflow-hidden">
          <img
            src="/assets/super_lion/desert_bg.jpg"
            alt="Desert Stage"
            decoding="sync"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#451A03]/45 via-[#7C2D12]/15 to-[#1C0B04]/90" />

          {/* Compact Top Header (NO Jackpot banner): Back + Round: 792 on Left, Help & Audio on Right */}
          <div className="relative z-20 shrink-0 px-2.5 pt-2 pb-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onBack}
                aria-label="Exit Super Lion"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/45 hover:bg-black/70 border border-[#F59E0B]/60 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="bg-[#451A03]/85 border border-[#F59E0B]/65 rounded-lg px-2 py-0.5 text-[11px] sm:text-xs font-extrabold text-[#FEF08A] tabular-nums shadow">
                Round:{roundNumber}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {totalRoundBet > 0 && (
                <span className="bg-black/60 border border-[#FDE047]/50 rounded-lg px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold tabular-nums text-[#FDE047]">
                  Bet: {formatCompactChip(totalRoundBet)}
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowRules((r) => !r)}
                aria-label="Game Rules"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#92400E]/85 border border-[#FDE047]/60 text-[#FEF08A] flex items-center justify-center cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/45 hover:bg-black/70 border border-[#F59E0B]/60 text-white flex items-center justify-center cursor-pointer"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              </button>
            </div>
          </div>

          {/* Inline Notification */}
          <AnimatePresence>
            {inlineToast && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute top-11 inset-x-0 z-40 flex justify-center pointer-events-none px-4"
              >
                <span className="px-3 py-1 rounded-full bg-black/85 border border-[#FDE047] text-[11px] font-bold text-[#FDE047] shadow-lg">
                  {inlineToast}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ==================== 3x3 BOARD + SALAD (BOTTOM LEFT) & PIZZA (BOTTOM RIGHT) ==================== */}
          <div className="relative z-10 flex-1 min-h-0 px-2 py-0.5 flex flex-col justify-between overflow-hidden">
            <div className="relative flex-1 min-h-0 w-full max-w-[392px] mx-auto flex flex-col justify-between">
              <div className="flex-1 min-h-0 grid grid-cols-3 grid-rows-3 gap-1.5 w-full">
                {/* 8 Houses along outer perimeter */}
                {SUPER_LION_HOUSES.map((house) => {
                  const isLit = litHouseIdx === house.ringIndex;
                  const isSingleWin = winningHouseIdx === house.ringIndex;
                  const isSaladGroupGlow = specialWinType === 'salad' && house.group === 'veg';
                  const isPizzaGroupGlow = specialWinType === 'pizza' && house.group === 'meat';
                  const isGroupGlow = isSaladGroupGlow || isPizzaGroupGlow;
                  const houseBet = bets[house.id] ?? 0;
                  const flames = liveFlames[house.id];

                  return (
                    <button
                      key={house.id}
                      type="button"
                      disabled={phase !== 'betting'}
                      onClick={() => handlePlaceBet(house)}
                      className={`${house.gridArea} relative rounded-xl sm:rounded-2xl overflow-hidden transition-transform duration-100 cursor-pointer active:scale-95 h-full min-h-0 flex flex-col items-center justify-between p-1 border-2 ${
                        isSaladGroupGlow
                          ? 'border-[#4ADE80] scale-[1.04] shadow-[0_0_26px_rgba(74,222,128,0.95)] z-20 ring-2 ring-[#86EFAC]'
                          : isPizzaGroupGlow
                          ? 'border-[#FB923C] scale-[1.04] shadow-[0_0_26px_rgba(251,146,60,0.95)] z-20 ring-2 ring-[#FDE047]'
                          : isSingleWin
                          ? 'border-[#FFFBEB] scale-[1.05] shadow-[0_0_26px_rgba(250,204,21,1)] z-20 ring-2 ring-[#FDE047]'
                          : isLit
                          ? 'border-[#FDE047] scale-[1.03] shadow-[0_0_20px_rgba(250,204,21,0.9)] z-10'
                          : flames === 3
                          ? 'border-[#FB923C] shadow-[0_0_14px_rgba(249,115,22,0.55)]'
                          : houseBet > 0
                          ? 'border-[#FBBF24] shadow-[0_4px_12px_rgba(0,0,0,0.5)]'
                          : 'border-[#92400E]/90 shadow-[0_4px_12px_rgba(0,0,0,0.45)]'
                      }`}
                    >
                      {/* Wooden Stall Backdrop */}
                      <img
                        src="/assets/super_lion/wood_stall.jpg"
                        alt=""
                        aria-hidden="true"
                        decoding="sync"
                        className="absolute inset-0 w-full h-full object-cover opacity-85"
                      />
                      <div
                        className={`absolute inset-0 transition-opacity ${
                          isSaladGroupGlow
                            ? 'bg-gradient-to-b from-[#22C55E]/50 via-[#15803D]/35 to-[#052E16]/80'
                            : isPizzaGroupGlow
                            ? 'bg-gradient-to-b from-[#F97316]/50 via-[#EA580C]/35 to-[#7C2D12]/80'
                            : isLit || isSingleWin
                            ? 'bg-gradient-to-b from-[#FDE047]/45 via-[#F59E0B]/30 to-[#78350F]/75'
                            : 'bg-gradient-to-b from-[#2A1205]/45 via-[#451A03]/35 to-[#1F0B02]/85'
                        }`}
                      />

                      {/* Top Row inside House: Food Name + Multiplier (NO fixed HOT badge) */}
                      <div className="relative z-10 shrink-0 w-full flex items-center justify-between gap-0.5 px-0.5">
                        <span className="text-[8px] sm:text-[9px] font-bold text-[#FDE68A]/90 truncate leading-tight">
                          {house.name}
                        </span>
                        <span
                          className={`px-1 py-[0.5px] rounded text-[9px] sm:text-[10px] font-black tabular-nums shadow leading-tight ${
                            house.multiplier >= 25
                              ? 'bg-gradient-to-r from-[#F59E0B] to-[#DC2626] text-white'
                              : 'bg-[#451A03]/90 text-[#FDE047] border border-[#F59E0B]/50'
                          }`}
                        >
                          x{house.multiplier}
                        </span>
                      </div>

                      {/* Center of House: ONE Big Crisp Food Item + Live Bet Badge */}
                      <div
                        className={`relative z-10 flex-1 min-h-0 w-full flex items-center justify-center transition-transform ${
                          isLit || isSingleWin || isGroupGlow ? 'scale-105' : ''
                        }`}
                      >
                        <SuperLionFoodArt
                          foodId={house.id}
                          size={44}
                          className="w-auto h-full max-h-[42px] sm:max-h-[48px] max-w-[46px]"
                        />
                        {houseBet > 0 && (
                          <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-0.5 px-1.5 py-[0.5px] rounded-full bg-gradient-to-r from-[#FDE047] to-[#F59E0B] text-[#451A03] text-[8px] sm:text-[9px] font-black font-mono tabular-nums shadow-md whitespace-nowrap border border-[#78350F]/50">
                            {formatCompactChip(houseBet)}
                          </span>
                        )}
                      </div>

                      {/* Bottom of House: 3 Small Arch Flame Slots (0, 1, 2, or 3 live flames) */}
                      <div className="relative z-10 shrink-0 w-full flex items-center justify-center gap-1 pt-0.5">
                        {[1, 2, 3].map((slotIdx) => {
                          const flameActive = flames >= slotIdx;
                          return (
                            <span
                              key={slotIdx}
                              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-t-full rounded-b-sm flex items-center justify-center border transition-all ${
                                flameActive
                                  ? 'bg-[#7C2D12]/90 border-[#FDE047]/80 shadow-[0_0_8px_rgba(249,115,22,0.85)]'
                                  : 'bg-[#1F0B02]/85 border-[#5C2A0B]/70'
                              }`}
                            >
                              <SmallFlameIcon active={flameActive} />
                            </span>
                          );
                        })}
                      </div>
                    </button>
                  );
                })}

                {/* CENTER CELL (Row 2, Col 2): Lion Wearing White Hat + Countdown Timer */}
                <div className="col-start-2 row-start-2 h-full min-h-0 relative rounded-xl sm:rounded-2xl bg-gradient-to-b from-[#92400E]/90 via-[#5C2307]/95 to-[#2D1003] border-2 border-[#FDE047] p-1 flex flex-col items-center justify-between overflow-hidden shadow-[0_0_24px_rgba(245,158,11,0.5)]">
                  <div className="relative flex-1 min-h-0 w-full flex items-center justify-center py-0.5">
                    <div className="h-full max-h-[58px] sm:max-h-[68px] aspect-square rounded-full overflow-hidden border-2 border-[#FEF08A] shadow-[0_0_14px_rgba(253,224,71,0.65)]">
                      <img
                        src="/assets/super_lion/mascot.jpg"
                        alt="Super Lion Mascot"
                        decoding="sync"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="shrink-0 w-full flex flex-col items-center pb-0.5">
                    <div
                      className={`px-2.5 py-[1px] rounded-full border text-[11px] sm:text-xs font-mono tabular-nums font-black shadow-inner leading-tight ${
                        phase === 'betting'
                          ? timeLeft <= 5
                            ? 'bg-[#991B1B] border-[#FCA5A5] text-white animate-pulse'
                            : 'bg-[#1C0B04] border-[#FDE047] text-[#FDE047]'
                          : 'bg-[#065F46] border-[#34D399] text-[#A7F3D0]'
                      }`}
                    >
                      {phase === 'betting' ? `${timeLeft}s` : phase === 'spinning' ? 'GO!' : 'WIN!'}
                    </div>
                  </div>

                  {/* Winning Food / Salad / Pizza Flies to Center! */}
                  <AnimatePresence>
                    {flyingResult && (
                      <motion.div
                        initial={{ scale: 0.35, opacity: 0, y: -35 }}
                        animate={{ scale: 1.08, opacity: 1, y: 0 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                        className={`absolute inset-0 z-30 rounded-xl sm:rounded-2xl border-2 border-[#FEF08A] flex flex-col items-center justify-center p-1 shadow-[0_0_32px_rgba(253,224,71,0.95)] ${
                          specialWinType === 'salad'
                            ? 'bg-gradient-to-b from-[#15803D]/95 to-[#052E16]/98'
                            : specialWinType === 'pizza'
                            ? 'bg-gradient-to-b from-[#C2410C]/95 to-[#431407]/98'
                            : 'bg-gradient-to-b from-[#78350F]/95 to-[#451A03]/98'
                        }`}
                      >
                        <SuperLionFoodArt foodId={flyingResult.id} size={46} />
                        <span className="text-[9px] sm:text-[10px] font-black text-[#FEF08A] leading-tight mt-0.5 text-center">
                          {flyingResult.label}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Small SALAD (bottom-left under Strawberry) & Small PIZZA (bottom-right under Hot dog) */}
              <div className="shrink-0 mt-1.5 flex items-end justify-between px-1 pb-0.5">
                {/* SALAD Pedestal Statue */}
                <div
                  title="SALAD Bonus: All VEG cards win ×4!"
                  className={`flex flex-col items-center px-2 py-0.5 rounded-xl border transition-all ${
                    specialWinType === 'salad'
                      ? 'bg-[#15803D] border-[#86EFAC] scale-110 shadow-[0_0_18px_rgba(74,222,128,0.95)]'
                      : 'bg-[#29170D]/90 border-[#78350F]/80 shadow-md'
                  }`}
                >
                  <div className="-mt-2">
                    <SuperLionFoodArt foodId="salad" size={24} />
                  </div>
                  <span className="text-[8px] font-black tracking-wider text-[#86EFAC] leading-none pb-0.5">
                    SALAD
                  </span>
                </div>

                {/* Subtle VEG / MEAT group hint when active */}
                {specialWinType ? (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-black border shadow ${
                      specialWinType === 'salad'
                        ? 'bg-[#15803D] border-[#86EFAC] text-white'
                        : 'bg-[#C2410C] border-[#FDE047] text-white'
                    }`}
                  >
                    {specialWinType === 'salad' ? 'ALL VEG WIN ×4!' : 'ALL MEAT WIN ×4!'}
                  </span>
                ) : (
                  <span className="text-[9px] font-bold text-[#FDE68A]/70 pb-0.5">
                    Tap food houses to bet
                  </span>
                )}

                {/* PIZZA Pedestal Statue */}
                <div
                  title="PIZZA Bonus: All MEAT cards win ×4!"
                  className={`flex flex-col items-center px-2 py-0.5 rounded-xl border transition-all ${
                    specialWinType === 'pizza'
                      ? 'bg-[#C2410C] border-[#FDE047] scale-110 shadow-[0_0_18px_rgba(251,146,60,0.95)]'
                      : 'bg-[#29170D]/90 border-[#78350F]/80 shadow-md'
                  }`}
                >
                  <div className="-mt-2">
                    <SuperLionFoodArt foodId="pizza" size={24} />
                  </div>
                  <span className="text-[8px] font-black tracking-wider text-[#FDBA74] leading-none pb-0.5">
                    PIZZA
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ==================== ALWAYS-VISIBLE COMPACT BOTTOM BAR ==================== */}
          <div className="relative z-20 shrink-0 bg-gradient-to-b from-[#3E1906]/95 to-[#1E0B03] border-t-2 border-[#D97706] px-2.5 py-1.5 space-y-1.5">
            {/* Row 1: RESULT Strip (previous winning icons) */}
            <div className="flex items-center gap-1.5 bg-black/45 rounded-xl px-2 py-1 border border-[#92400E]/60">
              <span className="px-1.5 py-0.5 rounded bg-[#B45309] text-[#FEF08A] text-[9px] font-black tracking-wide shrink-0">
                RESULT
              </span>
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1">
                {resultHistory.map((fid, idx) => (
                  <div
                    key={`${fid}-${idx}`}
                    className={`relative w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      idx === 0
                        ? 'bg-[#F59E0B]/35 border border-[#FDE047]'
                        : 'bg-white/5 border border-white/10'
                    }`}
                  >
                    <SuperLionFoodArt foodId={fid} size={18} />
                    {idx === 0 && (
                      <span className="absolute -top-1 -right-1 px-0.5 rounded bg-[#EF4444] text-[6px] font-black text-white leading-tight">
                        NEW
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Row 2: 4 Bet Chips (1M, 5M, 20M, 50M) */}
            <div className="grid grid-cols-4 gap-1.5">
              {CHIP_OPTIONS.map((chip) => {
                const active = selectedChip === chip.amount;
                return (
                  <button
                    key={chip.amount}
                    type="button"
                    onClick={() => setSelectedChip(chip.amount)}
                    className={`h-8 rounded-full bg-gradient-to-b ${chip.bg} text-white font-mono tabular-nums font-black text-[11px] sm:text-xs shadow-md transition-all cursor-pointer flex items-center justify-center border-2 ${
                      active
                        ? 'border-[#FEF08A] scale-[1.03] shadow-[0_0_12px_rgba(253,224,71,0.85)]'
                        : 'border-white/35 opacity-85 hover:opacity-100'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Row 3: Player Balance + Today's Prize + Green AUTO Button */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <img
                  src={userAvatar}
                  alt={userName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border-2 border-[#FDE047] shrink-0"
                />
                <div className="min-w-0 leading-tight">
                  <p className="text-[10px] font-bold text-white truncate max-w-[92px]">
                    {userName}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenWallet?.()}
                    className="text-[11px] font-mono tabular-nums font-black text-[#FDE047] hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <span>🪙</span>
                    <span>{coins.toLocaleString()}</span>
                  </button>
                </div>
              </div>

              <div className="text-right leading-tight">
                <p className="text-[9px] font-bold text-[#FDE68A]/80">Today&apos;s Prize</p>
                <p className="text-[11px] font-mono tabular-nums font-black text-[#4ADE80]">
                  {todaysPrize.toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !autoRepeat;
                  setAutoRepeat(next);
                  showQuickNotice(next ? 'AUTO Bet Enabled' : 'AUTO Bet Off');
                }}
                className={`h-8 px-3.5 rounded-xl font-black text-[11px] sm:text-xs tracking-wide cursor-pointer transition-all shrink-0 border-2 ${
                  autoRepeat
                    ? 'bg-gradient-to-b from-[#4ADE80] to-[#16A34A] border-[#FEF08A] text-white shadow-[0_0_14px_rgba(74,222,128,0.85)]'
                    : 'bg-gradient-to-b from-[#22C55E] to-[#15803D] border-[#86EFAC]/70 text-white hover:brightness-110'
                }`}
              >
                {autoRepeat ? 'AUTO ✓' : 'AUTO'}
              </button>
            </div>
          </div>

          {/* ==================== 3. ROUND RESULT PODIUM MODAL ==================== */}
          <AnimatePresence>
            {phase === 'result' && roundResult && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={advanceToNextRound}
                className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3"
              >
                <motion.div
                  initial={{ scale: 0.85, y: 18 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[335px] max-h-[90dvh] overflow-y-auto rounded-3xl bg-gradient-to-b from-[#78350F] via-[#451A03] to-[#260E02] border-2 border-[#FDE047] p-3.5 text-center space-y-2.5 shadow-[0_0_45px_rgba(250,204,21,0.55)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#FEF08A]">
                      Round {roundResult.round}&apos;s Result:
                    </span>
                    <button
                      type="button"
                      onClick={advanceToNextRound}
                      className="w-6 h-6 rounded-full bg-white/10 text-white/80 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-3 bg-black/35 rounded-2xl py-2.5 px-3 border border-[#F59E0B]/40">
                    <SuperLionFoodArt foodId={roundResult.resultId} size={58} />
                    <div className="text-left">
                      <p className="text-base font-black text-white">{roundResult.title}</p>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#F59E0B] text-[#2A1002] text-xs font-black">
                        {roundResult.multiplierText}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-black/35 border border-white/10 p-2">
                      <p className="text-[10px] text-white/70">This Round&apos;s Earnings</p>
                      <p
                        className={`font-mono tabular-nums text-sm font-black ${
                          roundResult.earnings > 0 ? 'text-[#4ADE80]' : 'text-white/80'
                        }`}
                      >
                        +{roundResult.earnings.toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-xl bg-black/35 border border-white/10 p-2">
                      <p className="text-[10px] text-white/70">This Round&apos;s Bet</p>
                      <p className="font-mono tabular-nums text-sm font-black text-[#FDE047]">
                        {roundResult.totalBet.toLocaleString()}
                      </p>
                    </div>
                  </div>

                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-extrabold text-[#FEF08A] flex items-center justify-center gap-1">
                        <Trophy className="w-3.5 h-3.5 text-[#FDE047]" />
                        This Round&apos;s Ranking
                      </p>
                      {roundResult.podium.length > 0 ? (
                        <div className="flex items-end justify-center gap-2 pt-1">
                          {roundResult.podium.map((entry) => (
                            <div
                              key={entry.rank}
                              className={`min-w-[96px] rounded-xl p-2 flex flex-col items-center gap-1 border ${
                                entry.rank === 1
                                  ? 'bg-gradient-to-b from-[#F59E0B]/40 to-[#78350F]/60 border-[#FDE047] pb-2.5'
                                  : 'bg-black/35 border-white/15'
                              }`}
                            >
                              {entry.rank === 1 && (
                                <Crown className="w-4 h-4 text-[#FDE047] -mb-0.5" />
                              )}
                              <img
                                src={entry.avatar}
                                alt={entry.name}
                                referrerPolicy="no-referrer"
                                className="w-9 h-9 rounded-full object-cover border border-[#FDE047]"
                              />
                              <span className="text-[10px] font-bold text-white truncate max-w-[88px]">
                                Top {entry.rank} · {entry.name}
                              </span>
                              <span className="text-[10px] font-mono tabular-nums font-black text-[#FDE047]">
                                {formatCompactChip(entry.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl bg-black/30 border border-white/10 py-3 px-2 text-[11px] font-semibold text-white/70">
                          No winners recorded this round.
                        </div>
                      )}
                    </div>

                  <button
                    type="button"
                    onClick={advanceToNextRound}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-[#FDE047] to-[#F59E0B] text-[#451A03] font-black text-xs cursor-pointer"
                  >
                    Next Round Now
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ==================== 4. HELP / RULES MODAL ==================== */}
          <AnimatePresence>
            {showRules && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowRules(false)}
                className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[320px] max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#2A1406] border-2 border-[#FDE047] p-4 space-y-3 text-white text-xs"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-[#FDE047]">SUPER LION · Rules</h3>
                    <button
                      type="button"
                      onClick={() => setShowRules(false)}
                      className="text-white/70 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-white/85 leading-relaxed">
                    Choose a chip (1M, 5M, 20M, 50M) during the 20s countdown and tap any of the 8
                    food houses. Live flames move to show the hottest bets!
                  </p>
                  <div className="space-y-1 bg-black/35 rounded-xl p-2 text-[11px]">
                    <p className="text-[#86EFAC] font-bold">
                      🥗 SALAD Bonus: All VEG cards (Broccoli, Eggplant, Corn, Strawberry) win ×4!
                    </p>
                    <p className="text-[#FDBA74] font-bold">
                      🍕 PIZZA Bonus: All MEAT cards (Chicken, Chicken leg, Hot dog, Fish) win ×4!
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    {SUPER_LION_HOUSES.map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between bg-black/40 rounded-lg px-2 py-1"
                      >
                        <span>{h.name}</span>
                        <strong className="text-[#FDE047]">×{h.multiplier}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
