export const CP_FREE_FORMATION_COST = 0;
export const CP_FREE_BREAK_COST = 0;
export const CP_GIFT_VALUE_RATE = 1.0; // 100% of CP gift value enters CP intimacy
export const CP_BREAK_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days cooldown after break

export const CP_STATE_STORAGE_KEY = 'smixe_cp_system_state_v1';

export interface CpRelationshipState {
  hasCp: boolean;
  partnerId: string | null;
  partnerName: string | null;
  partnerAvatar: string | null;
  startedAtMs: number | null;
  intimacy: number;
  lastBreakAtMs: number | null;
}

export const DEFAULT_CP_STATE: CpRelationshipState = {
  hasCp: false,
  partnerId: null,
  partnerName: null,
  partnerAvatar: null,
  startedAtMs: null,
  intimacy: 0,
  lastBreakAtMs: null,
};

export function loadCpState(): CpRelationshipState {
  try {
    const raw = window.localStorage.getItem(CP_STATE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CpRelationshipState>;
      return {
        ...DEFAULT_CP_STATE,
        ...parsed,
        intimacy: typeof parsed.intimacy === 'number' && Number.isFinite(parsed.intimacy) ? parsed.intimacy : 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_CP_STATE };
}

export function saveCpState(next: CpRelationshipState): void {
  try {
    window.localStorage.setItem(CP_STATE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function getCpLevelFromIntimacy(intimacy: number): number {
  if (intimacy <= 0) return 0;
  if (intimacy < 100_000_000) return 1;
  if (intimacy < 500_000_000) return 2;
  if (intimacy < 1_500_000_000) return 3;
  if (intimacy < 3_000_000_000) return 4;
  if (intimacy < 6_000_000_000) return 5;
  if (intimacy < 12_000_000_000) return 6;
  return 7;
}

export function getCpCooldownRemainingMs(state: CpRelationshipState, nowMs: number = Date.now()): number {
  if (!state.lastBreakAtMs) return 0;
  const elapsed = nowMs - state.lastBreakAtMs;
  return Math.max(0, CP_BREAK_COOLDOWN_MS - elapsed);
}

export function formatCpCooldownRemaining(ms: number): string {
  if (ms <= 0) return '';
  const totalMinutes = Math.ceil(ms / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  return `${Math.max(1, hours)}h`;
}

export function addCpGiftIntimacy(amountCoins: number): CpRelationshipState {
  const current = loadCpState();
  const delta = Math.max(0, Math.round(amountCoins * CP_GIFT_VALUE_RATE));
  const next: CpRelationshipState = {
    ...current,
    intimacy: current.intimacy + delta,
  };
  saveCpState(next);
  return next;
}

export function breakCpForFree(): CpRelationshipState {
  const next: CpRelationshipState = {
    hasCp: false,
    partnerId: null,
    partnerName: null,
    partnerAvatar: null,
    startedAtMs: null,
    intimacy: 0,
    lastBreakAtMs: Date.now(),
  };
  saveCpState(next);
  return next;
}

export function bindCpForFree(params: {
  partnerId: string;
  partnerName: string;
  partnerAvatar: string;
  isMutualFriend: boolean;
  partnerHasCp?: boolean;
}): { ok: boolean; error?: string; state?: CpRelationshipState } {
  const current = loadCpState();
  if (!params.isMutualFriend) {
    return { ok: false, error: 'Mutual friendship is required to form a CP.' };
  }
  if (current.hasCp) {
    return { ok: false, error: 'You already have a CP. Unbind first (free).' };
  }
  if (params.partnerHasCp) {
    return { ok: false, error: 'This user already has a CP.' };
  }
  const cooldown = getCpCooldownRemainingMs(current);
  if (cooldown > 0) {
    return {
      ok: false,
      error: `3-day cooldown active (${formatCpCooldownRemaining(cooldown)} remaining).`,
    };
  }
  const next: CpRelationshipState = {
    hasCp: true,
    partnerId: params.partnerId,
    partnerName: params.partnerName,
    partnerAvatar: params.partnerAvatar,
    startedAtMs: Date.now(),
    intimacy: 0,
    lastBreakAtMs: current.lastBreakAtMs,
  };
  saveCpState(next);
  return { ok: true, state: next };
}
