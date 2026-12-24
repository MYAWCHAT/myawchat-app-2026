import {
  INITIAL_CHARM_EXP,
  INITIAL_WEALTH_EXP,
  getLevelProgress,
} from './gradeData';
import type { BackpackItem } from './backpackData';
import { CUSTOM_FRAMES, getUserGrantedFrame } from './customFramesData';

export type OfficialRoleKey = 'bd' | 'admin' | 'superAdmin' | 'rechargeAgency';
export type UserGender = 'male' | 'female';
export type BanDurationKey = '1h' | '1d' | '3d' | '7d' | 'permanent';

export interface ManagedUserRecord {
  id: string;
  name: string;
  avatar: string;
  countryFlag: string;
  gender?: UserGender;
  supportExp?: number;
  supportLevel?: number;
  receivingExp?: number;
  receivingLevel?: number;
  diamonds?: number;
  isOwner?: boolean;
  roles: {
    bd: boolean;
    admin: boolean;
    superAdmin: boolean;
    rechargeAgency: boolean;
  };
  vipType: 'none' | 'vip' | 'svip';
  vipTier: number;
  vipDays: number;
  vipExpiresAt: string | null;
  isBanned: boolean;
  banType?: 'temporary' | 'permanent' | null;
  banExpiresAtMs?: number | null;
  banDurationLabel?: string | null;
  hiddenMode?: boolean;
  roomId: string;
  roomName: string;
  isRoomBanned: boolean;
  isRoomPinned?: boolean;
  agencyWalletBalance?: string;
  walletFrozen?: boolean;
  agentFrameExpiresAtMs?: number | null;
  agentBadgeGrantedAtMs?: number | null;
  bannedDeviceId?: string | null;
  agentWhatsapp?: string | null;
  ordersLast30Days?: number;
  isOnline?: boolean;
  linkedGmail?: string | null;
  linkedPhone?: string | null;
}

export type RechargeAgencyPackageUsd = 200 | 300 | 500 | 1000;
export type RechargeAgencyOrderStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface RechargeAgencyPackageConfig {
  usd: RechargeAgencyPackageUsd;
  baseCoins: string;
  baseLabel: string;
  bonusPercent: number;
  totalCoins: string;
  totalLabel: string;
  rewardLabel: string;
}

export const RECHARGE_AGENCY_RATE_LABEL = '1$ = 500M Coins';

export const RECHARGE_AGENCY_USDT_WALLETS: Record<'TRC20' | 'BEP20', string> = {
  TRC20: 'TX9SmixeRoyalAgencyTRC20Usdt8891',
  BEP20: '0x89SmixeRoyalAgencyBEP20Usdt4420',
};

export const RECHARGE_AGENCY_PACKAGES: RechargeAgencyPackageConfig[] = [
  {
    usd: 200,
    baseCoins: '100000000000',
    baseLabel: '100B',
    bonusPercent: 10,
    totalCoins: '110000000000',
    totalLabel: '110B',
    rewardLabel: 'Agent Frame + Badge',
  },
  {
    usd: 300,
    baseCoins: '150000000000',
    baseLabel: '150B',
    bonusPercent: 12,
    totalCoins: '168000000000',
    totalLabel: '168B',
    rewardLabel: 'Agent Frame + Badge',
  },
  {
    usd: 500,
    baseCoins: '250000000000',
    baseLabel: '250B',
    bonusPercent: 14,
    totalCoins: '285000000000',
    totalLabel: '285B',
    rewardLabel: 'Agent Frame + Badge',
  },
  {
    usd: 1000,
    baseCoins: '500000000000',
    baseLabel: '500B',
    bonusPercent: 18,
    totalCoins: '590000000000',
    totalLabel: '590B',
    rewardLabel: 'Agent Frame + Badge',
  },
];

export interface RechargeAgencyOrder {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  countryFlag: string;
  deviceId: string;
  requestKind: 'FIRST_ACTIVATION' | 'RE_RECHARGE';
  packageUsd: RechargeAgencyPackageUsd;
  bonusPercent: number;
  coinsAmount: string;
  coinsDisplay: string;
  paymentMethod: 'USDT';
  usdtNetwork: 'TRC20' | 'BEP20';
  txid: string;
  proofText?: string;
  proofImageUrl?: string;
  whatsapp?: string;
  status: RechargeAgencyOrderStatus;
  createdAtLabel: string;
  createdAtMs: number;
  reviewedBy?: string;
  reviewedAtLabel?: string;
  rejectionReason?: string;
  flaggedFakeTxid?: boolean;
}

export const AGENT_FRAME_BACKPACK_ID = 'agent-agency-frame';

