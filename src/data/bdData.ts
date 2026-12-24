export interface BdLevelRewardItem {
  type: 'cash' | 'frame' | 'vehicle' | 'badge';
  label: string;
  durationBadge?: string; // '*7 days' | '*1'
  image?: string;
}

export interface BdLevelConfig {
  level: number;
  code: string; // 'Lv.1' .. 'Lv.12'
  cashUsd: number;
  targetRechargeUsd: number;
  isFeaturedTarget?: boolean;
  hasFrame: boolean;
  hasVehicle: boolean;
  hasBadge: boolean;
  frameName: string;
  frameImage: string;
  vehicleName?: string;
  vehicleImage?: string;
  badgeName?: string;
  badgeImage?: string;
}

export interface BdExchangePack {
  id: string;
  usdAmount: number;
  usdLabel: string;
  coins: number;
  coinsLabel: string;
}

export interface BdRecordEntry {
  id: string;
  bdOwnerId: string;
  type: 'reward' | 'exchange' | 'friend_recharge' | 'deduct';
  title: string;
  amountUsd: number;
  coinsDelta?: number;
  friendId?: string;
  friendName?: string;
  timestamp: string;
}

export interface BdLinkedFriend {
  friendId: string;
  friendName: string;
  linkedAt: string;
  rechargedUsd: number;
}

export interface BdOwnerLedger {
  bdOwnerId: string;
  bdCode: string;
  cashBalanceUsd: number;
  totalRewardsUsd: number;
  friendsRechargeUsd: number;
  weekCycleKey: string;
  claimedLevels: number[];
  linkedFriends: BdLinkedFriend[];
  records: BdRecordEntry[];
}

export interface BdSystemState {
  // friendId -> bdOwnerId (strictly 1 inviter link per new user; no code = not counted)
  friendToOwner: Record<string, string>;
  // bdOwnerId -> ledger
  ledgersByOwner: Record<string, BdOwnerLedger>;
}

export const BD_STORAGE_KEY = 'smixe_bd_system_v1';
export const BD_WELCOME_CLAIMED_DEVICES_KEY = 'welcomeClaimedDevices';
export const BD_WELCOME_PENDING_KEY = 'welcomePendingByUser';
export const BD_WELCOME_DAYS = 5;
export const BD_WELCOME_COINS = 5_000_000_000;
export const BD_WELCOME_FRAME_IMAGE = '/assets/frames/frame_archangel_sapphire.png';
export const BD_WELCOME_VEHICLE_IMAGE = '/assets/bd/silver_bd_vehicle.jpg';

export function checkWelcomeEligibility(params: {
  createdAtMs?: number | null;
  invitedByBD?: string | null;
  deviceId: string;
  claimedDevices: string[];
}): { ok: boolean; msg: string } {
  const { createdAtMs, invitedByBD, deviceId, claimedDevices } = params;
  if (!invitedByBD) {
    return { ok: false, msg: 'Not linked to BD code' };
  }
  const ts = typeof createdAtMs === 'number' && Number.isFinite(createdAtMs)
    ? createdAtMs
    : Date.now();
  const ageDays = (Date.now() - ts) / 86_400_000;
  if (ageDays > BD_WELCOME_DAYS) {
    return { ok: false, msg: 'Account older than 5 days' };
  }
  if (deviceId && claimedDevices.includes(deviceId)) {
    return { ok: false, msg: 'This phone already claimed' };
  }
  return { ok: true, msg: 'Eligible for Welcome Package' };
}

export const BD_REWARD_RULES: string[] = [
  "1. After linking your friend's account, their recharges will be counted towards your task progress.",
  '2. Task progress will reset every Monday at 00:00 (UTC+5:30).',
  '3. Rewards will be automatically distributed based on your task progress.',
  '4. If a friend requests a refund, the official team will deduct the corresponding amount.',
];

