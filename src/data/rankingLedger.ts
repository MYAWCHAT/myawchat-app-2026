export type RankingPeriodKey = 'Daily' | 'Weekly' | 'Monthly';

export interface RealSupportEvent {
  id: string;
  timestampMs: number;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  roomId: string;
  roomName: string;
  roomAvatar: string;
  totalCoins: number;
  receivers: {
    id: string;
    name: string;
    avatar: string;
    coins: number;
  }[];
  familyName?: string;
  familyAvatar?: string;
  cpPair?: {
    leftName: string;
    leftAvatar: string;
    rightName: string;
    rightAvatar: string;
  };
}

export interface RealRankUserItem {
  id: string;
  name: string;
  avatar: string;
  score: string;
  rawCoins: number;
  roomId?: string;
}

export interface RealFamilyRankItem {
  id: string;
  name: string;
  avatar: string;
  score: string;
  rawCoins: number;
}

export interface RealCpCoupleItem {
  id: string;
  leftName: string;
  leftAvatar: string;
  rightName: string;
  rightAvatar: string;
  score: string;
  rawCoins: number;
}

const RANKING_LEDGER_STORAGE_KEY = 'smixe_real_ranking_ledger_v1';
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const MONTH_MS = 30 * DAY_MS;

export function formatRankingCoins(coins: number): string {
  if (coins >= 1_000_000_000_000) return `${(coins / 1_000_000_000_000).toFixed(1)}T`;
  if (coins >= 1_000_000_000) return `${(coins / 1_000_000_000).toFixed(1)}B`;
  if (coins >= 1_000_000) return `${(coins / 1_000_000).toFixed(1)}M`;
  if (coins >= 1_000) return `${(coins / 1_000).toFixed(1)}K`;
  return coins.toLocaleString();
}

export function loadRealRankingLedger(): RealSupportEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RANKING_LEDGER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cutoff = Date.now() - MONTH_MS;
    return parsed.filter(
      (item) =>
        item &&
        typeof item.timestampMs === 'number' &&
        typeof item.totalCoins === 'number' &&
        item.totalCoins > 0 &&
        item.timestampMs >= cutoff
    );
  } catch {
    return [];
  }
}

