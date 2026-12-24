export interface RoomSupportLevelConfig {
  level: number;
  visitors: number;
  roomCoins: number;
  roomCoinsLabel: string;
  totalCoins: number;
  totalCoinsLabel: string;
  ownerCoins: number;
  ownerCoinsLabel: string;
  partnerCoins: number;
  partnerCoinsLabel: string;
  noOfPartners: number;
}

const M = 1_000_000;
const B = 1_000_000_000;
const T = 1_000_000_000_000;

export const ROOM_SUPPORT_LEVELS: RoomSupportLevelConfig[] = [
  { level: 1, visitors: 10, roomCoins: 5 * B, roomCoinsLabel: '5B', totalCoins: 500 * M, totalCoinsLabel: '500M', ownerCoins: 400 * M, ownerCoinsLabel: '400M', partnerCoins: 100 * M, partnerCoinsLabel: '100M', noOfPartners: 1 },
  { level: 2, visitors: 16, roomCoins: 10 * B, roomCoinsLabel: '10B', totalCoins: 1 * B, totalCoinsLabel: '1B', ownerCoins: 800 * M, ownerCoinsLabel: '800M', partnerCoins: 200 * M, partnerCoinsLabel: '200M', noOfPartners: 2 },
  { level: 3, visitors: 22, roomCoins: 25 * B, roomCoinsLabel: '25B', totalCoins: 2.5 * B, totalCoinsLabel: '2.5B', ownerCoins: 2 * B, ownerCoinsLabel: '2B', partnerCoins: 500 * M, partnerCoinsLabel: '500M', noOfPartners: 3 },
  { level: 4, visitors: 28, roomCoins: 50 * B, roomCoinsLabel: '50B', totalCoins: 5 * B, totalCoinsLabel: '5B', ownerCoins: 4 * B, ownerCoinsLabel: '4B', partnerCoins: 1 * B, partnerCoinsLabel: '1B', noOfPartners: 3 },
  { level: 5, visitors: 34, roomCoins: 100 * B, roomCoinsLabel: '100B', totalCoins: 10 * B, totalCoinsLabel: '10B', ownerCoins: 8 * B, ownerCoinsLabel: '8B', partnerCoins: 2 * B, partnerCoinsLabel: '2B', noOfPartners: 4 },
  { level: 6, visitors: 40, roomCoins: 200 * B, roomCoinsLabel: '200B', totalCoins: 20 * B, totalCoinsLabel: '20B', ownerCoins: 16 * B, ownerCoinsLabel: '16B', partnerCoins: 4 * B, partnerCoinsLabel: '4B', noOfPartners: 4 },
  { level: 7, visitors: 46, roomCoins: 350 * B, roomCoinsLabel: '350B', totalCoins: 35 * B, totalCoinsLabel: '35B', ownerCoins: 28 * B, ownerCoinsLabel: '28B', partnerCoins: 7 * B, partnerCoinsLabel: '7B', noOfPartners: 5 },
  { level: 8, visitors: 52, roomCoins: 500 * B, roomCoinsLabel: '500B', totalCoins: 50 * B, totalCoinsLabel: '50B', ownerCoins: 40 * B, ownerCoinsLabel: '40B', partnerCoins: 10 * B, partnerCoinsLabel: '10B', noOfPartners: 5 },
  { level: 9, visitors: 58, roomCoins: 750 * B, roomCoinsLabel: '750B', totalCoins: 75 * B, totalCoinsLabel: '75B', ownerCoins: 60 * B, ownerCoinsLabel: '60B', partnerCoins: 15 * B, partnerCoinsLabel: '15B', noOfPartners: 5 },
  { level: 10, visitors: 64, roomCoins: 1 * T, roomCoinsLabel: '1T', totalCoins: 100 * B, totalCoinsLabel: '100B', ownerCoins: 80 * B, ownerCoinsLabel: '80B', partnerCoins: 20 * B, partnerCoinsLabel: '20B', noOfPartners: 5 },
  { level: 11, visitors: 70, roomCoins: 1.5 * T, roomCoinsLabel: '1.5T', totalCoins: 150 * B, totalCoinsLabel: '150B', ownerCoins: 120 * B, ownerCoinsLabel: '120B', partnerCoins: 30 * B, partnerCoinsLabel: '30B', noOfPartners: 6 },
  { level: 12, visitors: 76, roomCoins: 2 * T, roomCoinsLabel: '2T', totalCoins: 200 * B, totalCoinsLabel: '200B', ownerCoins: 160 * B, ownerCoinsLabel: '160B', partnerCoins: 30 * B, partnerCoinsLabel: '30B', noOfPartners: 6 },
  { level: 13, visitors: 82, roomCoins: 3 * T, roomCoinsLabel: '3T', totalCoins: 300 * B, totalCoinsLabel: '300B', ownerCoins: 240 * B, ownerCoinsLabel: '240B', partnerCoins: 60 * B, partnerCoinsLabel: '60B', noOfPartners: 6 },
  { level: 14, visitors: 88, roomCoins: 4 * T, roomCoinsLabel: '4T', totalCoins: 400 * B, totalCoinsLabel: '400B', ownerCoins: 320 * B, ownerCoinsLabel: '320B', partnerCoins: 80 * B, partnerCoinsLabel: '80B', noOfPartners: 7 },
  { level: 15, visitors: 94, roomCoins: 5.5 * T, roomCoinsLabel: '5.5T', totalCoins: 550 * B, totalCoinsLabel: '550B', ownerCoins: 440 * B, ownerCoinsLabel: '440B', partnerCoins: 110 * B, partnerCoinsLabel: '110B', noOfPartners: 7 },
  { level: 16, visitors: 100, roomCoins: 7 * T, roomCoinsLabel: '7T', totalCoins: 700 * B, totalCoinsLabel: '700B', ownerCoins: 560 * B, ownerCoinsLabel: '560B', partnerCoins: 140 * B, partnerCoinsLabel: '140B', noOfPartners: 8 },
  { level: 17, visitors: 108, roomCoins: 8.5 * T, roomCoinsLabel: '8.5T', totalCoins: 850 * B, totalCoinsLabel: '850B', ownerCoins: 680 * B, ownerCoinsLabel: '680B', partnerCoins: 170 * B, partnerCoinsLabel: '170B', noOfPartners: 8 },
  { level: 18, visitors: 120, roomCoins: 10 * T, roomCoinsLabel: '10T', totalCoins: 1 * T, totalCoinsLabel: '1T', ownerCoins: 800 * B, ownerCoinsLabel: '800B', partnerCoins: 200 * B, partnerCoinsLabel: '200B', noOfPartners: 9 },
  { level: 19, visitors: 130, roomCoins: 25 * T, roomCoinsLabel: '25T', totalCoins: 2.5 * T, totalCoinsLabel: '2.5T', ownerCoins: 2 * T, ownerCoinsLabel: '2T', partnerCoins: 500 * B, partnerCoinsLabel: '500B', noOfPartners: 10 },
  { level: 20, visitors: 150, roomCoins: 50 * T, roomCoinsLabel: '50T', totalCoins: 5 * T, totalCoinsLabel: '5T', ownerCoins: 4 * T, ownerCoinsLabel: '4T', partnerCoins: 1 * T, partnerCoinsLabel: '1T', noOfPartners: 11 },
  { level: 21, visitors: 180, roomCoins: 100 * T, roomCoinsLabel: '100T', totalCoins: 10 * T, totalCoinsLabel: '10T', ownerCoins: 8 * T, ownerCoinsLabel: '8T', partnerCoins: 2 * T, partnerCoinsLabel: '2T', noOfPartners: 13 },
  { level: 22, visitors: 210, roomCoins: 150 * T, roomCoinsLabel: '150T', totalCoins: 15 * T, totalCoinsLabel: '15T', ownerCoins: 12 * T, ownerCoinsLabel: '12T', partnerCoins: 3 * T, partnerCoinsLabel: '3T', noOfPartners: 15 },
  { level: 23, visitors: 240, roomCoins: 200 * T, roomCoinsLabel: '200T', totalCoins: 20 * T, totalCoinsLabel: '20T', ownerCoins: 16 * T, ownerCoinsLabel: '16T', partnerCoins: 4 * T, partnerCoinsLabel: '4T', noOfPartners: 16 },
  { level: 24, visitors: 270, roomCoins: 250 * T, roomCoinsLabel: '250T', totalCoins: 25 * T, totalCoinsLabel: '25T', ownerCoins: 20 * T, ownerCoinsLabel: '20T', partnerCoins: 5 * T, partnerCoinsLabel: '5T', noOfPartners: 18 },
  { level: 25, visitors: 300, roomCoins: 300 * T, roomCoinsLabel: '300T', totalCoins: 30 * T, totalCoinsLabel: '30T', ownerCoins: 24 * T, ownerCoinsLabel: '24T', partnerCoins: 6 * T, partnerCoinsLabel: '6T', noOfPartners: 20 },
  { level: 26, visitors: 380, roomCoins: 500 * T, roomCoinsLabel: '500T', totalCoins: 50 * T, totalCoinsLabel: '50T', ownerCoins: 40 * T, ownerCoinsLabel: '40T', partnerCoins: 10 * T, partnerCoinsLabel: '10T', noOfPartners: 27 },
];

