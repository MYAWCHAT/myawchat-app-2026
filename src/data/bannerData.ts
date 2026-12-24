export type BannerLinkTarget =
  | 'official_owner'
  | 'rewards_policy'
  | 'recharge_agency'
  | 'recharge'
  | 'recharge_reward'
  | 'room_support'
  | 'cp_ranking'
  | 'discover'
  | 'vip'
  | 'svip'
  | 'store'
  | 'medal'
  | 'grade'
  | 'daily_signin';

export interface BannerLinkOption {
  value: BannerLinkTarget;
  label: string;
  labelAr: string;
}

export const BANNER_LINK_OPTIONS: BannerLinkOption[] = [
  { value: 'official_owner', label: 'Official Owner (ID: 10000)', labelAr: 'المالك الرسمي (ID: 10000)' },
  { value: 'rewards_policy', label: 'Rewards Policy', labelAr: 'سياسة المكافآت' },
  { value: 'recharge_agency', label: 'Recharge Agency Policy', labelAr: 'سياسة وكالة الشحن' },
  { value: 'recharge', label: 'First Recharge / Wallet', labelAr: 'الشحنة الأولى / المحفظة' },
  { value: 'recharge_reward', label: 'Recharge Reward (Weekly & Monthly)', labelAr: 'مكافآت الشحن (أسبوعي وشهري)' },
  { value: 'room_support', label: 'Room Support Page', labelAr: 'صفحة دعم الغرف' },
  { value: 'cp_ranking', label: 'CP Ranking', labelAr: 'تصنيف CP' },
  { value: 'discover', label: 'Discover / Events', labelAr: 'استكشف / الفعاليات' },
  { value: 'vip', label: 'VIP Center', labelAr: 'مركز VIP' },
  { value: 'svip', label: 'SVIP Club', labelAr: 'نادي SVIP' },
  { value: 'store', label: 'Shop / Store', labelAr: 'المتجر' },
  { value: 'medal', label: 'Medal Center', labelAr: 'مركز الأوسمة' },
  { value: 'grade', label: 'Wealth & Charm Levels', labelAr: 'مستويات الثروة والجاذبية' },
  { value: 'daily_signin', label: 'Daily Sign-In', labelAr: 'تسجيل الدخول اليومي' },
];

export const BANNER_DURATION_DAYS_OPTIONS = [1, 3, 7, 15] as const;

export const DAY_MS = 24 * 60 * 60 * 1000;

export interface HomeBannerRecord {
  id: string;
  type: 'permanent' | 'temporary';
  kind:
    | 'official_owner'
    | 'rewards_policy'
    | 'recharge_agency'
    | 'first_recharge_099'
    | 'first_recharge'
    | 'recharge_reward'
    | 'room_support'
    | 'cp_ranking'
    | 'announcement';
  title: string;
  imageUrl: string;
  linkTarget: BannerLinkTarget;
  isActive: boolean;
  createdAtMs: number;
  durationDays?: number | null;
  expiresAtMs?: number | null;
}

export const RECHARGE_AGENCY_BANNER_IMAGE = '/assets/banners/recharge_agency_policy.jpg';
export const RECHARGE_AGENCY_POSTER_IMAGE = '/assets/banners/recharge_agency_policy.jpg';

