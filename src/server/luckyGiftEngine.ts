import crypto from 'crypto';

export interface LuckyTier {
  multiplier: number;
  weight: number; // Weights representing exact odds (scale: 100_000_000 = 0.000001% precision)
  tier: 'normal' | 'mid' | 'mega' | 'jackpot';
}

export interface LuckyConfig {
  rtpTarget: number; // e.g. 0.72
  hostShare: number; // e.g. 0.15
  platformShare: number; // e.g. 0.13
  poolContributionRate: number; // e.g. 0.55 of gift value goes to lucky pool
  jackpotReserveRate: number; // e.g. 0.15 of gift value goes to jackpot reserve
  tiers: LuckyTier[];
}

export const DEFAULT_LUCKY_CONFIG: LuckyConfig = {
  rtpTarget: 0.72,
  hostShare: 0.15,
  platformShare: 0.13,
  poolContributionRate: 0.55,
  jackpotReserveRate: 0.15,
  tiers: [
    { multiplier: 0, weight: 55_000_000, tier: 'normal' },
    { multiplier: 1, weight: 28_000_000, tier: 'normal' },
    { multiplier: 2, weight: 12_000_000, tier: 'normal' },
    { multiplier: 5, weight: 3_000_000, tier: 'mid' },
    { multiplier: 10, weight: 300_000, tier: 'mid' },
    { multiplier: 50, weight: 20_000, tier: 'mega' },
    { multiplier: 500, weight: 1_000, tier: 'mega' },
    { multiplier: 10_000, weight: 30, tier: 'jackpot' },
    { multiplier: 100_000, weight: 2, tier: 'jackpot' },
  ],
};

export interface PoolState {
  luckyPoolBalance: number;
  jackpotReserveBalance: number;
}

export interface LuckyResult {
  giftPrice: number;
  appliedMultiplier: number;
  winCoins: number;
  hostDiamonds: number;
  platformRevenueCoins: number;
  isJackpotBanner: boolean;
  cappedByPool: boolean;
  nextPoolState: PoolState;
}

function secureRandomInt(maxExclusive: number): number {
  return crypto.randomInt(0, maxExclusive);
}

function pickTier(tiers: LuckyTier[]): LuckyTier {
  const totalWeight = tiers.reduce((sum, t) => sum + t.weight, 0);
  const roll = secureRandomInt(totalWeight);

  let cumulative = 0;
  for (const tier of tiers) {
    cumulative += tier.weight;
    if (roll < cumulative) return tier;
  }
  return tiers[0];
}

export function processLuckyGift(params: {
  giftPrice: number;
  poolState: PoolState;
  config?: LuckyConfig;
}): LuckyResult {
  const config = params.config ?? DEFAULT_LUCKY_CONFIG;
  const giftPrice = Math.max(1, Math.floor(params.giftPrice));

  // 1) Allocate gift value across lucky pool, jackpot reserve, host share, and platform revenue
  const toLuckyPool = Math.floor(giftPrice * config.poolContributionRate);
  const toJackpotReserve = Math.floor(giftPrice * config.jackpotReserveRate);
  const hostDiamonds = Math.floor(giftPrice * config.hostShare);
  const platformRevenueCoins = Math.max(
    0,
    giftPrice - toLuckyPool - toJackpotReserve - hostDiamonds
  );

  let luckyPoolBalance = Math.max(0, Math.floor(params.poolState.luckyPoolBalance)) + toLuckyPool;
  let jackpotReserveBalance =
    Math.max(0, Math.floor(params.poolState.jackpotReserveBalance)) + toJackpotReserve;

  // 2) Cryptographically secure weighted multiplier draw
  const picked = pickTier(config.tiers);
  let appliedMultiplier = picked.multiplier;
  let winCoins = giftPrice * appliedMultiplier;
  let cappedByPool = false;

  // 3) Safety cap preventing pool drain or negative balances
  if (picked.tier === 'jackpot') {
    if (jackpotReserveBalance >= winCoins) {
      jackpotReserveBalance -= winCoins;
    } else {
      cappedByPool = true;
      const fallbackMultipliers = [500, 50, 10, 5, 2, 1, 0];
      const safeMult =
        fallbackMultipliers.find(
          (m) => giftPrice * m <= luckyPoolBalance + jackpotReserveBalance
        ) ?? 0;

      appliedMultiplier = safeMult;
      winCoins = giftPrice * safeMult;
      if (winCoins <= jackpotReserveBalance) {
        jackpotReserveBalance -= winCoins;
      } else {
        const rem = winCoins - jackpotReserveBalance;
        jackpotReserveBalance = 0;
        luckyPoolBalance = Math.max(0, luckyPoolBalance - rem);
      }
    }
  } else if (winCoins > 0) {
    if (luckyPoolBalance >= winCoins) {
      luckyPoolBalance -= winCoins;
    } else {
      cappedByPool = true;
      appliedMultiplier = luckyPoolBalance >= giftPrice ? 1 : 0;
      winCoins = giftPrice * appliedMultiplier;
      luckyPoolBalance = Math.max(0, luckyPoolBalance - winCoins);
    }
  }

  return {
    giftPrice,
    appliedMultiplier,
    winCoins,
    hostDiamonds,
    platformRevenueCoins,
    isJackpotBanner: appliedMultiplier >= 500,
    cappedByPool,
    nextPoolState: {
      luckyPoolBalance,
      jackpotReserveBalance,
    },
  };
}