// Exact 12 BD Levels + USD rewards + Friends' Recharges milestones from design specs
// Featured milestones from user screenshots: Lv.2=3, Lv.4=15, Lv.6=50, Lv.7=100, Lv.9=250, Lv.10=350, Lv.12=1000
export const BD_LEVELS: BdLevelConfig[] = [
  {
    level: 1,
    code: 'Lv.1',
    cashUsd: 0.2,
    targetRechargeUsd: 1,
    hasFrame: true,
    hasVehicle: false,
    hasBadge: false,
    frameName: 'BD Lv.1 Emerald Crest Frame',
    frameImage: '/assets/frames/frame_golden_lion.png',
  },
  {
    level: 2,
    code: 'Lv.2',
    cashUsd: 0.4,
    targetRechargeUsd: 3,
    isFeaturedTarget: true,
    hasFrame: true,
    hasVehicle: false,
    hasBadge: false,
    frameName: 'BD Lv.2 Emerald Wing Frame',
    frameImage: '/assets/frames/frame_golden_lion.png',
  },
  {
    level: 3,
    code: 'Lv.3',
    cashUsd: 0.6,
    targetRechargeUsd: 8,
    hasFrame: true,
    hasVehicle: false,
    hasBadge: false,
    frameName: 'BD Lv.3 Sapphire Crest Frame',
    frameImage: '/assets/frames/frame_archangel_sapphire.png',
  },
  {
    level: 4,
    code: 'Lv.4',
    cashUsd: 0.8,
    targetRechargeUsd: 15,
    isFeaturedTarget: true,
    hasFrame: true,
    hasVehicle: true,
    hasBadge: false,
    frameName: 'BD Lv.4 Sapphire Wing Frame',
    frameImage: '/assets/frames/frame_archangel_sapphire.png',
    vehicleName: 'Silver BD Throne Mount',
    vehicleImage: '/assets/bd/bd_spaceship.jpg',
  },
  {
    level: 5,
    code: 'Lv.5',
    cashUsd: 2.0,
    targetRechargeUsd: 30,
    hasFrame: false,
    hasVehicle: false,
    hasBadge: false,
    frameName: 'Avatar Frame - BD Lv.5',
    frameImage: BD_WELCOME_FRAME_IMAGE,
    vehicleName: 'Vehicle - Silver BD',
    vehicleImage: BD_WELCOME_VEHICLE_IMAGE,
  },
  {
    level: 6,
    code: 'Lv.6',
    cashUsd: 5.0,
    targetRechargeUsd: 50,
    isFeaturedTarget: true,
    hasFrame: true,
    hasVehicle: true,
    hasBadge: true,
    frameName: 'BD Lv.6 Imperial Sapphire Frame',
    frameImage: '/assets/frames/frame_archangel_sapphire.png',
    vehicleName: 'Silver BD Royal Mount',
    vehicleImage: '/assets/bd/silver_bd_vehicle.jpg',
    badgeName: 'BD Partner Emerald Badge',
    badgeImage: '/assets/bd/bd_emerald_badge.jpg',
  },
  {
    level: 7,
    code: 'Lv.7',
    cashUsd: 6.0,
    targetRechargeUsd: 100,
    isFeaturedTarget: true,
    hasFrame: true,
    hasVehicle: true,
    hasBadge: true,
    frameName: 'BD Lv.7 Amethyst Sovereign Frame',
    frameImage: '/assets/frames/frame_amethyst_wing.png',
    vehicleName: 'Gold BD Palace Mount',
    vehicleImage: '/assets/bd/gold_bd_vehicle.jpg',
    badgeName: 'BD Gold Shield Badge',
    badgeImage: '/assets/badges/500m.png',
  },
  {
    level: 8,
    code: 'Lv.8',
    cashUsd: 9.0,
    targetRechargeUsd: 170,
    hasFrame: true,
    hasVehicle: true,
    hasBadge: true,
    frameName: 'BD Lv.8 Crimson Ruby Frame',
    frameImage: '/assets/frames/frame_crimson_ruby.png',
    vehicleName: 'Gold BD Palace Mount',
    vehicleImage: '/assets/bd/gold_bd_vehicle.jpg',
    badgeName: 'BD Ruby Crown Badge',
    badgeImage: '/assets/badges/500m.png',
  },
  {
    level: 9,
    code: 'Lv.9',
    cashUsd: 16.0,
    targetRechargeUsd: 250,
    isFeaturedTarget: true,
    hasFrame: true,
    hasVehicle: true,
    hasBadge: true,
    frameName: 'BD Lv.9 Crimson Phoenix Frame',
    frameImage: '/assets/frames/frame_crimson_ruby.png',
    vehicleName: 'Royal Gold Dragon Car',
    vehicleImage: '/assets/bd/dragon_bd_vehicle.jpg',
    badgeName: 'BD Elite Executive Badge',
    badgeImage: '/assets/badges/official.png',
  },
  {
    level: 10,
    code: 'Lv.10',
    cashUsd: 20.0,
    targetRechargeUsd: 350,
    isFeaturedTarget: true,
    hasFrame: true,
    hasVehicle: true,
    hasBadge: true,
    frameName: 'BD Lv.10 Ice Phoenix Frame',
    frameImage: '/assets/frames/frame_ice_phoenix.png',
    vehicleName: 'Royal Gold Dragon Car',
    vehicleImage: '/assets/bd/dragon_bd_vehicle.jpg',
    badgeName: 'BD Master Badge',
    badgeImage: '/assets/badges/official.png',
  },
  {
    level: 11,
    code: 'Lv.11',
    cashUsd: 30.0,
    targetRechargeUsd: 600,
    hasFrame: true,
    hasVehicle: true,
    hasBadge: true,
    frameName: 'BD Lv.11 Sovereign Eagle Frame',
    frameImage: '/assets/frames/frame_sovereign_eagle.png',
    vehicleName: 'Imperial VIP Rare Mount',
    vehicleImage: '/assets/bd/vip_rare_mount.jpg',
    badgeName: 'BD Grand Sovereign Badge',
    badgeImage: '/assets/badges/official.png',
  },
  {
    level: 12,
    code: 'Lv.12',
    cashUsd: 90.0,
    targetRechargeUsd: 1000,
    isFeaturedTarget: true,
    hasFrame: true,
    hasVehicle: true,
    hasBadge: true,
    frameName: 'BD Lv.12 Supreme Emperor Frame',
    frameImage: '/assets/frames/frame_sovereign_eagle.png',
    vehicleName: 'Imperial VIP Rare Mount',
    vehicleImage: '/assets/bd/vip_rare_mount.jpg',
    badgeName: 'BD Supreme Monarch Badge',
    badgeImage: '/assets/badges/official.png',
  },
];