export function buildAgentFrameBackpackItem(daysLeft = 15): BackpackItem {
  return {
    id: AGENT_FRAME_BACKPACK_ID,
    category: 'frame',
    name: 'coinsaller Official Frame',
    subtitle: 'Coin Seller & Recharge Agency Exclusive',
    durationLabel: `${Math.max(1, daysLeft)} days left`,
    owned: true,
    priceCoins: 0,
    videoUrl: CUSTOM_FRAMES.coinsaller.asset,
    chromaMode: 'flood_black',
    visualVariant: 'role_coinsaller',
    accentFrom: CUSTOM_FRAMES.coinsaller.accentFrom,
    accentTo: CUSTOM_FRAMES.coinsaller.accentTo,
    glowColor: CUSTOM_FRAMES.coinsaller.glowColor,
  };
}

export type RoleFrameKey = 'bd' | 'admin' | 'superAdmin';

export interface RoleFrameConfig {
  roleKey: RoleFrameKey;
  backpackId: string;
  name: string;
  subtitle: string;
  frameLabel: 'BD-ADMIN' | 'ADMIN' | 'SUPER ADMIN';
  videoUrl: string;
  chromaMode: 'blue' | 'green' | 'flood_black';
  labelBottomPct: string;
  visualVariant: 'role_bd_admin' | 'role_admin' | 'role_super_admin' | 'role_official' | 'role_coinsaller';
  accentFrom: string;
  accentTo: string;
  glowColor: string;
}

export const ROLE_FRAME_CONFIGS: Record<RoleFrameKey, RoleFrameConfig> = {
  bd: {
    roleKey: 'bd',
    backpackId: 'role-frame-bd-admin',
    name: 'BD-ADMIN Royal Frame',
    subtitle: 'Official BD Partner Exclusive',
    frameLabel: 'BD-ADMIN',
    videoUrl: CUSTOM_FRAMES.bd_admin.asset,
    chromaMode: 'flood_black',
    labelBottomPct: '13%',
    visualVariant: 'role_bd_admin',
    accentFrom: '#FFF6B7',
    accentTo: '#B8860B',
    glowColor: 'rgba(255, 215, 0, 0.82)',
  },
  admin: {
    roleKey: 'admin',
    backpackId: 'role-frame-admin',
    name: 'ADMIN Crimson Frame',
    subtitle: 'Official Admin Exclusive',
    frameLabel: 'ADMIN',
    videoUrl: CUSTOM_FRAMES.admin.asset,
    chromaMode: 'flood_black',
    labelBottomPct: '11%',
    visualVariant: 'role_admin',
    accentFrom: '#FFD700',
    accentTo: '#DC2626',
    glowColor: 'rgba(255, 215, 0, 0.85)',
  },
  superAdmin: {
    roleKey: 'superAdmin',
    backpackId: 'role-frame-super-admin',
    name: 'SUPER ADMIN Sovereign Frame',
    subtitle: 'Official Super Admin Exclusive',
    frameLabel: 'SUPER ADMIN',
    videoUrl: CUSTOM_FRAMES.super_admin.asset,
    chromaMode: 'flood_black',
    labelBottomPct: '12.5%',
    visualVariant: 'role_super_admin',
    accentFrom: '#FFF6B7',
    accentTo: '#1D4ED8',
    glowColor: 'rgba(255, 215, 0, 0.9)',
  },
};

export const ALL_ROLE_FRAME_IDS: string[] = [
  'role-frame-official',
  ROLE_FRAME_CONFIGS.bd.backpackId,
  ROLE_FRAME_CONFIGS.admin.backpackId,
  ROLE_FRAME_CONFIGS.superAdmin.backpackId,
];

export interface EffectiveFrameVisual {
  visualVariant: RoleFrameConfig['visualVariant'];
  videoUrl: string;
  chromaMode: 'flood_black';
  frameLabel: 'BD-ADMIN' | 'ADMIN' | 'SUPER ADMIN' | 'Official' | 'coinsaller';
  labelBottomPct: string;
  specialId?: string;
}

export function getEffectiveUserFrameConfig(
  user?: {
    id?: string | null;
    isOwner?: boolean;
    roles?: { bd?: boolean; admin?: boolean; superAdmin?: boolean; rechargeAgency?: boolean } | null;
  } | null
): EffectiveFrameVisual | null {
  if (!user) return null;
  const granted = getUserGrantedFrame(user.id);
  if (granted) {
    const spec = CUSTOM_FRAMES[granted.frame];
    return {
      visualVariant: spec.visualVariant,
      videoUrl: spec.asset,
      chromaMode: 'flood_black',
      frameLabel: spec.label as RoleFrameConfig['frameLabel'],
      labelBottomPct: '12%',
      specialId: granted.special || undefined,
    };
  }
  if (user.isOwner || user.id === OWNER_ACCOUNT_ID) {
    const spec = CUSTOM_FRAMES.official;
    return {
      visualVariant: spec.visualVariant,
      videoUrl: spec.asset,
      chromaMode: 'flood_black',
      frameLabel: 'Official',
      labelBottomPct: '12%',
    };
  }
  const roleCfg = getHighestRoleFrameConfig(user.roles);
  if (roleCfg) {
    return {
      visualVariant: roleCfg.visualVariant,
      videoUrl: roleCfg.videoUrl,
      chromaMode: 'flood_black',
      frameLabel: roleCfg.frameLabel,
      labelBottomPct: roleCfg.labelBottomPct,
    };
  }
  if (user.roles?.rechargeAgency) {
    const spec = CUSTOM_FRAMES.coinsaller;
    return {
      visualVariant: spec.visualVariant,
      videoUrl: spec.asset,
      chromaMode: 'flood_black',
      frameLabel: 'coinsaller',
      labelBottomPct: '12%',
    };
  }
  return null;
}

