// ============================================
// CONFIG - FINAL POLICY - DO NOT CHANGE
// 1$ = 500,000,000 Coins
// ============================================

export const COINS_PER_USD = 500_000_000;

export interface VipPriceConfig {
  level: number;
  priceUSD: number;
  bonusCoins: number;
  bonusText: string;
  days: number;
}

export interface WeeklyRechargeReward {
  recharge: number;
  rechargeText: string;
  vipLevel: number;
  vipDays: number;
  rebate: string;
  coins: number;
  coinsText: string;
}

export interface MonthlyRechargeReward {
  recharge: number;
  rechargeText: string;
  vipLevel: number;
  vipDays: number;
  coins: number;
  coinsText: string;
}

export interface UserRechargeRewardLedger {
  weekKey: string;
  weeklyRechargeCoins: number;
  claimedWeeklyTiers: number[];
  monthKey: string;
  monthlyRechargeCoins: number;
  claimedMonthlyTiers: number[];
}

export type RechargeRewardsStore = Record<string, UserRechargeRewardLedger>;

// 1. VIP PRICES - 30 Days
export const VIP_PRICES: VipPriceConfig[] = [
  { level: 1, priceUSD: 19, bonusCoins: 600_000_000, bonusText: '600M', days: 30 },
  { level: 2, priceUSD: 49, bonusCoins: 1_600_000_000, bonusText: '1.6B', days: 30 },
  { level: 3, priceUSD: 79, bonusCoins: 3_200_000_000, bonusText: '3.2B', days: 30 },
  { level: 4, priceUSD: 119, bonusCoins: 5_400_000_000, bonusText: '5.4B', days: 30 },
  { level: 5, priceUSD: 149, bonusCoins: 8_100_000_000, bonusText: '8.1B', days: 30 },
  { level: 6, priceUSD: 199, bonusCoins: 13_500_000_000, bonusText: '13.5B', days: 30 },
  { level: 7, priceUSD: 249, bonusCoins: 20_000_000_000, bonusText: '20B', days: 30 },
];

// 2. WEEKLY RECHARGE REWARDS
// Reward = VIP + Coins. Rebate % kept from original app.
export const WEEKLY_RECHARGE_REWARDS: WeeklyRechargeReward[] = [
  {
    recharge: 22_500_000_000,
    rechargeText: '22.5B',
    vipLevel: 2,
    vipDays: 3,
    rebate: '6.5%',
    coins: 1_462_500_000,
    coinsText: '1.46B',
  },
  {
    recharge: 45_000_000_000,
    rechargeText: '45B',
    vipLevel: 3,
    vipDays: 5,
    rebate: '7.0%',
    coins: 3_150_000_000,
    coinsText: '3.15B',
  },
  {
    recharge: 67_500_000_000,
    rechargeText: '67.5B',
    vipLevel: 4,
    vipDays: 5,
    rebate: '7.5%',
    coins: 5_062_500_000,
    coinsText: '5.06B',
  },
  {
    recharge: 90_000_000_000,
    rechargeText: '90B',
    vipLevel: 5,
    vipDays: 7,
    rebate: '8.0%',
    coins: 7_200_000_000,
    coinsText: '7.2B',
  },
  {
    recharge: 112_500_000_000,
    rechargeText: '112.5B',
    vipLevel: 6,
    vipDays: 7,
    rebate: '8.5%',
    coins: 9_562_500_000,
    coinsText: '9.56B',
  },
  {
    recharge: 135_000_000_000,
    rechargeText: '135B',
    vipLevel: 6,
    vipDays: 7,
    rebate: '9.0%',
    coins: 12_150_000_000,
    coinsText: '12.15B',
  },
  {
    recharge: 225_000_000_000,
    rechargeText: '225B',
    vipLevel: 6,
    vipDays: 9,
    rebate: '9.0%',
    coins: 20_250_000_000,
    coinsText: '20.25B',
  },
  {
    recharge: 450_000_000_000,
    rechargeText: '450B',
    vipLevel: 7,
    vipDays: 9,
    rebate: '9.5%',
    coins: 42_750_000_000,
    coinsText: '42.75B',
  },
  {
    recharge: 675_000_000_000,
    rechargeText: '675B',
    vipLevel: 6,
    vipDays: 9,
    rebate: '9.0%',
    coins: 60_750_000_000,
    coinsText: '60.75B',
  },
  {
    recharge: 900_000_000_000,
    rechargeText: '900B',
    vipLevel: 7,
    vipDays: 9,
    rebate: '10.0%',
    coins: 90_000_000_000,
    coinsText: '90B',
  },
  {
    recharge: 1_350_000_000_000,
    rechargeText: '1.35T',
    vipLevel: 7,
    vipDays: 12,
    rebate: '11.0%',
    coins: 148_500_000_000,
    coinsText: '148.5B',
  },
  {
    recharge: 2_250_000_000_000,
    rechargeText: '2.25T',
    vipLevel: 7,
    vipDays: 15,
    rebate: '12.0%',
    coins: 270_000_000_000,
    coinsText: '270B',
  },
  {
    recharge: 4_500_000_000_000,
    rechargeText: '4.5T',
    vipLevel: 7,
    vipDays: 20,
    rebate: '14.0%',
    coins: 630_000_000_000,
    coinsText: '630B',
  },
];

