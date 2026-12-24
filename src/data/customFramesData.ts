export type CustomFrameKey = 'official' | 'super_admin' | 'admin' | 'coinsaller' | 'bd_admin';

export interface CustomFrameSpec {
  key: CustomFrameKey;
  label: string;
  buttonLabel: string;
  asset: string;
  defaultDays: number; // 0 = permanent
  visualVariant:
    | 'role_official'
    | 'role_super_admin'
    | 'role_admin'
    | 'role_coinsaller'
    | 'role_bd_admin';
  accentFrom: string;
  accentTo: string;
  glowColor: string;
  mappedRoleKey?: 'bd' | 'admin' | 'superAdmin' | 'rechargeAgency';
  entryRole?: 'OFFICIAL OWNER' | 'SUPER ADMIN' | 'ADMIN' | 'BD-ADMIN';
}

export const CUSTOM_FRAMES: Record<CustomFrameKey, CustomFrameSpec> = {
  official: {
    key: 'official',
    label: 'Official',
    buttonLabel: 'Official - دائم',
    asset: '/assets/aistudio/VID-20261222-WA0000_2__be4ad3db.mp4',
    defaultDays: 0,
    visualVariant: 'role_official',
    accentFrom: '#FFE999',
    accentTo: '#7E22CE',
    glowColor: 'rgba(168, 85, 247, 0.8)',
    entryRole: 'OFFICIAL OWNER',
  },
  super_admin: {
    key: 'super_admin',
    label: 'SUPER ADMIN',
    buttonLabel: 'SUPER ADMIN',
    asset: '/assets/aistudio/VID-20261222-WA0002_14f9dc7f.mp4',
    defaultDays: 0,
    visualVariant: 'role_super_admin',
    accentFrom: '#FFF6B7',
    accentTo: '#1D4ED8',
    glowColor: 'rgba(255, 215, 0, 0.9)',
    mappedRoleKey: 'superAdmin',
    entryRole: 'SUPER ADMIN',
  },
  admin: {
    key: 'admin',
    label: 'ADMIN',
    buttonLabel: 'ADMIN',
    asset: '/assets/aistudio/VID-20261222-WA0003_6e2f49ae.mp4',
    defaultDays: 0,
    visualVariant: 'role_admin',
    accentFrom: '#FFD700',
    accentTo: '#DC2626',
    glowColor: 'rgba(255, 165, 0, 0.85)',
    mappedRoleKey: 'admin',
    entryRole: 'ADMIN',
  },
  coinsaller: {
    key: 'coinsaller',
    label: 'coinsaller',
    buttonLabel: 'coinsaller - 15 يوم',
    asset: '/assets/aistudio/VID-20261222-WA0001_e878b741.mp4',
    defaultDays: 15,
    visualVariant: 'role_coinsaller',
    accentFrom: '#FDE047',
    accentTo: '#9333EA',
    glowColor: 'rgba(192, 132, 252, 0.85)',
    mappedRoleKey: 'rechargeAgency',
  },
  bd_admin: {
    key: 'bd_admin',
    label: 'BD-ADMIN',
    buttonLabel: 'BD-ADMIN',
    asset: '/assets/aistudio/VID-20261222-WA0004_5da15f8b.mp4',
    defaultDays: 0,
    visualVariant: 'role_bd_admin',
    accentFrom: '#FFF6B7',
    accentTo: '#B91C1C',
    glowColor: 'rgba(255, 215, 0, 0.85)',
    mappedRoleKey: 'bd',
    entryRole: 'BD-ADMIN',
  },
};

export const CUSTOM_FRAME_ORDER: CustomFrameKey[] = [
  'official',
  'super_admin',
  'admin',
  'coinsaller',
  'bd_admin',
];

export interface GrantedFrameRecord {
  id: string;
  frame: CustomFrameKey;
  special: string;
  expires: number | null; // null = permanent
  entry: string;
  grantedAt: number;
}

const STORAGE_KEY = 'users_frames';
export const CUSTOM_FRAMES_UPDATED_EVENT = 'smixe-frames-updated';

function notifyUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CUSTOM_FRAMES_UPDATED_EVENT));
  }
}

export function getGrantedFrames(): GrantedFrameRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (u): u is GrantedFrameRecord =>
        Boolean(u) &&
        typeof u.id === 'string' &&
        typeof u.frame === 'string' &&
        u.frame in CUSTOM_FRAMES
    );
  } catch {
    return [];
  }
}

export function saveGrantedFrames(records: GrantedFrameRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    notifyUpdated();
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveGrantedFrames(now = Date.now()): GrantedFrameRecord[] {
  return getGrantedFrames().filter((u) => u.expires === null || u.expires > now);
}

export function getUserGrantedFrame(
  userId: string | undefined | null,
  now = Date.now()
): GrantedFrameRecord | null {
  if (!userId) return null;
  const cleanId = String(userId).trim();
  const match = getActiveGrantedFrames(now).find((u) => u.id === cleanId);
  return match ?? null;
}

export function grantUserFrame(input: {
  id: string;
  frame: CustomFrameKey;
  special?: string;
  days?: number;
}): GrantedFrameRecord {
  const cleanId = input.id.trim();
  let days = Number.isFinite(input.days) ? Math.max(0, Math.floor(input.days!)) : 0;
  // Match exact spec: coinsaller always defaults to 15 days if 0 is passed
  if (input.frame === 'coinsaller' && days === 0) {
    days = 15;
  }
  const now = Date.now();
  const expires = days === 0 ? null : now + days * 24 * 60 * 60 * 1000;
  const record: GrantedFrameRecord = {
    id: cleanId,
    frame: input.frame,
    special: (input.special ?? '').trim(),
    expires,
    entry: `ENTRY-${now}`,
    grantedAt: now,
  };
  const next = getGrantedFrames().filter((u) => u.id !== cleanId);
  next.unshift(record);
  saveGrantedFrames(next);
  return record;
}

export function revokeUserFrame(userId: string): void {
  const cleanId = userId.trim();
  const next = getGrantedFrames().filter((u) => u.id !== cleanId);
  saveGrantedFrames(next);
}

export function formatFrameExpiryLabel(expires: number | null, now = Date.now()): string {
  if (expires === null) return 'دائم';
  const remainingMs = Math.max(0, expires - now);
  const daysLeft = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
  if (daysLeft <= 0) return 'منتهي';
  if (daysLeft === 1) return 'يوم واحد متبقي';
  if (daysLeft === 2) return 'يومان متبقيان';
  return `${daysLeft} يوم متبقي`;
}