export function getHighestRoleFrameConfig(
  roles?: { bd?: boolean; admin?: boolean; superAdmin?: boolean } | null
): RoleFrameConfig | null {
  if (!roles) return null;
  if (roles.superAdmin) return ROLE_FRAME_CONFIGS.superAdmin;
  if (roles.admin) return ROLE_FRAME_CONFIGS.admin;
  if (roles.bd) return ROLE_FRAME_CONFIGS.bd;
  return null;
}

export function buildRoleFrameBackpackItems(
  roles?: { bd?: boolean; admin?: boolean; superAdmin?: boolean } | null,
  isOwnerFlag?: boolean
): BackpackItem[] {
  const result: BackpackItem[] = [];
  if (isOwnerFlag) {
    result.push({
      id: 'role-frame-official',
      category: 'frame',
      name: 'إطار التاج - Official',
      subtitle: 'Official Owner Crown Frame',
      durationLabel: 'Official Role',
      owned: true,
      priceCoins: 0,
      videoUrl: '/assets/aistudio/VID-20261222-WA0000_2__be4ad3db.mp4',
      image: '/assets/frames/role_official_poster.jpg',
      chromaMode: 'flood_black',
      frameLabel: 'Official',
      frameLabelBottomPct: '12%',
      visualVariant: 'role_official',
      accentFrom: '#FFE999',
      accentTo: '#7E22CE',
      glowColor: 'rgba(168, 85, 247, 0.8)',
    });
  }
  if (!roles) return result;
  const list: RoleFrameConfig[] = [];
  if (roles.superAdmin) list.push(ROLE_FRAME_CONFIGS.superAdmin);
  if (roles.admin) list.push(ROLE_FRAME_CONFIGS.admin);
  if (roles.bd) list.push(ROLE_FRAME_CONFIGS.bd);
  for (const cfg of list) {
    result.push({
      id: cfg.backpackId,
      category: 'frame',
      name: cfg.name,
      subtitle: cfg.subtitle,
      durationLabel: 'Official Role',
      owned: true,
      priceCoins: 0,
      videoUrl: cfg.videoUrl,
      chromaMode: cfg.chromaMode,
      frameLabel: cfg.frameLabel,
      frameLabelBottomPct: cfg.labelBottomPct,
      visualVariant: cfg.visualVariant,
      accentFrom: cfg.accentFrom,
      accentTo: cfg.accentTo,
      glowColor: cfg.glowColor,
    });
  }
  return result;
}

export type RoleEntryKey = 'OFFICIAL OWNER' | 'SUPER ADMIN' | 'ADMIN' | 'BD-ADMIN';

export const ROLE_ENTRIES: Record<RoleEntryKey, { videos: string[]; name: string }> = {
  'OFFICIAL OWNER': {
    videos: [
      '/assets/aistudio/VID-20261222-WA0058_00ac5743.mp4',
    ],
    name: 'OFFICIAL OWNER',
  },
  'SUPER ADMIN': {
    videos: ['/assets/aistudio/VID-20261217-WA0031_b3b11579.mp4'],
    name: 'SUPER ADMIN',
  },
  ADMIN: {
    videos: ['/assets/aistudio/VID-20261217-WA0035_3b0ef515.mp4'],
    name: 'ADMIN',
  },
  'BD-ADMIN': {
    videos: ['/assets/aistudio/VID-20261217-WA0036_9d5d5402.mp4'],
    name: 'BD-ADMIN',
  },
};

export const ROLE_ENTRANCE_BACKPACK_CONFIGS: Record<
  RoleEntryKey,
  {
    backpackId: string;
    name: string;
    subtitle: string;
    videoUrl: string;
    image?: string;
    visualVariant: string;
    accentFrom: string;
    accentTo: string;
    glowColor: string;
  }
