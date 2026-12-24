export type SystemChannelId =
  | 'notice'
  | 'reward_records'
  | 'official_assistant'
  | 'new_followers'
  | 'family_notice';

export type RewardCategoryFilter = 'All' | 'coins' | 'Profile photo' | 'car';

export interface NoticeEntry {
  id: string;
  title: string;
  body: string;
  senderName: string;
  timestamp: string;
  unread?: boolean;
}

export interface RewardRecordEntry {
  id: string;
  title: string;
  timestamp: string;
  createdAtMs: number;
  amountDisplay: string; // e.g. 'x500000', 'x3d'
  unitLabel: 'coins' | 'Profile photo' | 'car';
  source?: string;
}

export interface OfficialAssistantEntry {
  id: string;
  title?: string;
  text: string;
  timestamp: string;
  senderName: string;
  unread?: boolean;
}

export interface FollowerEntry {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  dateLabel: string;
  isFollowingBack: boolean;
  unread?: boolean;
}

export interface FamilyNoticeEntry {
  id: string;
  text: string;
  timestamp: string;
  unread?: boolean;
}

export interface OfficialMessageTemplates {
  rewardCoinsTitle: string;
  rewardCoinsFormat: string; // Supports {amount} {source}
  rewardItemTitle: string;
  rewardItemFormat: string; // Supports {item} {duration} {source}
  officialAssistantPrefix: string;
  noticeSenderName: string;
  familyNoticeFormat: string; // Supports {amount} {family}
}

export interface SystemMessagesStore {
  notices: NoticeEntry[];
  rewardRecords: RewardRecordEntry[];
  officialAssistant: OfficialAssistantEntry[];
  followers: FollowerEntry[];
  familyNotices: FamilyNoticeEntry[];
  unreadCounts: Record<SystemChannelId, number>;
  templates: OfficialMessageTemplates;
}

export const SYSTEM_MESSAGES_STORAGE_KEY = 'smixe_official_system_messages_v1';

export const DEFAULT_OFFICIAL_TEMPLATES: OfficialMessageTemplates = {
  rewardCoinsTitle: 'Task Rewards',
  rewardCoinsFormat: 'Congratulations on getting coins x{amount} ({source})',
  rewardItemTitle: 'Task Rewards',
  rewardItemFormat: 'Congratulations on getting {item} {duration} ({source})',
  officialAssistantPrefix: 'إشعار رسمي · Official Assistant',
  noticeSenderName: 'MYAW Official',
  familyNoticeFormat: 'The family handler distributed {amount} from the vault',
};

export function formatRecordTimestamp(date: Date = new Date()): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const mi = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}:${ss}`;
}

export function formatNoticeTimestamp(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mi = String(date.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

export function formatShortTime(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mi = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mi}`;
}

export function applyTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  let out = template;
  Object.entries(vars).forEach(([key, val]) => {
    out = out.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val));
  });
  return out;
}