export function recordRealSupportEvent(
  event: Omit<RealSupportEvent, 'id' | 'timestampMs'>
): RealSupportEvent[] {
  if (event.totalCoins <= 0) return loadRealRankingLedger();
  const entry: RealSupportEvent = {
    ...event,
    id: `rank-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestampMs: Date.now(),
  };
  const next = [entry, ...loadRealRankingLedger()].slice(0, 500);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RANKING_LEDGER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

function filterEventsByPeriod(events: RealSupportEvent[], period: RankingPeriodKey): RealSupportEvent[] {
  const now = Date.now();
  const windowMs = period === 'Daily' ? DAY_MS : period === 'Weekly' ? WEEK_MS : MONTH_MS;
  const cutoff = now - windowMs;
  return events.filter((e) => e.timestampMs >= cutoff && e.totalCoins > 0);
}

export function getRealWealthRanking(period: RankingPeriodKey): RealRankUserItem[] {
  const filtered = filterEventsByPeriod(loadRealRankingLedger(), period);
  const byUser = new Map<string, RealRankUserItem>();
  for (const ev of filtered) {
    const existing = byUser.get(ev.senderId);
    if (existing) {
      existing.rawCoins += ev.totalCoins;
      existing.score = formatRankingCoins(existing.rawCoins);
      existing.name = ev.senderName;
      existing.avatar = ev.senderAvatar;
    } else {
      byUser.set(ev.senderId, {
        id: ev.senderId,
        name: ev.senderName,
        avatar: ev.senderAvatar,
        rawCoins: ev.totalCoins,
        score: formatRankingCoins(ev.totalCoins),
      });
    }
  }
  return Array.from(byUser.values())
    .filter((u) => u.rawCoins > 0)
    .sort((a, b) => b.rawCoins - a.rawCoins);
}

export function getRealAttractionRanking(period: RankingPeriodKey): RealRankUserItem[] {
  const filtered = filterEventsByPeriod(loadRealRankingLedger(), period);
  const byUser = new Map<string, RealRankUserItem>();
  for (const ev of filtered) {
    for (const rec of ev.receivers) {
      if (rec.coins <= 0) continue;
      const existing = byUser.get(rec.id);
      if (existing) {
        existing.rawCoins += rec.coins;
        existing.score = formatRankingCoins(existing.rawCoins);
        existing.name = rec.name;
        existing.avatar = rec.avatar;
      } else {
        byUser.set(rec.id, {
          id: rec.id,
          name: rec.name,
          avatar: rec.avatar,
          rawCoins: rec.coins,
          score: formatRankingCoins(rec.coins),
        });
      }
    }
  }
  return Array.from(byUser.values())
    .filter((u) => u.rawCoins > 0)
    .sort((a, b) => b.rawCoins - a.rawCoins);
}

export function getRealRoomsRanking(period: RankingPeriodKey): RealRankUserItem[] {
  const filtered = filterEventsByPeriod(loadRealRankingLedger(), period);
  const byRoom = new Map<string, RealRankUserItem>();
  for (const ev of filtered) {
    const existing = byRoom.get(ev.roomId);
    if (existing) {
      existing.rawCoins += ev.totalCoins;
      existing.score = formatRankingCoins(existing.rawCoins);
      existing.name = ev.roomName;
      existing.avatar = ev.roomAvatar;
    } else {
      byRoom.set(ev.roomId, {
        id: `rm-${ev.roomId}`,
        roomId: ev.roomId,
        name: ev.roomName,
        avatar: ev.roomAvatar,
        rawCoins: ev.totalCoins,
        score: formatRankingCoins(ev.totalCoins),
      });
    }
  }
  return Array.from(byRoom.values())
    .filter((r) => r.rawCoins > 0)
    .sort((a, b) => b.rawCoins - a.rawCoins);
}

export function getRealFamiliesRanking(period: RankingPeriodKey): RealFamilyRankItem[] {
  const filtered = filterEventsByPeriod(loadRealRankingLedger(), period);
  const byFamily = new Map<string, RealFamilyRankItem>();
  for (const ev of filtered) {
    if (!ev.familyName?.trim()) continue;
    const key = ev.familyName.trim().toLowerCase();
    const existing = byFamily.get(key);
    if (existing) {
      existing.rawCoins += ev.totalCoins;
      existing.score = formatRankingCoins(existing.rawCoins);
    } else {
      byFamily.set(key, {
        id: `fam-${key}`,
        name: ev.familyName.trim(),
        avatar: ev.familyAvatar || ev.senderAvatar,
        rawCoins: ev.totalCoins,
        score: formatRankingCoins(ev.totalCoins),
      });
    }
  }
  return Array.from(byFamily.values())
    .filter((f) => f.rawCoins > 0)
    .sort((a, b) => b.rawCoins - a.rawCoins);
}

export function getRealCpRanking(period: RankingPeriodKey): RealCpCoupleItem[] {
  const filtered = filterEventsByPeriod(loadRealRankingLedger(), period);
  const byCp = new Map<string, RealCpCoupleItem>();
  for (const ev of filtered) {
    if (!ev.cpPair) continue;
    const names = [ev.cpPair.leftName.trim(), ev.cpPair.rightName.trim()].sort();
    const key = `${names[0].toLowerCase()}__${names[1].toLowerCase()}`;
    const existing = byCp.get(key);
    if (existing) {
      existing.rawCoins += ev.totalCoins;
      existing.score = formatRankingCoins(existing.rawCoins);
    } else {
      byCp.set(key, {
        id: `cp-${key}`,
        leftName: ev.cpPair.leftName,
        leftAvatar: ev.cpPair.leftAvatar,
        rightName: ev.cpPair.rightName,
        rightAvatar: ev.cpPair.rightAvatar,
        rawCoins: ev.totalCoins,
        score: formatRankingCoins(ev.totalCoins),
      });
    }
  }
  return Array.from(byCp.values())
    .filter((c) => c.rawCoins > 0)
    .sort((a, b) => b.rawCoins - a.rawCoins);
}