export const ROOM_SUPPORT_RULES: string[] = [
  'Weekly Room Visitors and Weekly Room Coins are counted from Monday 00:00 to Sunday 23:59 (UTC +5:30).',
  'Reaching the Room Level requires meeting both the Room Visitors and Room Coins targets simultaneously.',
  'Room Owners must fill in Room Partner information from Tuesday 00:00 to Sunday 24:00 (UTC +5:30); otherwise, the reward will be expired.',
  'Rewards will be sent every Monday.',
  'Each user can only receive 1 reward per week. The reward will be sent based on the highest target reached by the user, whether it is as an Owner or a Partner.',
  'Cheating and violations are prohibited. Once discovered, all rewards will be cancelled.',
  'This activity has nothing to do with Google or Apple Inc., all rights reserved by SMIXE.',
];

export interface RoomSupportWeekStats {
  weekKey: string;
  visitorIds: string[];
  roomCoins: number;
  settled?: boolean;
}

export interface RoomSupportRoomState {
  roomId: string;
  thisWeek: RoomSupportWeekStats;
  lastWeek: RoomSupportWeekStats;
  partners: string[];
}

export type RoomSupportStore = Record<string, RoomSupportRoomState>;

const UTC_530_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;

function formatUtcDateKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getUtc530WeekInfo(nowMs = Date.now()) {
  const shiftedMs = nowMs + UTC_530_OFFSET_MS;
  const shifted = new Date(shiftedMs);
  const dayOfWeek = shifted.getUTCDay(); // 0=Sun, 1=Mon, ... 6=Sat
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const midnightShiftedMs = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
    0,
    0,
    0,
    0
  );
  const currentMondayMs = midnightShiftedMs - daysSinceMonday * DAY_MS;
  const nextMondayMs = currentMondayMs + WEEK_MS;
  const prevMondayMs = currentMondayMs - WEEK_MS;

  const msUntilNextMonday = Math.max(0, nextMondayMs - shiftedMs);
  // Sunday 24:00 (UTC+5:30) is Monday 00:00; keep partner countdown slightly before send time if > 22s left
  const msUntilPartnerDeadline = Math.max(0, msUntilNextMonday - 22_000);

  return {
    currentWeekKey: formatUtcDateKey(currentMondayMs),
    previousWeekKey: formatUtcDateKey(prevMondayMs),
    isPartnerFillWindowOpen: dayOfWeek !== 1, // Tuesday 00:00 to Sunday 24:00 (UTC+5:30)
    msUntilNextMonday,
    msUntilPartnerDeadline,
    rewardSendTimeText: formatSupportCountdown(msUntilNextMonday),
    partnerCountdownText: formatSupportCountdown(msUntilPartnerDeadline),
  };
}

