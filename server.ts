import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import crypto from 'crypto';
import agoraTokenPkg from 'agora-token';
import { PoolState, processLuckyGift } from './src/server/luckyGiftEngine';

const { RtcTokenBuilder, RtcRole } = agoraTokenPkg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_AGORA_APP_ID = '377437daf7394036a9db6ec93f10999b';

interface ServerRoomSeat {
  seatNumber: number;
  occupant: string | null;
  occupantId: string | null;
  occupantAvatar: string | null;
  agoraUid: number | null;
  isHost?: boolean;
  isLocked: boolean;
  isMuted: boolean;
}

interface ServerParticipant {
  userId: string;
  userName: string;
  avatar: string;
  agoraUid: number;
}

interface ServerChatEntry {
  id: string;
  sender: string;
  text?: string;
  imageUrl?: string;
  svipEmoji?: string;
  catSticker?: string;
  isSystem?: boolean;
  isEntry?: boolean;
  isGiftLine?: boolean;
  time: string;
}

interface ServerRoomState {
  roomId: string;
  seats: ServerRoomSeat[];
  allMicsLocked: boolean;
  participants: Map<string, ServerParticipant>;
  chatHistory: ServerChatEntry[];
  seenEventIds: Set<string>;
}

interface ClientMeta {
  roomId: string | null;
  userId: string | null;
  userName: string | null;
  agoraUid: number | null;
}

const rooms = new Map<string, ServerRoomState>();
const socketMeta = new Map<WebSocket, ClientMeta>();

const OFFICIAL_MASCOT_IMAGE = '/assets/aistudio/IMG-20261216-WA0041_bab4ceeb.jpg';
const MAX_ACCOUNTS_PER_DEVICE = 3;
const deviceAccounts = new Map<string, Set<string>>();
const bannedDevices = new Set<string>();
const identityRegistry = new Map<string, string>();
const otpStore = new Map<string, { code: string; expiresAt: number }>();

// Server-authoritative Lucky Gift Pool state (never trusted from client)
let luckyPoolState: PoolState = {
  luckyPoolBalance: 3_051_830_000,
  jackpotReserveBalance: 128_500_000,
};
let totalPlatformRevenueCoins = 0;
let totalHostDiamondsDistributed = 0;

// Server-authoritative Super Lion timer & round state
const SUPER_LION_DURATION_MS = 20_000;
const SUPER_LION_SETTLE_MS = 6_500;
const SUPER_LION_VALID_CHOICES = new Set([
  'broccoli',
  'chicken',
  'fish',
  'chicken-leg',
  'hot-dog',
  'corn',
  'strawberry',
  'eggplant',
]);

interface ServerSuperLionState {
  roundNumber: number;
  durationSeconds: number;
  startAt: number;
  endAt: number;
  settleUntil: number;
  status: 'betting' | 'settling';
  seenBetKeys: Set<string>;
}

const superLionState: ServerSuperLionState = {
  roundNumber: 805,
  durationSeconds: 20,
  startAt: Date.now(),
  endAt: Date.now() + SUPER_LION_DURATION_MS,
  settleUntil: Date.now() + SUPER_LION_DURATION_MS + SUPER_LION_SETTLE_MS,
  status: 'betting',
  seenBetKeys: new Set(),
};

function syncSuperLionRound(now: number = Date.now()): ServerSuperLionState {
  if (now >= superLionState.settleUntil) {
    const cycleMs = SUPER_LION_DURATION_MS + SUPER_LION_SETTLE_MS;
    const elapsedSinceStart = Math.max(0, now - superLionState.startAt);
    const cyclesPassed = Math.floor(elapsedSinceStart / cycleMs);
    const advance = Math.max(1, cyclesPassed);
    const newStart = superLionState.startAt + advance * cycleMs;
    superLionState.roundNumber += advance;
    superLionState.startAt = now - ((now - newStart) % cycleMs);
    superLionState.endAt = superLionState.startAt + SUPER_LION_DURATION_MS;
    superLionState.settleUntil = superLionState.endAt + SUPER_LION_SETTLE_MS;
    superLionState.status = now < superLionState.endAt ? 'betting' : 'settling';
    superLionState.seenBetKeys.clear();
  } else if (now >= superLionState.endAt) {
    superLionState.status = 'settling';
  } else {
    superLionState.status = 'betting';
  }
  return superLionState;
}