> = {
  'OFFICIAL OWNER': {
    backpackId: 'role-entrance-official-owner',
    name: 'OFFICIAL',
    subtitle: 'Official Owner Lion Entry',
    videoUrl: ROLE_ENTRIES['OFFICIAL OWNER'].videos[0],
    image: '/assets/frames/lion_official_poster.jpg',
    visualVariant: 'role_entry_owner',
    accentFrom: '#FFF6B7',
    accentTo: '#EA580C',
    glowColor: 'rgba(249, 115, 22, 0.92)',
  },
  'SUPER ADMIN': {
    backpackId: 'role-entrance-super-admin',
    name: 'SUPER ADMIN Entrance',
    subtitle: 'Official Super Admin Entry',
    videoUrl: ROLE_ENTRIES['SUPER ADMIN'].videos[0],
    visualVariant: 'role_entry_super_admin',
    accentFrom: '#FFE58F',
    accentTo: '#1D4ED8',
    glowColor: 'rgba(250, 204, 21, 0.88)',
  },
  ADMIN: {
    backpackId: 'role-entrance-admin',
    name: 'ADMIN Entrance',
    subtitle: 'Official Admin Entry',
    videoUrl: ROLE_ENTRIES.ADMIN.videos[0],
    visualVariant: 'role_entry_admin',
    accentFrom: '#FDE047',
    accentTo: '#DC2626',
    glowColor: 'rgba(239, 68, 68, 0.85)',
  },
  'BD-ADMIN': {
    backpackId: 'role-entrance-bd-admin',
    name: 'BD-ADMIN Entrance',
    subtitle: 'Official BD Partner Entry',
    videoUrl: ROLE_ENTRIES['BD-ADMIN'].videos[0],
    visualVariant: 'role_entry_bd_admin',
    accentFrom: '#BAE6FD',
    accentTo: '#6366F1',
    glowColor: 'rgba(56, 189, 248, 0.85)',
  },
};

export const ALL_ROLE_ENTRANCE_IDS: string[] = [
  ROLE_ENTRANCE_BACKPACK_CONFIGS['OFFICIAL OWNER'].backpackId,
  ROLE_ENTRANCE_BACKPACK_CONFIGS['SUPER ADMIN'].backpackId,
  ROLE_ENTRANCE_BACKPACK_CONFIGS.ADMIN.backpackId,
  ROLE_ENTRANCE_BACKPACK_CONFIGS['BD-ADMIN'].backpackId,
];

export function getHighestRoleEntranceId(
  roles?: { bd?: boolean; admin?: boolean; superAdmin?: boolean } | null,
  isOwnerFlag?: boolean
): string | null {
  if (isOwnerFlag) return ROLE_ENTRANCE_BACKPACK_CONFIGS['OFFICIAL OWNER'].backpackId;
  if (roles?.superAdmin) return ROLE_ENTRANCE_BACKPACK_CONFIGS['SUPER ADMIN'].backpackId;
  if (roles?.admin) return ROLE_ENTRANCE_BACKPACK_CONFIGS.ADMIN.backpackId;
  if (roles?.bd) return ROLE_ENTRANCE_BACKPACK_CONFIGS['BD-ADMIN'].backpackId;
  return null;
}

export function buildRoleEntranceBackpackItems(
  roles?: { bd?: boolean; admin?: boolean; superAdmin?: boolean } | null,
  isOwnerFlag?: boolean
): BackpackItem[] {
  const keys: RoleEntryKey[] = [];
  if (isOwnerFlag) keys.push('OFFICIAL OWNER');
  if (roles?.superAdmin) keys.push('SUPER ADMIN');
  if (roles?.admin) keys.push('ADMIN');
  if (roles?.bd) keys.push('BD-ADMIN');
  return keys.map((key) => {
    const cfg = ROLE_ENTRANCE_BACKPACK_CONFIGS[key];
    return {
      id: cfg.backpackId,
      category: 'entrance',
      name: cfg.name,
      subtitle: cfg.subtitle,
      durationLabel: 'Official Role',
      owned: true,
      priceCoins: 0,
      videoUrl: cfg.videoUrl,
      image: cfg.image,
      visualVariant: cfg.visualVariant,
      accentFrom: cfg.accentFrom,
      accentTo: cfg.accentTo,
      glowColor: cfg.glowColor,
    };
  });
}

export const ALL_ROLE_CAR_IDS: string[] = [
  'role-car-official-owner',
  'role-car-super-admin',
  'role-car-admin',
  'role-car-bd-admin',
];

