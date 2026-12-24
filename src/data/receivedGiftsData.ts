export interface ReceivedGiftRecord {
  id: string;
  name: string;
  image?: string;
  count: number;
  lastReceivedAt: number;
}

const STORAGE_KEY = 'smixe_received_gifts_v1';
export const RECEIVED_GIFTS_UPDATED_EVENT = 'smixe-received-gifts-updated';

type ReceivedGiftsStore = Record<string, Record<string, ReceivedGiftRecord>>;

function readStore(): ReceivedGiftsStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as ReceivedGiftsStore;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function writeStore(store: ReceivedGiftsStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(RECEIVED_GIFTS_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function getReceivedGifts(userId: string): ReceivedGiftRecord[] {
  const key = (userId || '').trim();
  if (!key) return [];
  const store = readStore();
  const userMap = store[key];
  if (!userMap || typeof userMap !== 'object') return [];
  return Object.values(userMap)
    .filter((g) => g && g.count > 0)
    .sort((a, b) => b.lastReceivedAt - a.lastReceivedAt);
}

export function getReceivedGiftsTotalCount(userId: string): number {
  return getReceivedGifts(userId).reduce((sum, g) => sum + g.count, 0);
}

export function recordReceivedGift(
  recipientUserId: string,
  gift: { id: string; name: string; image?: string },
  quantity: number
): void {
  const key = (recipientUserId || '').trim();
  const qty = Math.max(1, Math.floor(quantity || 1));
  if (!key || !gift.id) return;
  const store = readStore();
  const currentUserMap = { ...(store[key] ?? {}) };
  const existing = currentUserMap[gift.id];
  currentUserMap[gift.id] = {
    id: gift.id,
    name: gift.name,
    image: gift.image ?? existing?.image,
    count: (existing?.count ?? 0) + qty,
    lastReceivedAt: Date.now(),
  };
  store[key] = currentUserMap;
  writeStore(store);
}

export function resetReceivedGifts(userId?: string): void {
  if (!userId) {
    writeStore({});
    return;
  }
  const key = userId.trim();
  const store = readStore();
  delete store[key];
  writeStore(store);
}