// Server-authoritative Real Slot 777 Engine (cryptographic RNG, exact 1M..20M bets)
const SLOT_ALLOWED_BETS = new Set([1_000_000, 5_000_000, 10_000_000, 15_000_000, 20_000_000]);
type SlotSymbolId = '7' | 'BAR' | 'CHERRY' | 'STAR' | 'BELL' | 'LEMON' | 'DIAMOND';
type SlotBonusId = '1X' | '2X' | '3X' | '5X' | 'RESPIN';

const SLOT_SYMBOL_WEIGHTS: { id: SlotSymbolId; weight: number }[] = [
  { id: '7', weight: 6 },
  { id: 'BAR', weight: 10 },
  { id: 'CHERRY', weight: 14 },
  { id: 'STAR', weight: 16 },
  { id: 'BELL', weight: 17 },
  { id: 'LEMON', weight: 18 },
  { id: 'DIAMOND', weight: 19 },
];

const SLOT_BONUS_WEIGHTS: { id: SlotBonusId; mult: number; weight: number }[] = [
  { id: '1X', mult: 1, weight: 58 },
  { id: '2X', mult: 2, weight: 22 },
  { id: '3X', mult: 3, weight: 10 },
  { id: '5X', mult: 5, weight: 4 },
  { id: 'RESPIN', mult: 1, weight: 6 },
];

function pickWeightedSlotSymbol(): SlotSymbolId {
  const total = SLOT_SYMBOL_WEIGHTS.reduce((s, x) => s + x.weight, 0);
  let r = crypto.randomInt(0, total);
  for (const item of SLOT_SYMBOL_WEIGHTS) {
    if (r < item.weight) return item.id;
    r -= item.weight;
  }
  return 'DIAMOND';
}

function pickWeightedSlotBonus(): { id: SlotBonusId; mult: number } {
  const total = SLOT_BONUS_WEIGHTS.reduce((s, x) => s + x.weight, 0);
  let r = crypto.randomInt(0, total);
  for (const item of SLOT_BONUS_WEIGHTS) {
    if (r < item.weight) return { id: item.id, mult: item.mult };
    r -= item.weight;
  }
  return { id: '1X', mult: 1 };
}

function calculateSlotBaseMultiplier(a: SlotSymbolId, b: SlotSymbolId, c: SlotSymbolId): number {
  if (a === '7' && b === '7' && c === '7') return 50;
  if (a === 'BAR' && b === 'BAR' && c === 'BAR') return 25;
  if (a === 'CHERRY' && b === 'CHERRY' && c === 'CHERRY') return 15;
  if (a === 'STAR' && b === 'STAR' && c === 'STAR') return 8;
  if (a === 'BELL' && b === 'BELL' && c === 'BELL') return 6;
  if (a === 'LEMON' && b === 'LEMON' && c === 'LEMON') return 5;
  if (a === 'DIAMOND' && b === 'DIAMOND' && c === 'DIAMOND') return 4;
  if (a === b || b === c || a === c) return 2;
  if (a === '7' || b === '7' || c === '7') return 1;
  return 0;
}

interface SlotSpinHistoryItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  bet: number;
  reels: [SlotSymbolId, SlotSymbolId, SlotSymbolId];
  bonus: SlotBonusId;
  baseMultiplier: number;
  totalMultiplier: number;
  winAmount: number;
  isSuperWin: boolean;
  timestampMs: number;
}

const slotHistory: SlotSpinHistoryItem[] = [];
const slotSeenKeys = new Map<string, SlotSpinHistoryItem>();