export function buildRoleCarBackpackItems(
  roles?: { bd?: boolean; admin?: boolean; superAdmin?: boolean } | null,
  isOwnerFlag?: boolean
): BackpackItem[] {
  const list: BackpackItem[] = [];
  if (isOwnerFlag) {
    list.push({
      id: 'role-car-official-owner',
      category: 'car',
      name: 'OFFICIAL',
      subtitle: 'Official Owner Fire Lion',
      durationLabel: 'Official Role',
      owned: true,
      priceCoins: 0,
      videoUrl: ROLE_ENTRIES['OFFICIAL OWNER'].videos[0],
      image: '/assets/frames/lion_official_poster.jpg',
      visualVariant: 'role_entry_owner',
      accentFrom: '#FFF6B7',
      accentTo: '#EA580C',
      glowColor: 'rgba(249, 115, 22, 0.92)',
    });
  }
  if (roles?.superAdmin) {
    list.push({
      id: 'role-car-super-admin',
      category: 'car',
      name: 'SUPER ADMIN Car',
      subtitle: 'Official Super Admin Vehicle',
      durationLabel: 'Official Role',
      owned: true,
      priceCoins: 0,
      videoUrl: ROLE_ENTRIES['SUPER ADMIN'].videos[0],
      visualVariant: 'role_entry_super_admin',
      accentFrom: '#FFE58F',
      accentTo: '#1D4ED8',
      glowColor: 'rgba(250, 204, 21, 0.88)',
    });
  }
  if (roles?.admin) {
    list.push({
      id: 'role-car-admin',
      category: 'car',
      name: 'ADMIN Car',
      subtitle: 'Official Admin Vehicle',
      durationLabel: 'Official Role',
      owned: true,
      priceCoins: 0,
      videoUrl: ROLE_ENTRIES.ADMIN.videos[0],
      visualVariant: 'role_entry_admin',
      accentFrom: '#FDE047',
      accentTo: '#DC2626',
      glowColor: 'rgba(239, 68, 68, 0.85)',
    });
  }
  if (roles?.bd) {
    list.push({
      id: 'role-car-bd-admin',
      category: 'car',
      name: 'BD-ADMIN Car',
      subtitle: 'Official BD Partner Vehicle',
      durationLabel: 'Official Role',
      owned: true,
      priceCoins: 0,
      videoUrl: ROLE_ENTRIES['BD-ADMIN'].videos[0],
      visualVariant: 'role_entry_bd_admin',
      accentFrom: '#BAE6FD',
      accentTo: '#6366F1',
      glowColor: 'rgba(56, 189, 248, 0.85)',
    });
  }
  return list;
}

export interface RewardsPolicyTier {
  roleKey: RoleFrameKey;
  entryRole: RoleEntryKey;
  title: string;
  rewardText: string;
}

export const REWARDS_POLICY_TIERS: RewardsPolicyTier[] = [
  {
    roleKey: 'bd',
    entryRole: 'BD-ADMIN',
    title: 'BD-ADMIN',
    rewardText: '$2000 = 10B / Month',
  },
  {
    roleKey: 'admin',
    entryRole: 'ADMIN',
    title: 'ADMIN',
    rewardText: '$4500 = 50B / Month + 100B',
  },
  {
    roleKey: 'superAdmin',
    entryRole: 'SUPER ADMIN',
    title: 'SUPER ADMIN',
    rewardText: '$6000 = 150B / Month + Reward Coins',
  },
];

export function pickRoleEntryVideo(role: RoleEntryKey): string {
  const entry = ROLE_ENTRIES[role];
  const list = entry.videos;
  return list[Math.floor(Math.random() * list.length)] ?? list[0];
}

export const NEW_ACCOUNT_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
export const NEW_ACCOUNT_CAT_VIDEO = '/assets/aistudio/VID-20261218-WA0018_1__c909be8c.mp4';

export function isNewAccountMs(createdAtMs?: number | string | null): boolean {
  if (!createdAtMs) return false;
  const ts = typeof createdAtMs === 'number' ? createdAtMs : new Date(createdAtMs).getTime();
  if (!Number.isFinite(ts)) return false;
  const diff = Date.now() - ts;
  return diff >= 0 && diff < NEW_ACCOUNT_DURATION_MS;
}

export function getUserEntryRoleKey(
  user?: Pick<ManagedUserRecord, 'id' | 'isOwner' | 'roles'> | null
): RoleEntryKey | null {
  if (!user) return null;
  if (user.isOwner || user.id === OWNER_ACCOUNT_ID) return 'OFFICIAL OWNER';
  if (user.roles?.superAdmin) return 'SUPER ADMIN';
  if (user.roles?.admin) return 'ADMIN';
  if (user.roles?.bd) return 'BD-ADMIN';
  return null;
}

export function computeBanMetadata(duration: BanDurationKey): {
  banType: 'temporary' | 'permanent';
  banExpiresAtMs: number | null;
  banDurationLabel: string;
} {
  const now = Date.now();
  const hour = 3600 * 1000;
  const day = 24 * hour;
  switch (duration) {
    case '1h':
      return { banType: 'temporary', banExpiresAtMs: now + hour, banDurationLabel: '1 ساعة' };
    case '1d':
      return { banType: 'temporary', banExpiresAtMs: now + day, banDurationLabel: '1 يوم' };
    case '3d':
      return { banType: 'temporary', banExpiresAtMs: now + 3 * day, banDurationLabel: '3 أيام' };
    case '7d':
      return { banType: 'temporary', banExpiresAtMs: now + 7 * day, banDurationLabel: '7 أيام (أسبوع)' };
    case 'permanent':
    default:
      return { banType: 'permanent', banExpiresAtMs: null, banDurationLabel: 'حظر دائم' };
  }
}

