export const INVITE_STORAGE_KEY = 'smixe_invite_friends_v1';

export const INVITE_SIGNUP_REWARD_COINS = 450_000_000;
export const INVITE_RECHARGE_THRESHOLD_COINS = 1_500_000_000;
export const INVITE_RECHARGE_BONUS_COINS = 750_000_000;
export const INVITE_GIFT_COMMISSION_RATE = 0.05;
export const INVITE_REGISTRATION_WINDOW_MS = 72 * 60 * 60 * 1000;

export interface InvitedFriendRecord {
  friendId: string;
  friendName: string;
  linkedAt: string;
  linkedAtMs: number;
  signupBonusAwarded: boolean;
  rechargedCoins: number;
  rechargeBonusAwarded: boolean;
  giftsSentCoins: number;
  hasSentGifts: boolean;
  rewardCoins: number;
}

export interface InviterLedger {
  inviterId: string;
  inviteCode: string;
  totalRewardsCoins: number;
  claimableCoins: number;
  claimedTotalCoins: number;
  invitedFriends: InvitedFriendRecord[];
}

export interface InviteSystemState {
  friendToInviter: Record<string, string>;
  accountCreatedAtMs: Record<string, number>;
  ledgersByInviter: Record<string, InviterLedger>;
}

export function makeInviteCode(userId: string): string {
  return `SMIXE${userId.trim()}`;
}

export function makeInviteShareUrl(userId: string): string {
  const code = makeInviteCode(userId);
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/?invite=${encodeURIComponent(code)}`;
  }
  return `https://smixe.app/?invite=${encodeURIComponent(code)}`;
}

export function extractInviterIdFromInput(rawInput: string): string | null {
  const clean = rawInput.trim();
  if (!clean) return null;

  const urlMatch = clean.match(/[?&]invite=([^&#\s]+)/i);
  const candidate = urlMatch ? decodeURIComponent(urlMatch[1]).trim() : clean;

  const smixeMatch = candidate.match(/^SMIXE[-_]?(.+)$/i);
  if (smixeMatch && smixeMatch[1]) {
    return smixeMatch[1].trim();
  }

  return candidate;
}

export function createEmptyInviterLedger(inviterId: string): InviterLedger {
  return {
    inviterId,
    inviteCode: makeInviteCode(inviterId),
    totalRewardsCoins: 0,
    claimableCoins: 0,
    claimedTotalCoins: 0,
    invitedFriends: [],
  };
}

export function loadInitialInviteState(): InviteSystemState {
  if (typeof window === 'undefined') {
    return { friendToInviter: {}, accountCreatedAtMs: {}, ledgersByInviter: {} };
  }
  try {
    const raw = window.localStorage.getItem(INVITE_STORAGE_KEY);
    if (!raw) {
      return { friendToInviter: {}, accountCreatedAtMs: {}, ledgersByInviter: {} };
    }
    const parsed = JSON.parse(raw) as Partial<InviteSystemState>;
    if (!parsed || typeof parsed !== 'object') {
      return { friendToInviter: {}, accountCreatedAtMs: {}, ledgersByInviter: {} };
    }
    return {
      friendToInviter: parsed.friendToInviter ?? {},
      accountCreatedAtMs: parsed.accountCreatedAtMs ?? {},
      ledgersByInviter: parsed.ledgersByInviter ?? {},
    };
  } catch {
    return { friendToInviter: {}, accountCreatedAtMs: {}, ledgersByInviter: {} };
  }
}

export function formatInviteRewardShort(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  if (safe === 0) return '0';
  if (safe >= 1_000_000_000) {
    const val = safe / 1_000_000_000;
    return `${Number(val.toFixed(2)).toString()}B`;
  }
  if (safe >= 1_000_000) {
    const val = safe / 1_000_000;
    return `${Number(val.toFixed(2)).toString()}M`;
  }
  if (safe >= 1_000) {
    const val = safe / 1_000;
    return `${Number(val.toFixed(1)).toString()}K`;
  }
  return safe.toLocaleString();
}