export function createInitialSystemMessagesStore(): SystemMessagesStore {
  const now = Date.now();
  return {
    notices: [
      {
        id: 'notice-1',
        senderName: 'MYAW Official',
        timestamp: '2026-12-15 07:00',
        title: '📢 إعلان هام بشأن منع الحصول على الكوينزات بطرق غير قانونية',
        unread: true,
        body: `حرصًا منا على الحفاظ على بيئة لعب عادلة ونزيهة، وحماية حقوق جميع المستخدمين، نود التأكيد على ما يلي:\n\n⛔ يُمنع منعًا باتًا الحصول على الكوينزات بأي طرق غير قانونية، بما في ذلك على سبيل المثال لا الحصر: استغلال ثغرات النظام، أو التلاعب للحصول على الكوينزات، أو استخدام قنوات خارجية غير مصرح بها، أو أي وسائل أخرى مخالفة.\n\n⚠️ في حال اكتشاف أي مخالفة والتأكد منها، ستتخذ المنصة إجراءات صارمة تشمل:\n1. الحظر الفوري للحساب المخالف.\n2. حظر جميع الحسابات المرتبطة به والمسجلة تحت اسم المستخدم نفسه.\n3. حظر عناوين IP المرتبطة بالمخالفة.\n\nيرجى من جميع المستخدمين الالتزام التام بقواعد المنصة وعدم مخالفتها.\nشكرًا لتفهمكم وتعاونكم في الحفاظ على بيئة لعب عادلة وآمنة للجميع!`,
      },
      {
        id: 'notice-2',
        senderName: 'MYAW Official',
        timestamp: '2026-12-14 14:00',
        title: '🛡️ Civilized Room & Account Safety Notice',
        unread: false,
        body: `Welcome to MYAW CHAT! Keep rooms respectful, avoid unauthorized top-up channels, and enjoy automatic wallet rewards across Coin Rain, Daily Sign-In, and Royal Rooms.`,
      },
    ],
    rewardRecords: [
      {
        id: 'rr-1',
        title: 'Task Rewards',
        timestamp: '15/12/2026 16:00:14',
        createdAtMs: now - 3600_000,
        amountDisplay: 'x1792800',
        unitLabel: 'coins',
        source: 'Coin Rain Task',
      },
      {
        id: 'rr-2',
        title: 'Task Rewards',
        timestamp: '15/12/2026 15:53:44',
        createdAtMs: now - 7200_000,
        amountDisplay: 'x500000',
        unitLabel: 'coins',
        source: 'Daily Sign-in',
      },
      {
        id: 'rr-3',
        title: 'Task Rewards',
        timestamp: '14/12/2026 19:25:41',
        createdAtMs: now - 86400_000,
        amountDisplay: 'x600000',
        unitLabel: 'coins',
        source: 'Room Support',
      },
      {
        id: 'rr-4',
        title: 'Task Rewards',
        timestamp: '12/12/2026 00:25:14',
        createdAtMs: now - 3 * 86400_000,
        amountDisplay: 'x3d',
        unitLabel: 'car',
        source: 'Luxury Car Reward',
      },
      {
        id: 'rr-5',
        title: 'Task Rewards',
        timestamp: '10/12/2026 23:55:33',
        createdAtMs: now - 5 * 86400_000,
        amountDisplay: 'x3d',
        unitLabel: 'Profile photo',
        source: 'Avatar Frame Reward',
      },
    ],
    officialAssistant: [
      {
        id: 'oa-1',
        senderName: 'Official Assistant',
        timestamp: '11-23',
        title: 'Official System Notification',
        text: 'تم تفعيل التوزيع التلقائي للمكافآت في المحفظة وتحديث إشعارات النظام الرسمية. ~ (ID:1063)',
        unread: true,
      },
      {
        id: 'oa-2',
        senderName: 'Official Assistant',
        timestamp: '11-20',
        title: 'Official Broadcast',
        text: 'مرحباً بك في MYAW CHAT! تصلك هنا جميع الإعلانات الرسمية وتحديثات النظام الخاصة من الإدارة العليا فقط.',
        unread: false,
      },
    ],
    followers: [
      {
        id: 'fl-1',
        userId: '2091',
        name: 'رغد',
        avatar: '/src/assets/images/charm_velvet_banner_1796472709000.jpg',
        dateLabel: '11-16',
        isFollowingBack: true,
      },
      {
        id: 'fl-2',
        userId: '3104',
        name: 'amira',
        avatar: '/src/assets/images/vip_user_avatar_1796472708211.jpg',
        dateLabel: '11-13',
        isFollowingBack: true,
      },
      {
        id: 'fl-3',
        userId: '4112',
        name: 'ostoura',
        avatar: '/src/assets/images/super_rich_banner_1796472707659.jpg',
        dateLabel: '11-10',
        isFollowingBack: true,
      },
      {
        id: 'fl-4',
        userId: '5018',
        name: 'ABDULL 🇩🇿',
        avatar: '/src/assets/images/smixe_real_cat_1796573942488.jpg',
        dateLabel: '11-09',
        isFollowingBack: false,
      },
      {
        id: 'fl-5',
        userId: '6203',
        name: 'SARA 🇨🇴',
        avatar: '/src/assets/images/bestie_banner_bg_1796559230253.jpg',
        dateLabel: '11-08',
        isFollowingBack: true,
      },
      {
        id: 'fl-6',
        userId: '7190',
        name: 'ميلينا',
        avatar: '/src/assets/images/frame_golden_lion_1796646950182.jpg',
        dateLabel: '10-16',
        isFollowingBack: true,
      },
    ],
    familyNotices: [
      {
        id: 'fn-1',
        timestamp: '11-09',
        text: 'The family handler distributed #coin# from the vault to active family members.',
        unread: false,
      },
    ],
    unreadCounts: {
      notice: 9,
      reward_records: 99,
      official_assistant: 1,
      new_followers: 0,
      family_notice: 0,
    },
    templates: DEFAULT_OFFICIAL_TEMPLATES,
  };
}

export function loadSystemMessagesStore(): SystemMessagesStore {
  try {
    const raw = localStorage.getItem(SYSTEM_MESSAGES_STORAGE_KEY);
    if (!raw) return createInitialSystemMessagesStore();
    const parsed = JSON.parse(raw) as Partial<SystemMessagesStore>;
    const base = createInitialSystemMessagesStore();
    return {
      notices: Array.isArray(parsed.notices) && parsed.notices.length > 0 ? parsed.notices : base.notices,
      rewardRecords: Array.isArray(parsed.rewardRecords) ? parsed.rewardRecords : base.rewardRecords,
      officialAssistant:
        Array.isArray(parsed.officialAssistant) && parsed.officialAssistant.length > 0
          ? parsed.officialAssistant
          : base.officialAssistant,
      followers: Array.isArray(parsed.followers) ? parsed.followers : base.followers,
      familyNotices:
        Array.isArray(parsed.familyNotices) && parsed.familyNotices.length > 0
          ? parsed.familyNotices
          : base.familyNotices,
      unreadCounts: {
        ...base.unreadCounts,
        ...(parsed.unreadCounts ?? {}),
      },
      templates: {
        ...DEFAULT_OFFICIAL_TEMPLATES,
        ...(parsed.templates ?? {}),
      },
    };
  } catch {
    return createInitialSystemMessagesStore();
  }
}

export function saveSystemMessagesStore(store: SystemMessagesStore) {
  try {
    localStorage.setItem(SYSTEM_MESSAGES_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}