export const PERMANENT_HOME_BANNERS: HomeBannerRecord[] = [
  {
    id: 'perm-official-owner',
    type: 'permanent',
    kind: 'official_owner',
    title: 'Official Owner ID 10000',
    imageUrl: '/assets/banners/official_owner.jpg',
    linkTarget: 'official_owner',
    isActive: true,
    createdAtMs: 0,
    durationDays: null,
    expiresAtMs: null,
  },
  {
    id: 'perm-rewards-policy',
    type: 'permanent',
    kind: 'rewards_policy',
    title: 'Rewards Policy',
    imageUrl: '/assets/banners/rewards_policy.jpg',
    linkTarget: 'rewards_policy',
    isActive: true,
    createdAtMs: 0,
    durationDays: null,
    expiresAtMs: null,
  },
  {
    id: 'perm-recharge-agency',
    type: 'permanent',
    kind: 'recharge_agency',
    title: 'Recharge Agency Policy',
    imageUrl: '/assets/banners/recharge_agency_policy.jpg',
    linkTarget: 'recharge_agency',
    isActive: true,
    createdAtMs: 0,
    durationDays: null,
    expiresAtMs: null,
  },
  {
    id: 'perm-first-recharge',
    type: 'permanent',
    kind: 'first_recharge',
    title: 'First Recharge',
    imageUrl: '/assets/banners/first_recharge.jpg',
    linkTarget: 'recharge',
    isActive: true,
    createdAtMs: 0,
    durationDays: null,
    expiresAtMs: null,
  },
  {
    id: 'perm-recharge-reward',
    type: 'permanent',
    kind: 'recharge_reward',
    title: 'Recharge Reward',
    imageUrl: '/assets/aistudio/IMG-20261221-WA0010_916ee5b9.jpg',
    linkTarget: 'recharge_reward',
    isActive: true,
    createdAtMs: 0,
    durationDays: null,
    expiresAtMs: null,
  },
];

export function normalizeHomeBanners(
  raw?: HomeBannerRecord[] | null
): HomeBannerRecord[] {
  const permanentIds = new Set(PERMANENT_HOME_BANNERS.map((b) => b.id));
  const temporary = Array.isArray(raw)
    ? raw
        .filter(
          (item) =>
            item &&
            typeof item === 'object' &&
            item.type === 'temporary' &&
            !permanentIds.has(item.id) &&
            typeof item.imageUrl === 'string' &&
            item.imageUrl.trim().length > 0
        )
        .map((item) => ({
          ...item,
          type: 'temporary' as const,
          kind: 'announcement' as const,
          title: item.title?.trim() || 'Announcement',
          isActive: Boolean(item.isActive),
          createdAtMs:
            typeof item.createdAtMs === 'number' && Number.isFinite(item.createdAtMs)
              ? item.createdAtMs
              : Date.now(),
          durationDays:
            typeof item.durationDays === 'number' && item.durationDays > 0
              ? item.durationDays
              : 3,
          expiresAtMs:
            typeof item.expiresAtMs === 'number' && Number.isFinite(item.expiresAtMs)
              ? item.expiresAtMs
              : Date.now() + 3 * DAY_MS,
        }))
    : [];

  // Always enforce the exact permanent banners (never expire, never inactive, never deleted)
  return [...PERMANENT_HOME_BANNERS, ...temporary];
}

export function isBannerActiveNow(
  banner: HomeBannerRecord,
  nowMs: number = Date.now()
): boolean {
  if (banner.type === 'permanent') return true;
  if (!banner.isActive) return false;
  if (typeof banner.expiresAtMs === 'number' && banner.expiresAtMs <= nowMs) {
    return false;
  }
  return true;
}

export function getBannerRemainingInfo(
  banner: HomeBannerRecord,
  nowMs: number = Date.now()
): {
  expired: boolean;
  remainingDays: number;
  remainingLabel: string;
} {
  if (banner.type === 'permanent') {
    return { expired: false, remainingDays: Infinity, remainingLabel: 'Forever' };
  }
  const expiresAt = typeof banner.expiresAtMs === 'number' ? banner.expiresAtMs : nowMs;
  const diffMs = expiresAt - nowMs;
  if (diffMs <= 0) {
    return { expired: true, remainingDays: 0, remainingLabel: 'Expired' };
  }
  const totalHours = Math.ceil(diffMs / (60 * 60 * 1000));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const daysLeftCeil = Math.max(1, Math.ceil(diffMs / DAY_MS));
  const label =
    days > 0
      ? hours > 0
        ? `${days}d ${hours}h left`
        : `${days} day${days === 1 ? '' : 's'} left`
      : `${Math.max(1, totalHours)}h left`;

  return {
    expired: false,
    remainingDays: daysLeftCeil,
    remainingLabel: label,
  };
}

export function getBannerLinkLabel(target: BannerLinkTarget): string {
  return (
    BANNER_LINK_OPTIONS.find((opt) => opt.value === target)?.label ?? 'Room Support Page'
  );
}