// 3. MONTHLY RECHARGE REWARDS
// ONLY VIP + Coins. No Car / Frame / Background / Chatbox / Medal / Title
// Monthly Coins = Weekly Coins Reward x 3
export const MONTHLY_RECHARGE_REWARDS: MonthlyRechargeReward[] = [
  {
    recharge: 4_500_000_000,
    rechargeText: '4.5B',
    vipLevel: 2,
    vipDays: 12,
    coins: 4_387_500_000,
    coinsText: '4.39B',
  },
  {
    recharge: 20_000_000_000,
    rechargeText: '20B',
    vipLevel: 3,
    vipDays: 12,
    coins: 9_450_000_000,
    coinsText: '9.45B',
  },
  {
    recharge: 33_750_000_000,
    rechargeText: '33.75B',
    vipLevel: 4,
    vipDays: 12,
    coins: 15_187_500_000,
    coinsText: '15.19B',
  },
  {
    recharge: 45_000_000_000,
    rechargeText: '45B',
    vipLevel: 4,
    vipDays: 12,
    coins: 21_600_000_000,
    coinsText: '21.6B',
  },
  {
    recharge: 81_000_000_000,
    rechargeText: '81B',
    vipLevel: 5,
    vipDays: 13,
    coins: 28_687_500_000,
    coinsText: '28.69B',
  },
  {
    recharge: 112_500_000_000,
    rechargeText: '112.5B',
    vipLevel: 6,
    vipDays: 13,
    coins: 36_450_000_000,
    coinsText: '36.45B',
  },
  {
    recharge: 135_000_000_000,
    rechargeText: '135B',
    vipLevel: 6,
    vipDays: 13,
    coins: 60_750_000_000,
    coinsText: '60.75B',
  },
  {
    recharge: 330_000_000_000,
    rechargeText: '330B',
    vipLevel: 7,
    vipDays: 13,
    coins: 128_250_000_000,
    coinsText: '128.25B',
  },
];

export function getVipPriceConfig(level: number): VipPriceConfig {
  const clamped = Math.min(7, Math.max(1, Math.round(level || 1)));
  return VIP_PRICES.find((v) => v.level === clamped) ?? VIP_PRICES[0];
}

export function getCurrentIsoWeekKey(now: Date = new Date()): string {
  const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((target.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getCurrentYearMonthKey(now: Date = new Date()): string {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function normalizeUserRechargeLedger(
  existing?: UserRechargeRewardLedger | null,
  now: Date = new Date()
): UserRechargeRewardLedger {
  const weekKey = getCurrentIsoWeekKey(now);
  const monthKey = getCurrentYearMonthKey(now);
  const sameWeek = existing && existing.weekKey === weekKey;
  const sameMonth = existing && existing.monthKey === monthKey;

  return {
    weekKey,
    weeklyRechargeCoins: sameWeek ? existing.weeklyRechargeCoins : 0,
    claimedWeeklyTiers: sameWeek ? existing.claimedWeeklyTiers : [],
    monthKey,
    monthlyRechargeCoins: sameMonth ? existing.monthlyRechargeCoins : 0,
    claimedMonthlyTiers: sameMonth ? existing.claimedMonthlyTiers : [],
  };
}

export function formatShortCoins(amount: number): string {
  if (amount >= 1_000_000_000_000) {
    const val = amount / 1_000_000_000_000;
    return `${Number.isInteger(val) ? val : val.toFixed(2).replace(/\.?0+$/, '')}T`;
  }
  if (amount >= 1_000_000_000) {
    const val = amount / 1_000_000_000;
    return `${Number.isInteger(val) ? val : val.toFixed(2).replace(/\.?0+$/, '')}B`;
  }
  if (amount >= 1_000_000) {
    const val = amount / 1_000_000;
    return `${Number.isInteger(val) ? val : val.toFixed(1).replace(/\.?0+$/, '')}M`;
  }
  return amount.toLocaleString();
}