function generateUniqueAccountId(): string {
  const existingIds = new Set<string>(['1063', '10000', '2048', ...identityRegistry.values()]);
  for (let i = 0; i < 30; i += 1) {
    const candidate = String(crypto.randomInt(100000, 999999));
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return String(Date.now()).slice(-7);
}

function getSyncedDeviceSet(deviceId: string, knownIdsInput: unknown): Set<string> {
  let set = deviceAccounts.get(deviceId);
  if (!set) {
    set = new Set<string>();
    deviceAccounts.set(deviceId, set);
  }
  if (Array.isArray(knownIdsInput)) {
    for (const rawId of knownIdsInput) {
      const clean = sanitizeText(rawId, 32).replace(/[^a-zA-Z0-9_-]/g, '');
      if (clean && (set.has(clean) || set.size < MAX_ACCOUNTS_PER_DEVICE)) {
        set.add(clean);
      }
    }
  }
  return set;
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeImageUrl(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > 350_000) return undefined;
  if (
    trimmed.startsWith('/src/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return undefined;
}

function sanitizeChannelName(val: unknown): string {
  if (typeof val !== 'string') return '';
  const cleaned = val.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned.slice(0, 64);
}

export function toNumericAgoraUid(rawUid: unknown): number {
  if (typeof rawUid === 'number' && Number.isInteger(rawUid) && rawUid > 0 && rawUid < 2_147_483_647) {
    return rawUid;
  }
  const str = String(rawUid ?? '').trim();
  if (/^\d+$/.test(str)) {
    const parsed = Number(str);
    if (Number.isSafeInteger(parsed) && parsed > 0 && parsed < 2_147_483_647) {
      return parsed;
    }
  }
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (Math.abs(hash) % 2_000_000_000) + 1;
}

function createInitialSeats(): ServerRoomSeat[] {
  const list: ServerRoomSeat[] = [
    {
      seatNumber: 0,
      occupant: null,
      occupantId: null,
      occupantAvatar: null,
      agoraUid: null,
      isHost: true,
      isLocked: false,
      isMuted: false,
    },
  ];
  for (let i = 1; i <= 17; i += 1) {
    list.push({
      seatNumber: i,
      occupant: null,
      occupantId: null,
      occupantAvatar: null,
      agoraUid: null,
      isLocked: i === 3,
      isMuted: false,
    });
  }
  return list;
}

function getOrCreateRoom(roomId: string): ServerRoomState {
  const cleanRoomId = sanitizeChannelName(roomId) || '1063';
  let state = rooms.get(cleanRoomId);
  if (!state) {
    state = {
      roomId: cleanRoomId,
      seats: createInitialSeats(),
      allMicsLocked: false,
      participants: new Map(),
      chatHistory: [],
      seenEventIds: new Set(),
    };
    rooms.set(cleanRoomId, state);
  }
  return state;
}

function markEventSeen(room: ServerRoomState, eventId: string): boolean {
  if (!eventId) return false;
  if (room.seenEventIds.has(eventId)) return true;
  room.seenEventIds.add(eventId);
  if (room.seenEventIds.size > 250) {
    const first = room.seenEventIds.values().next().value;
    if (first) room.seenEventIds.delete(first);
  }
  return false;
}

function broadcastToRoom(roomId: string, payload: Record<string, unknown>) {
  const serialized = JSON.stringify(payload);
  for (const [client, meta] of socketMeta.entries()) {
    if (meta.roomId === roomId && client.readyState === WebSocket.OPEN) {
      client.send(serialized);
    }
  }
}

function serializeRoomState(room: ServerRoomState) {
  return {
    type: 'room:state',
    roomId: room.roomId,
    seats: room.seats,
    allMicsLocked: room.allMicsLocked,
    onlineCount: room.participants.size,
    participants: Array.from(room.participants.values()),
    chatHistory: room.chatHistory,
  };
}

function removeClientFromCurrentRoom(ws: WebSocket) {
  const meta = socketMeta.get(ws);
  if (!meta || !meta.roomId || !meta.userId) return;

  const prevRoomId = meta.roomId;
  const prevUserId = meta.userId;
  meta.roomId = null;

  const room = rooms.get(prevRoomId);
  if (!room) return;

  let hasOtherSocketInSameRoom = false;
  for (const [otherClient, otherMeta] of socketMeta.entries()) {
    if (
      otherClient !== ws &&
      otherClient.readyState === WebSocket.OPEN &&
      otherMeta.roomId === prevRoomId &&
      otherMeta.userId === prevUserId
    ) {
      hasOtherSocketInSameRoom = true;
      break;
    }
  }

  if (!hasOtherSocketInSameRoom) {
    room.participants.delete(prevUserId);
    let seatsChanged = false;
    room.seats = room.seats.map((seat) => {
      if (seat.occupantId === prevUserId) {
        seatsChanged = true;
        return {
          ...seat,
          occupant: null,
          occupantId: null,
          occupantAvatar: null,
          agoraUid: null,
          isMuted: false,
        };
      }
      return seat;
    });
    if (seatsChanged || room.participants.size >= 0) {
      broadcastToRoom(prevRoomId, serializeRoomState(room));
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    const certConfigured = Boolean(process.env.AGORA_APP_CERTIFICATE?.trim());
    res.json({ ok: true, agoraCertConfigured: certConfigured });
  });

  app.get('/api/lucky-gift/pool', (_req, res) => {
    res.json({
      ok: true,
      luckyPoolBalance: luckyPoolState.luckyPoolBalance,
      jackpotReserveBalance: luckyPoolState.jackpotReserveBalance,
    });
  });

  app.post('/api/lucky-gift/draw', (req, res) => {
    const rawGiftPrice = Number(req.body?.giftPrice);
    if (
      !Number.isFinite(rawGiftPrice) ||
      rawGiftPrice <= 0 ||
      rawGiftPrice > 100_000_000_000
    ) {
      res.status(400).json({
        ok: false,
        error: 'Invalid giftPrice. Must be a positive number.',
      });
      return;
    }

    const result = processLuckyGift({
      giftPrice: Math.floor(rawGiftPrice),
      poolState: luckyPoolState,
    });

    luckyPoolState = result.nextPoolState;
    totalPlatformRevenueCoins += result.platformRevenueCoins;
    totalHostDiamondsDistributed += result.hostDiamonds;

    res.json({
      ok: true,
      ...result,
    });
  });

  app.get('/api/super-lion/state', (_req, res) => {
    const now = Date.now();
    const state = syncSuperLionRound(now);
    res.json({
      ok: true,
      serverNow: now,
      roundNumber: state.roundNumber,
      durationSeconds: state.durationSeconds,
      startAt: state.startAt,
      endAt: state.endAt,
      settleUntil: state.settleUntil,
      status: state.status,
    });
  });

  app.post('/api/super-lion/bet', (req, res) => {
    const now = Date.now();
    const state = syncSuperLionRound(now);
    const choice = sanitizeText(req.body?.choice, 24);
    const amount = Number(req.body?.amount);
    const idempotencyKey = sanitizeText(req.body?.idempotencyKey, 80);
    const requestedRound = Number(req.body?.roundNumber);

    if (!SUPER_LION_VALID_CHOICES.has(choice)) {
      res.status(400).json({ ok: false, code: 'INVALID_CHOICE', error: 'Invalid food house.' });
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100_000_000_000) {
      res.status(400).json({ ok: false, code: 'INVALID_AMOUNT', error: 'Invalid bet amount.' });
      return;
    }
    if (
      state.status !== 'betting' ||
      now >= state.endAt ||
      (Number.isFinite(requestedRound) && requestedRound !== state.roundNumber)
    ) {
      res.status(409).json({
        ok: false,
        code: 'ROUND_CLOSED',
        error: 'Betting time ended for this round.',
        serverNow: now,
        roundNumber: state.roundNumber,
        startAt: state.startAt,
        endAt: state.endAt,
        status: state.status,
      });
      return;
    }
    if (idempotencyKey && state.seenBetKeys.has(idempotencyKey)) {
      res.json({
        ok: true,
        duplicate: true,
        serverNow: now,
        roundNumber: state.roundNumber,
        endAt: state.endAt,
      });
      return;
    }
    if (idempotencyKey) {
      if (state.seenBetKeys.size > 5000) {
        const first = state.seenBetKeys.values().next().value;
        if (first) state.seenBetKeys.delete(first);
      }
      state.seenBetKeys.add(idempotencyKey);
    }

    res.json({
      ok: true,
      accepted: true,
      serverNow: now,
      roundNumber: state.roundNumber,
      startAt: state.startAt,
      endAt: state.endAt,
      choice,
      amount: Math.floor(amount),
    });
  });

  app.get('/api/slot/history', (_req, res) => {
    const bigWins = [...slotHistory]
      .filter((h) => h.winAmount > 0)
      .sort((a, b) => b.winAmount - a.winAmount)
      .slice(0, 20);
    res.json({
      ok: true,
      recent: slotHistory.slice(0, 20),
      ranking: bigWins,
    });
  });

  app.post('/api/slot/spin', (req, res) => {
    const rawBet = Number(req.body?.bet);
    const bet = Math.floor(rawBet);
    if (!Number.isFinite(rawBet) || !SLOT_ALLOWED_BETS.has(bet)) {
      res.status(400).json({
        ok: false,
        error: 'Invalid bet. Choose 1M, 5M, 10M, 15M, or 20M.',
      });
      return;
    }

    const spinKey = sanitizeText(req.body?.spinKey, 80);
    if (spinKey && slotSeenKeys.has(spinKey)) {
      const existing = slotSeenKeys.get(spinKey)!;
      res.json({ ok: true, duplicate: true, spin: existing });
      return;
    }

    const userId = sanitizeText(req.body?.userId, 48) || 'guest';
    const userName = sanitizeText(req.body?.userName, 48) || 'Player';
    const userAvatar = sanitizeImageUrl(req.body?.userAvatar) || OFFICIAL_MASCOT_IMAGE;
    const isRespin = Boolean(req.body?.isRespin);

    const mid1 = pickWeightedSlotSymbol();
    const mid2 = pickWeightedSlotSymbol();
    const mid3 = pickWeightedSlotSymbol();
    const bonusPick = pickWeightedSlotBonus();
    const baseMultiplier = calculateSlotBaseMultiplier(mid1, mid2, mid3);
    const effectiveBonus = isRespin && bonusPick.id === 'RESPIN' ? { id: '2X' as SlotBonusId, mult: 2 } : bonusPick;
    const totalMultiplier = baseMultiplier > 0 ? baseMultiplier * effectiveBonus.mult : 0;
    const winAmount = totalMultiplier > 0 ? bet * totalMultiplier : 0;
    const isSuperWin = totalMultiplier >= 25;

    const record: SlotSpinHistoryItem = {
      id: `slot-${Date.now()}-${crypto.randomInt(1000, 9999)}`,
      userId,
      userName,
      userAvatar,
      bet: isRespin ? 0 : bet,
      reels: [mid1, mid2, mid3],
      bonus: effectiveBonus.id,
      baseMultiplier,
      totalMultiplier,
      winAmount,
      isSuperWin,
      timestampMs: Date.now(),
    };

    slotHistory.unshift(record);
    if (slotHistory.length > 100) slotHistory.length = 100;
    if (spinKey) {
      if (slotSeenKeys.size > 2000) {
        const firstKey = slotSeenKeys.keys().next().value;
        if (firstKey) slotSeenKeys.delete(firstKey);
      }
      slotSeenKeys.set(spinKey, record);
    }

    res.json({ ok: true, spin: record });
  });

  app.post('/api/auth/send-otp', (req, res) => {
    const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.replace(/[\s()-]/g, '') : '';
    if (!/^\+\d{7,15}$/.test(rawPhone)) {
      res.status(400).json({
        ok: false,
        error: 'Please enter a valid phone number with country code.',
      });
      return;
    }
    const code = String(crypto.randomInt(1000, 10000));
    otpStore.set(rawPhone, {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });
    res.json({ ok: true, previewCode: code });
  });

  app.post('/api/auth/login', (req, res) => {
    const deviceId = sanitizeText(req.body?.deviceId, 64).replace(/[^a-zA-Z0-9_-]/g, '');
    if (deviceId.length < 6) {
      res.status(400).json({ ok: false, error: 'Invalid device identifier.' });
      return;
    }
    if (bannedDevices.has(deviceId)) {
      res.status(403).json({
        ok: false,
        code: 'DEVICE_BANNED',
        error: 'Device banned due to fake TXID / anti-cheat violation.',
      });
      return;
    }

    const method = req.body?.method === 'phone' ? 'phone' : req.body?.method === 'gmail' ? 'gmail' : '';
    if (!method) {
      res.status(400).json({ ok: false, error: 'Unsupported login method. Use Gmail or phone number.' });
      return;
    }

    let identityKey = '';
    if (method === 'gmail') {
      const email = sanitizeText(req.body?.identifier, 120).toLowerCase();
      if (!/^[a-z0-9._%+-]+@(gmail|googlemail)\.com$/i.test(email)) {
        res.status(400).json({ ok: false, error: 'Please enter a valid @gmail.com address.' });
        return;
      }
      identityKey = `gmail:${email}`;
    } else {
      const phone = typeof req.body?.identifier === 'string' ? req.body.identifier.replace(/[\s()-]/g, '') : '';
      if (!/^\+\d{7,15}$/.test(phone)) {
        res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' });
        return;
      }
      const otpInput = sanitizeText(req.body?.otp, 10);
      const pending = otpStore.get(phone);
      if (!pending || pending.expiresAt < Date.now()) {
        otpStore.delete(phone);
        res.status(400).json({ ok: false, error: 'Verification code expired or not requested. Tap Send OTP first.' });
        return;
      }
      if (pending.code !== otpInput) {
        res.status(400).json({ ok: false, error: 'Incorrect OTP verification code.' });
        return;
      }
      otpStore.delete(phone);
      identityKey = `phone:${phone}`;
    }

    const existingAccountId = sanitizeText(req.body?.existingAccountId, 32).replace(/[^a-zA-Z0-9_-]/g, '');
    const targetAccountId =
      existingAccountId || identityRegistry.get(identityKey) || generateUniqueAccountId();

    const deviceSet = getSyncedDeviceSet(deviceId, req.body?.knownDeviceAccountIds);
    if (!deviceSet.has(targetAccountId) && deviceSet.size >= MAX_ACCOUNTS_PER_DEVICE) {
      res.status(403).json({
        ok: false,
        code: 'DEVICE_LIMIT_REACHED',
        usedCount: deviceSet.size,
        maxAccounts: MAX_ACCOUNTS_PER_DEVICE,
        error: 'Limit reached: You cannot log in with more than 3 accounts from one phone.',
      });
      return;
    }

    deviceSet.add(targetAccountId);
    identityRegistry.set(identityKey, targetAccountId);
    res.json({
      ok: true,
      accountId: targetAccountId,
      usedCount: deviceSet.size,
      maxAccounts: MAX_ACCOUNTS_PER_DEVICE,
    });
  });

  app.post('/api/auth/check-switch', (req, res) => {
    const deviceId = sanitizeText(req.body?.deviceId, 64).replace(/[^a-zA-Z0-9_-]/g, '');
    const targetAccountId = sanitizeText(req.body?.targetAccountId, 32).replace(/[^a-zA-Z0-9_-]/g, '');
    if (deviceId.length < 6 || !targetAccountId) {
      res.status(400).json({ ok: false, error: 'Invalid switch request.' });
      return;
    }
    if (bannedDevices.has(deviceId)) {
      res.status(403).json({
        ok: false,
        code: 'DEVICE_BANNED',
        error: 'Device banned due to fake TXID / anti-cheat violation.',
      });
      return;
    }
    const deviceSet = getSyncedDeviceSet(deviceId, req.body?.knownDeviceAccountIds);
    if (!deviceSet.has(targetAccountId) && deviceSet.size >= MAX_ACCOUNTS_PER_DEVICE) {
      res.status(403).json({
        ok: false,
        code: 'DEVICE_LIMIT_REACHED',
        usedCount: deviceSet.size,
        maxAccounts: MAX_ACCOUNTS_PER_DEVICE,
        error: 'Limit reached: You cannot log in with more than 3 accounts from one phone.',
      });
      return;
    }
    deviceSet.add(targetAccountId);
    res.json({
      ok: true,
      usedCount: deviceSet.size,
      maxAccounts: MAX_ACCOUNTS_PER_DEVICE,
    });
  });

  app.post('/api/auth/ban-device', (req, res) => {
    const deviceId = sanitizeText(req.body?.deviceId, 64).replace(/[^a-zA-Z0-9_-]/g, '');
    if (deviceId.length < 6) {
      res.status(400).json({ ok: false, error: 'Invalid device identifier.' });
      return;
    }
    bannedDevices.add(deviceId);
    res.json({ ok: true, banned: true });
  });

  app.post('/api/agora/token', (req, res) => {
    const channelName = sanitizeChannelName(req.body?.channelName);
    if (!channelName) {
      res.status(400).json({ error: 'Invalid channelName' });
      return;
    }

    const numericUid = toNumericAgoraUid(req.body?.uid);
    const roleInput = req.body?.role === 'subscriber' ? 'subscriber' : 'publisher';
    const agoraRole = roleInput === 'subscriber' ? RtcRole.SUBSCRIBER : RtcRole.PUBLISHER;

    const appId = process.env.AGORA_APP_ID?.trim() || PUBLIC_AGORA_APP_ID;
    const appCertificate = process.env.AGORA_APP_CERTIFICATE?.trim() || '';

    if (!appCertificate) {
      res.json({
        appId,
        channelName,
        uid: numericUid,
        token: null,
        mode: 'no_cert',
        needsCertificateSecret: true,
      });
      return;
    }

    const tokenExpireSeconds = 3600;
    const privilegeExpireSeconds = 3600;
    const token = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      numericUid,
      agoraRole,
      tokenExpireSeconds,
      privilegeExpireSeconds
    );

    res.json({
      appId,
      channelName,
      uid: numericUid,
      token,
      mode: 'token',
      needsCertificateSecret: false,
    });
  });

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/ws',
    maxPayload: 512 * 1024,
  });

  wss.on('connection', (ws) => {
    socketMeta.set(ws, { roomId: null, userId: null, userName: null, agoraUid: null });

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString()) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = typeof msg.type === 'string' ? msg.type : '';
      if (type === 'room:ping') {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'room:pong' }));
        }
        return;
      }

      if (type === 'room:join') {
        const roomId = sanitizeChannelName(msg.roomId) || '1063';
        const userId = sanitizeText(msg.userId, 48) || `guest_${Date.now()}`;
        const userName = sanitizeText(msg.userName, 48) || `User_${userId}`;
        const avatar = sanitizeImageUrl(msg.avatar) || OFFICIAL_MASCOT_IMAGE;
        const agoraUid = toNumericAgoraUid(msg.agoraUid ?? userId);
        const stealth = Boolean(msg.stealth);

        const prevMeta = socketMeta.get(ws);
        if (prevMeta?.roomId && prevMeta.roomId !== roomId) {
          removeClientFromCurrentRoom(ws);
        }

        socketMeta.set(ws, { roomId, userId, userName, agoraUid });
        const room = getOrCreateRoom(roomId);
        const alreadyPresent = room.participants.has(userId);
        room.participants.set(userId, { userId, userName, avatar, agoraUid });

        if (!alreadyPresent && !stealth) {
          const entry: ServerChatEntry = {
            id: `rc-join-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            sender: userName,
            text: 'enters the room',
            isEntry: true,
            isSystem: true,
            time: 'الآن',
          };
          room.chatHistory = [...room.chatHistory.slice(-39), entry];
          broadcastToRoom(roomId, {
            type: 'room:chat_broadcast',
            roomId,
            eventId: entry.id,
            entry,
          });
        }

        broadcastToRoom(roomId, serializeRoomState(room));
        return;
      }

      if (type === 'room:leave') {
        removeClientFromCurrentRoom(ws);
        return;
      }

      const meta = socketMeta.get(ws);
      const activeRoomId = sanitizeChannelName(msg.roomId) || meta?.roomId || '';
      if (!activeRoomId) return;
      const room = getOrCreateRoom(activeRoomId);

      if (type === 'room:seat_action') {
        const seatNumber = Number(msg.seatNumber);
        if (!Number.isInteger(seatNumber) || seatNumber < 0 || seatNumber > 17) return;
        const action = msg.action;
        const userId = sanitizeText(msg.userId ?? meta?.userId, 48);
        const userName = sanitizeText(msg.userName ?? meta?.userName, 48) || `User_${userId}`;
        const avatar = sanitizeImageUrl(msg.avatar) || OFFICIAL_MASCOT_IMAGE;
        const agoraUid = toNumericAgoraUid(msg.agoraUid ?? meta?.agoraUid ?? userId);
        const micOn = msg.micOn !== false;

        const targetSeat = room.seats.find((s) => s.seatNumber === seatNumber);
        if (!targetSeat) return;

        if (action === 'leave') {
          room.seats = room.seats.map((s) =>
            s.seatNumber === seatNumber
              ? {
                  ...s,
                  occupant: null,
                  occupantId: null,
                  occupantAvatar: null,
                  agoraUid: null,
                  isMuted: false,
                }
              : s
          );
        } else if (action === 'toggle_lock') {
          const nextLocked = !targetSeat.isLocked;
          room.seats = room.seats.map((s) =>
            s.seatNumber === seatNumber
              ? {
                  ...s,
                  isLocked: nextLocked,
                  occupant: nextLocked ? null : s.occupant,
                  occupantId: nextLocked ? null : s.occupantId,
                  occupantAvatar: nextLocked ? null : s.occupantAvatar,
                  agoraUid: nextLocked ? null : s.agoraUid,
                }
              : s
          );
        } else if (action === 'toggle_mute') {
          room.seats = room.seats.map((s) =>
            s.seatNumber === seatNumber || (userId && s.occupantId === userId)
              ? { ...s, isMuted: !micOn }
              : s
          );
        } else if (action === 'up_mic') {
          if (targetSeat.occupantId && targetSeat.occupantId !== userId) {
            return;
          }
          room.seats = room.seats.map((s) => {
            if (s.occupantId === userId && s.seatNumber !== seatNumber) {
              return {
                ...s,
                occupant: null,
                occupantId: null,
                occupantAvatar: null,
                agoraUid: null,
                isMuted: false,
              };
            }
            if (s.seatNumber === seatNumber) {
              return {
                ...s,
                occupant: userName,
                occupantId: userId,
                occupantAvatar: avatar,
                agoraUid,
                isLocked: false,
                isMuted: !micOn,
              };
            }
            return s;
          });
        }

        broadcastToRoom(activeRoomId, serializeRoomState(room));
        return;
      }

      if (type === 'room:mic_lock_all') {
        room.allMicsLocked = Boolean(msg.locked);
        broadcastToRoom(activeRoomId, serializeRoomState(room));
        return;
      }

      if (type === 'room:chat') {
        const eventId = sanitizeText(msg.eventId, 64) || `rc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        if (markEventSeen(room, eventId)) return;

        const rawEntry = (msg.entry ?? {}) as Record<string, unknown>;
        const sender = sanitizeText(rawEntry.sender ?? meta?.userName, 48) || 'Guest';
        const text = sanitizeText(rawEntry.text, 400);
        const imageUrl = sanitizeImageUrl(rawEntry.imageUrl);
        if (!text && !imageUrl && !rawEntry.svipEmoji && !rawEntry.catSticker) return;

        const entry: ServerChatEntry = {
          id: eventId,
          sender,
          text: text || undefined,
          imageUrl,
          svipEmoji: typeof rawEntry.svipEmoji === 'string' ? rawEntry.svipEmoji.slice(0, 24) : undefined,
          catSticker: typeof rawEntry.catSticker === 'string' ? rawEntry.catSticker.slice(0, 24) : undefined,
          isSystem: Boolean(rawEntry.isSystem),
          isEntry: Boolean(rawEntry.isEntry),
          time: 'الآن',
        };

        room.chatHistory = [...room.chatHistory.slice(-39), entry];
        broadcastToRoom(activeRoomId, {
          type: 'room:chat_broadcast',
          roomId: activeRoomId,
          eventId,
          entry,
        });
        return;
      }

      if (type === 'room:gift') {
        const eventId = sanitizeText(msg.eventId, 64) || `gift-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        if (markEventSeen(room, eventId)) return;

        const giftId = sanitizeText(msg.giftId, 48);
        const giftName = sanitizeText(msg.giftName, 64) || 'Luxury Gift';
        const giftIcon = sanitizeText(msg.giftIcon, 16) || '🎁';
        const giftImage = sanitizeImageUrl(msg.giftImage);
        const giftPrice = Math.max(0, Number(msg.giftPrice) || 0);
        const quantity = Math.max(1, Math.min(9999, Math.floor(Number(msg.quantity) || 1)));
        const senderId = sanitizeText(msg.senderId ?? meta?.userId, 48);
        const senderName = sanitizeText(msg.senderName ?? meta?.userName, 48) || 'VIP';
        const senderAvatar = sanitizeImageUrl(msg.senderAvatar);
        const targetName = sanitizeText(msg.targetName, 48) || 'All';
        const targetSeatNumber =
          typeof msg.targetSeatNumber === 'number' && Number.isFinite(msg.targetSeatNumber)
            ? msg.targetSeatNumber
            : undefined;
        const vipLevel = Math.max(0, Math.min(20, Math.floor(Number(msg.vipLevel) || 0)));
        const wealthLevel = Math.max(1, Math.min(200, Math.floor(Number(msg.wealthLevel) || 1)));
        const isRebate = Boolean(msg.isRebate);
        const comboCount = Math.max(1, Math.min(9999, Math.floor(Number(msg.comboCount) || quantity)));
        const rebateGain = Math.max(0, Number(msg.rebateGain) || 0);
        const rebateMultiplier = Math.max(0, Number(msg.rebateMultiplier) || 0);
        const rebateWinCoins = Math.max(0, Number(msg.rebateWinCoins) || 0);

        const giftChatEntry: ServerChatEntry = {
          id: `rc-${eventId}`,
          sender: senderName,
          text: `to ${targetName} ${giftIcon} ${giftName} ${quantity} in total`,
          isSystem: false,
          isGiftLine: true,
          time: 'الآن',
        };
        room.chatHistory = [...room.chatHistory.slice(-39), giftChatEntry];

        broadcastToRoom(activeRoomId, {
          type: 'room:gift_broadcast',
          roomId: activeRoomId,
          eventId,
          gift: {
            id: giftId,
            name: giftName,
            icon: giftIcon,
            image: giftImage,
            price: giftPrice,
            isRebate,
          },
          quantity,
          comboCount,
          isRebate,
          rebateGain,
          rebateMultiplier,
          rebateWinCoins,
          senderId,
          senderName,
          senderAvatar,
          targetName,
          targetSeatNumber,
          vipLevel,
          wealthLevel,
          chatEntry: giftChatEntry,
        });
      }
    });

    ws.on('close', () => {
      removeClientFromCurrentRoom(ws);
      socketMeta.delete(ws);
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`SMIXE server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