export function formatSupportCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${days}Day ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function getReachedRoomSupportLevel(
  visitors: number,
  roomCoins: number
): RoomSupportLevelConfig | null {
  let reached: RoomSupportLevelConfig | null = null;
  for (const lvl of ROOM_SUPPORT_LEVELS) {
    if (visitors >= lvl.visitors && roomCoins >= lvl.roomCoins) {
      reached = lvl;
    } else {
      break;
    }
  }
  return reached;
}

export function formatCompactSupportCoins(amount: number): string {
  if (!amount || amount <= 0) return '0';
  if (amount >= T) {
    const val = amount / T;
    return `${Number.isInteger(val) ? val : Number(val.toFixed(2))}T`;
  }
  if (amount >= B) {
    const val = amount / B;
    return `${Number.isInteger(val) ? val : Number(val.toFixed(2))}B`;
  }
  if (amount >= M) {
    const val = amount / M;
    return `${Number.isInteger(val) ? val : Number(val.toFixed(2))}M`;
  }
  if (amount >= 1_000) {
    const val = amount / 1_000;
    return `${Number.isInteger(val) ? val : Number(val.toFixed(1))}K`;
  }
  return amount.toLocaleString();
}

export function createEmptyRoomSupportState(
  roomId: string,
  nowMs = Date.now()
): RoomSupportRoomState {
  const { currentWeekKey, previousWeekKey } = getUtc530WeekInfo(nowMs);
  return {
    roomId,
    thisWeek: { weekKey: currentWeekKey, visitorIds: [], roomCoins: 0, settled: false },
    lastWeek: { weekKey: previousWeekKey, visitorIds: [], roomCoins: 0, settled: true },
    partners: [],
  };
}

export function normalizeRoomSupportRoomState(
  roomId: string,
  raw: RoomSupportRoomState | undefined,
  nowMs = Date.now()
): RoomSupportRoomState {
  const { currentWeekKey, previousWeekKey } = getUtc530WeekInfo(nowMs);
  if (!raw) {
    return createEmptyRoomSupportState(roomId, nowMs);
  }
  if (raw.thisWeek.weekKey === currentWeekKey) {
    return raw;
  }
  // Week rolled over in UTC+5:30
  if (raw.thisWeek.weekKey === previousWeekKey) {
    return {
      roomId,
      thisWeek: { weekKey: currentWeekKey, visitorIds: [], roomCoins: 0, settled: false },
      lastWeek: { ...raw.thisWeek, settled: Boolean(raw.thisWeek.settled) },
      partners: raw.partners ?? [],
    };
  }
  // More than 1 week elapsed
  return createEmptyRoomSupportState(roomId, nowMs);
}