// === FIXED OFFICIAL OWNER ID - NEVER CHANGES ===
export const OWNER_ACCOUNT_ID = '10000';
export const OWNER_INITIAL_AGENCY_WALLET = '150000000000000000'; // 150Q

export const QUICK_GRANT_AMOUNTS: { label: string; value: string }[] = [
  { label: '1M', value: '1000000' },
  { label: '10M', value: '10000000' },
  { label: '100M', value: '100000000' },
  { label: '1B', value: '1000000000' },
  { label: '10B', value: '10000000000' },
  { label: '100B', value: '100000000000' },
  { label: '1Q', value: '1000000000000000' },
];

export const QUICK_AGENT_SEND_AMOUNTS: { label: string; value: string }[] = [
  { label: '1M', value: '1000000' },
  { label: '10M', value: '10000000' },
  { label: '100M', value: '100000000' },
  { label: '1B', value: '1000000000' },
  { label: '10B', value: '10000000000' },
  { label: '50B', value: '50000000000' },
  { label: '100B', value: '100000000000' },
];

export interface AgencySendHistoryItem {
  id: string;
  agentId: string;
  agentName: string;
  targetUserId: string;
  targetUserName: string;
  amount: string;
  timestampLabel: string;
}

export function parseAgencyBigInt(raw: string | undefined | null): bigint {
  if (!raw) return 0n;
  const digits = String(raw).replace(/[^\d]/g, '');
  if (!digits) return 0n;
  try {
    return BigInt(digits);
  } catch {
    return 0n;
  }
}

export function parseCoinsAmountInput(input: string): bigint | null {
  const clean = input.trim().toUpperCase().replace(/,/g, '').replace(/\s+/g, '');
  if (!clean) return null;

  const match = clean.match(/^(\d+(?:\.\d+)?)(Q|T|B|M|K)?$/);
  if (!match) return null;

  const numStr = match[1];
  const suffix = match[2] ?? '';
  const multiplierMap: Record<string, bigint> = {
    '': 1n,
    K: 1_000n,
    M: 1_000_000n,
    B: 1_000_000_000n,
    T: 1_000_000_000_000n,
    Q: 1_000_000_000_000_000n,
  };
  const mult = multiplierMap[suffix];

  if (!numStr.includes('.')) {
    return BigInt(numStr) * mult;
  }

  const [wholePart, fracPart] = numStr.split('.');
  const fracDigits = fracPart.slice(0, 6);
  const scale = 10n ** BigInt(fracDigits.length);
  const combined = BigInt(wholePart + fracDigits);
  return (combined * mult) / scale;
}