// Exact Exchange Table using User's App Coin Policy (approx 500M Coins = $1 USD)
export const BD_EXCHANGE_PACKS: BdExchangePack[] = [
  {
    id: 'bd-ex-099',
    usdAmount: 0.99,
    usdLabel: '0.99 USD',
    coins: 500_000_000,
    coinsLabel: '500,000,000 Coins',
  },
  {
    id: 'bd-ex-499',
    usdAmount: 4.99,
    usdLabel: '4.99 USD',
    coins: 2_500_000_000,
    coinsLabel: '2,500,000,000 Coins',
  },
  {
    id: 'bd-ex-2499',
    usdAmount: 24.99,
    usdLabel: '24.99 USD',
    coins: 12_500_000_000,
    coinsLabel: '12,500,000,000 Coins',
  },
];

export const BD_CASH_UNAVAILABLE_MESSAGE =
  "Withdrawals are currently unavailable in your country or region. We're working to support more regions as soon as possible. Thank you for your patience.";

export const BD_WELCOME_PACKAGE_RULE_TEXT =
  "Only for new user whose account is linked to BD owner's invitation code. Owner can send it only to linked new user.";

export function makeBdInviteCode(bdOwnerId: string): string {
  return `BD-SMIXE-${bdOwnerId.trim()}`;
}