export function formatCoinsExact(raw: string | bigint | undefined | null): string {
  const val = typeof raw === 'bigint' ? raw : parseAgencyBigInt(raw);
  return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatCoinsCompact(raw: string | bigint | undefined | null): string {
  const val = typeof raw === 'bigint' ? raw : parseAgencyBigInt(raw);
  if (val === 0n) return '0';

  const units: { threshold: bigint; suffix: string }[] = [
    { threshold: 1_000_000_000_000_000n, suffix: 'Q' },
    { threshold: 1_000_000_000_000n, suffix: 'T' },
    { threshold: 1_000_000_000n, suffix: 'B' },
    { threshold: 1_000_000n, suffix: 'M' },
    { threshold: 1_000n, suffix: 'K' },
  ];

  for (const unit of units) {
    if (val >= unit.threshold) {
      const whole = val / unit.threshold;
      const rem = val % unit.threshold;
      if (rem === 0n) {
        return `${whole.toString()}${unit.suffix}`;
      }
      const decimals = ((rem * 100n) / unit.threshold).toString().padStart(2, '0');
      const trimmedDecimals = decimals.replace(/0+$/, '');
      return trimmedDecimals
        ? `${whole.toString()}.${trimmedDecimals}${unit.suffix}`
        : `${whole.toString()}${unit.suffix}`;
    }
  }
  return val.toString();
}

export const INITIAL_MANAGED_USERS: ManagedUserRecord[] = [
  {
    id: '10000',
    name: 'OFFICIEL',
    avatar: '/src/assets/images/vip_user_avatar_1796472708211.jpg',
    countryFlag: '🇲🇦',
    gender: 'male',
    supportExp: INITIAL_WEALTH_EXP,
    supportLevel: 1,
    receivingExp: INITIAL_CHARM_EXP,
    receivingLevel: 1,
    diamonds: 48_500,
    isOwner: true,
    roles: {
      bd: true,
      admin: true,
      superAdmin: true,
      rechargeAgency: false,
    },
    vipType: 'vip',
    vipTier: 1,
    vipDays: 90,
    vipExpiresAt: computeExpiryDateLabel(90),
    isBanned: false,
    roomId: '10000',
    roomName: 'خدمة العملاء الرسمية',
    isRoomBanned: false,
    agencyWalletBalance: OWNER_INITIAL_AGENCY_WALLET,
    linkedGmail: 'adilsmixe55@gmail.com',
  },
  {
    id: '2048',
    name: 'Youssef_MA',
    avatar: '/src/assets/images/super_rich_banner_1796472707659.jpg',
    countryFlag: '🇲🇦',
    gender: 'male',
    supportExp: INITIAL_WEALTH_EXP,
    supportLevel: 1,
    receivingExp: INITIAL_CHARM_EXP,
    receivingLevel: 1,
    roles: {
      bd: true,
      admin: false,
      superAdmin: false,
      rechargeAgency: false,
    },
    vipType: 'vip',
    vipTier: 3,
    vipDays: 30,
    vipExpiresAt: '2027-01-08',
    isBanned: false,
    roomId: '2048',
    roomName: 'Casablanca VIP Lounge · كازابلانكا',
    isRoomBanned: false,
    agencyWalletBalance: '0',
  },
  {
    id: '8820',
    name: 'Fahad_SVIP',
    avatar: '/src/assets/images/charm_velvet_banner_1796472709000.jpg',
    countryFlag: '🇸🇦',
    gender: 'male',
    supportExp: INITIAL_WEALTH_EXP,
    supportLevel: 1,
    receivingExp: INITIAL_CHARM_EXP,
    receivingLevel: 1,
    roles: {
      bd: false,
      admin: true,
      superAdmin: false,
      rechargeAgency: false,
    },
    vipType: 'svip',
    vipTier: 3,
    vipDays: 90,
    vipExpiresAt: '2027-03-09',
    isBanned: false,
    roomId: '8820',
    roomName: 'Riyadh Royal Majlis · مجلس الرياض',
    isRoomBanned: false,
    agencyWalletBalance: '0',
  },
  {
    id: '7741',
    name: 'Amira_Lux',
    avatar: '/src/assets/images/palace_room_bg_1796559229360.jpg',
    countryFlag: '🇪🇬',
    gender: 'female',
    supportExp: INITIAL_WEALTH_EXP,
    supportLevel: 1,
    receivingExp: INITIAL_CHARM_EXP,
    receivingLevel: 1,
    roles: {
      bd: false,
      admin: false,
      superAdmin: false,
      rechargeAgency: true,
    },
    vipType: 'vip',
    vipTier: 5,
    vipDays: 30,
    vipExpiresAt: '2027-01-08',
    isBanned: false,
    roomId: '7741',
    roomName: 'Cairo Golden Nights · ليالي القاهرة',
    isRoomBanned: false,
    agencyWalletBalance: '500000000',
    agentWhatsapp: '+201095557741',
    ordersLast30Days: 3906,
    isOnline: true,
  },
  {
    id: '3308',
    name: 'Salma_Star',
    avatar: '/src/assets/images/bestie_banner_bg_1796559230253.jpg',
    countryFlag: '🇲🇦',
    gender: 'female',
    supportExp: INITIAL_WEALTH_EXP,
    supportLevel: 1,
    receivingExp: INITIAL_CHARM_EXP,
    receivingLevel: 1,
    roles: {
      bd: false,
      admin: false,
      superAdmin: false,
      rechargeAgency: false,
    },
    vipType: 'none',
    vipTier: 0,
    vipDays: 0,
    vipExpiresAt: null,
    isBanned: false,
    roomId: '3308',
    roomName: 'Marrakech Fun Arena · لودو وتحديات',
    isRoomBanned: false,
    agencyWalletBalance: '0',
  },
  {
    id: '1063',
    name: 'SMIXE Support MA',
    avatar: '/src/assets/images/smixe_real_cat_1796573942488.jpg',
    countryFlag: '🇲🇦',
    gender: 'male',
    supportExp: INITIAL_WEALTH_EXP,
    supportLevel: 1,
    receivingExp: INITIAL_CHARM_EXP,
    receivingLevel: 1,
    roles: {
      bd: false,
      admin: true,
      superAdmin: false,
      rechargeAgency: true,
    },
    vipType: 'svip',
    vipTier: 1,
    vipDays: 365,
    vipExpiresAt: '2027-12-09',
    isBanned: false,
    roomId: '1063',
    roomName: 'Customer Service - خدمة العملاء',
    isRoomBanned: false,
    agencyWalletBalance: '2500000000',
    agentWhatsapp: '+212612340000',
    ordersLast30Days: 3347,
    isOnline: true,
  },
];

export function normalizeManagedUsers(users: ManagedUserRecord[]): ManagedUserRecord[] {
  const hasOwner = users.some((u) => u.id === OWNER_ACCOUNT_ID);
  const sourceList = hasOwner
    ? users
    : [
        INITIAL_MANAGED_USERS.find((u) => u.id === OWNER_ACCOUNT_ID) ??
          INITIAL_MANAGED_USERS[0],
        ...users,
      ];

  return sourceList.map((rawUser) => {
    const seed = INITIAL_MANAGED_USERS.find((s) => s.id === rawUser.id);
    // Cleanly migrate swapped legacy records (when 1063 was temporarily Owner and 10000 was Support MA)
    const isLegacySwappedOwner = rawUser.id === OWNER_ACCOUNT_ID && rawUser.name === 'SMIXE Support MA';
    const isLegacySwapped1063 = rawUser.id === '1063' && rawUser.name === 'OFFICIEL';
    const u =
      (isLegacySwappedOwner || isLegacySwapped1063) && seed
        ? seed
        : rawUser;
    const isOwnerRecord = u.id === OWNER_ACCOUNT_ID;
    const gender: UserGender = u.gender ?? seed?.gender ?? 'male';
    const supportExp =
      typeof u.supportExp === 'number' && Number.isFinite(u.supportExp)
        ? u.supportExp
        : seed?.supportExp ?? INITIAL_WEALTH_EXP;
    const receivingExp =
      typeof u.receivingExp === 'number' && Number.isFinite(u.receivingExp)
        ? u.receivingExp
        : seed?.receivingExp ?? INITIAL_CHARM_EXP;
    const supportLevel =
      typeof u.supportLevel === 'number' && u.supportLevel >= 0
        ? Math.max(u.supportLevel, getLevelProgress(supportExp, 'wealth').level)
        : getLevelProgress(supportExp, 'wealth').level;
    const receivingLevel =
      typeof u.receivingLevel === 'number' && u.receivingLevel >= 0
        ? Math.max(u.receivingLevel, getLevelProgress(receivingExp, 'charm').level)
        : getLevelProgress(receivingExp, 'charm').level;
    const diamonds =
      typeof u.diamonds === 'number' && Number.isFinite(u.diamonds)
        ? Math.max(0, Math.round(u.diamonds))
        : seed?.diamonds ?? (isOwnerRecord ? 48_500 : 0);
    const agencyWalletBalance =
      isOwnerRecord && (!u.agencyWalletBalance || u.agencyWalletBalance === '0')
        ? seed?.agencyWalletBalance ?? OWNER_INITIAL_AGENCY_WALLET
        : u.agencyWalletBalance ?? seed?.agencyWalletBalance ?? '0';
    const isTempExpired =
      Boolean(u.isBanned) &&
      u.banType === 'temporary' &&
      typeof u.banExpiresAtMs === 'number' &&
      Date.now() > u.banExpiresAtMs;
    const effectiveBanned = isTempExpired ? false : Boolean(u.isBanned);
    const rawAvatar = u.avatar?.trim() ?? '';
    const remappedAvatar =
      rawAvatar === '/assets/aistudio/IMG-20261216-WA0041_bab4ceeb.jpg' ||
      rawAvatar === '/src/assets/images/smixe_real_cat_1796573942488.jpg'
        ? '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg'
        : u.avatar;
    return {
      ...u,
      avatar: remappedAvatar,
      isOwner: isOwnerRecord,
      gender,
      supportExp,
      supportLevel,
      receivingExp,
      receivingLevel,
      diamonds,
      agencyWalletBalance,
      isBanned: effectiveBanned,
      banType: effectiveBanned ? u.banType ?? 'temporary' : null,
      banExpiresAtMs: effectiveBanned ? u.banExpiresAtMs ?? null : null,
      banDurationLabel: effectiveBanned ? u.banDurationLabel ?? null : null,
      hiddenMode: Boolean(u.hiddenMode),
      walletFrozen: Boolean(u.walletFrozen),
      agentFrameExpiresAtMs:
        typeof u.agentFrameExpiresAtMs === 'number' ? u.agentFrameExpiresAtMs : null,
      agentBadgeGrantedAtMs:
        typeof u.agentBadgeGrantedAtMs === 'number' ? u.agentBadgeGrantedAtMs : null,
      bannedDeviceId: u.bannedDeviceId ?? null,
      agentWhatsapp: u.agentWhatsapp ?? seed?.agentWhatsapp ?? null,
      ordersLast30Days:
        typeof u.ordersLast30Days === 'number' && Number.isFinite(u.ordersLast30Days)
          ? Math.max(0, Math.round(u.ordersLast30Days))
          : seed?.ordersLast30Days ?? 0,
      isOnline: typeof u.isOnline === 'boolean' ? u.isOnline : seed?.isOnline ?? true,
      linkedGmail: u.linkedGmail?.trim() || (isOwnerRecord ? seed?.linkedGmail ?? null : null),
      linkedPhone: u.linkedPhone?.trim() || null,
    };
  });
}

export function computeExpiryDateLabel(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