export function extractBdOwnerIdFromInput(rawInput: string): string | null {
  const clean = rawInput.trim();
  if (!clean) return null;

  // Support full link: https://smixe.app/?bd=BD-SMIXE-1063 or ?bd=1063
  const urlMatch = clean.match(/[?&]bd=([^&#\s]+)/i);
  const candidate = urlMatch ? decodeURIComponent(urlMatch[1]) : clean;

  const prefixMatch = candidate.match(/^BD-SMIXE-(.+)$/i);
  if (prefixMatch && prefixMatch[1]) {
    return prefixMatch[1].trim();
  }
  const smixeMatch = candidate.match(/^SMIXE(.+)$/i);
  if (smixeMatch && smixeMatch[1]) {
    return smixeMatch[1].trim();
  }
  return candidate;
}

const UTC_PLUS_530_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

export function getBdWeekCycleKey(nowMs: number = Date.now()): string {
  // Shift timestamp into UTC+5:30 frame, find current Monday 00:00
  const ist = new Date(nowMs + UTC_PLUS_530_OFFSET_MS);
  const day = ist.getUTCDay(); // 0=Sun, 1=Mon, ...
  const daysSinceMonday = day === 0 ? 6 : day - 1;
  const mondayIst = new Date(
    Date.UTC(
      ist.getUTCFullYear(),
      ist.getUTCMonth(),
      ist.getUTCDate() - daysSinceMonday,
      0,
      0,
      0
    )
  );
  const y = mondayIst.getUTCFullYear();
  const m = String(mondayIst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(mondayIst.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNextMondayUtc530Countdown(nowMs: number = Date.now()): {
  days: string;
  hours: string;
  mins: string;
  secs: string;
} {
  const ist = new Date(nowMs + UTC_PLUS_530_OFFSET_MS);
  const day = ist.getUTCDay(); // 0=Sun..6=Sat
  const daysUntilNextMonday = day === 0 ? 1 : 8 - day;
  const nextMondayIstMs = Date.UTC(
    ist.getUTCFullYear(),
    ist.getUTCMonth(),
    ist.getUTCDate() + daysUntilNextMonday,
    0,
    0,
    0
  );
  const nextMondayRealMs = nextMondayIstMs - UTC_PLUS_530_OFFSET_MS;
  const diffSec = Math.max(0, Math.floor((nextMondayRealMs - nowMs) / 1000));

  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
  };
}

export function createEmptyBdLedger(bdOwnerId: string): BdOwnerLedger {
  return {
    bdOwnerId,
    bdCode: makeBdInviteCode(bdOwnerId),
    cashBalanceUsd: 0,
    totalRewardsUsd: 0,
    friendsRechargeUsd: 0,
    weekCycleKey: getBdWeekCycleKey(),
    claimedLevels: [],
    linkedFriends: [],
    records: [],
  };
}

export function loadInitialBdState(): BdSystemState {
  if (typeof window === 'undefined') {
    return { friendToOwner: {}, ledgersByOwner: {} };
  }
  try {
    const raw = window.localStorage.getItem(BD_STORAGE_KEY);
    if (!raw) return { friendToOwner: {}, ledgersByOwner: {} };
    const parsed = JSON.parse(raw) as BdSystemState;
    if (!parsed || typeof parsed !== 'object') {
      return { friendToOwner: {}, ledgersByOwner: {} };
    }
    const currentWeekKey = getBdWeekCycleKey();
    const normalizedLedgers: Record<string, BdOwnerLedger> = {};
    for (const [ownerId, ledger] of Object.entries(parsed.ledgersByOwner ?? {})) {
      if (!ledger) continue;
      // Reset weekly task progress on Monday 00:00 (UTC+5:30) while preserving earned cash balance & linked friends
      if (ledger.weekCycleKey !== currentWeekKey) {
        normalizedLedgers[ownerId] = {
          ...ledger,
          friendsRechargeUsd: 0,
          claimedLevels: [],
          weekCycleKey: currentWeekKey,
          linkedFriends: (ledger.linkedFriends ?? []).map((f) => ({
            ...f,
            rechargedUsd: 0,
          })),
        };
      } else {
        normalizedLedgers[ownerId] = ledger;
      }
    }
    return {
      friendToOwner: parsed.friendToOwner ?? {},
      ledgersByOwner: normalizedLedgers,
    };
  } catch {
    return { friendToOwner: {}, ledgersByOwner: {} };
  }
}

export function formatUsdClean(val: number): string {
  return `${val.toFixed(2)} USD`;
}
