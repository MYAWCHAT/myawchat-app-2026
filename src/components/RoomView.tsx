import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CosmicBanner } from './CosmicBanner';
import {
  ChevronLeft,
  Smile,
  ImagePlus,
  Gamepad2,
  Crown,
  Lock,
  Users,
  Trophy,
  X,
  Sparkles,
  Flame,
  Rocket,
  Wallet,
  ShieldCheck,
  Flag,
  Share2,
  Power,
  Clock,
  Home,
  ChevronUp,
  User,
  MoreVertical,
  Mic,
  MicOff,
  Mail,
  LayoutGrid,
  CalendarDays,
  Search,
  CheckCircle2,
  PlusCircle,
  VolumeX,
  Shield,
  Copy,
  Check,
  ExternalLink,
  LogOut,
  Minimize2,
  Send,
  Bell,
  Gift,
} from 'lucide-react';
import {
  ARCADE_GAMES,
  INITIAL_ROOM_CHAT,
  PARTY_TOOLS,
  QUICK_CHAT_PHRASES,
  ROOM_GIFTS,
  ROOM_LISTINGS,
  ROOM_TASKS,
  PartyToolItem,
  RoomChatEntry,
  RoomCountryFilter,
  RoomGift,
  RoomListing,
  RoomSeat,
} from '../data/smixeData';
import { getRealCpRanking } from '../data/rankingLedger';
import { SmixeCat, SmixeCatVariant, SmixeRealCat, SvipLionBadge } from './SmixeCatMascot';
import { RoyalThroneChair, LuxuryGiftArtwork } from './RoomLuxuryArt';
import { ProfileSettingsData } from './MeInnerPages';
import {
  AnimatedVipAvatarFrame,
  VipTitleBadge,
  VipStyledUserName,
  VipSvipLevelBadge,
  VipChatBubble,
  getVipTierConfig,
} from './VipCenterView';
import {
  AnimatedSvipAvatarFrame,
  SvipNameplateBadge,
  SvipShieldBadge,
  getSvipTierConfig,
} from './SvipClubView';
import { VipOrnateWingFrame } from './VipOrnateFrame';
import { VipWingedAccountPanel } from './VipAccountPanel';
import {
  Real3DMedal,
  OFFICIAL_ACCOUNT_BADGES,
  AnimatedOfficialBadge,
} from './Real3DMedals';
import {
  GenderCircleBadge,
  GrantedRolePills,
  SupportLevelRocketBadge,
  ReceivingLevelRocketBadge,
} from './ProfileLevelBadges';
import { BackpackItem, INITIAL_BACKPACK_ITEMS } from '../data/backpackData';
import {
  BackpackChatBubbleBox,
  EventTitleCrest,
  SculptedBackpackFrame,
} from './BackpackArtwork';
import { playCoinSound, playWinSound, playGiftCelebrationSound } from '../utils/soundFx';
import { useAgoraVoiceRoom } from '../hooks/useAgoraVoiceRoom';
import {
  INITIAL_MANAGED_USERS,
  ManagedUserRecord,
  NEW_ACCOUNT_CAT_VIDEO,
  RoleEntryKey,
  getEffectiveUserFrameConfig,
  getUserEntryRoleKey,
  isNewAccountMs,
} from '../data/officialPanelData';
import {
  BasicToolModalType,
  KickedMemberRecord,
  ROOM_THEMES,
  RoomBasicToolsModals,
} from './RoomBasicToolsModals';
import { BgmPlaylistModal, BgmTrack } from './BgmPlaylistModal';
import { SuperLionGame } from './SuperLionGame';
import { RealSlotGame } from './RealSlotGame';
import {
  RoomSupportStore,
  getReachedRoomSupportLevel,
  normalizeRoomSupportRoomState,
} from '../data/roomSupportData';
import {
  BannerLinkTarget,
  HomeBannerRecord,
  PERMANENT_HOME_BANNERS,
  isBannerActiveNow,
} from '../data/bannerData';
import {
  HomeRankingPagesModal,
  HomeRankingPageType,
} from './HomeRankingPagesModal';
import {
  COIN_RAIN_TASKS,
  CoinRainDailyState,
  CoinRainEntryButton,
  CoinRainModal,
  CoinRainTaskDef,
  createEmptyCoinRainState,
  getCoinRainUtc3Info,
} from './CoinRainModal';
import {
  SystemChannelId,
  SystemMessagesStore,
  loadSystemMessagesStore,
} from '../data/systemMessagesData';
import { FullProfileModal, FullProfileTarget } from './FullProfileModal';
import { addCpGiftIntimacy, getCpLevelFromIntimacy, loadCpState } from '../data/cpSystemData';
import { getProfileStats, isFollowingUnified, toggleUnifiedFollow } from '../data/profileStatsData';

interface RoomViewProps {
  seats: RoomSeat[];
  micOn: boolean;
  coins: number;
  wealthLevel: number;
  charmLevel?: number;
  svipLevel: number;
  userName: string;
  profile: ProfileSettingsData;
  backpackItems?: BackpackItem[];
  pendingGiftId?: string | null;
  onClearPendingGift?: () => void;
  onPkBattleTriggered?: () => void;
  onUpdateProfile: (next: ProfileSettingsData) => void;
  onToggleMic: (silent?: boolean) => void;
  onSeatAction: (
    seatNumber: number,
    action: 'up_mic' | 'toggle_lock' | 'leave',
    overrideMicOn?: boolean,
    silent?: boolean
  ) => void;
  onSendGift: (
    gift: RoomGift,
    quantity: number,
    roomId: string,
    recipientMeta?: {
      targetName: string;
      targetSeatNumber?: number;
      recipientUserIds?: string[];
    }
  ) => boolean;
  onReceiveRebateProDiamonds?: (diamondAmount: number, senderName: string, giftName: string) => void;
  onRoomBonusCoins: (amount: number, label: string, silent?: boolean) => void;
  onGameSpinResult?: (bet: number, win: number, label: string, isJackpot?: boolean) => void;
  onAdminAdjustCoins: (delta: number, label: string) => void;
  onAdminSetSvip: (level: number, label: string) => void;
  onOpenWallet: () => void;
  onShowToast: (msg: string) => void;
  onInRoomChange?: (inRoom: boolean) => void;
  onBack?: () => void;
  rooms?: RoomListing[];
  bannedRoomIds?: string[];
  activeId?: string;
  managedUsers?: ManagedUserRecord[];
  onCreateRoom?: (data: {
    roomName: string;
    country: 'Morocco' | 'Saudi' | 'Egypt';
    tag: string;
  }) => RoomListing;
  onUpdateRoomInfo?: (
    roomId: string,
    updates: Partial<
      Pick<
        RoomListing,
        'name' | 'coverImage' | 'country' | 'flag' | 'tag' | 'isPrivate' | 'privatePassword' | 'announcement'
      >
    >
  ) => void;
  onOpenDailySignIn?: () => void;
  roomSupportStore?: RoomSupportStore;
  onOpenRoomSupport?: () => void;
  onRecordRoomSupportVisit?: (roomId: string, visitorId: string) => void;
  onUpdateRoomSupportPartners?: (roomId: string, partners: string[]) => void;
  openRoomSettingsSignal?: number;
  homeBanners?: HomeBannerRecord[];
  onOpenBannerLink?: (target: BannerLinkTarget) => void;
  language?: 'en' | 'ar' | 'fr';
  roomMinimized?: boolean;
  onSetRoomMinimized?: (minimized: boolean) => void;
  onKeepAliveRoomMeta?: (meta: {
    inRoom: boolean;
    roomName: string;
    roomId: string;
    coverImage: string;
    onSeat: boolean;
  }) => void;
  leaveRoomSignal?: number;
  onShareRoomWithFriend?: (friend: { id: string; name: string }, room: RoomListing) => void;
  systemMessagesStore?: SystemMessagesStore;
  onMarkSystemChannelRead?: (channelId: SystemChannelId) => void;
  onToggleSystemFollowBack?: (followerId: string) => void;
  onTriggerRoleEntry?: (input: {
    roleKey?: RoleEntryKey;
    title?: string;
    videoUrl?: string;
    userName?: string;
    userAvatar?: string;
    durationMs?: number;
    forceMuted?: boolean;
  }) => void;
  onOpenCpPalace?: () => void;
  accountCreatedAtMsMap?: Record<string, number>;
}

const CAT_STICKERS: { id: SmixeCatVariant; label: string }[] = [
  { id: 'happy', label: 'Happy' },
  { id: 'love', label: 'Love' },
  { id: 'gift', label: 'Gift' },
  { id: 'crown', label: 'King' },
  { id: 'wink', label: 'Wink' },
  { id: 'cheer', label: 'Cheer' },
];

type RoomPopupType =
  | null
  | 'gift'
  | 'rebate-rules'
  | 'rebate-pro-info'
  | 'lucky-day'
  | 'rocket'
  | 'task'
  | 'vip'
  | 'wallet'
  | 'tools'
  | 'games'
  | 'screen'
  | 'messages'
  | 'visitors'
  | 'cp';

interface RebateWinRecord {
  id: string;
  winnerId: string;
  winnerName: string;
  winnerAvatar: string;
  vipLevel: number;
  wealthLevel: number;
  giftName: string;
  giftIcon: string;
  giftPrice: number;
  multiplier: number;
  winCoins: number;
  mode: 'pro' | 'normal';
  timestampMs: number;
}

interface LuckyDayEntry {
  userId: string;
  userName: string;
  userAvatar: string;
  returnedCoins: number;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const REBATE_RECORDS_STORAGE_KEY = 'smixe_rebate_win_records_v1';
const REBATE_JACKPOT_STORAGE_KEY = 'smixe_rebate_jackpot_state_v1';

function getUtcPlus3Info(nowMs: number = Date.now()) {
  const utc3 = new Date(nowMs + 3 * 3600 * 1000);
  const dayKey = `${utc3.getUTCFullYear()}-${String(utc3.getUTCMonth() + 1).padStart(2, '0')}-${String(
    utc3.getUTCDate()
  ).padStart(2, '0')}`;
  const secondsLeft =
    (23 - utc3.getUTCHours()) * 3600 +
    (59 - utc3.getUTCMinutes()) * 60 +
    (59 - utc3.getUTCSeconds());
  return { dayKey, secondsLeft };
}

function formatUtcPlus3Timestamp(ms: number): string {
  const utc3 = new Date(ms + 3 * 3600 * 1000);
  const mm = String(utc3.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(utc3.getUTCDate()).padStart(2, '0');
  const hh = String(utc3.getUTCHours()).padStart(2, '0');
  const mi = String(utc3.getUTCMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi} (UTC+3)`;
}

function formatSettlementClock(secondsLeft: number): string {
  const safe = Math.max(0, secondsLeft);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function createInitialPlatformRecords(): RebateWinRecord[] {
  const now = Date.now();
  return [
    {
      id: 'seed-rw-1',
      winnerId: '2041',
      winnerName: 'Sultan_VIP',
      winnerAvatar: '/src/assets/images/super_rich_banner_1796472707659.jpg',
      vipLevel: 7,
      wealthLevel: 42,
      giftName: 'Matching Rings',
      giftIcon: '💍',
      giftPrice: 200_000,
      multiplier: 100_000,
      winCoins: 20_000_000_000,
      mode: 'pro',
      timestampMs: now - 3 * 3600 * 1000,
    },
    {
      id: 'seed-rw-2',
      winnerId: '3118',
      winnerName: 'Amira_Queen',
      winnerAvatar: '/src/assets/images/charm_velvet_banner_1796472709000.jpg',
      vipLevel: 6,
      wealthLevel: 35,
      giftName: 'Super Car',
      giftIcon: '🏎️',
      giftPrice: 30_000,
      multiplier: 50_000,
      winCoins: 1_500_000_000,
      mode: 'pro',
      timestampMs: now - 14 * 3600 * 1000,
    },
    {
      id: 'seed-rw-3',
      winnerId: '4089',
      winnerName: 'Noor_Royal',
      winnerAvatar: '/src/assets/images/bestie_banner_bg_1796559230253.jpg',
      vipLevel: 5,
      wealthLevel: 28,
      giftName: 'Golden Bouquet',
      giftIcon: '💐',
      giftPrice: 50_000,
      multiplier: 10_000,
      winCoins: 500_000_000,
      mode: 'pro',
      timestampMs: now - 2 * 24 * 3600 * 1000,
    },
    {
      id: 'seed-rw-4',
      winnerId: '5012',
      winnerName: 'Faisal_KSA',
      winnerAvatar: '/src/assets/images/vip_user_avatar_1796472708211.jpg',
      vipLevel: 4,
      wealthLevel: 19,
      giftName: 'Gold Bells',
      giftIcon: '🔔',
      giftPrice: 100_000,
      multiplier: 1_000,
      winCoins: 100_000_000,
      mode: 'normal',
      timestampMs: now - 3 * 24 * 3600 * 1000,
    },
  ];
}

function createInitialLuckyDayEntries(): LuckyDayEntry[] {
  return [
    {
      userId: '2041',
      userName: 'Sultan_VIP',
      userAvatar: '/src/assets/images/super_rich_banner_1796472707659.jpg',
      returnedCoins: 18_500_000,
    },
    {
      userId: '3118',
      userName: 'Amira_Queen',
      userAvatar: '/src/assets/images/charm_velvet_banner_1796472709000.jpg',
      returnedCoins: 9_200_000,
    },
    {
      userId: '4089',
      userName: 'Noor_Royal',
      userAvatar: '/src/assets/images/bestie_banner_bg_1796559230253.jpg',
      returnedCoins: 4_750_000,
    },
  ];
}

export function RoomView({
  seats,
  micOn,
  coins,
  wealthLevel,
  charmLevel = 1,
  svipLevel,
  userName,
  profile,
  backpackItems = INITIAL_BACKPACK_ITEMS,
  pendingGiftId,
  onClearPendingGift,
  onPkBattleTriggered,
  onUpdateProfile,
  onToggleMic,
  onSeatAction,
  onSendGift,
  onReceiveRebateProDiamonds,
  onRoomBonusCoins,
  onGameSpinResult,
  onAdminAdjustCoins,
  onAdminSetSvip,
  onOpenWallet,
  onShowToast,
  onInRoomChange,
  rooms = ROOM_LISTINGS,
  bannedRoomIds = [],
  activeId = '10000',
  managedUsers = INITIAL_MANAGED_USERS,
  onCreateRoom,
  onUpdateRoomInfo,
  onOpenDailySignIn,
  roomSupportStore = {},
  onOpenRoomSupport,
  onOpenCpPalace,
  onRecordRoomSupportVisit,
  onUpdateRoomSupportPartners,
  openRoomSettingsSignal = 0,
  homeBanners = PERMANENT_HOME_BANNERS,
  onOpenBannerLink,
  language = 'ar',
  roomMinimized = false,
  onSetRoomMinimized,
  onKeepAliveRoomMeta,
  leaveRoomSignal = 0,
  onShareRoomWithFriend,
  systemMessagesStore: propSystemMessagesStore,
  onMarkSystemChannelRead,
  onToggleSystemFollowBack,
  onTriggerRoleEntry,
  accountCreatedAtMsMap = {},
}: RoomViewProps) {
  // YoYo Room List Hall vs Inside Active Palace Room
  const [inRoom, setInRoom] = useState<boolean>(false);
  const [shareRoomSheetOpen, setShareRoomSheetOpen] = useState<boolean>(false);
  const [shareFriendStep, setShareFriendStep] = useState<boolean>(false);
  const [shareFriendSearch, setShareFriendSearch] = useState<string>('');
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [exitRoomSheetOpen, setExitRoomSheetOpen] = useState<boolean>(false);
  const [roomTab, setRoomTab] = useState<'Mine' | 'Room' | 'Fun'>('Room');
  const [countryFilter, setCountryFilter] = useState<RoomCountryFilter>('ALL');
  const [activeRoom, setActiveRoom] = useState<RoomListing>(rooms[0] ?? ROOM_LISTINGS[0]);
  const [lobbyModal, setLobbyModal] = useState<null | 'daily' | 'create-room' | 'search'>(null);
  const [dailyCheckInByUser, setDailyCheckInByUser] = useState<Record<string, string>>(() => {
    try {
      const raw = window.localStorage.getItem('smixe_daily_checkin_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string>;
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });
  const [newRoomName, setNewRoomName] = useState<string>('');
  const [newRoomCountry, setNewRoomCountry] = useState<'Morocco' | 'Saudi' | 'Egypt'>('Morocco');
  const [newRoomTag, setNewRoomTag] = useState<string>('Party');
  const [searchTab, setSearchTab] = useState<'User' | 'Room'>('User');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [submittedSearchQuery, setSubmittedSearchQuery] = useState<string>('');
  const [topWinnerBanner, setTopWinnerBanner] = useState<{
    id: number;
    winnerName: string;
    winnerAvatar: string;
    winAmount: number;
    gameName: string;
  } | null>(null);
  const topWinnerTimerRef = React.useRef<number | null>(null);
  const [whiteLionPhase, setWhiteLionPhase] = useState<
    'idle' | 'playing' | 'reveal' | 'fadeout'
  >('idle');
  const [hasPlayedEntrance, setHasPlayedEntrance] = useState<boolean>(false);
  const hasPlayedEntranceRef = React.useRef<boolean>(false);
  const lastPlayedVideoKeyRef = React.useRef<number>(0);
  const [whiteLionPlayKey, setWhiteLionPlayKey] = useState<number>(0);
  const whiteLionVideoRef = React.useRef<HTMLVideoElement | null>(null);
  const whiteLionTimersRef = React.useRef<number[]>([]);
  const whiteLionRevealedKeyRef = React.useRef<number>(0);
  const [vipEntranceBannerVisible, setVipEntranceBannerVisible] = useState(false);
  const vipEntrancePlayedRef = React.useRef(false);
  const [roomHeat, setRoomHeat] = useState<number>(0);
  const [userHearts, setUserHearts] = useState<Record<string, number>>({});
  const effectiveSeatsRef = React.useRef<RoomSeat[]>(seats);
  const [bannerSlide, setBannerSlide] = useState<number>(0);

  // Active sheet / popup
  const [activePopup, setActivePopup] = useState<RoomPopupType>(null);
  const [homeRankingPage, setHomeRankingPage] = useState<HomeRankingPageType | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<RoomSeat | null>(null);
  const [profileCardSeat, setProfileCardSeat] = useState<RoomSeat | null>(null);
  const [followedProfileIds, setFollowedProfileIds] = useState<string[]>([]);
  const [fullProfileTarget, setFullProfileTarget] = useState<FullProfileTarget | null>(null);
  const profileTapRef = useRef<{
    userKey: string;
    count: number;
    timer: number | null;
  }>({ userKey: '', count: 0, timer: null });

  useEffect(() => {
    return () => {
      if (profileTapRef.current.timer) {
        window.clearTimeout(profileTapRef.current.timer);
      }
    };
  }, []);

  // Public Screen, In-Room Games, Messages, Basic Tools Tabs
  const [publicScreenInput, setPublicScreenInput] = useState<string>('');
  const [floatingScreenText, setFloatingScreenText] = useState<string | null>(null);
  const [inRoomSuperLionOpen, setInRoomSuperLionOpen] = useState<boolean>(false);
  const [inRoomSlotOpen, setInRoomSlotOpen] = useState<boolean>(false);
  const [toolsTab, setToolsTab] = useState<'basic' | 'party'>('basic');
  const systemMessagesData = useMemo(
    () => propSystemMessagesStore ?? loadSystemMessagesStore(),
    [propSystemMessagesStore]
  );
  const unreadPmCount = useMemo(
    () =>
      (systemMessagesData.unreadCounts.notice ?? 0) +
      (systemMessagesData.unreadCounts.reward_records ?? 0) +
      (systemMessagesData.unreadCounts.official_assistant ?? 0) +
      (systemMessagesData.unreadCounts.new_followers ?? 0) +
      (systemMessagesData.unreadCounts.family_notice ?? 0),
    [systemMessagesData.unreadCounts]
  );
  const [activeRoomChannel, setActiveRoomChannel] = useState<SystemChannelId | null>(null);

  // Chat + Emoji state
  const [chatFeed, setChatFeed] = useState<RoomChatEntry[]>(INITIAL_ROOM_CHAT);
  const [chatFilter, setChatFilter] = useState<'All' | 'Chat'>('All');
  const [chatInput, setChatInput] = useState('');
  const [showTopicsBar, setShowTopicsBar] = useState<boolean>(false);
  const [emojiDrawerOpen, setEmojiDrawerOpen] = useState(false);

  // Single source of truth for the current user's mic mute state (used for BOTH seat badge & bottom bar mic)
  const isMuted = !micOn;

  // Gift drawer + Tabs + Fly-to-Seat Normal Gift + Separate Rebate / Rebate Pro Systems
  const [giftTab, setGiftTab] = useState<'gift' | 'CP'>('gift');
  const [rebateMode, setRebateMode] = useState<'pro' | 'normal'>('pro');
  const [proInfoTab, setProInfoTab] = useState<'rules' | 'winning' | 'my'>('rules');
  const [rulesPreviewGiftId, setRulesPreviewGiftId] = useState<string>('rb-gold-tree');
  const [giftRecentOnly, setGiftRecentOnly] = useState<boolean>(false);
  const [activeGiftVideo, setActiveGiftVideo] = useState<{
    id: number;
    name: string;
    videoUrl: string;
    senderName: string;
    qty: number;
  } | null>(null);
  const giftVideoRef = React.useRef<HTMLVideoElement | null>(null);

  const closeGiftVideo = React.useCallback(() => {
    const video = giftVideoRef.current;
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    setActiveGiftVideo(null);
  }, []);

  const playGiftVideo = React.useCallback(
    (videoUrl: string, giftName: string, senderName: string, qty: number) => {
      setActiveGiftVideo({
        id: Date.now(),
        name: giftName,
        videoUrl,
        senderName,
        qty,
      });
      const video = giftVideoRef.current;
      if (!video) return;
      video.pause();
      video.src = videoUrl;
      video.muted = false;
      video.volume = 1.0;
      video.currentTime = 0;
      video.load();
      video.play().catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    },
    []
  );
  const [giftTarget, setGiftTarget] = useState<string>('All');
  const [selectedGift, setSelectedGift] = useState<RoomGift>(ROOM_GIFTS[0]);
  const [giftQuantity, setGiftQuantity] = useState<number>(1);
  const [qtyPickerOpen, setQtyPickerOpen] = useState<boolean>(false);
  const [syncedSeats, setSyncedSeats] = useState<RoomSeat[] | null>(null);
  const [catJumping, setCatJumping] = useState(false);

  const chatInputRef = React.useRef<HTMLInputElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const [flyingGifts, setFlyingGifts] = useState<
    {
      id: string;
      giftId: string;
      icon: string;
      image?: string;
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
      isRebate?: boolean;
    }[]
  >([]);
  const [seatExplosions, setSeatExplosions] = useState<
    { id: string; x: number; y: number; color: string; icon: string }[]
  >([]);

  // Point 2: Small bottom bar for normal gift (accumulates fast x2, x7, x100, auto-hides after 3s)
  const [normalGiftBar, setNormalGiftBar] = useState<{
    id: string;
    senderName: string;
    senderAvatar: string;
    receiverName: string;
    giftId: string;
    giftIcon: string;
    giftImage?: string;
    count: number;
  } | null>(null);
  const normalBarTimerRef = React.useRef<number | null>(null);
  const [watchGiftPlay, setWatchGiftPlay] = useState<{ id: string; key: number } | null>(null);
  const watchGiftTimerRef = React.useRef<number | null>(null);

  // Points 4-7 + Policy: Separate Rebate Pro (100,000x) + Normal Rebate (1,000x + Jackpot Pool + Lucky Day UTC+3)
  const [rebatePrizePool, setRebatePrizePool] = useState<number>(3_051_830_000);
  const [normalJackpotPool, setNormalJackpotPool] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(REBATE_JACKPOT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.jackpotPool === 'number' && Number.isFinite(parsed.jackpotPool)) {
          return parsed.jackpotPool;
        }
      }
    } catch {
      // ignore storage errors
    }
    return 128_500_000;
  });
  const [luckyDayDateKey, setLuckyDayDateKey] = useState<string>(() => {
    try {
      const raw = window.localStorage.getItem(REBATE_JACKPOT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.dayKey === 'string') return parsed.dayKey;
      }
    } catch {
      // ignore
    }
    return getUtcPlus3Info().dayKey;
  });
  const [luckyDayEntries, setLuckyDayEntries] = useState<LuckyDayEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(REBATE_JACKPOT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.entries)) return parsed.entries;
      }
    } catch {
      // ignore
    }
    return createInitialLuckyDayEntries();
  });
  const [utc3CountdownSec, setUtc3CountdownSec] = useState<number>(() => getUtcPlus3Info().secondsLeft);
  const [rebateWinRecords, setRebateWinRecords] = useState<RebateWinRecord[]>(() => {
    try {
      const raw = window.localStorage.getItem(REBATE_RECORDS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return createInitialPlatformRecords();
  });
  const [rebateBottomBar, setRebateBottomBar] = useState<{
    id: string;
    senderName: string;
    senderAvatar: string;
    receiverName: string;
    gift: RoomGift;
    count: number;
    totalProCoins: number;
  } | null>(null);
  const [activeComboSession, setActiveComboSession] = useState<{
    gift: RoomGift;
    targetName: string;
    targetSeatNumber?: number;
    count: number;
    batchQty: number;
    isRebate: boolean;
  } | null>(null);
  const [comboCountdown, setComboCountdown] = useState<number>(0);
  const [rebateOrbExplosion, setRebateOrbExplosion] = useState<{
    id: string;
    count: number;
    batchQty: number;
    bonusCoins: number;
  } | null>(null);
  const [rebateWinners, setRebateWinners] = useState<
    {
      id: string;
      winnerName: string;
      winnerAvatar: string;
      vipLevel: number;
      wealthLevel: number;
      winCoins: number;
      giftName: string;
      giftIcon: string;
      multiplier: number;
    }[]
  >([]);
  const [winnerTickerIndex, setWinnerTickerIndex] = useState<number>(0);

  const rebateBarTimerRef = React.useRef<number | null>(null);
  const rebateOrbTimerRef = React.useRef<number | null>(null);
  const catJumpTimerRef = React.useRef<number | null>(null);

  // Rocket & Tasks state
  const [selectedRocketTier, setSelectedRocketTier] = useState<number>(1);
  const [rocketProgressPct, setRocketProgressPct] = useState<number>(0);
  const [rocketCountdownSec, setRocketCountdownSec] = useState<number>(4 * 3600 + 48 * 60 + 7);
  const [moneyRainClaimed, setMoneyRainClaimed] = useState<boolean>(false);
  const [claimedTaskIds, setClaimedTaskIds] = useState<string[]>([]);
  const [coinRainOpen, setCoinRainOpen] = useState<boolean>(false);
  const [roomGoldBallCoins, setRoomGoldBallCoins] = useState<number>(0);
  const coinRainPrevCoinsRef = React.useRef<number>(coins);
  const [coinRainState, setCoinRainState] = useState<CoinRainDailyState>(() => {
    const todayKey = getCoinRainUtc3Info().dayKey;
    try {
      const raw = window.localStorage.getItem(`smixe_coin_rain_v1_${activeId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as CoinRainDailyState;
        if (parsed && parsed.dayKey === todayKey && parsed.progress && parsed.claimed) {
          return { ...parsed, poolCoins: 0, poolClaimed: false };
        }
      }
    } catch {
      // ignore storage errors
    }
    return createEmptyCoinRainState(todayKey);
  });

  // Party tools & active tool popup
  const [activeTool, setActiveTool] = useState<PartyToolItem | null>(null);
  const [toolResult, setToolResult] = useState<string>('');
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [bgmModalOpen, setBgmModalOpen] = useState(false);
  const [bgmTracks, setBgmTracks] = useState<BgmTrack[]>([]);
  const [bgmActiveTrackId, setBgmActiveTrackId] = useState<string | null>(null);
  const [bgmVolume, setBgmVolume] = useState<number>(50);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgmAgoraActiveRef = useRef<boolean>(false);
  const [allMicsLocked, setAllMicsLocked] = useState(false);

  // Basic Tools (10 real interactive tools) live state
  const [activeBasicToolModal, setActiveBasicToolModal] = useState<BasicToolModalType>(null);
  const [roomSoundMuted, setRoomSoundMuted] = useState<boolean>(false);
  const [roomModeType, setRoomModeType] = useState<'Friends-making Party' | 'Event hosting mode'>(
    'Event hosting mode'
  );
  const [activeMicCount, setActiveMicCount] = useState<8 | 10 | 12 | 14 | 17>(8);
  const [blockEffects, setBlockEffects] = useState<boolean>(false);
  const [roomThemeId, setRoomThemeId] = useState<string>('royal-palace');
  const [isPrivateRoom, setIsPrivateRoom] = useState<boolean>(false);
  const [privateRoomPassword, setPrivateRoomPassword] = useState<string>('4271');
  const [pendingPrivateRoom, setPendingPrivateRoom] = useState<RoomListing | null>(null);
  const [privatePassInput, setPrivatePassInput] = useState<string>('');
  const [privatePassError, setPrivatePassError] = useState<string>('');
  const [counterVisible, setCounterVisible] = useState<boolean>(true);
  const [ownerAdminCommentOnly, setOwnerAdminCommentOnly] = useState<boolean>(false);
  const [roomAnnouncement, setRoomAnnouncement] = useState<string>(
    () => (rooms[0]?.announcement ?? '').trim()
  );
  const [roomTopic, setRoomTopic] = useState<string>(activeRoom.tag);
  const [membershipTag, setMembershipTag] = useState<string>('ROYAL');
  const [kickedRecords, setKickedRecords] = useState<KickedMemberRecord[]>([]);

  // Super Admin Big Wallet Popup state inside Room
  const [adminTargetId, setAdminTargetId] = useState<string>('10000');
  const [adminCoinAmount, setAdminCoinAmount] = useState<string>('50000');
  const [adminRole, setAdminRole] = useState<string>('SVIP');
  const [adminResultText, setAdminResultText] = useState<string>('');
  const [blockedIds, setBlockedIds] = useState<string[]>([]);

  // Sync active room stage state with App shell (Keep Room stays live via inRoom while hiding full-screen stage)
  useEffect(() => {
    const stageOpen = inRoom && !roomMinimized;
    onInRoomChange?.(stageOpen);
    if (!inRoom) {
      setSyncedSeats(null);
      setActiveComboSession(null);
      setComboCountdown(0);
      setRebateBottomBar(null);
      setNormalGiftBar(null);
      setRebateOrbExplosion(null);
      setWatchGiftPlay(null);
      if (watchGiftTimerRef.current) {
        window.clearTimeout(watchGiftTimerRef.current);
        watchGiftTimerRef.current = null;
      }
      setShareRoomSheetOpen(false);
      setExitRoomSheetOpen(false);
    }
    return () => onInRoomChange?.(false);
  }, [inRoom, roomMinimized, onInRoomChange]);

  const bannerSwipeStartXRef = React.useRef<number | null>(null);
  const bannerSwipedRef = React.useRef<boolean>(false);
  const [bannerNowMs, setBannerNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setBannerNowMs(Date.now());
  }, [homeBanners]);

  useEffect(() => {
    if (inRoom && !roomMinimized) return;
    const clock = window.setInterval(() => {
      setBannerNowMs(Date.now());
    }, 30000);
    return () => window.clearInterval(clock);
  }, [inRoom, roomMinimized]);

  const activeCarouselBanners = useMemo(() => {
    const active = homeBanners.filter((b) => isBannerActiveNow(b, bannerNowMs));
    return active.length > 0 ? active : PERMANENT_HOME_BANNERS;
  }, [homeBanners, bannerNowMs]);

  const bannerCount = Math.max(1, activeCarouselBanners.length);
  const safeBannerIndex = bannerSlide % bannerCount;
  const activeBannerItem = activeCarouselBanners[safeBannerIndex] ?? activeCarouselBanners[0];

  // Auto-slide every 3 seconds across active Home Carousel banners
  useEffect(() => {
    if ((inRoom && !roomMinimized) || bannerCount <= 1) return;
    const timer = window.setInterval(() => {
      setBannerSlide((prev) => (prev + 1) % bannerCount);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [inRoom, roomMinimized, bannerSlide, bannerCount]);

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_daily_checkin_v1', JSON.stringify(dailyCheckInByUser));
    } catch {
      // ignore storage errors
    }
  }, [dailyCheckInByUser]);

  const todayDateKey = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  }, []);

  const hasCheckedInToday = dailyCheckInByUser[activeId] === todayDateKey;

  const myOwnedRoom = useMemo(
    () => rooms.find((r) => r.id === activeId || r.host === userName) ?? null,
    [rooms, activeId, userName]
  );

  const lastSettingsSignalRef = React.useRef<number>(openRoomSettingsSignal);
  useEffect(() => {
    if (openRoomSettingsSignal > lastSettingsSignalRef.current) {
      lastSettingsSignalRef.current = openRoomSettingsSignal;
      const targetRoom = myOwnedRoom ?? activeRoom;
      setActiveRoom(targetRoom);
      setInRoom(true);
      setActiveBasicToolModal('setting');
    }
  }, [openRoomSettingsSignal, myOwnedRoom, activeRoom]);

  const userSearchResults = useMemo(() => {
    const q = submittedSearchQuery.trim().toLowerCase();
    if (!q) return [];
    const safeVip = profile.activeVipTier ?? 0;
    const baseList = managedUsers.some((u) => u.id === activeId)
      ? managedUsers
      : [
          {
            id: activeId,
            name: userName,
            avatar:
              profile.avatarType === 'custom' && profile.customAvatarUrl
                ? profile.customAvatarUrl
                : profile.avatarType === 'vip_photo'
                ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
                : '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg',
            countryFlag: profile.countryFlag || '🇲🇦',
            vipType:
              svipLevel > 0
                ? ('svip' as const)
                : safeVip > 0
                  ? ('vip' as const)
                  : ('none' as const),
            vipTier: svipLevel > 0 ? svipLevel : safeVip,
            vipDays: 0,
            vipExpiresAt: null,
            isBanned: false,
            roomId: activeId,
            roomName: `${userName}'s Room`,
            isRoomBanned: false,
            roles: { bd: false, admin: false, superAdmin: false, rechargeAgency: false },
          } satisfies ManagedUserRecord,
          ...managedUsers,
        ];
    return baseList.filter(
      (u) => u.id.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)
    );
  }, [managedUsers, submittedSearchQuery, activeId, userName, profile, svipLevel]);

  const roomSearchResults = useMemo(() => {
    const q = submittedSearchQuery.trim().toLowerCase();
    if (!q) return [];
    return rooms.filter(
      (r) => r.id.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)
    );
  }, [rooms, submittedSearchQuery]);

  const userAvatarSrc =
    profile.avatarType === 'custom' && profile.customAvatarUrl
      ? profile.customAvatarUrl
      : profile.avatarType === 'vip_photo'
      ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
      : '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg';

  const formatCompactCoins = React.useCallback((n: number): string => {
    if (n >= 1_000_000_000) {
      return `${(n / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '')}B`;
    }
    if (n >= 1_000_000) {
      return `${(n / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
    }
    if (n >= 1_000) {
      return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    }
    return n.toLocaleString();
  }, []);

  const resolveGiftTargetCoords = React.useCallback(
    (targetName: string, preferredSeatNum?: number) => {
      const stageEl = stageRef.current;
      const stageW = stageEl?.clientWidth ?? 380;
      const stageH = stageEl?.clientHeight ?? 540;
      const fromX = stageW * 0.5;
      const fromY = Math.max(220, stageH - 56);

      if (!stageEl) {
        return { fromX, fromY, toX: stageW * 0.5, toY: 160, seatNum: preferredSeatNum };
      }

      const stageRect = stageEl.getBoundingClientRect();
      const seatList = inRoom && syncedSeats && syncedSeats.length > 0 ? syncedSeats : seats;
      let seatNum = preferredSeatNum;

      if (typeof seatNum !== 'number') {
        if (targetName === 'Host') {
          seatNum = 0;
        } else if (targetName === 'All') {
          const occupiedMic = seatList.find((s) => s.seatNumber >= 1 && s.occupant);
          seatNum = occupiedMic ? occupiedMic.seatNumber : 0;
        } else {
          const matchedSeat = seatList.find(
            (s) =>
              s.occupant &&
              (s.occupant === targetName ||
                targetName.includes(s.occupant) ||
                s.occupant.includes(targetName))
          );
          seatNum = matchedSeat ? matchedSeat.seatNumber : 3;
        }
      }

      const seatBtn = stageEl.querySelector<HTMLElement>(`[data-seat-num="${seatNum}"]`);
      if (seatBtn) {
        const seatRect = seatBtn.getBoundingClientRect();
        const toX = seatRect.left - stageRect.left + seatRect.width / 2;
        const toY = seatRect.top - stageRect.top + seatRect.height * 0.42;
        return { fromX, fromY, toX, toY, seatNum };
      }
      return { fromX, fromY, toX: stageW * 0.5, toY: 175, seatNum };
    },
    [inRoom, seats, syncedSeats]
  );

  const spawnFlyGiftAndExplosion = React.useCallback(
    (params: {
      gift: Pick<RoomGift, 'id' | 'icon' | 'image' | 'accent' | 'price'>;
      targetName: string;
      targetSeatNumber?: number;
      isRebate?: boolean;
    }) => {
      const stageEl = stageRef.current;
      const stageW = stageEl?.clientWidth ?? 380;
      const stageH = stageEl?.clientHeight ?? 540;
      const originX = stageW * 0.5;
      const originY = Math.max(240, stageH - 48);

      // For Rebate / Luck gifts targeting All (or Rebate Pro bursts), fan out from center straight up to ALL mic seats!
      if (params.isRebate && (params.targetName === 'All' || params.gift.id.startsWith('rb-pro-'))) {
        const seatTargets: { toX: number; toY: number }[] = [];
        if (stageEl) {
          const stageRect = stageEl.getBoundingClientRect();
          const seatButtons = stageEl.querySelectorAll<HTMLElement>('[data-seat-num]');
          seatButtons.forEach((btn) => {
            const rect = btn.getBoundingClientRect();
            seatTargets.push({
              toX: rect.left - stageRect.left + rect.width / 2,
              toY: rect.top - stageRect.top + rect.height * 0.42,
            });
          });
        }
        // Fallback 9-mic arc if DOM refs are unavailable
        const targets =
          seatTargets.length > 0
            ? seatTargets.slice(0, 9)
            : Array.from({ length: 9 }, (_, i) => ({
                toX: stageW * (0.14 + (i % 4) * 0.24),
                toY: i < 1 ? 82 : i < 5 ? 168 : 254,
              }));

        const stamp = Date.now();
        targets.forEach((pt, idx) => {
          window.setTimeout(() => {
            const flyId = `fly-${stamp}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
            setFlyingGifts((prev) => [
              ...prev.slice(-28),
              {
                id: flyId,
                giftId: params.gift.id,
                icon: params.gift.icon,
                image: params.gift.image,
                fromX: originX,
                fromY: originY,
                toX: pt.toX,
                toY: pt.toY,
                isRebate: true,
              },
            ]);
            window.setTimeout(() => {
              setFlyingGifts((prev) => prev.filter((item) => item.id !== flyId));
              const expId = `exp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`;
              setSeatExplosions((prev) => [
                ...prev.slice(-14),
                {
                  id: expId,
                  x: pt.toX,
                  y: pt.toY,
                  color: params.gift.accent || '#FDE047',
                  icon: params.gift.icon,
                },
              ]);
              window.setTimeout(() => {
                setSeatExplosions((prev) => prev.filter((item) => item.id !== expId));
              }, 750);
            }, 540);
          }, idx * 45);
        });
        return;
      }

      const { fromX, fromY, toX, toY } = resolveGiftTargetCoords(
        params.targetName,
        params.targetSeatNumber
      );
      const flyId = `fly-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      setFlyingGifts((prev) => [
        ...prev.slice(-14),
        {
          id: flyId,
          giftId: params.gift.id,
          icon: params.gift.icon,
          image: params.gift.image,
          fromX,
          fromY,
          toX,
          toY,
          isRebate: params.isRebate,
        },
      ]);

      window.setTimeout(() => {
        setFlyingGifts((prev) => prev.filter((item) => item.id !== flyId));
        const expId = `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setSeatExplosions((prev) => [
          ...prev.slice(-10),
          {
            id: expId,
            x: toX,
            y: toY,
            color: params.isRebate ? '#A855F7' : params.gift.accent || '#FFD700',
            icon: params.gift.icon,
          },
        ]);
        window.setTimeout(() => {
          setSeatExplosions((prev) => prev.filter((item) => item.id !== expId));
        }, 900);
      }, 540);
    },
    [resolveGiftTargetCoords]
  );

  const showNormalGiftBottomBar = React.useCallback(
    (params: {
      senderName: string;
      senderAvatar: string;
      receiverName: string;
      giftId: string;
      giftIcon: string;
      giftImage?: string;
      qty: number;
      comboCount?: number;
      durationMs?: number;
    }) => {
      setNormalGiftBar((prev) => {
        const sameCombo =
          prev &&
          prev.senderName === params.senderName &&
          prev.receiverName === params.receiverName &&
          prev.giftId === params.giftId;
        return {
          id: sameCombo ? prev.id : `ngb-${Date.now()}`,
          senderName: params.senderName,
          senderAvatar: params.senderAvatar,
          receiverName: params.receiverName,
          giftId: params.giftId,
          giftIcon: params.giftIcon,
          giftImage: params.giftImage,
          count:
            typeof params.comboCount === 'number'
              ? params.comboCount
              : sameCombo
              ? prev.count + params.qty
              : params.qty,
        };
      });

      if (normalBarTimerRef.current) {
        window.clearTimeout(normalBarTimerRef.current);
      }
      normalBarTimerRef.current = window.setTimeout(() => {
        setNormalGiftBar(null);
      }, params.durationMs ?? 3000);
    },
    []
  );

  const showRebatePurpleExplosion = React.useCallback(
    (count: number, bonusCoins: number, batchQty = 1) => {
      if (blockEffects) return;
      setRebateOrbExplosion({
        id: `orb-${Date.now()}`,
        count,
        batchQty,
        bonusCoins,
      });
      playGiftCelebrationSound(roomSoundMuted, true);
      if (rebateOrbTimerRef.current) {
        window.clearTimeout(rebateOrbTimerRef.current);
      }
      rebateOrbTimerRef.current = window.setTimeout(() => {
        setRebateOrbExplosion(null);
      }, 1750);
    },
    [blockEffects, roomSoundMuted]
  );

  const pushRebateWinner = React.useCallback(
    (winner: {
      winnerName: string;
      winnerAvatar: string;
      vipLevel: number;
      wealthLevel: number;
      winCoins: number;
      giftName: string;
      giftIcon: string;
      multiplier: number;
    }) => {
      // Green lucky banner strip is strictly reserved for >= 200x multipliers only
      if (winner.multiplier < 200) return;
      const id = `rw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setRebateWinners((prev) => [{ id, ...winner }, ...prev].slice(0, 6));
      setWinnerTickerIndex(0);
    },
    []
  );

  const applyGiftVisualEvent = React.useCallback(
    (params: {
      gift: RoomGift;
      qty: number;
      senderName: string;
      senderAvatar: string;
      targetName: string;
      targetSeatNumber?: number;
      vipLevel: number;
      wealthLevel?: number;
      isRebate?: boolean;
      comboCount?: number;
      rebateGain?: number;
      rebateMultiplier?: number;
      rebateWinCoins?: number;
      isLocalCombo?: boolean;
    }) => {
      const isRebateProGift = params.gift.rebateTier === 'pro';
      const isRebateGift = Boolean(
        params.isRebate || params.gift.isRebate || params.gift.tab === 'rebate'
      );
      const isNormalRebateGift = isRebateGift && !isRebateProGift;
      const valueRate = isRebateProGift ? 0.05 : isNormalRebateGift ? 0.1 : 1.0;

      const fullGiftValue = Math.max(0, Math.round(params.gift.price * params.qty));
      if (!blockEffects) {
        setCatJumping(true);
        // Only full-screen video overlay for regular Luxury Gifts (NOT Rebate/Luck gifts — those fly from center to all mics!)
        if (params.gift.videoUrl && !isRebateGift) {
          playGiftVideo(
            params.gift.videoUrl,
            params.gift.name,
            params.senderName,
            params.qty
          );
        }
      }
      setRoomHeat((h) => h + Math.max(1, Math.round(params.qty * 120 * valueRate)));
      const getSeatHeartKey = (seat?: RoomSeat | null) =>
        seat?.occupant ? (seat.occupantId || seat.occupant).trim() : '';
      const currentSeats = effectiveSeatsRef.current;
      const roomOwnerKey =
        managedUsers.find((u) => u.roomId === activeRoom.id)?.id || activeRoom.id;

      if (params.targetName === 'All') {
        const occupiedSeats = currentSeats.filter((s) => Boolean(s.occupant));
        if (occupiedSeats.length === 0) {
          setUserHearts((prev) => ({
            ...prev,
            [roomOwnerKey]: (prev[roomOwnerKey] ?? 0) + fullGiftValue,
          }));
        } else {
          const base = Math.floor(fullGiftValue / occupiedSeats.length);
          const rem = fullGiftValue % occupiedSeats.length;
          const adds: Record<string, number> = {};
          occupiedSeats.forEach((seat, idx) => {
            const key = getSeatHeartKey(seat);
            if (!key) return;
            const share = base + (idx < rem ? 1 : 0);
            if (share > 0) {
              adds[key] = (adds[key] ?? 0) + share;
            }
          });
          if (Object.keys(adds).length > 0) {
            setUserHearts((prev) => {
              const next = { ...prev };
              Object.entries(adds).forEach(([k, v]) => {
                next[k] = (next[k] ?? 0) + v;
              });
              return next;
            });
          }
        }
      } else {
        const seatByNum =
          typeof params.targetSeatNumber === 'number'
            ? currentSeats.find(
                (s) => s.seatNumber === params.targetSeatNumber && Boolean(s.occupant)
              )
            : undefined;
        const seatByName = currentSeats.find(
          (s) =>
            Boolean(s.occupant) &&
            (s.occupant === params.targetName ||
              params.targetName.includes(s.occupant as string) ||
              (s.occupant as string).includes(params.targetName))
        );
        const matchedSeat = seatByNum ?? seatByName;
        const matchedUser = managedUsers.find(
          (u) => u.id === params.targetName || u.name === params.targetName
        );
        const targetKey =
          getSeatHeartKey(matchedSeat) ||
          matchedUser?.id ||
          (params.targetName === userName ? activeId : params.targetName) ||
          roomOwnerKey;
        if (targetKey && fullGiftValue > 0) {
          setUserHearts((prev) => ({
            ...prev,
            [targetKey]: (prev[targetKey] ?? 0) + fullGiftValue,
          }));
        }
      }
      playGiftCelebrationSound(roomSoundMuted, params.gift.price * params.qty >= 25_000);

      if (catJumpTimerRef.current) {
        window.clearTimeout(catJumpTimerRef.current);
      }
      catJumpTimerRef.current = window.setTimeout(() => setCatJumping(false), 1200);

      const isWatchGift = params.gift.id === 'g-royal-watch';

      if (!blockEffects) {
        if (isWatchGift) {
          const playKey = Date.now();
          setWatchGiftPlay({ id: `watch-${playKey}`, key: playKey });
          if (watchGiftTimerRef.current) {
            window.clearTimeout(watchGiftTimerRef.current);
          }
          watchGiftTimerRef.current = window.setTimeout(() => {
            setWatchGiftPlay(null);
          }, 5500);
        } else {
          spawnFlyGiftAndExplosion({
            gift: params.gift,
            targetName: params.targetName,
            targetSeatNumber: params.targetSeatNumber,
            isRebate: isRebateGift,
          });
        }
      }

      if (isRebateGift) {
        const nextCount = params.comboCount ?? params.qty;
        const proGain = params.rebateGain ?? params.gift.price * params.qty;
        if (isRebateProGift) {
          setRebatePrizePool((p) => p + Math.round(params.gift.price * params.qty * 0.85));
        }
        setRebateBottomBar({
          id: `rbb-${Date.now()}`,
          senderName: params.senderName,
          senderAvatar: params.senderAvatar,
          receiverName: params.targetName,
          gift: params.gift,
          count: nextCount,
          totalProCoins: proGain,
        });
        if (rebateBarTimerRef.current) {
          window.clearTimeout(rebateBarTimerRef.current);
        }
        rebateBarTimerRef.current = window.setTimeout(
          () => {
            setRebateBottomBar(null);
          },
          params.isLocalCombo ? 3_800 : 3_200
        );

        if ((params.rebateWinCoins ?? 0) > 0 && (params.rebateMultiplier ?? 0) > 0) {
          const mult = params.rebateMultiplier ?? 0;
          if (mult >= 100) {
            // >= 100x goes ONLY UP to the top banner strip (NEVER in the center ball)
            if (!params.isLocalCombo) {
              setRebatePrizePool((p) => Math.max(500_000_000, p - (params.rebateWinCoins ?? 0)));
            }
            pushRebateWinner({
              winnerName: params.senderName,
              winnerAvatar: params.senderAvatar,
              vipLevel: params.vipLevel,
              wealthLevel: params.wealthLevel ?? 1,
              winCoins: params.rebateWinCoins ?? 0,
              giftName: params.gift.name,
              giftIcon: params.gift.icon,
              multiplier: mult,
            });
          } else if (!blockEffects) {
            // < 100x shows ONLY in the center purple ball (NEVER in the top banner strip)
            showRebatePurpleExplosion(mult, params.rebateWinCoins ?? 0, params.qty);
          }
        }
      } else if (!isWatchGift) {
        showNormalGiftBottomBar({
          senderName: params.senderName,
          senderAvatar: params.senderAvatar,
          receiverName: params.targetName,
          giftId: params.gift.id,
          giftIcon: params.gift.icon,
          giftImage: params.gift.image,
          qty: params.qty,
          comboCount: params.comboCount,
          durationMs: params.isLocalCombo ? 15_500 : 3_000,
        });
      }
    },
    [
      activeId,
      activeRoom.id,
      blockEffects,
      managedUsers,
      playGiftVideo,
      pushRebateWinner,
      roomSoundMuted,
      showNormalGiftBottomBar,
      showRebatePurpleExplosion,
      spawnFlyGiftAndExplosion,
      userName,
    ]
  );

  useEffect(() => {
    return () => {
      if (normalBarTimerRef.current) window.clearTimeout(normalBarTimerRef.current);
      if (rebateBarTimerRef.current) window.clearTimeout(rebateBarTimerRef.current);
      if (rebateOrbTimerRef.current) window.clearTimeout(rebateOrbTimerRef.current);
      if (catJumpTimerRef.current) window.clearTimeout(catJumpTimerRef.current);
      if (watchGiftTimerRef.current) window.clearTimeout(watchGiftTimerRef.current);
    };
  }, []);

  // Persist 7-day Rebate records + Jackpot Pool + Lucky Day Ranking (UTC+3)
  useEffect(() => {
    try {
      const cutoff = Date.now() - SEVEN_DAYS_MS;
      const pruned = rebateWinRecords.filter((r) => r.timestampMs >= cutoff).slice(0, 120);
      window.localStorage.setItem(REBATE_RECORDS_STORAGE_KEY, JSON.stringify(pruned));
    } catch {
      // ignore storage errors
    }
  }, [rebateWinRecords]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        REBATE_JACKPOT_STORAGE_KEY,
        JSON.stringify({
          jackpotPool: normalJackpotPool,
          dayKey: luckyDayDateKey,
          entries: luckyDayEntries,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [normalJackpotPool, luckyDayDateKey, luckyDayEntries]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/lucky-gift/pool')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.ok) return;
        if (typeof data.luckyPoolBalance === 'number' && Number.isFinite(data.luckyPoolBalance)) {
          setRebatePrizePool(data.luckyPoolBalance);
        }
        if (
          typeof data.jackpotReserveBalance === 'number' &&
          Number.isFinite(data.jackpotReserveBalance)
        ) {
          setNormalJackpotPool(data.jackpotReserveBalance);
        }
      })
      .catch(() => {
        // Keep current displayed pool if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Live UTC+3 Countdown & 23:59:59 Settlement (NO.1 50%, NO.2 35%, NO.3 15%)
  useEffect(() => {
    const tick = () => {
      const { dayKey, secondsLeft } = getUtcPlus3Info();
      setUtc3CountdownSec(secondsLeft);
      if (dayKey !== luckyDayDateKey) {
        const ranked = [...luckyDayEntries].sort((a, b) => b.returnedCoins - a.returnedCoins);
        const top3 = ranked.slice(0, 3);
        const ratios = [0.5, 0.35, 0.15];
        if (normalJackpotPool > 0 && top3.length > 0) {
          top3.forEach((entry, idx) => {
            if (entry.userId === activeId) {
              const share = Math.round(normalJackpotPool * ratios[idx]);
              if (share > 0) {
                onRoomBonusCoins(share, `Lucky Day NO.${idx + 1} (${Math.round(ratios[idx] * 100)}%)`);
              }
            }
          });
        }
        setNormalJackpotPool(0);
        setLuckyDayEntries([]);
        setLuckyDayDateKey(dayKey);
      }
    };
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, [activeId, luckyDayDateKey, luckyDayEntries, normalJackpotPool, onRoomBonusCoins]);

  // Rotate Top Rebate Winner Bar cleanly when multiple winners exist
  useEffect(() => {
    if (rebateWinners.length <= 1) return;
    const t = window.setInterval(() => {
      setWinnerTickerIndex((idx) => (idx + 1) % rebateWinners.length);
    }, 4000);
    return () => window.clearInterval(t);
  }, [rebateWinners.length]);

  const currentUserManagedRecord = useMemo(
    () => managedUsers.find((u) => u.id === activeId),
    [managedUsers, activeId]
  );

  // Hidden Mode (Invisible): ONLY Official (ID 10000 / isOwner) & Super Admin
  const canUseHiddenMode =
    activeId === '10000' ||
    Boolean(currentUserManagedRecord?.isOwner || currentUserManagedRecord?.roles.superAdmin);
  // Enter Locked Room Without Passcode: Official, Super Admin, & Admin
  const canEnterLockedRoom = canUseHiddenMode || Boolean(currentUserManagedRecord?.roles.admin);
  const effectiveHiddenMode = canUseHiddenMode && Boolean(profile.svipStealthMode);

  const agoraVoice = useAgoraVoiceRoom({
    inRoom,
    roomId: activeRoom.id,
    userId: activeId,
    userName,
    userAvatar: userAvatarSrc,
    micOn,
    stealth: effectiveHiddenMode,
    onRemoteChat: (entry) => {
      if (entry.sender === 'Room announcement') {
        setRoomAnnouncement(entry.text ?? '');
        return;
      }
      setChatFeed((prev) => {
        if (prev.some((m) => m.id === entry.id)) return prev;
        return [...prev.slice(-18), entry];
      });
    },
    onRemoteGift: (evt) => {
      const matchedGift: RoomGift = ROOM_GIFTS.find((g) => g.id === evt.gift.id) ?? {
        id: evt.gift.id || 'remote-gift',
        name: evt.gift.name,
        price: evt.gift.price,
        icon: evt.gift.icon,
        accent: evt.isRebate ? '#A855F7' : '#FFD700',
        category: evt.isRebate ? ('rebate' as const) : ('luxury' as const),
        tab: evt.isRebate ? ('rebate' as const) : ('gift' as const),
        image: evt.gift.image,
        isRebate: evt.isRebate,
      };
      applyGiftVisualEvent({
        gift: matchedGift,
        qty: evt.quantity,
        senderName: evt.senderName,
        senderAvatar:
          evt.senderAvatar || '/src/assets/images/vip_user_avatar_1796472708211.jpg',
        targetName: evt.targetName,
        targetSeatNumber: evt.targetSeatNumber,
        vipLevel: evt.vipLevel,
        wealthLevel: evt.wealthLevel ?? 1,
        isRebate: evt.isRebate,
        comboCount: evt.comboCount,
        rebateGain: evt.rebateGain,
        rebateMultiplier: evt.rebateMultiplier,
        rebateWinCoins: evt.rebateWinCoins,
      });

      // Deposit 100% of EVERY gift price into local receiver's Jewels/Diamonds Wallet immediately
      if (evt.senderId !== activeId && onReceiveRebateProDiamonds) {
        const totalCoins = matchedGift.price * evt.quantity;
        const totalDeposit = Math.max(0, Math.round(totalCoins));
        const isLocalHost = activeRoom.id === activeId || hostSeat?.occupantId === activeId;
        const isLocalSeated = Boolean(currentUserSeat);
        const matchesTarget =
          (typeof evt.targetSeatNumber === 'number' &&
            currentUserSeat?.seatNumber === evt.targetSeatNumber) ||
          evt.targetName === userName ||
          (evt.targetName === 'Host' && isLocalHost) ||
          (evt.targetName === 'All' && (isLocalSeated || isLocalHost));

        if (matchesTarget && totalDeposit > 0) {
          const occupiedCount =
            evt.targetName === 'All'
              ? Math.max(1, effectiveSeats.filter((s) => s.occupant).length)
              : 1;
          const myShare = Math.max(1, Math.round(totalDeposit / occupiedCount));
          onReceiveRebateProDiamonds(myShare, evt.senderName, matchedGift.name);
        }
      }

      // Update live Gold Coin Ball in room whenever a gift is sent
      const remoteGiftShare = Math.max(1, Math.round(matchedGift.price * evt.quantity * 0.05));
      setRoomGoldBallCoins((c) => c + remoteGiftShare);
      setCoinRainState((prev) => ({
        ...prev,
        poolCoins: prev.poolCoins + remoteGiftShare,
      }));

      if (evt.chatEntry) {
        const entry = evt.chatEntry;
        setChatFeed((prev) => {
          if (prev.some((m) => m.id === entry.id)) return prev;
          return [...prev.slice(-18), entry];
        });
      }
    },
    onSeatStateSync: (serverSeats, serverAllLocked) => {
      setSyncedSeats(serverSeats);
      setAllMicsLocked(serverAllLocked);
    },
    onNotify: onShowToast,
  });

  // Cleanup Top Winner banner timer on unmount
  useEffect(() => {
    return () => {
      if (topWinnerTimerRef.current) {
        window.clearTimeout(topWinnerTimerRef.current);
      }
    };
  }, []);

  const formatWinnerBillions = (amountCoins: number): string => {
    const b = amountCoins / 1_000_000_000;
    return Number.isInteger(b) ? String(b) : b.toFixed(1).replace(/\.0$/, '');
  };

  const triggerTopWinnerBanner = (winner: {
    winnerName: string;
    winnerAvatar: string;
    winAmount: number;
    gameName: string;
    rank?: number;
  }) => {
    // STRICT rule: Blue game banner ONLY shows for Top 1 winning >= 500B
    if ((winner.rank ?? 1) !== 1 || winner.winAmount < 500_000_000_000) {
      return;
    }
    if (topWinnerTimerRef.current) {
      window.clearTimeout(topWinnerTimerRef.current);
    }
    setTopWinnerBanner({
      id: Date.now(),
      winnerName: winner.winnerName,
      winnerAvatar: winner.winnerAvatar,
      winAmount: winner.winAmount,
      gameName: winner.gameName,
    });
    topWinnerTimerRef.current = window.setTimeout(() => {
      setTopWinnerBanner(null);
      topWinnerTimerRef.current = null;
    }, 5500);
  };

  // Deep-link from Medal Center -> Enter Room & open Gift Box to exact Medal Gift
  useEffect(() => {
    if (!pendingGiftId) return;
    const targetGift =
      ROOM_GIFTS.find((g) => g.id === pendingGiftId) ??
      ROOM_GIFTS.find((g) => g.tab === 'Medal') ??
      ROOM_GIFTS[0];
    setActiveRoom(ROOM_LISTINGS[0]);
    setInRoom(true);
    setGiftRecentOnly(false);
    setGiftTab(targetGift.tab === 'CP' ? 'CP' : 'gift');
    setSelectedGift(targetGift);
    setActivePopup('gift');
    onClearPendingGift?.();
  }, [pendingGiftId, onClearPendingGift]);

  // Rocket countdown ticker
  useEffect(() => {
    if (!inRoom) return;
    const interval = window.setInterval(() => {
      setRocketCountdownSec((s) => (s > 0 ? s - 1 : 4 * 3600 + 48 * 60 + 7));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [inRoom]);

  const formatCountdown = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `00 : ${String(hrs).padStart(2, '0')} : ${String(mins).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`;
  };

  // Keep activeRoom synced with dynamic updates (e.g. edited room name / cover / country / tag / private / banned status)
  useEffect(() => {
    const updated = rooms.find((r) => r.id === activeRoom.id);
    if (
      updated &&
      (updated.name !== activeRoom.name ||
        updated.host !== activeRoom.host ||
        updated.coverImage !== activeRoom.coverImage ||
        updated.country !== activeRoom.country ||
        updated.tag !== activeRoom.tag ||
        Boolean(updated.isPrivate) !== Boolean(activeRoom.isPrivate))
    ) {
      setActiveRoom(updated);
    }
    if (inRoom && bannedRoomIds.includes(activeRoom.id)) {
      setInRoom(false);
      onShowToast('⛔ تم حظر هذه الغرفة من الإدارة الرسمية');
    }
  }, [
    rooms,
    bannedRoomIds,
    activeRoom.id,
    activeRoom.name,
    activeRoom.host,
    activeRoom.coverImage,
    activeRoom.country,
    activeRoom.tag,
    activeRoom.isPrivate,
    inRoom,
    onShowToast,
  ]);

  useEffect(() => {
    if (!inRoom || !onRecordRoomSupportVisit) return;
    if (!effectiveHiddenMode) {
      onRecordRoomSupportVisit(activeRoom.id, activeId);
    }
    agoraVoice.participants.forEach((p) => {
      if (p.userId && (!effectiveHiddenMode || p.userId !== activeId)) {
        onRecordRoomSupportVisit(activeRoom.id, p.userId);
      }
    });
  }, [
    inRoom,
    onRecordRoomSupportVisit,
    activeRoom.id,
    activeId,
    agoraVoice.participants,
    effectiveHiddenMode,
  ]);

  // Filtered YoYo Room List (ALWAYS pins My Room 10000 first, Customer Service 1063 second; hides private rooms unless owner or Official/Super Admin)
  const filteredRooms = useMemo(() => {
    let list = rooms;
    if (roomTab === 'Mine') {
      list = rooms.filter(
        (r) => r.id === activeId || r.host === userName || r.category === 'Mine'
      );
    } else if (roomTab === 'Fun') {
      list = rooms.filter(
        (r) =>
          (!r.isPrivate || r.id === activeId || r.host === userName || canEnterLockedRoom) &&
          (r.id === '10000' || r.category === 'Fun')
      );
    } else {
      list = rooms.filter(
        (r) => !r.isPrivate || r.id === activeId || r.host === userName || canEnterLockedRoom
      );
    }

    if (countryFilter !== 'ALL') {
      list = list.filter((r) => r.country === countryFilter);
    }

    return [...list].sort((a, b) => {
      const aPinned = Boolean(a.isPinned);
      const bPinned = Boolean(b.isPinned);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      if (a.id === '10000') return -1;
      if (b.id === '10000') return 1;
      if (a.id === '1063') return -1;
      if (b.id === '1063') return 1;
      return 0;
    });
  }, [rooms, roomTab, countryFilter, activeId, userName, canEnterLockedRoom]);

  const effectiveSeats = inRoom && syncedSeats && syncedSeats.length > 0 ? syncedSeats : seats;
  effectiveSeatsRef.current = effectiveSeats;
  const hostSeat = effectiveSeats.find((s) => s.seatNumber === 0) ?? effectiveSeats[0];
  const micSeats = useMemo(
    () =>
      Array.from({ length: activeMicCount }, (_, idx) => {
        const seatNumber = idx + 1;
        return (
          effectiveSeats.find((s) => s.seatNumber === seatNumber) ?? {
            seatNumber,
            occupant: null,
            isLocked: false,
          }
        );
      }),
    [effectiveSeats, activeMicCount]
  );
  const currentUserSeat = effectiveSeats.find((s) =>
    s.occupantId ? s.occupantId === activeId : s.occupant === userName || s.occupant === 'Adam_Royal'
  );

  useEffect(() => {
    if (giftTarget === 'All') return;
    const stillOnMic = effectiveSeats.some(
      (s) => Boolean(s.occupant) && s.occupant === giftTarget
    );
    if (!stillOnMic) {
      setGiftTarget('All');
    }
  }, [effectiveSeats, giftTarget]);

  const roomVisitors = useMemo(() => {
    const list: {
      userId: string;
      userName: string;
      avatar: string;
      isSelf: boolean;
      seatLabel?: string;
    }[] = [];
    const seenIds = new Set<string>();

    const addVisitor = (
      visitorId: string,
      visitorName: string,
      visitorAvatar: string,
      isSelf = false
    ) => {
      const key = visitorId || visitorName;
      if (!key || seenIds.has(key)) return;
      seenIds.add(key);
      const seatedOn = effectiveSeats.find(
        (s) =>
          s.occupant &&
          (s.occupantId ? s.occupantId === visitorId : s.occupant === visitorName)
      );
      list.push({
        userId: key,
        userName: visitorName,
        avatar: visitorAvatar || '/src/assets/images/vip_user_avatar_1796472708211.jpg',
        isSelf,
        seatLabel: seatedOn
          ? seatedOn.seatNumber === 0
            ? 'Host'
            : `No.${seatedOn.seatNumber}`
          : undefined,
      });
    };

    agoraVoice.participants.forEach((p) => {
      if (effectiveHiddenMode && p.userId === activeId) return;
      addVisitor(p.userId, p.userName, p.avatar, p.userId === activeId);
    });

    if (inRoom && !effectiveHiddenMode) {
      addVisitor(activeId, userName, userAvatarSrc, true);
    }

    effectiveSeats.forEach((s) => {
      if (s.occupant) {
        addVisitor(
          s.occupantId || s.occupant,
          s.occupant,
          s.occupantAvatar || '/src/assets/images/vip_user_avatar_1796472708211.jpg',
          s.occupantId ? s.occupantId === activeId : s.occupant === userName
        );
      }
    });

    return list;
  }, [
    agoraVoice.participants,
    inRoom,
    activeId,
    userName,
    userAvatarSrc,
    effectiveSeats,
    effectiveHiddenMode,
  ]);

  const visibleGifts = useMemo(() => {
    if (giftRecentOnly) {
      return ROOM_GIFTS.slice(0, 8);
    }
    if (giftTab === 'CP') {
      return ROOM_GIFTS.filter((g) => g.tab === 'CP');
    }
    return ROOM_GIFTS.filter((g) => g.tab === 'gift');
  }, [giftTab, giftRecentOnly]);

  const sortedLuckyDayRanking = useMemo(
    () => [...luckyDayEntries].sort((a, b) => b.returnedCoins - a.returnedCoins),
    [luckyDayEntries]
  );

  const last7DaysWinningRecords = useMemo(() => {
    const cutoff = Date.now() - SEVEN_DAYS_MS;
    return rebateWinRecords
      .filter((r) => r.timestampMs >= cutoff)
      .sort((a, b) => b.timestampMs - a.timestampMs);
  }, [rebateWinRecords]);

  const my7DaysRecords = useMemo(
    () => last7DaysWinningRecords.filter((r) => r.winnerId === activeId),
    [last7DaysWinningRecords, activeId]
  );

  const activeVipTier = profile.activeVipTier ?? 0;
  const effectiveSvipLevel = svipLevel || profile.activeSvipTier || 0;

  const buildFullProfileFromSeat = useCallback(
    (seat: RoomSeat): FullProfileTarget => {
      const rawName = (seat.occupant || '').trim();
      const cleanName = rawName.replace(/\s*[\u{1F1E6}-\u{1F1FF}]{2}\s*$/u, '').trim();
      const isSelf = Boolean(
        seat.occupantId ? seat.occupantId === activeId : rawName === userName
      );
      const matchedManaged =
        managedUsers.find(
          (u) =>
            u.id === seat.occupantId ||
            u.name.toLowerCase() === rawName.toLowerCase() ||
            u.name.toLowerCase() === cleanName.toLowerCase()
        ) ?? (isSelf ? managedUsers.find((u) => u.id === activeId) : undefined);

      const knownPresets: Record<
        string,
        {
          id: string;
          avatar: string;
          countryFlag: string;
          gender: 'male' | 'female';
          wealthLv: number;
          charmLv: number;
          vipTier: number;
          svipLevel: number;
          roomName: string;
          bio: string;
          followers: number;
          following: number;
          giftsReceived: number;
        }
      > = {
        Adam_Royal: {
          id: '10000',
          avatar: '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg',
          countryFlag: '🇲🇦',
          gender: 'male',
          wealthLv: 120,
          charmLv: 88,
          vipTier: 1,
          svipLevel: 1,
          roomName: 'KINGDOM OF MOROCCO 👑',
          bio: 'Royal Family Founder · Morocco 🇲🇦',
          followers: 8420,
          following: 65,
          giftsReceived: 1940,
        },
        'U.S.M': {
          id: '10072882',
          avatar: '/src/assets/images/vip_yara4_sapphire_lion_1796659967601.jpg',
          countryFlag: '🇺🇸',
          gender: 'male',
          wealthLv: 48,
          charmLv: 36,
          vipTier: 2,
          svipLevel: 0,
          roomName: 'USA Royal Lounge 🇺🇸',
          bio: 'Music, Games & Good Vibes 🎮',
          followers: 2150,
          following: 118,
          giftsReceived: 430,
        },
      };
      const preset = knownPresets[cleanName];

      const uid = isSelf
        ? activeId
        : matchedManaged?.id ??
          seat.occupantId ??
          preset?.id ??
          (seat.isHost ? '10032570' : '10072882');

      const countryFlag = isSelf
        ? matchedManaged?.countryFlag ?? profile.countryFlag ?? '🇲🇦'
        : matchedManaged?.countryFlag ?? preset?.countryFlag ?? (cleanName === 'U.S.M' ? '🇺🇸' : '🇲🇦');

      const displayName = isSelf ? userName : cleanName || rawName;
      const panelVipTier = isSelf
        ? activeVipTier
        : matchedManaged
        ? matchedManaged.vipType === 'vip'
          ? matchedManaged.vipTier
          : 2
        : preset?.vipTier ?? 2;
      const panelSvipLevel = isSelf
        ? effectiveSvipLevel
        : matchedManaged?.vipType === 'svip'
        ? matchedManaged.vipTier
        : preset?.svipLevel ?? 0;

      return {
        id: uid,
        name: cleanName || rawName,
        displayName,
        avatar: isSelf
          ? userAvatarSrc
          : matchedManaged?.avatar ??
            seat.occupantAvatar ??
            preset?.avatar ??
            '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg',
        countryFlag,
        countryName: isSelf ? profile.countryName : undefined,
        gender: (isSelf
          ? profile.gender === 'female'
            ? 'female'
            : 'male'
          : matchedManaged?.gender ?? preset?.gender ?? 'male') as 'male' | 'female',
        birthday: isSelf ? profile.birthday : undefined,
        wealthLv: isSelf ? wealthLevel : matchedManaged?.supportLevel ?? preset?.wealthLv ?? 22,
        charmLv: isSelf ? charmLevel : matchedManaged?.receivingLevel ?? preset?.charmLv ?? 18,
        vipTier: panelVipTier,
        svipLevel: panelSvipLevel,
        isSelf,
        isOwner: Boolean(isSelf ? matchedManaged?.isOwner || activeId === '10000' : matchedManaged?.isOwner),
        roles: matchedManaged?.roles ?? {
          bd: false,
          admin: false,
          superAdmin: false,
          rechargeAgency: false,
        },
        roomName: isSelf
          ? activeRoom.name
          : matchedManaged?.roomName ?? preset?.roomName ?? `${cleanName}'s Room`,
        bio: isSelf
          ? profile.bio || 'Official VIP Member'
          : preset?.bio ?? `VIP Member in ${activeRoom.name}`,
        followers:
          uid === '10000' || Boolean(matchedManaged?.isOwner)
            ? preset?.followers ?? 1431
            : 0,
        following:
          uid === '10000' || Boolean(matchedManaged?.isOwner)
            ? preset?.following ?? 1030
            : 0,
        visitors: isSelf ? 33 : 18,
        giftsReceived: isSelf ? 2480 : preset?.giftsReceived ?? 320,
        familyName: '',
        cpPartner: isSelf
          ? (() => {
              const cp = loadCpState();
              if (!cp.hasCp || !cp.partnerName) return null;
              return {
                name: cp.partnerName,
                avatar: cp.partnerAvatar || '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg',
                level: getCpLevelFromIntimacy(cp.intimacy),
              };
            })()
          : null,
        seatNumber: seat.seatNumber,
      };
    },
    [activeId, activeRoom.name, activeVipTier, charmLevel, effectiveSvipLevel, managedUsers, profile.bio, profile.birthday, profile.countryFlag, profile.countryName, profile.gender, userAvatarSrc, userName, wealthLevel]
  );

  const handleOccupiedMicTap = useCallback(
    (seat: RoomSeat) => {
      const userKey = seat.occupantId || seat.occupant || `seat-${seat.seatNumber}`;
      const state = profileTapRef.current;

      if (state.userKey !== userKey) {
        if (state.timer) window.clearTimeout(state.timer);
        state.userKey = userKey;
        state.count = 0;
      }

      state.count += 1;

      if (state.count === 1) {
        // 1st tap = Mini Profile
        setProfileCardSeat(seat);
        if (state.timer) window.clearTimeout(state.timer);
        state.timer = window.setTimeout(() => {
          profileTapRef.current.count = 0;
          profileTapRef.current.timer = null;
        }, 1500);
        return;
      }

      // 2nd tap within 1.5s = Full Profile
      if (state.timer) window.clearTimeout(state.timer);
      state.count = 0;
      state.timer = null;
      setProfileCardSeat(null);
      setFullProfileTarget(buildFullProfileFromSeat(seat));
    },
    [buildFullProfileFromSeat]
  );
  const frameTier = profile.equippedVipFrameTier || activeVipTier;
  const svipFrameTier = profile.equippedSvipFrameTier || effectiveSvipLevel;
  const equippedMedalId = profile.equippedMedalId ?? 'm-founder';
  const activeTierCfg = activeVipTier > 0 ? getVipTierConfig(activeVipTier) : null;
  const activeSvipCfg = effectiveSvipLevel > 0 ? getSvipTierConfig(effectiveSvipLevel) : null;

  const isCurrentRoomOwner = activeRoom.id === activeId || activeRoom.host === userName;

  // Reload Coin Rain daily state when switching account ID or UTC+3 midnight resets
  useEffect(() => {
    const todayKey = getCoinRainUtc3Info().dayKey;
    try {
      const raw = window.localStorage.getItem(`smixe_coin_rain_v1_${activeId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as CoinRainDailyState;
        if (parsed && parsed.dayKey === todayKey && parsed.progress && parsed.claimed) {
          setCoinRainState({ ...parsed, poolCoins: 0, poolClaimed: false });
          return;
        }
      }
    } catch {
      // ignore
    }
    setCoinRainState(createEmptyCoinRainState(todayKey));
  }, [activeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        `smixe_coin_rain_v1_${activeId}`,
        JSON.stringify(coinRainState)
      );
    } catch {
      // ignore storage errors
    }
  }, [activeId, coinRainState]);

  // Increment mic minutes every 60s when seated on mic in room
  useEffect(() => {
    if (!inRoom || !currentUserSeat || !micOn) return;
    const timer = window.setInterval(() => {
      const targetTaskId = isCurrentRoomOwner ? 'o_mic_10' : 'p_mic_10';
      setCoinRainState((prev) => ({
        ...prev,
        progress: {
          ...prev.progress,
          [targetTaskId]: Math.min(10, (prev.progress[targetTaskId] ?? 0) + 1),
        },
      }));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [inRoom, currentUserSeat, micOn, isCurrentRoomOwner]);

  // Track coin increases from wallet recharge
  useEffect(() => {
    if (coins > coinRainPrevCoinsRef.current && !coinRainOpen && !inRoom) {
      setCoinRainState((prev) => ({
        ...prev,
        progress: {
          ...prev.progress,
          p_recharge: 1,
        },
      }));
    }
    coinRainPrevCoinsRef.current = coins;
  }, [coins, coinRainOpen, inRoom]);

  // Auto-drop Coin Rain task rewards directly into user's wallet as soon as targets complete (no manual claim needed)
  useEffect(() => {
    const completedUnclaimed = COIN_RAIN_TASKS.filter((task) => {
      if (coinRainState.claimed[task.id]) return false;
      const prog =
        task.id === 'p_online_6' || task.id === 'o_online_6'
          ? Math.max(coinRainState.progress[task.id] ?? 0, roomVisitors.length)
          : coinRainState.progress[task.id] ?? 0;
      return prog >= task.target;
    });
    if (completedUnclaimed.length === 0) return;

    setCoinRainState((prev) => {
      const nextClaimed = { ...prev.claimed };
      completedUnclaimed.forEach((t) => {
        nextClaimed[t.id] = true;
      });
      return { ...prev, claimed: nextClaimed };
    });

    completedUnclaimed.forEach((t) => {
      const finalReward = activeVipTier > 0 ? t.reward * 2 : t.reward;
      onRoomBonusCoins(finalReward, `Coin Rain: ${t.title}`, true);
    });
    playWinSound(roomSoundMuted, true);
  }, [coinRainState.progress, coinRainState.claimed, roomVisitors.length, activeVipTier, onRoomBonusCoins, roomSoundMuted]);

  const coinRainClaimableCount = useMemo(() => {
    const poolReady = !coinRainState.poolClaimed && coinRainState.poolCoins > 0 ? 1 : 0;
    const tasksReady = COIN_RAIN_TASKS.filter((task) => {
      if (coinRainState.claimed[task.id]) return false;
      const prog =
        task.id === 'p_online_6' || task.id === 'o_online_6'
          ? Math.max(coinRainState.progress[task.id] ?? 0, roomVisitors.length)
          : coinRainState.progress[task.id] ?? 0;
      return prog >= task.target;
    }).length;
    return poolReady + tasksReady;
  }, [coinRainState, roomVisitors.length]);

  const clearWhiteLionTimers = React.useCallback(() => {
    whiteLionTimersRef.current.forEach((id) => window.clearTimeout(id));
    whiteLionTimersRef.current = [];
  }, []);

  const startWhiteLionReveal = React.useCallback(
    (playKey: number) => {
      if (whiteLionRevealedKeyRef.current === playKey) return;
      whiteLionRevealedKeyRef.current = playKey;
      clearWhiteLionTimers();
      setWhiteLionPhase('reveal');
      const fadeTimer = window.setTimeout(() => {
        setWhiteLionPhase('fadeout');
      }, 2000);
      const endTimer = window.setTimeout(() => {
        setWhiteLionPhase('idle');
      }, 2550);
      whiteLionTimersRef.current.push(fadeTimer, endTimer);
    },
    [clearWhiteLionTimers]
  );

  const isVipEntranceEquipped =
    profile.equippedEntranceId === 'vip-pack-entrance' ||
    profile.equippedCarId === 'vip-pack-car';

  const triggerWhiteLionEntrance = React.useCallback(() => {
    if (activeVipTier < 1 || activeVipTier > 7 || blockEffects || !isVipEntranceEquipped) return;
    if (hasPlayedEntranceRef.current) return;
    hasPlayedEntranceRef.current = true;
    setHasPlayedEntrance(true);
    clearWhiteLionTimers();
    setWhiteLionPhase('playing');
    setWhiteLionPlayKey((k) => k + 1);
  }, [activeVipTier, blockEffects, isVipEntranceEquipped, clearWhiteLionTimers]);

  // Trigger VIP1-VIP7 official entrance video ONLY when VIP entrance/car is the active item in My backpack
  useEffect(() => {
    if (!inRoom || blockEffects || !isVipEntranceEquipped) {
      if (!inRoom) {
        hasPlayedEntranceRef.current = false;
        setHasPlayedEntrance(false);
      }
      clearWhiteLionTimers();
      setWhiteLionPhase('idle');
      if (whiteLionVideoRef.current) {
        whiteLionVideoRef.current.pause();
      }
      return;
    }
    if (activeVipTier >= 1 && activeVipTier <= 7 && !hasPlayedEntrance && !hasPlayedEntranceRef.current) {
      triggerWhiteLionEntrance();
    }
  }, [
    inRoom,
    blockEffects,
    isVipEntranceEquipped,
    activeRoom.id,
    activeVipTier,
    hasPlayedEntrance,
    clearWhiteLionTimers,
    triggerWhiteLionEntrance,
  ]);

  // Suppress separate sliding top banner while the official VIP1-VIP7 fullscreen entrance video handles entry
  useEffect(() => {
    if (!inRoom || blockEffects || !isVipEntranceEquipped) {
      if (!inRoom) vipEntrancePlayedRef.current = false;
      setVipEntranceBannerVisible(false);
      return;
    }
    setVipEntranceBannerVisible(false);
  }, [inRoom, blockEffects, isVipEntranceEquipped, activeRoom.id, activeVipTier]);

  // Play the official VIP1-VIP7 entrance video once with clear audio + safety fallback
  useEffect(() => {
    if (
      whiteLionPlayKey === 0 ||
      lastPlayedVideoKeyRef.current === whiteLionPlayKey ||
      activeVipTier < 1 ||
      activeVipTier > 7 ||
      !isVipEntranceEquipped ||
      !inRoom ||
      blockEffects
    ) {
      return;
    }
    lastPlayedVideoKeyRef.current = whiteLionPlayKey;
    const video = whiteLionVideoRef.current;
    if (video) {
      video.currentTime = 0;
      video.muted = roomSoundMuted;
      video.volume = roomSoundMuted ? 0 : 1.0;
      void video.play().catch(() => {
        video.muted = true;
        void video.play().catch(() => {});
      });
    }
    const safetyRevealTimer = window.setTimeout(() => {
      startWhiteLionReveal(whiteLionPlayKey);
    }, 9000);
    whiteLionTimersRef.current.push(safetyRevealTimer);
  }, [
    whiteLionPlayKey,
    activeVipTier,
    isVipEntranceEquipped,
    inRoom,
    blockEffects,
    roomSoundMuted,
    startWhiteLionReveal,
  ]);

  useEffect(() => () => clearWhiteLionTimers(), [clearWhiteLionTimers]);

  const equippedBackpackFrame = profile.equippedBackpackFrameId
    ? backpackItems.find((it) => it.id === profile.equippedBackpackFrameId)
    : undefined;
  const equippedEventTitle = profile.equippedEventTitleId
    ? backpackItems.find((it) => it.id === profile.equippedEventTitleId)
    : undefined;
  const equippedBubble = profile.equippedBubbleId
    ? backpackItems.find((it) => it.id === profile.equippedBubbleId)
    : undefined;
  const equippedCardBg = profile.equippedCardBgId
    ? backpackItems.find((it) => it.id === profile.equippedCardBgId)
    : undefined;

  const proceedEnterRoom = (room: RoomListing) => {
    setSyncedSeats(null);
    setChatFeed(INITIAL_ROOM_CHAT);
    setShareRoomSheetOpen(false);
    setExitRoomSheetOpen(false);
    setActiveRoom(room);
    setIsPrivateRoom(Boolean(room.isPrivate));
    setPrivateRoomPassword(room.privatePassword || '4271');
    setRoomTopic(room.tag);
    setRoomAnnouncement((room.announcement ?? '').trim());
    setRoomGoldBallCoins(0);
    setUserHearts({});
    setGiftTarget('All');
    setCoinRainState((prev) => ({ ...prev, poolCoins: 0, poolClaimed: false }));
    onSetRoomMinimized?.(false);
    setInRoom(true);
    if (!blockEffects && onTriggerRoleEntry) {
      const userAvatarForEntry =
        profile.avatarType === 'custom' && profile.customAvatarUrl
          ? profile.customAvatarUrl
          : profile.avatarType === 'vip_photo'
          ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
          : '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg';
      const equippedEntrance = profile.equippedEntranceId
        ? backpackItems.find(
            (it) => it.id === profile.equippedEntranceId && Boolean(it.videoUrl)
          )
        : undefined;
      const equippedCar = profile.equippedCarId
        ? backpackItems.find(
            (it) => it.id === profile.equippedCarId && Boolean(it.videoUrl)
          )
        : undefined;
      // Strictly play ONLY what the user explicitly activated in My backpack.
      // Skip calling onTriggerRoleEntry for VIP1-VIP7 packs because they render the dedicated fullscreen VIP overlay.
      const isVipPackTier = activeVipTier >= 1 && activeVipTier <= 7;
      if (equippedEntrance?.videoUrl && !(isVipPackTier && equippedEntrance.id === 'vip-pack-entrance')) {
        onTriggerRoleEntry({
          title: equippedEntrance.name,
          videoUrl: equippedEntrance.videoUrl,
          userName,
          userAvatar: userAvatarForEntry,
        });
      } else if (equippedCar?.videoUrl && !(isVipPackTier && equippedCar.id === 'vip-pack-car')) {
        onTriggerRoleEntry({
          title: equippedCar.name,
          videoUrl: equippedCar.videoUrl,
          userName,
          userAvatar: userAvatarForEntry,
        });
      }
    }
    if (!effectiveHiddenMode) {
      onRecordRoomSupportVisit?.(room.id, activeId);
    } else {
      onShowToast(`🕵️ دخلت ${room.name} بالوضع المخفي (Hidden Mode)`);
    }
  };

  const enterRoom = (room: RoomListing) => {
    if (bannedRoomIds.includes(room.id)) {
      onShowToast(`⛔ الغرفة "${room.name}" محظورة من قبل الإدارة الرسمية`);
      return;
    }
    const isRoomCreator = room.id === activeId || room.host === userName;
    if (room.isPrivate && !isRoomCreator && !canEnterLockedRoom) {
      setPendingPrivateRoom(room);
      setPrivatePassInput('');
      setPrivatePassError('');
      return;
    }
    proceedEnterRoom(room);
  };

  const canCurrentUserComment = useMemo(() => {
    if (!ownerAdminCommentOnly) return true;
    const isOwner = activeRoom.id === activeId || activeRoom.host === userName;
    const isAdmin = Boolean(
      currentUserManagedRecord?.roles.superAdmin || currentUserManagedRecord?.roles.admin
    );
    return isOwner || isAdmin;
  }, [ownerAdminCommentOnly, activeRoom.id, activeRoom.host, activeId, userName, currentUserManagedRecord]);

  const appendChat = (entry: Omit<RoomChatEntry, 'id' | 'time'>, broadcast = true) => {
    const eventId =
      broadcast && inRoom
        ? agoraVoice.sendRoomChat(entry)
        : `rc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setChatFeed((prev) => {
      if (prev.some((m) => m.id === eventId)) return prev;
      return [
        ...prev.slice(-18),
        {
          ...entry,
          id: eventId,
          time: 'الآن',
        },
      ];
    });
  };

  const handleStopBgm = React.useCallback(async (silent = false) => {
    bgmAgoraActiveRef.current = false;
    await agoraVoice.stopAudioMixing();
    if (bgmAudioRef.current) {
      bgmAudioRef.current.pause();
      bgmAudioRef.current.currentTime = 0;
    }
    setMusicPlaying(false);
    setBgmActiveTrackId(null);
    if (!silent) {
      onShowToast('تم إيقاف الموسيقى ⏹️');
    }
  }, [agoraVoice, onShowToast]);

  const handlePlayBgmTrack = async (track: BgmTrack) => {
    if (bgmAudioRef.current) {
      bgmAudioRef.current.pause();
    }
    const streamedOverAgora = await agoraVoice.startAudioMixing(
      track.file,
      bgmVolume,
      () => {
        setMusicPlaying(false);
        setBgmActiveTrackId(null);
      }
    );
    bgmAgoraActiveRef.current = streamedOverAgora;
    if (!streamedOverAgora && bgmAudioRef.current) {
      bgmAudioRef.current.src = track.objectUrl;
      bgmAudioRef.current.volume = Math.max(0, Math.min(1, bgmVolume / 100));
      bgmAudioRef.current.muted = roomSoundMuted;
      await bgmAudioRef.current.play().catch(() => {});
    }
    setBgmActiveTrackId(track.id);
    setMusicPlaying(true);
    appendChat({
      sender: userName,
      text: `🎵 كتشغل دابا: ${track.name}`,
      isSystem: true,
    });
    onShowToast('الموسيقى خدامة وكيسمعوها كاملين ✅');
  };

  const handleAddBgmFiles = (files: FileList) => {
    const incoming: BgmTrack[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      if (!file) continue;
      incoming.push({
        id: `bgm-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name || 'أغنية',
        file,
        objectUrl: URL.createObjectURL(file),
      });
    }
    if (incoming.length === 0) return;
    setBgmTracks((prev) => [...incoming, ...prev]);
    void handlePlayBgmTrack(incoming[0]);
  };

  const handleBgmVolumeChange = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVol)));
    setBgmVolume(clamped);
    agoraVoice.adjustAudioMixingVolume(clamped);
    if (bgmAudioRef.current) {
      bgmAudioRef.current.volume = clamped / 100;
    }
  };

  const handleDeleteBgmTrack = (trackId: string) => {
    if (trackId === bgmActiveTrackId) {
      void handleStopBgm(true);
    }
    setBgmTracks((prev) => {
      const target = prev.find((t) => t.id === trackId);
      if (target) URL.revokeObjectURL(target.objectUrl);
      return prev.filter((t) => t.id !== trackId);
    });
  };

  const handleDeleteAllBgm = () => {
    void handleStopBgm(true);
    setBgmTracks((prev) => {
      prev.forEach((t) => URL.revokeObjectURL(t.objectUrl));
      return [];
    });
    onShowToast('تم مسح جميع الأغاني');
  };

  useEffect(() => {
    if (!inRoom) {
      void handleStopBgm(true);
      setBgmModalOpen(false);
    }
  }, [inRoom, handleStopBgm]);

  useEffect(() => {
    if (bgmAudioRef.current) {
      bgmAudioRef.current.muted = roomSoundMuted;
    }
  }, [roomSoundMuted]);

  const dispatchSeatAction = (
    seatNumber: number,
    action: 'up_mic' | 'toggle_lock' | 'leave',
    overrideMicOn?: boolean
  ) => {
    onSeatAction(seatNumber, action, overrideMicOn);
    if (inRoom) {
      void agoraVoice.sendSeatAction(seatNumber, action, overrideMicOn ?? micOn);
    }
  };

  const handleMicToggle = () => {
    const nextMuted = !isMuted;
    onToggleMic();
    if (inRoom) {
      void agoraVoice.setMicEnabled(
        !nextMuted,
        Boolean(currentUserSeat),
        currentUserSeat?.seatNumber
      );
    }
  };

  const handleLeaveRoomCompletely = React.useCallback(() => {
    if (currentUserSeat) {
      const seatNum = currentUserSeat.isHost ? 0 : currentUserSeat.seatNumber;
      onSeatAction(seatNum, 'leave', false, true);
      if (inRoom) {
        void agoraVoice.sendSeatAction(seatNum, 'leave', false);
      }
    }
    if (micOn) {
      onToggleMic(true);
    }
    setExitRoomSheetOpen(false);
    setShareRoomSheetOpen(false);
    onSetRoomMinimized?.(false);
    setInRoom(false);
  }, [agoraVoice, currentUserSeat, inRoom, micOn, onSeatAction, onSetRoomMinimized, onToggleMic]);

  // Keep App-level kept-room bar synchronized with live room & seat metadata
  useEffect(() => {
    onKeepAliveRoomMeta?.({
      inRoom,
      roomName: activeRoom.name,
      roomId: activeRoom.id,
      coverImage: activeRoom.coverImage || '/src/assets/images/palace_room_bg_1796559229360.jpg',
      onSeat: Boolean(currentUserSeat),
    });
  }, [
    inRoom,
    activeRoom.name,
    activeRoom.id,
    activeRoom.coverImage,
    currentUserSeat,
    onKeepAliveRoomMeta,
  ]);

  // Allow leaving from Floating Kept-Room Bar
  const lastLeaveSignalRef = React.useRef<number>(leaveRoomSignal);
  useEffect(() => {
    if (leaveRoomSignal > lastLeaveSignalRef.current) {
      lastLeaveSignalRef.current = leaveRoomSignal;
      handleLeaveRoomCompletely();
    }
  }, [leaveRoomSignal, handleLeaveRoomCompletely]);

  const handleSendText = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!canCurrentUserComment) {
      onShowToast('🔒 Room owner and admin comment only');
      return;
    }
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    appendChat({ sender: userName, text: trimmed });
    setChatInput('');
    setShowTopicsBar(false);
  };

  const handleSendQuickPhrase = (phrase: string) => {
    if (!canCurrentUserComment) {
      onShowToast('🔒 Room owner and admin comment only');
      return;
    }
    appendChat({ sender: userName, text: phrase });
    setEmojiDrawerOpen(false);
  };

  const handleSendSvipEmoji = (emojiType: RoomChatEntry['svipEmoji'], label: string) => {
    if (!canCurrentUserComment) {
      onShowToast('🔒 Room owner and admin comment only');
      return;
    }
    appendChat({ sender: userName, svipEmoji: emojiType, text: label });
    setEmojiDrawerOpen(false);
  };

  const handleSendCatSticker = (variant: SmixeCatVariant, label: string) => {
    if (!canCurrentUserComment) {
      onShowToast('🔒 Room owner and admin comment only');
      return;
    }
    appendChat({ sender: userName, catSticker: variant, text: `SMIXE Cat · ${label}` });
    setEmojiDrawerOpen(false);
  };

  const handleSendRoomChatImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canCurrentUserComment) {
      onShowToast('🔒 Room owner and admin comment only');
      e.target.value = '';
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        appendChat({ sender: userName, imageUrl: reader.result });
        onShowToast('تم إرسال الصورة في الدردشة ✓');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Strictly manual gift execution (Normal, Normal Rebate up to 1,000x, Rebate Pro up to 100,000x) — NEVER auto-sends
  const executeSingleGiftSend = React.useCallback(
    (
      gift: RoomGift,
      targetName: string,
      targetSeatNumber: number | undefined,
      batchQty: number,
      nextComboCount: number
    ): boolean => {
      if (gift.locked) {
        onShowToast('🔒 This Rebate tier is locked');
        return false;
      }

      const roomHostUser = managedUsers.find((u) => u.roomId === activeRoom.id);
      const roomHostId = hostSeat?.occupantId || roomHostUser?.id || activeRoom.id;

      const resolveAccountId = (name: string, seatNum?: number): string | undefined => {
        if (typeof seatNum === 'number') {
          const byNum = effectiveSeats.find((s) => s.seatNumber === seatNum);
          if (byNum?.occupantId) return byNum.occupantId;
          if (byNum?.occupant) {
            const matchedByOcc = managedUsers.find(
              (u) => u.name === byNum.occupant || u.id === byNum.occupant
            );
            if (matchedByOcc) return matchedByOcc.id;
          }
          if (seatNum === 0) return roomHostId;
        }
        const bySeatName = effectiveSeats.find(
          (s) =>
            s.occupant &&
            (s.occupant === name || name.includes(s.occupant) || s.occupant.includes(name))
        );
        if (bySeatName?.occupantId) return bySeatName.occupantId;
        const matchedUser = managedUsers.find(
          (u) =>
            u.id === name ||
            u.name === name ||
            name.includes(u.name) ||
            u.name.includes(name)
        );
        if (matchedUser) return matchedUser.id;
        if (name === userName || name === 'Adam_Royal') return activeId;
        if (name === 'Host') return roomHostId;
        return name || roomHostId;
      };

      const recipientUserIds =
        targetName === 'All'
          ? (() => {
              const occupiedIds = effectiveSeats
                .filter((s) => s.occupant)
                .map((s) => resolveAccountId(s.occupant as string, s.seatNumber))
                .filter((id): id is string => Boolean(id));
              const unique = Array.from(new Set(occupiedIds));
              return unique.length > 0 ? unique : [roomHostId];
            })()
          : [resolveAccountId(targetName, targetSeatNumber) ?? roomHostId];

      const ok = onSendGift(gift, batchQty, activeRoom.id, {
        targetName,
        targetSeatNumber,
        recipientUserIds,
      });
      if (!ok) return false;

      const isRebatePro = gift.rebateTier === 'pro';
      const isRebateGift = Boolean(gift.isRebate || gift.tab === 'rebate');
      const isNormalRebate = isRebateGift && !isRebatePro;
      const totalCoinSent = gift.price * batchQty;

      if (isRebatePro || isNormalRebate) {
        const proBonus = totalCoinSent;
        void (async () => {
          try {
            const resp = await fetch('/api/lucky-gift/draw', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ giftPrice: totalCoinSent }),
            });
            const data = await resp.json();
            if (!resp.ok || !data?.ok) {
              onShowToast(data?.error || 'Could not process lucky gift draw');
              return;
            }

            const multiplier = Number(data.appliedMultiplier) || 0;
            const winCoins = Number(data.winCoins) || 0;

            if (data.nextPoolState) {
              if (typeof data.nextPoolState.luckyPoolBalance === 'number') {
                setRebatePrizePool(data.nextPoolState.luckyPoolBalance);
              }
              if (typeof data.nextPoolState.jackpotReserveBalance === 'number') {
                setNormalJackpotPool(data.nextPoolState.jackpotReserveBalance);
              }
            }

            if (winCoins > 0) {
              onRoomBonusCoins(
                winCoins,
                isRebatePro ? 'Rebate Pro Win' : 'Rebate Win',
                true
              );

              if (isNormalRebate) {
                setLuckyDayEntries((prev) => {
                  const idx = prev.findIndex((e) => e.userId === activeId);
                  if (idx >= 0) {
                    return prev.map((e, i) =>
                      i === idx
                        ? {
                            ...e,
                            userName,
                            userAvatar: userAvatarSrc,
                            returnedCoins: e.returnedCoins + winCoins,
                          }
                        : e
                    );
                  }
                  return [
                    ...prev,
                    {
                      userId: activeId,
                      userName,
                      userAvatar: userAvatarSrc,
                      returnedCoins: winCoins,
                    },
                  ];
                });
              }
            }

            if (winCoins > 0 && multiplier > 0) {
              const newRec: RebateWinRecord = {
                id: `rw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                winnerId: activeId,
                winnerName: userName,
                winnerAvatar: userAvatarSrc,
                vipLevel: activeVipTier,
                wealthLevel,
                giftName: gift.name,
                giftIcon: gift.icon,
                giftPrice: gift.price,
                multiplier,
                winCoins,
                mode: isRebatePro ? 'pro' : 'normal',
                timestampMs: Date.now(),
              };
              setRebateWinRecords((prev) => [newRec, ...prev].slice(0, 120));
            }

            if (inRoom) {
              agoraVoice.broadcastGift({
                gift,
                quantity: batchQty,
                targetName,
                targetSeatNumber,
                vipLevel: activeVipTier,
                wealthLevel,
                isRebate: isRebateGift,
                comboCount: nextComboCount,
                rebateGain: proBonus,
                rebateMultiplier: multiplier,
                rebateWinCoins: winCoins,
              });
            }

            applyGiftVisualEvent({
              gift,
              qty: batchQty,
              senderName: userName,
              senderAvatar: userAvatarSrc,
              targetName,
              targetSeatNumber,
              vipLevel: activeVipTier,
              wealthLevel,
              isRebate: isRebateGift,
              comboCount: nextComboCount,
              rebateGain: proBonus,
              rebateMultiplier: multiplier,
              rebateWinCoins: winCoins,
              isLocalCombo: true,
            });
          } catch {
            onShowToast('Network error while drawing lucky gift');
          }
        })();
      } else {
        const isCpGift = gift.tab === 'CP' || gift.category === 'cp';
        if (isCpGift) {
          const nextCp = addCpGiftIntimacy(totalCoinSent);
          const nextCpLv = getCpLevelFromIntimacy(nextCp.intimacy);
          onShowToast(
            `💖 ${gift.name} sent! +${totalCoinSent.toLocaleString()} CP Intimacy (100% · Lv.${nextCpLv})`
          );
        }
        // Ordinary coin gifts also feed a modest contribution to the daily jackpot pool per Rule 3
        setNormalJackpotPool((pool) => pool + Math.max(1, Math.round(totalCoinSent * 0.02)));

        if (inRoom) {
          agoraVoice.broadcastGift({
            gift,
            quantity: batchQty,
            targetName,
            targetSeatNumber,
            vipLevel: activeVipTier,
            wealthLevel,
            isRebate: isRebateGift,
            comboCount: nextComboCount,
            rebateGain: 0,
            rebateMultiplier: 0,
            rebateWinCoins: 0,
          });
        }

        applyGiftVisualEvent({
          gift,
          qty: batchQty,
          senderName: userName,
          senderAvatar: userAvatarSrc,
          targetName,
          targetSeatNumber,
          vipLevel: activeVipTier,
          wealthLevel,
          isRebate: isRebateGift,
          comboCount: nextComboCount,
          rebateGain: 0,
          rebateMultiplier: 0,
          rebateWinCoins: 0,
          isLocalCombo: true,
        });
      }

      appendChat(
        {
          sender: userName,
          text: `to ${targetName} ${gift.icon} ${gift.name} ${batchQty} in total`,
          isGiftLine: true,
        },
        false
      );

      // Update Gold Coin Ball & Coin Rain 5% roomowner pool & gift tasks
      const giftPoolShare = Math.max(1, Math.round(totalCoinSent * 0.05));
      setRoomGoldBallCoins((c) => c + giftPoolShare);
      setCoinRainState((prev) => ({
        ...prev,
        poolCoins: prev.poolCoins + giftPoolShare,
        progress: {
          ...prev.progress,
          ...(isCurrentRoomOwner
            ? {
                o_receive_gift: 1,
                o_gift_value_10k: Math.min(
                  10_000,
                  (prev.progress.o_gift_value_10k ?? 0) + totalCoinSent
                ),
              }
            : {
                p_send_gift: 1,
              }),
        },
      }));

      return true;
    },
    [
      activeId,
      activeRoom.id,
      activeVipTier,
      isCurrentRoomOwner,
      agoraVoice,
      applyGiftVisualEvent,
      effectiveSeats,
      hostSeat?.occupantId,
      inRoom,
      managedUsers,
      onRoomBonusCoins,
      onSendGift,
      onShowToast,
      userAvatarSrc,
      userName,
      wealthLevel,
    ]
  );

  // 15-second countdown inside Combo button (15, 14, 13 ... 0 -> disappears cleanly)
  useEffect(() => {
    if (!activeComboSession || comboCountdown <= 0) return;
    const timer = window.setTimeout(() => {
      if (comboCountdown <= 1) {
        setComboCountdown(0);
        setActiveComboSession(null);
        setNormalGiftBar(null);
        setRebateBottomBar(null);
      } else {
        setComboCountdown((s) => s - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [activeComboSession, comboCountdown]);

  const handleTapComboButton = () => {
    if (!activeComboSession || comboCountdown <= 0) return;

    const batchQty = Math.max(1, activeComboSession.batchQty || 1);
    const nextCount = activeComboSession.count + batchQty;
    const resolvedTargetSeat =
      activeComboSession.targetName === 'All'
        ? activeComboSession.targetSeatNumber
        : resolveGiftTargetCoords(activeComboSession.targetName).seatNum;
    const sent = executeSingleGiftSend(
      activeComboSession.gift,
      activeComboSession.targetName,
      resolvedTargetSeat,
      batchQty,
      nextCount
    );
    if (!sent) return;

    setActiveComboSession((prev) =>
      prev
        ? {
            ...prev,
            count: nextCount,
          }
        : null
    );
    setComboCountdown(15);
  };

  const handleConfirmSendGift = () => {
    if (selectedGift.locked) {
      onShowToast('🔒 This Rebate tier is locked');
      return;
    }
    setQtyPickerOpen(false);
    const isRebateGift = Boolean(selectedGift.isRebate || selectedGift.tab === 'rebate');
    const resolvedSeat = resolveGiftTargetCoords(giftTarget).seatNum;

    const isSameCombo =
      activeComboSession &&
      comboCountdown > 0 &&
      activeComboSession.gift.id === selectedGift.id &&
      activeComboSession.targetName === giftTarget;
    const nextCount = isSameCombo ? activeComboSession.count + giftQuantity : giftQuantity;

    if (!isSameCombo) {
      if (isRebateGift) {
        setNormalGiftBar(null);
      } else {
        setRebateBottomBar(null);
      }
    }

    const sent = executeSingleGiftSend(
      selectedGift,
      giftTarget,
      resolvedSeat,
      giftQuantity,
      nextCount
    );
    if (!sent) return;

    setActivePopup(null);
    setActiveComboSession({
      gift: selectedGift,
      targetName: giftTarget,
      targetSeatNumber: resolvedSeat,
      count: nextCount,
      batchQty: giftQuantity,
      isRebate: isRebateGift,
    });
    setComboCountdown(15);
  };

  const handleLaunchRocket = () => {
    const cost = selectedRocketTier * 2_500;
    if (coins < cost) {
      onShowToast('رصيدك غير كافي لإطلاق الصاروخ — اشحن من المحفظة');
      return;
    }
    onAdminAdjustCoins(-cost, `Rocket Tier ${selectedRocketTier} Launch`);
    const nextPct = Math.min(100, rocketProgressPct + selectedRocketTier * 15);
    setRocketProgressPct(nextPct);
    setRoomHeat((h) => h + selectedRocketTier * 500);
    playWinSound(roomSoundMuted, selectedRocketTier >= 4);
    appendChat({
      sender: userName,
      text: `أطلق صاروخ المستوى ${selectedRocketTier} 🚀 (${nextPct}% نحو Lv1)`,
      isSystem: true,
    });
    setActivePopup(null);
    onShowToast(`🚀 تم إطلاق الصاروخ! تقدم الروم: ${nextPct}%`);
  };

  const handleClaimMoneyRain = () => {
    if (coinRainState.poolCoins <= 0) return;
    const basePool = coinRainState.poolCoins;
    const totalAward = activeVipTier > 0 ? basePool * 2 : basePool;
    setMoneyRainClaimed(false);
    setRoomGoldBallCoins(0);
    setCoinRainState((prev) => ({
      ...prev,
      poolCoins: 0,
      poolClaimed: false,
    }));
    onRoomBonusCoins(totalAward, 'Money Rain', true);
    playCoinSound(roomSoundMuted);
  };

  const handleClaimCoinRainTask = (task: CoinRainTaskDef) => {
    if (coinRainState.claimed[task.id]) return;
    const finalReward = activeVipTier > 0 ? task.reward * 2 : task.reward;
    setCoinRainState((prev) => ({
      ...prev,
      claimed: {
        ...prev.claimed,
        [task.id]: true,
      },
    }));
    onRoomBonusCoins(finalReward, `Coin Rain: ${task.title}`, true);
    playWinSound(roomSoundMuted, true);
  };

  const handleGoToCoinRainTask = (task: CoinRainTaskDef) => {
    if (task.id === 'p_share_room') {
      setCoinRainState((prev) => ({
        ...prev,
        progress: { ...prev.progress, p_share_room: 1 },
      }));
      onShowToast(`Shared room ID:${activeRoom.id} ✨ Claim +1,792,800 🪙!`);
      return;
    }
    if (task.id === 'p_online_6' || task.id === 'o_online_6') {
      appendChat({
        sender: 'System',
        text: `📣 ${userName} invited followers to join room ID:${activeRoom.id}!`,
        isSystem: true,
      });
      onShowToast(`Room invite sent! (${roomVisitors.length}/6 online)`);
      return;
    }
    if (task.id === 'p_mic_10' || task.id === 'o_mic_10') {
      setCoinRainOpen(false);
      if (!currentUserSeat) {
        const freeSeat = micSeats.find((s) => !s.occupant && !s.isLocked);
        if (freeSeat) {
          onSeatAction(freeSeat.seatNumber, 'up_mic', true);
          onShowToast('🎤 Joined mic! Keep mic active for Coin Rain progress.');
        } else {
          onShowToast('Tap an open mic seat and keep mic active!');
        }
      } else {
        if (!micOn) onToggleMic();
        onShowToast('🎤 Mic is live! Keep speaking to earn mic minutes.');
      }
      return;
    }
    if (task.id === 'p_send_gift' || task.id === 'o_receive_gift' || task.id === 'o_gift_value_10k') {
      setCoinRainOpen(false);
      setActivePopup('gift');
      return;
    }
    if (task.id === 'o_game_consume') {
      setCoinRainOpen(false);
      setActivePopup('games');
      return;
    }
    if (task.id === 'p_recharge') {
      setCoinRainOpen(false);
      setInRoom(false);
      onOpenWallet();
    }
  };

  const handleClaimRoomTask = (taskId: string, title: string, reward: number) => {
    if (claimedTaskIds.includes(taskId)) {
      onShowToast('تم استلام مكافأة هذه المهمة مسبقاً');
      return;
    }
    setClaimedTaskIds((prev) => [...prev, taskId]);
    onRoomBonusCoins(reward, title);
    playCoinSound(roomSoundMuted);
  };

  const handleWalletAdminAction = (action: 'add' | 'remove' | 'block' | 'unblock') => {
    const cleanId = adminTargetId.trim() || '10000';
    const amount = Math.max(0, Number(adminCoinAmount.replace(/[^\d]/g, '')) || 0);

    if (action === 'add') {
      if (!amount) {
        onShowToast('أدخل عدد الكوينز');
        return;
      }
      if (cleanId === '10000') {
        onAdminAdjustCoins(amount, `Super Admin +${amount.toLocaleString()} → ID:${cleanId}`);
      } else {
        onShowToast(`✅ تم إرسال +${amount.toLocaleString()} 🪙 إلى ID:${cleanId}`);
      }
      setAdminResultText(`➕ تم إعطاء ${amount.toLocaleString()} كوينز إلى ID:${cleanId}`);
      return;
    }

    if (action === 'remove') {
      if (!amount) {
        onShowToast('أدخل عدد الكوينز');
        return;
      }
      if (cleanId === '10000') {
        onAdminAdjustCoins(-amount, `Super Admin -${amount.toLocaleString()} ← ID:${cleanId}`);
      } else {
        onShowToast(`➖ تم سحب ${amount.toLocaleString()} 🪙 من ID:${cleanId}`);
      }
      setAdminResultText(`➖ تم سحب ${amount.toLocaleString()} كوينز من ID:${cleanId}`);
      return;
    }

    if (action === 'block') {
      setBlockedIds((prev) => (prev.includes(cleanId) ? prev : [...prev, cleanId]));
      setAdminResultText(`🚫 تم حظر المستخدم ID:${cleanId}`);
      onShowToast(`🚫 تم حظر ID:${cleanId}`);
      return;
    }

    setBlockedIds((prev) => prev.filter((id) => id !== cleanId));
    setAdminResultText(`✅ تم فك الحظر عن ID:${cleanId}`);
    onShowToast(`✅ تم فك الحظر عن ID:${cleanId}`);
  };

  const handleGiveRole = () => {
    const cleanId = adminTargetId.trim() || '10000';
    if (adminRole === 'SVIP' || adminRole === 'Super Admin') {
      onAdminSetSvip(4, `${adminRole} → ID:${cleanId}`);
    } else if (adminRole === 'VIP' || adminRole === 'Admin') {
      onAdminSetSvip(Math.max(svipLevel, 2), `${adminRole} → ID:${cleanId}`);
    }
    setAdminResultText(`👑 تم منح رتبة ${adminRole} للمستخدم ID:${cleanId}`);
    onShowToast(`👑 تم منح رتبة ${adminRole} لـ ${cleanId}`);
  };

  const handleToolClick = (tool: PartyToolItem) => {
    if (tool.id === 'clear') {
      setChatFeed([
        {
          id: `rc-clr-${Date.now()}`,
          sender: 'System',
          text: 'تم تنظيف المحادثة 🧹',
          isSystem: true,
          time: 'الآن',
        },
      ]);
      setActivePopup(null);
      onShowToast('تم مسح المحادثة 🧹');
      return;
    }

    if (tool.id === 'effect') {
      setActivePopup(null);
      onShowToast('✨ Room Visuals Ready');
      return;
    }

    if (tool.id === 'music') {
      setMusicPlaying((prev) => {
        const next = !prev;
        onShowToast(next ? 'تم تشغيل موسيقى القصر 🎵' : 'تم إيقاف الموسيقى 🔇');
        return next;
      });
      setActivePopup(null);
      return;
    }

    if (tool.id === 'mic-lock') {
      setAllMicsLocked((prev) => {
        const next = !prev;
        if (inRoom) {
          agoraVoice.broadcastAllMicsLocked(next);
        }
        onShowToast(next ? 'تم قفل مايكات الضيوف 🔒' : 'تم فتح مايكات الضيوف 🔓');
        return next;
      });
      setActivePopup(null);
      return;
    }

    setActivePopup(null);
    setToolResult('');
    setActiveTool(tool);
  };

  const runToolInteractiveAction = () => {
    if (!activeTool) return;

    if (activeTool.id === 'dice') {
      const n = Math.floor(Math.random() * 6) + 1;
      setToolResult(`🎲 النتيجة: ${n}`);
      appendChat({ sender: userName, text: `رمى النرد وحصل على 🎲 ${n}`, isSystem: true });
      playCoinSound(roomSoundMuted);
    } else if (activeTool.id === 'lucky-number') {
      const n = Math.floor(Math.random() * 100) + 1;
      setToolResult(`🔢 رقم الحظ: ${n}`);
      appendChat({ sender: userName, text: `رقم الحظ الذهبي: ${n} ✨`, isSystem: true });
      playCoinSound(roomSoundMuted);
    } else if (activeTool.id === 'rashambo') {
      const choices = ['✊ Rock', '✋ Paper', '✌️ Scissors'];
      const you = choices[Math.floor(Math.random() * choices.length)];
      const cat = choices[Math.floor(Math.random() * choices.length)];
      setToolResult(`أنت: ${you} vs SMIXE Cat: ${cat}`);
      appendChat({ sender: userName, text: `Rashambo: ${you} vs ${cat}`, isSystem: true });
    } else if (activeTool.id === 'gold-box') {
      const prize = 5_000;
      setToolResult(`🧰 مبروك! حصلت على +${prize.toLocaleString()} عملة من صندوق الكنز`);
      onRoomBonusCoins(prize, 'Gold Treasure Box');
      playWinSound(roomSoundMuted, false);
    } else {
      const bonus = 2_500;
      setToolResult(`🎮 ${activeTool.name} نشط الآن! +${bonus.toLocaleString()} Coins مكافأة مشاركة`);
      onRoomBonusCoins(bonus, activeTool.name);
      if (activeTool.id === 'room-pk') {
        onPkBattleTriggered?.();
      }
      appendChat({
        sender: 'System',
        text: `بدأت لعبة ${activeTool.name} في الغرفة!`,
        isSystem: true,
      });
    }
  };

  const activeRoomTheme =
    ROOM_THEMES.find((t) => t.id === roomThemeId) ?? ROOM_THEMES[0];

  return (
    <div className={inRoom && !roomMinimized ? 'h-[100dvh] overflow-hidden' : 'space-y-4 pb-28'}>
      {!inRoom || roomMinimized ? (
        /* ==================== YOYO-STYLE ROOM LIST HALL ==================== */
        <div className="space-y-4">
          {/* Top Header: Left (Mine | Party with active underline) + Right (Calendar, House, Search) */}
          <div className="flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setRoomTab('Mine')}
                className={`relative min-h-[44px] px-1 flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  roomTab === 'Mine'
                    ? 'text-xl font-extrabold text-white'
                    : 'text-base font-semibold text-slate-400 hover:text-white/85'
                }`}
              >
                <span>Mine</span>
                {roomTab === 'Mine' && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-[#00C2A8] shadow-[0_0_8px_rgba(0,194,168,0.65)]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setRoomTab('Room')}
                className={`relative min-h-[44px] px-1 flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  roomTab === 'Room'
                    ? 'text-xl font-extrabold text-white'
                    : 'text-base font-semibold text-slate-400 hover:text-white/85'
                }`}
              >
                <span>Party</span>
                {roomTab === 'Room' && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-[#00C2A8] shadow-[0_0_8px_rgba(0,194,168,0.65)]" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Daily Sign-in Calendar"
                onClick={() => {
                  if (onOpenDailySignIn) {
                    onOpenDailySignIn();
                  } else {
                    setLobbyModal('daily');
                  }
                }}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#00282B] hover:bg-[#053B3F] border border-[#D4AF37]/30 text-[#F3D179] flex items-center justify-center transition-colors cursor-pointer"
              >
                <CalendarDays className="w-5 h-5" />
              </button>

              <button
                type="button"
                aria-label={myOwnedRoom ? 'Open My Room' : 'Create My Room'}
                onClick={() => {
                  if (myOwnedRoom) {
                    enterRoom(myOwnedRoom);
                  } else {
                    setNewRoomName(`${userName}'s Room`);
                    setNewRoomCountry('Morocco');
                    setNewRoomTag('Party');
                    setLobbyModal('create-room');
                  }
                }}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#00282B] hover:bg-[#053B3F] border border-[#D4AF37]/30 text-[#F3D179] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Home className="w-5 h-5" />
              </button>

              <button
                type="button"
                aria-label="Search User or Room"
                onClick={() => {
                  setSearchTab('User');
                  setSearchQuery('');
                  setSubmittedSearchQuery('');
                  setLobbyModal('search');
                }}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#00282B] hover:bg-[#053B3F] border border-[#D4AF37]/30 text-[#F3D179] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Banner Carousel (Permanent + Active Official Announcement Banners) */}
          <div className="space-y-2">
            <div
              onTouchStart={(e) => {
                bannerSwipeStartXRef.current = e.touches[0]?.clientX ?? null;
                bannerSwipedRef.current = false;
              }}
              onTouchEnd={(e) => {
                const startX = bannerSwipeStartXRef.current;
                const endX = e.changedTouches[0]?.clientX;
                bannerSwipeStartXRef.current = null;
                if (startX === null || typeof endX !== 'number' || bannerCount <= 1) return;
                const dx = endX - startX;
                if (Math.abs(dx) >= 30) {
                  bannerSwipedRef.current = true;
                  setBannerSlide((prev) =>
                    dx < 0 ? (prev + 1) % bannerCount : (prev + bannerCount - 1) % bannerCount
                  );
                }
              }}
              onMouseDown={(e) => {
                bannerSwipeStartXRef.current = e.clientX;
                bannerSwipedRef.current = false;
              }}
              onMouseUp={(e) => {
                const startX = bannerSwipeStartXRef.current;
                bannerSwipeStartXRef.current = null;
                if (startX === null || bannerCount <= 1) return;
                const dx = e.clientX - startX;
                if (Math.abs(dx) >= 30) {
                  bannerSwipedRef.current = true;
                  setBannerSlide((prev) =>
                    dx < 0 ? (prev + 1) % bannerCount : (prev + bannerCount - 1) % bannerCount
                  );
                }
              }}
              style={{ touchAction: 'pan-y', borderRadius: '14px' }}
              className="relative w-full aspect-[3.35/1] overflow-hidden border border-[#D4AF37]/75 shadow-lg bg-[#00282B] select-none"
            >
              <AnimatePresence mode="wait">
                {activeBannerItem && (
                  <motion.button
                    key={activeBannerItem.id}
                    type="button"
                    initial={{ opacity: 0.35, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0.35, x: -18 }}
                    transition={{ duration: 0.25 }}
                    onClick={() => {
                      if (bannerSwipedRef.current) {
                        bannerSwipedRef.current = false;
                        return;
                      }
                      if (activeBannerItem.linkTarget === 'official_owner') {
                        const ownerRoom =
                          rooms.find((r) => r.id === '10000') ??
                          ROOM_LISTINGS.find((r) => r.id === '10000');
                        if (ownerRoom) {
                          enterRoom(ownerRoom);
                        } else {
                          onOpenBannerLink?.('official_owner');
                        }
                      } else if (activeBannerItem.linkTarget === 'cp_ranking') {
                        setActivePopup('cp');
                      } else if (activeBannerItem.linkTarget === 'room_support') {
                        onOpenRoomSupport?.();
                      } else if (activeBannerItem.linkTarget === 'recharge') {
                        onOpenWallet();
                      } else if (activeBannerItem.linkTarget === 'daily_signin') {
                        onOpenDailySignIn?.();
                      } else if (onOpenBannerLink) {
                        onOpenBannerLink(activeBannerItem.linkTarget);
                      }
                    }}
                    aria-label={activeBannerItem.title}
                    className="relative w-full h-full block cursor-pointer p-0 overflow-hidden bg-[#00282B]"
                  >
                    <img
                      src={activeBannerItem.imageUrl}
                      alt={activeBannerItem.title}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-full h-full object-cover object-center block"
                    />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Small Carousel Dots Below Banner */}
            <div className="flex items-center justify-center gap-1.5">
              {activeCarouselBanners.map((b, idx) => {
                const isCurrent = safeBannerIndex === idx;
                return (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Banner slide ${idx + 1}: ${b.title}`}
                    onClick={() => setBannerSlide(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      isCurrent
                        ? 'w-5 bg-[#FFD700] shadow-[0_0_8px_rgba(255,215,0,0.7)]'
                        : 'w-1.5 bg-white/30 hover:bg-white/55'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* 3 Quick Ranking Cards Row (Ranking | Top Families | CP) */}
          <div
            style={{ marginLeft: '12px', marginRight: '12px', gap: '8px' }}
            className="grid grid-cols-3"
          >
            {/* Card 1: Ranking (Gold + Crown & Laurel) */}
            <button
              type="button"
              onClick={() => setHomeRankingPage('ranking')}
              style={{ height: '95px' }}
              className="relative overflow-hidden rounded-2xl border-[1.5px] border-[#FFD700] bg-gradient-to-b from-[#FFFDF2] via-[#FDE68A] to-[#F59E0B] shadow-[0_6px_16px_rgba(245,158,11,0.32)] cursor-pointer active:scale-95 transition-transform"
            >
              <img
                src="/src/assets/images/card_ranking_gold_art_1797271397058.jpg"
                alt="Ranking"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-cover object-top scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 h-[30px] bg-gradient-to-t from-[#FFF7DB] via-[#FFF4CC]/95 to-transparent flex items-end justify-center pb-1.5">
                <span className="text-[12px] font-extrabold text-[#1E1405] tracking-tight leading-none whitespace-nowrap">
                  Ranking
                </span>
              </div>
            </button>

            {/* Card 2: Top Families (Dark Red + Shield, Crown & Heart) */}
            <button
              type="button"
              onClick={() => setHomeRankingPage('top-families')}
              style={{ height: '95px' }}
              className="relative overflow-hidden rounded-2xl border-[1.5px] border-[#FFD700] bg-gradient-to-b from-[#5E0914] via-[#3A040A] to-[#1D0204] shadow-[0_6px_16px_rgba(127,29,29,0.4)] cursor-pointer active:scale-95 transition-transform"
            >
              <img
                src="/src/assets/images/card_families_crimson_art_1797271398439.jpg"
                alt="Top Families"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-cover object-top scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 h-[32px] bg-gradient-to-t from-[#240307] via-[#2B0409]/92 to-transparent flex items-end justify-center pb-1.5">
                <span className="text-[11.5px] font-extrabold text-[#FFF7E6] tracking-tight leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] whitespace-nowrap">
                  Top Families
                </span>
              </div>
            </button>

            {/* Card 3: CP (Pink + Winged Crystal Heart & Crown) */}
            <button
              type="button"
              onClick={() => setHomeRankingPage('cp')}
              style={{ height: '95px' }}
              className="relative overflow-hidden rounded-2xl border-[1.5px] border-[#FFD700] bg-gradient-to-b from-[#FF9BD2] via-[#FF7AB8] to-[#FFF0F6] shadow-[0_6px_16px_rgba(244,114,182,0.35)] cursor-pointer active:scale-95 transition-transform"
            >
              <img
                src="/src/assets/images/card_cp_pink_art_1797271398490.jpg"
                alt="CP"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-cover object-top scale-[1.22]"
              />
              <div className="absolute inset-x-0 bottom-0 h-[30px] bg-gradient-to-t from-[#FFF0F6] via-[#FFE4F0]/95 to-transparent flex items-end justify-center pb-1.5">
                <span className="text-[12px] font-extrabold text-[#3B0F1E] tracking-tight leading-none whitespace-nowrap">
                  CP
                </span>
              </div>
            </button>
          </div>

          {/* Filter ALL / Morocco / Saudi / Egypt */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                { id: 'ALL' as const, label: 'ALL' },
                { id: 'Morocco' as const, label: '🇲🇦 Morocco' },
                { id: 'Saudi' as const, label: '🇸🇦 Saudi' },
                { id: 'Egypt' as const, label: '🇪🇬 Egypt' },
              ]
            ).map((f) => {
              const active = countryFilter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setCountryFilter(f.id)}
                  className={`min-h-[36px] px-4 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
                    active
                      ? 'bg-[#00C2A8] text-[#003B3F]'
                      : 'bg-[#151D20] border border-white/10 text-white/80 hover:border-[#00C2A8]/50'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* 2-Column Square Room Cards Grid */}
          <div className="grid grid-cols-2 gap-3.5">
            {filteredRooms.length === 0 ? (
              <div className="col-span-2 rounded-2xl border-2 border-dashed border-white/25 bg-[#0a2e35]/60 py-8 px-3 text-center text-sm font-bold text-[#FFE082]">
                لا توجد غرف حالياً في هذا القسم
              </div>
            ) : (
              filteredRooms.map((room) => {
                const isRoomBanned = bannedRoomIds.includes(room.id);
                const isOfficialRoom = room.id === '10000';
                const isPinnedRoom = Boolean(room.isPinned) || isOfficialRoom;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => enterRoom(room)}
                    className={`group relative rounded-2xl overflow-hidden border-2 text-left transition-all active:scale-[0.98] cursor-pointer flex flex-col bg-[#0a2e35] ${
                      isRoomBanned
                        ? 'border-rose-500/70 opacity-85'
                        : isOfficialRoom
                        ? 'border-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.4)]'
                        : 'border-white/15 hover:border-[#00C2A8]/70'
                    }`}
                  >
                    <div className="relative w-full aspect-square bg-[#182226] overflow-hidden">
                      <img
                        src={room.coverImage}
                        alt={room.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span
                        className={`absolute top-2 right-2 px-2 py-0.5 rounded-lg text-[11px] font-extrabold leading-tight shadow ${
                          isRoomBanned
                            ? 'bg-rose-600 text-white'
                            : 'bg-[#00e676] text-black'
                        }`}
                      >
                        {isRoomBanned ? 'BANNED' : 'LIVE'}
                      </span>
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-[2px] text-white text-[11px] font-mono font-bold flex items-center gap-1 leading-tight">
                        <Users className="w-3 h-3" />
                        {room.members}
                      </span>
                      {isPinnedRoom && !isRoomBanned && (
                        <span
                          aria-hidden="true"
                          className="absolute top-8 right-2 text-[13px] opacity-15 pointer-events-none select-none"
                        >
                          📌
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 px-2.5 py-2 bg-black w-full min-w-0">
                      <span
                        dir="auto"
                        className="flex-1 text-xs sm:text-[13px] font-bold text-white truncate text-right"
                      >
                        {room.name}
                      </span>
                      <span
                        className="text-base leading-none shrink-0"
                        aria-label={room.country}
                      >
                        {room.flag}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* ==================== LUXURY ROYAL THRONE PALACE ROOM (FIXED ONE-SCREEN 100dvh) ==================== */
        <div
          className="fixed inset-0 z-20 flex flex-col overflow-hidden"
          style={{ height: '100dvh', width: '100%' }}
        >
          {/* Fixed Full-Screen Room Background Image (still top-to-bottom, never scrolls) */}
          <div
            aria-hidden="true"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: '#120805',
              backgroundImage: `url("${activeRoomTheme.image}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              zIndex: 0,
              pointerEvents: 'none',
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: activeRoomTheme.overlayStyle,
              zIndex: 0,
              pointerEvents: 'none',
            }}
          />

          {/* Royal Palace Voice Stage */}
          <div
            ref={stageRef}
            className="relative z-10 w-full max-w-5xl mx-auto h-full overflow-hidden flex flex-col"
          >

            {/* Top Winner Banner (Blue Game Bar — ONLY Top 1 >= 500B) */}
            <AnimatePresence>
              {topWinnerBanner && !inRoomSuperLionOpen && !inRoomSlotOpen && !blockEffects && (
                <motion.div
                  key={topWinnerBanner.id}
                  initial={{ opacity: 0, y: -36, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -36, scale: 0.94 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-16 inset-x-2 z-30 pointer-events-none flex justify-center"
                >
                  <CosmicBanner
                    banner={{
                      kind: 'game',
                      winnerName: topWinnerBanner.winnerName,
                      winnerAvatar: topWinnerBanner.winnerAvatar,
                      winnerVip:
                        activeVipTier > 0 ? `VIP${activeVipTier}` : undefined,
                      amountLabel: `${formatWinnerBillions(topWinnerBanner.winAmount)}B`,
                      gameName: topWinnerBanner.gameName || 'SUPER LION',
                      gameImage: '/assets/banners/super_lion_icon.jpg',
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Floating Top Gift / Rebate Winner Ticker & Public Screen Banner (Absolutely positioned so Host/Mics NEVER shift or shake) */}
            <div className="pointer-events-none absolute top-[106px] inset-x-2.5 z-30 space-y-1.5">
              <AnimatePresence mode="wait">
                {rebateWinners.length > 0 && (() => {
                  const activeWinner =
                    rebateWinners[winnerTickerIndex % rebateWinners.length] ?? rebateWinners[0];
                  return (
                    <motion.div
                      key={activeWinner.id}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.25 }}
                      className="rounded-xl bg-gradient-to-r from-[#2D105A]/95 via-[#43146E]/95 to-[#1E103A]/95 border border-[#C084FC]/65 px-2 py-1 flex items-center justify-between gap-2 shadow-[0_6px_22px_rgba(147,51,234,0.45)]"
                    >
                      <div className="flex items-center gap-1.5 min-w-0 shrink-0">
                        <img
                          src={activeWinner.winnerAvatar}
                          alt={activeWinner.winnerName}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 rounded-full object-cover border border-[#FDE047] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-extrabold text-white truncate max-w-[70px]">
                              {activeWinner.winnerName}
                            </span>
                            {activeWinner.vipLevel > 0 && (
                              <span className="px-1 py-[0.5px] rounded bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-[8px] font-black text-white">
                                VIP{activeWinner.vipLevel}
                              </span>
                            )}
                            <span className="px-1 py-[0.5px] rounded bg-[#0EA5E9] text-[8px] font-black text-white">
                              Lv.{activeWinner.wealthLevel}
                            </span>
                          </div>
                          <p className="text-[10px] text-white/95 font-semibold truncate max-w-[175px]">
                            Win{' '}
                            <strong className="text-[#FDE047]">
                              {formatCompactCoins(activeWinner.winCoins)}
                            </strong>{' '}
                            by sending {activeWinner.giftName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 text-right">
                        <div>
                          <p className="text-xs font-black italic text-[#FDE047] leading-none drop-shadow">
                            x{activeWinner.multiplier}
                          </p>
                          <p className="text-[9px] font-extrabold text-[#E9D5FF] leading-none mt-0.5">
                            Times
                          </p>
                        </div>
                        <span className="px-1.5 py-0.5 rounded-full bg-[#1C1030] border border-[#F7D060] text-[9px] font-extrabold text-[#F7D060]">
                          🪙 Pro
                        </span>
                      </div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>

              <AnimatePresence>
                {floatingScreenText && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="mx-auto max-w-xs rounded-2xl bg-gradient-to-r from-[#ff00aa] via-[#ff6a00] to-[#ffd700] px-4 py-2.5 text-center shadow-[0_0_28px_rgba(255,215,0,0.8)] border border-white/40"
                  >
                    <p className="text-sm font-black text-white drop-shadow">{floatingScreenText}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Floating Bottom Gift Ticker & Combo Button (Absolutely positioned above bottom bar so Room/Mics/Chat NEVER move) */}
            <div className="pointer-events-none absolute bottom-[64px] inset-x-2.5 z-30">
              <AnimatePresence>
                {(normalGiftBar || rebateBottomBar || (activeComboSession && comboCountdown > 0)) && (
                  <div className="flex items-end justify-between gap-2">
                    <div className="flex flex-col gap-1 min-w-0 flex-1">
                      {normalGiftBar && (
                        <motion.div
                          key={normalGiftBar.id}
                          initial={{ opacity: 0, x: -24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -24 }}
                          className="inline-flex items-center gap-1.5 w-fit max-w-full rounded-full bg-black/75 backdrop-blur-md border border-[#F7D060]/45 pl-1 pr-2.5 py-0.5 shadow-[0_4px_18px_rgba(0,0,0,0.65)]"
                        >
                          <img
                            src={normalGiftBar.senderAvatar}
                            alt={normalGiftBar.senderName}
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 rounded-full object-cover border border-[#F7D060] shrink-0"
                          />
                          <span className="text-[11px] font-bold text-white truncate max-w-[165px]">
                            {normalGiftBar.senderName} → {normalGiftBar.receiverName}
                          </span>
                          <span className="text-base leading-none shrink-0 drop-shadow-[0_0_8px_rgba(250,204,21,0.85)]">
                            {normalGiftBar.giftIcon}
                          </span>
                          <span className="text-xs font-black italic text-[#FDE047] shrink-0">
                            x{normalGiftBar.count.toLocaleString()}
                          </span>
                        </motion.div>
                      )}

                      {rebateBottomBar && (() => {
                        const occupiedCount = effectiveSeats.filter((s) => Boolean(s.occupant)).length;
                        const targetLabel =
                          rebateBottomBar.receiverName === 'All'
                            ? `All mics ${Math.max(occupiedCount, 1)} people`
                            : rebateBottomBar.receiverName;
                        const isProGift = rebateBottomBar.gift.rebateTier === 'pro';
                        const imgSrc = rebateBottomBar.gift.image;
                        const needsScreen =
                          Boolean(imgSrc) &&
                          (imgSrc!.includes('diamond_poster') || imgSrc!.includes('sword_girl_poster'));
                        return (
                          <motion.div
                            key={rebateBottomBar.id}
                            initial={{ opacity: 0, x: -32, scale: 0.96 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -24, scale: 0.95 }}
                            className="relative inline-flex items-center gap-2 w-full max-w-[355px] h-[56px] rounded-full overflow-hidden pl-2 pr-3 shadow-[0_8px_28px_rgba(168,85,247,0.55)]"
                          >
                            {/* Ornate Purple Winged Animated Banner Video Frame */}
                            <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-[#2D0A4E]/95 via-[#7B1FA2]/90 to-[#BE185D]/90 border border-[#FDE047]/65 overflow-hidden">
                              <video
                                src="/assets/rebate_pro/live_banner.mp4"
                                autoPlay
                                muted
                                loop
                                playsInline
                                preload="auto"
                                style={{ mixBlendMode: 'screen' }}
                                className="w-full h-full object-cover opacity-90 scale-105"
                              />
                            </div>

                            {/* Left: Sender Avatar inside unified Gold Ring */}
                            <div className="relative z-10 w-10 h-10 rounded-full p-[2px] bg-gradient-to-b from-[#FFF3A1] via-[#FACC15] to-[#C88A00] shrink-0 shadow">
                              <img
                                src={rebateBottomBar.senderAvatar}
                                alt={rebateBottomBar.senderName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full rounded-full object-cover"
                              />
                            </div>

                            {/* Middle: Sender Name + Target ("All mics N people") */}
                            <div className="relative z-10 min-w-0 flex-1 leading-tight">
                              <p className="text-[12px] font-black text-white truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                                {rebateBottomBar.senderName}
                              </p>
                              <p className="text-[10px] font-bold text-[#FDE68A] truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                                {targetLabel}
                              </p>
                            </div>

                            {/* Gift Image / Icon + Combo Multiplier */}
                            <div className="relative z-10 flex items-center gap-1 shrink-0">
                              {imgSrc ? (
                                <img
                                  src={imgSrc}
                                  alt={rebateBottomBar.gift.name}
                                  style={needsScreen ? { mixBlendMode: 'screen' } : undefined}
                                  className="w-9 h-9 object-contain drop-shadow-[0_0_10px_rgba(253,224,71,0.8)]"
                                />
                              ) : (
                                <span className="text-xl leading-none drop-shadow-[0_0_10px_rgba(253,224,71,0.85)]">
                                  {rebateBottomBar.gift.icon}
                                </span>
                              )}
                              <span className="text-lg font-black italic text-[#FEF08A] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] leading-none">
                                ×{rebateBottomBar.count.toLocaleString()}
                              </span>
                            </div>

                            {/* Right: Gain / Balance + Pro Badge */}
                            <div className="relative z-10 flex flex-col items-end shrink-0 leading-none">
                              <span className="text-[11px] font-black text-[#FFF7AE] font-mono drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                                +{formatCompactCoins(rebateBottomBar.totalProCoins)}
                              </span>
                              {isProGift && (
                                <span className="mt-0.5 text-[9px] font-black text-[#FDE047] bg-black/45 px-1.5 py-[1px] rounded-full border border-[#FDE047]/60">
                                  Pro
                                </span>
                              )}
                            </div>
                          </motion.div>
                        );
                      })()}
                    </div>

                    {activeComboSession && comboCountdown > 0 && (
                      <motion.button
                        type="button"
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleTapComboButton}
                        className="pointer-events-auto relative w-16 h-16 rounded-full bg-gradient-to-b from-[#FF5CA8] via-[#EC4899] to-[#BE185D] border-2 border-[#FCE7F3] text-white font-black shadow-[0_0_26px_rgba(236,72,153,0.9),inset_0_2px_6px_rgba(255,255,255,0.65)] flex flex-col items-center justify-center shrink-0 cursor-pointer select-none"
                      >
                        <svg
                          viewBox="0 0 64 64"
                          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                          aria-hidden="true"
                        >
                          <circle
                            cx="32"
                            cy="32"
                            r="29"
                            fill="none"
                            stroke="rgba(255,255,255,0.22)"
                            strokeWidth="3"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="29"
                            fill="none"
                            stroke="#FDE047"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeDasharray={182.2}
                            strokeDashoffset={182.2 * (1 - comboCountdown / 15)}
                            style={{ transition: 'stroke-dashoffset 0.35s linear' }}
                          />
                        </svg>
                        <span className="relative z-10 text-[11px] font-extrabold tracking-wide leading-none drop-shadow">
                          Combo
                        </span>
                        <span className="relative z-10 text-base font-mono font-black text-[#FFF7AE] leading-tight drop-shadow">
                          {comboCountdown}
                        </span>
                      </motion.button>
                    )}
                  </div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative z-10 h-full min-h-0 flex flex-col px-2 pt-1.5 pb-2 sm:px-3.5 sm:pt-2 sm:pb-3 gap-1">
              {/* Top Zone (fixed in place at top of screen) */}
              <div className="shrink-0 space-y-1">
              {/* Row 1 Header: Square Avatar + Room Title + Hex ID + Winged Heart | Flag / Share / Power */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-[#FFD700]/80 shadow-md shrink-0 bg-black/60">
                    <img
                      src={activeRoom.coverImage || '/src/assets/images/palace_room_bg_1796559229360.jpg'}
                      alt={activeRoom.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <MoreVertical className="w-3.5 h-3.5 text-white/75 shrink-0" />
                      <p className="text-sm font-extrabold text-white truncate tracking-wide">
                        {activeRoom.name}
                      </p>
                      <span
                        title="Winged Heart Club"
                        className="inline-flex items-center justify-center text-sm shrink-0 drop-shadow-[0_0_8px_rgba(244,63,94,0.85)]"
                      >
                        💖
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-md bg-gradient-to-br from-[#F59E0B] to-[#92400E] border border-[#FDE68A]/70 text-[9px] font-black text-white shadow">
                        ⬡
                      </span>
                      <span className="text-[11px] font-mono text-white/85">
                        ID:{activeRoom.id}
                      </span>
                      {isPrivateRoom && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-300/45 text-[9px] font-bold text-[#FDE068]">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Private</span>
                        </span>
                      )}
                      {musicPlaying && !roomSoundMuted && (
                        <span className="text-[10px] text-[#FFE999] font-semibold">· 🎵 Oud</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Top Right 3 Circular Action Buttons: Flag / Share / Power */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActivePopup('cp')}
                    title="Room Ranking & Info"
                    className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareFriendStep(false);
                      setShareFriendSearch('');
                      setShareCopied(false);
                      setShareRoomSheetOpen(true);
                    }}
                    title="Share Room"
                    className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setExitRoomSheetOpen(true)}
                    title="Keep Room or Leave Room"
                    className="w-8 h-8 rounded-full bg-black/45 hover:bg-rose-950/80 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Row 2 Sub-Header: Gold Coin Ball (shifted below room avatar on left) + Heat | Mascot + Live Visitors Pill */}
              <div className="flex items-start justify-between gap-2 pt-1">
                <div className="flex items-start gap-2">
                  <div className="mt-1 ml-0.5">
                    <CoinRainEntryButton
                      poolAmount={roomGoldBallCoins}
                      claimableCount={coinRainClaimableCount}
                      onClick={() => setCoinRainOpen(true)}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    {counterVisible && (
                      <div className="flex items-center gap-1 bg-black/45 border border-white/15 rounded-full px-2.5 py-1 text-[11px] font-mono text-white">
                        <span className="text-orange-400">🔥</span>
                        <span>{roomHeat}</span>
                      </div>
                    )}

                    {roomSoundMuted && (
                      <button
                        type="button"
                        onClick={() => setActiveBasicToolModal('sound')}
                        title="Room Sound Muted — Tap to Unmute"
                        className="w-8 h-8 rounded-full bg-rose-500/25 border border-rose-400/70 text-rose-200 flex items-center justify-center cursor-pointer"
                      >
                        <VolumeX className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Controls: User Profile Avatar + Live Visitors Count Button */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setProfileCardSeat({
                        seatNumber: -1,
                        occupant: userName,
                        occupantId: activeId,
                        occupantAvatar: userAvatarSrc,
                        isLocked: false,
                      })
                    }
                    className="w-8 h-8 rounded-full overflow-hidden border-2 border-[#FFD700]/80 shadow-md cursor-pointer shrink-0 active:scale-95 transition-transform"
                    title={userName}
                  >
                    <img
                      src={userAvatarSrc}
                      alt={userName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActivePopup('visitors')}
                    className="flex flex-col items-center justify-center bg-black/45 hover:bg-black/65 border border-white/15 hover:border-[#FFD700]/60 rounded-full px-2.5 py-0.5 text-white cursor-pointer transition-colors"
                    title="Room Visitors"
                  >
                    <User className="w-3.5 h-3.5 text-white/90" />
                    <span className="text-[10px] font-mono font-bold leading-none tabular-nums">
                      {roomVisitors.length}
                    </span>
                  </button>
                </div>
              </div>

              </div>

              {/* Host & Mics No.1–No.8 positioned higher up so everything fits in 1 screen */}
              <div className="pt-0.5 space-y-1 shrink-0">
              {/* SINGLE CENTERED HOST SEAT — Crimson Royal Throne */}
              <div className="flex flex-col items-center">
                <button
                  data-seat-num={0}
                  onClick={() => {
                    if (hostSeat.occupant) {
                      handleOccupiedMicTap(hostSeat);
                    } else {
                      setSelectedSeat(hostSeat);
                    }
                  }}
                  className="group flex flex-col items-center gap-0.5 cursor-pointer"
                >
                  {(() => {
                    const isSelfHost = hostSeat.occupantId
                      ? hostSeat.occupantId === activeId
                      : hostSeat.occupant === userName || hostSeat.occupant === 'Adam_Royal';
                    const isHostSpeaking = Boolean(
                      hostSeat.occupant &&
                        (isSelfHost
                          ? !isMuted && agoraVoice.speakingUids.includes(agoraVoice.agoraUid)
                          : hostSeat.agoraUid &&
                            agoraVoice.speakingUids.includes(hostSeat.agoraUid))
                    );

                    const hostAvatarEl = isSelfHost ? (
                      equippedBackpackFrame && equippedBackpackFrame.id === 'svip-pack-frame' ? (
                        <AnimatedSvipAvatarFrame tierLevel={svipFrameTier || 1} size={60}>
                          <img
                            src={userAvatarSrc}
                            alt={userName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </AnimatedSvipAvatarFrame>
                      ) : equippedBackpackFrame && equippedBackpackFrame.id === 'vip-pack-frame' ? (
                        <AnimatedVipAvatarFrame tierLevel={frameTier || activeVipTier || 1} size={60}>
                          <img
                            src={userAvatarSrc}
                            alt={userName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </AnimatedVipAvatarFrame>
                      ) : equippedBackpackFrame ? (
                        <SculptedBackpackFrame
                          variant={equippedBackpackFrame.visualVariant}
                          image={equippedBackpackFrame.image}
                          videoUrl={equippedBackpackFrame.videoUrl}
                          videoLoopEnd={equippedBackpackFrame.videoLoopEnd}
                          chromaMode={equippedBackpackFrame.chromaMode}
                          frameLabel={equippedBackpackFrame.frameLabel}
                          frameLabelBottomPct={equippedBackpackFrame.frameLabelBottomPct}
                          size={60}
                        >
                          <img
                            src={userAvatarSrc}
                            alt={userName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </SculptedBackpackFrame>
                      ) : frameTier > 0 ? (
                        <AnimatedVipAvatarFrame tierLevel={frameTier} size={58}>
                          <img
                            src={userAvatarSrc}
                            alt={userName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </AnimatedVipAvatarFrame>
                      ) : (
                        <div
                          className={`relative w-[50px] h-[50px] sm:w-[58px] sm:h-[58px] rounded-full border-[2.5px] border-[#FFD700] bg-gradient-to-b from-[#9E1622] to-[#4A070D] shadow-[0_0_22px_rgba(255,215,0,0.6)] flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105 ${
                            isHostSpeaking ? 'ring-2 ring-[#00ff88] shadow-[0_0_18px_rgba(0,255,136,0.85)]' : ''
                          }`}
                        >
                          <img
                            src={userAvatarSrc}
                            alt={userName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )
                    ) : (
                      <div
                        className={`relative w-[50px] h-[50px] sm:w-[58px] sm:h-[58px] rounded-full border-[2.5px] border-[#FFD700] bg-gradient-to-b from-[#9E1622] to-[#4A070D] shadow-[0_0_22px_rgba(255,215,0,0.6)] flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105 ${
                          isHostSpeaking ? 'ring-2 ring-[#00ff88] shadow-[0_0_18px_rgba(0,255,136,0.85)]' : ''
                        }`}
                      >
                        {hostSeat.occupant ? (
                          <img
                            src={
                              hostSeat.occupantAvatar ||
                              '/src/assets/images/vip_user_avatar_1796472708211.jpg'
                            }
                            alt={hostSeat.occupant}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <RoyalThroneChair variant="crimson" size={34} />
                        )}
                      </div>
                    );

                    const isHostMuted =
                      Boolean(hostSeat.occupant) &&
                      (isSelfHost ? isMuted : Boolean(hostSeat.isMuted));

                    return (
                      <div className="relative inline-flex items-center justify-center">
                        {hostAvatarEl}
                        {isHostMuted && (
                          <span
                            aria-label="Muted"
                            className="absolute bottom-0 right-0 z-20 w-5 h-5 rounded-full bg-[#ff3b30] border-[1.5px] border-white text-white flex items-center justify-center shadow-[0_2px_8px_rgba(255,59,48,0.85)]"
                          >
                            <MicOff className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                    );
                  })()}
                  <div className="flex items-center justify-center gap-1 max-w-full">
                    {hostSeat.occupant && (
                      <span
                        title="Room Owner"
                        className="w-3.5 h-3.5 rounded-full bg-[#2563EB] text-white inline-flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(37,99,235,0.75)]"
                      >
                        <Home className="w-2 h-2" />
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-white/95 drop-shadow leading-tight">
                      {(hostSeat.occupantId
                        ? hostSeat.occupantId === activeId
                        : hostSeat.occupant === userName || hostSeat.occupant === 'Adam_Royal') &&
                      hostSeat.occupant ? (
                        <VipStyledUserName
                          name={hostSeat.occupant}
                          vipLevel={activeVipTier}
                          svipLevel={effectiveSvipLevel}
                        />
                      ) : (
                        hostSeat.occupant ?? 'Host'
                      )}
                    </span>
                  </div>
                  {counterVisible && (
                    <span className="inline-flex items-center gap-1 bg-black/50 rounded-full px-2 py-[1px] text-[9px] font-mono text-white/90">
                      <span className="text-[#fb7185]">💗</span>{' '}
                      {(
                        (hostSeat?.occupant
                          ? userHearts[(hostSeat.occupantId || hostSeat.occupant).trim()]
                          : 0) ?? 0
                      ).toLocaleString()}
                    </span>
                  )}
                </button>
              </div>

              {/* DYNAMIC MICS GRID (8, 10, 12, 14, or 17 seats) — Emerald & Gold Medallions */}
              <div
                className={`grid gap-x-1.5 gap-y-1 ${
                  activeMicCount === 10 || activeMicCount >= 14
                    ? 'grid-cols-5'
                    : 'grid-cols-4'
                }`}
              >
                {micSeats.map((seat) => {
                  const occupied = Boolean(seat.occupant);
                  const isSelf = occupied
                    ? seat.occupantId
                      ? seat.occupantId === activeId
                      : seat.occupant === userName || seat.occupant === 'Adam_Royal'
                    : false;
                  const locked = Boolean(seat.isLocked) || (allMicsLocked && !occupied);
                  const isSpeaking = Boolean(
                    occupied &&
                      (isSelf
                        ? !isMuted && agoraVoice.speakingUids.includes(agoraVoice.agoraUid)
                        : seat.agoraUid && agoraVoice.speakingUids.includes(seat.agoraUid))
                  );

                  return (
                    <button
                      key={seat.seatNumber}
                      data-seat-num={seat.seatNumber}
                      onClick={() => {
                        if (occupied) {
                          handleOccupiedMicTap(seat);
                        } else {
                          setSelectedSeat(seat);
                        }
                      }}
                      className="group text-center cursor-pointer flex flex-col items-center gap-0.5"
                    >
                      <div className="relative inline-flex items-center justify-center">
                        {isSelf && equippedBackpackFrame && equippedBackpackFrame.id === 'svip-pack-frame' ? (
                          <AnimatedSvipAvatarFrame tierLevel={svipFrameTier || 1} size={52}>
                            <img
                              src={userAvatarSrc}
                              alt={userName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </AnimatedSvipAvatarFrame>
                        ) : isSelf && equippedBackpackFrame && equippedBackpackFrame.id === 'vip-pack-frame' ? (
                          <AnimatedVipAvatarFrame tierLevel={frameTier || activeVipTier || 1} size={52}>
                            <img
                              src={userAvatarSrc}
                              alt={userName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </AnimatedVipAvatarFrame>
                        ) : isSelf && equippedBackpackFrame ? (
                          <SculptedBackpackFrame
                            variant={equippedBackpackFrame.visualVariant}
                            image={equippedBackpackFrame.image}
                            videoUrl={equippedBackpackFrame.videoUrl}
                            videoLoopEnd={equippedBackpackFrame.videoLoopEnd}
                            chromaMode={equippedBackpackFrame.chromaMode}
                            frameLabel={equippedBackpackFrame.frameLabel}
                            frameLabelBottomPct={equippedBackpackFrame.frameLabelBottomPct}
                            size={52}
                          >
                            <img
                              src={userAvatarSrc}
                              alt={userName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </SculptedBackpackFrame>
                        ) : isSelf && frameTier > 0 ? (
                          <AnimatedVipAvatarFrame tierLevel={frameTier} size={52}>
                            <img
                              src={userAvatarSrc}
                              alt={userName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </AnimatedVipAvatarFrame>
                        ) : (
                          <div
                            className={`relative ${
                              activeMicCount >= 12
                                ? 'w-[38px] h-[38px] sm:w-[46px] sm:h-[46px]'
                                : 'w-[44px] h-[44px] sm:w-[52px] sm:h-[52px]'
                            } rounded-full flex items-center justify-center transition-transform group-hover:scale-105 ${
                              isSelf
                                ? !isMuted
                                  ? 'border-[2.5px] border-[#00ff88] bg-[#003B3F] shadow-[0_0_18px_rgba(0,255,136,0.65)]'
                                  : 'border-[2.5px] border-[#ff3b30] bg-[#2a0a0a] shadow-[0_0_18px_rgba(255,59,48,0.65)]'
                                : occupied
                                ? seat.isMuted
                                  ? 'border-2 border-[#ff3b30]/80 bg-[#1a1512] shadow-[0_0_14px_rgba(255,59,48,0.35)]'
                                  : 'border-2 border-white/85 bg-[#1a1512] shadow-[0_0_16px_rgba(255,215,0,0.35)]'
                                : 'border-[2.5px] border-[#FFD700] bg-gradient-to-b from-[#0b6b3a] to-[#04381d] shadow-[0_0_16px_rgba(255,215,0,0.45)]'
                            } ${isSpeaking ? 'ring-2 ring-[#00ff88] shadow-[0_0_16px_rgba(0,255,136,0.85)]' : ''}`}
                          >
                            <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                              {isSelf ? (
                                <img
                                  src={userAvatarSrc}
                                  alt={userName}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : occupied ? (
                                <img
                                  src={
                                    seat.occupantAvatar ||
                                    '/src/assets/images/vip_user_avatar_1796472708211.jpg'
                                  }
                                  alt={seat.occupant ?? `Mic ${seat.seatNumber}`}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : locked ? (
                                <Lock className="w-3.5 h-3.5 text-[#FFD700]" />
                              ) : (
                                <RoyalThroneChair variant="emerald" size={28} />
                              )}
                            </div>
                          </div>
                        )}

                        {occupied && (isSelf ? isMuted : Boolean(seat.isMuted)) && (
                          <span
                            aria-label="Muted"
                            className="absolute bottom-0 right-0 z-20 w-5 h-5 rounded-full bg-[#ff3b30] border-[1.5px] border-white text-white flex items-center justify-center shadow-[0_2px_8px_rgba(255,59,48,0.85)]"
                          >
                            <MicOff className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-center gap-0.5 max-w-full">
                        {occupied && (
                          <span
                            title="Room Owner"
                            className="w-3.5 h-3.5 rounded-full bg-[#2563EB] text-white inline-flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(37,99,235,0.75)]"
                          >
                            <Home className="w-2 h-2" />
                          </span>
                        )}
                        <span className="text-[10px] font-bold text-white truncate leading-tight">
                          {isSelf ? (
                            <VipStyledUserName
                              name={userName}
                              vipLevel={activeVipTier}
                              svipLevel={effectiveSvipLevel}
                              isGoldRole={
                                activeId === '10000' ||
                                Boolean(managedUsers.find((u) => u.id === activeId)?.isOwner) ||
                                Boolean(managedUsers.find((u) => u.id === activeId)?.roles.superAdmin) ||
                                Boolean(managedUsers.find((u) => u.id === activeId)?.roles.admin)
                              }
                            />
                          ) : (
                            seat.occupant ?? (locked ? 'Locked' : `No.${seat.seatNumber}`)
                          )}
                        </span>
                      </div>

                      {occupied &&
                        (isSelf ? activeId : seat.occupantId ?? '') !== '10000' &&
                        isNewAccountMs(accountCreatedAtMsMap[isSelf ? activeId : seat.occupantId ?? '']) && (
                          <div className="bg-[#ff2d78] text-white text-[9px] font-black px-2 py-[1px] rounded-[10px] leading-tight tracking-wider shadow-[0_0_8px_rgba(255,45,120,0.65)]">
                            NEW
                          </div>
                        )}

                      {counterVisible && (
                        <span className="inline-flex items-center gap-1 bg-black/50 rounded-full px-2 py-[1px] text-[9px] font-mono text-white/85">
                          <span className="text-[#fb7185]">💗</span>{' '}
                          {(
                            (seat.occupant
                              ? userHearts[(seat.occupantId || seat.occupant).trim()]
                              : 0) ?? 0
                          ).toLocaleString()}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              </div>

              {/* Flexible Chat / Room Announcement Zone (fills remaining space cleanly without overflowing 100dvh) */}
              <div className="flex-1 min-h-0 flex flex-col justify-end pt-1.5 sm:pt-2">
              {/* Clean All | Chat Tabs + Chat Feed + Floating Rocket & 337 Coin Rain (Screenshot Style) */}
              <div className="flex-1 min-h-0 flex flex-col justify-end space-y-1">
                <div className="flex items-center gap-3 px-1 shrink-0">
                  {(['All', 'Chat'] as const).map((tab) => {
                    const active = chatFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setChatFilter(tab)}
                        className={`text-xs font-bold pb-0.5 cursor-pointer transition-colors ${
                          active
                            ? 'text-white border-b-2 border-[#F7D060]'
                            : 'text-white/55 hover:text-white/85'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-end gap-2 flex-1 min-h-0">
                  {/* Left: Translucent Chat Stream with Official Announcement + Room Announcement + Normal Chat Messages */}
                  <div className="flex-1 min-w-0 h-full max-h-[250px] rounded-2xl bg-black/50 backdrop-blur-[2px] border border-white/10 p-2 overflow-y-auto space-y-1.5 text-[11px]">
                    {chatFilter === 'All' && (() => {
                      const officialAnnouncementText =
                        language === 'ar'
                          ? 'إعلان رسمي: التطبيق يدعو للدردشة الراقية وتكوين الصداقات. إذا احتوى اسم الغرفة أو الغلاف أو المحتوى أو التعليقات على كلام مبتذل أو إغراء أو سياسة إلخ، ستتعرض للعقاب؛ انتبه للسلوك الاحتيالي مثل إيداع القيمة نيابة عنك، حافظ على أمان ممتلكاتك وتجنب الخسائر؛ المفتشون متواجدون أونلاين 24 ساعة'
                          : language === 'fr'
                            ? "Annonce officielle : l'application encourage des discussions civilisées et la création d'amitiés. Si le nom du salon, la couverture, le contenu ou les commentaires contiennent des propos vulgaires, de la séduction, de la politique, etc., vous serez sanctionné ; méfiez-vous des comportements frauduleux tels que les dépôts effectués en votre nom, protégez la sécurité de vos biens et évitez les pertes ; des inspecteurs effectuent des contrôles en ligne 24h/24"
                            : 'Official announcement: APP advocates civilized chatting and making friends. If the room name, cover, content, and comments contain vulgarity, temptation, and politics, etc., you will be punished; beware of fraudulent behavior such as depositing value on behalf of you, protect property safety, and avoid losses; inspectors conduct 24-hour online inspections';
                      const isRtl = language === 'ar';
                      return (
                        <p
                          dir={isRtl ? 'rtl' : 'ltr'}
                          className={`text-[11px] leading-snug font-medium text-[#F5C451] ${
                            isRtl ? 'text-right' : 'text-left'
                          }`}
                        >
                          {officialAnnouncementText}
                        </p>
                      );
                    })()}
                    {(() => {
                      const syncedRoom = rooms.find((r) => r.id === activeRoom.id) ?? activeRoom;
                      const activeRoomAnnouncementText = (
                        roomAnnouncement ||
                        syncedRoom.announcement ||
                        ''
                      ).trim();
                      const visibleEntries = chatFeed.filter(
                        (entry) =>
                          entry.sender !== 'Room announcement' &&
                          (chatFilter === 'Chat' ? !entry.isSystem : true)
                      );

                      const renderEntry = (entry: RoomChatEntry) => {
                        const isSelfSender = entry.sender === userName;
                        const isSystemLabel =
                          entry.sender === 'System' || entry.sender === 'Room announcement';
                        const isEntryLine = Boolean(entry.isEntry || entry.text === 'enters the room');
                        const openChatSender = () => {
                          if (isSystemLabel) return;
                          const matchedSeat = effectiveSeats.find(
                            (s) => s.occupant === entry.sender
                          );
                          if (matchedSeat) {
                            setProfileCardSeat(matchedSeat);
                            return;
                          }
                          setProfileCardSeat({
                            seatNumber: -1,
                            occupant: entry.sender,
                            occupantId: isSelfSender ? activeId : undefined,
                            isLocked: false,
                          });
                        };

                        if (isEntryLine) {
                          return (
                            <div
                              key={entry.id}
                              className="flex items-center gap-1 flex-wrap leading-snug"
                            >
                              {isSelfSender ? (
                                <button
                                  type="button"
                                  onClick={openChatSender}
                                  className="inline-flex items-center gap-1 flex-wrap cursor-pointer hover:underline text-left"
                                >
                                  {effectiveSvipLevel > 0 ? (
                                    <SvipNameplateBadge level={effectiveSvipLevel} height={15} />
                                  ) : (
                                    activeVipTier > 0 && (
                                      <VipTitleBadge tierLevel={activeVipTier} size="xs" />
                                    )
                                  )}
                                  <VipStyledUserName
                                    name={entry.sender}
                                    vipLevel={activeVipTier}
                                    svipLevel={effectiveSvipLevel}
                                    className="text-[11px]"
                                  />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={openChatSender}
                                  className="font-bold text-[#00C2A8] shrink-0 cursor-pointer hover:underline text-left"
                                >
                                  {entry.sender}
                                </button>
                              )}
                              <span className="text-[#22C55E] font-semibold">
                                {entry.text || 'enters the room'}
                              </span>
                            </div>
                          );
                        }

                        if (entry.isGiftLine || entry.text?.startsWith('to ')) {
                          return (
                            <div
                              key={entry.id}
                              className="flex items-center gap-1 flex-wrap leading-snug text-[11px]"
                            >
                              <button
                                type="button"
                                onClick={openChatSender}
                                className="font-bold text-[#38BDF8] shrink-0 cursor-pointer hover:underline text-left"
                              >
                                {entry.sender}:
                              </button>
                              <span className="text-white/95 font-semibold">{entry.text}</span>
                            </div>
                          );
                        }

                        if (isSelfSender && (equippedBubble || activeVipTier > 0 || effectiveSvipLevel > 0)) {
                          return (
                            <div key={entry.id} className="space-y-0.5">
                              <button
                                type="button"
                                onClick={openChatSender}
                                className="flex items-center gap-1 flex-wrap cursor-pointer hover:underline text-left"
                              >
                                <Real3DMedal medalId={equippedMedalId} size={15} animated />
                                {effectiveSvipLevel > 0 ? (
                                  <SvipNameplateBadge level={effectiveSvipLevel} height={15} />
                                ) : (
                                  activeVipTier > 0 && (
                                    <VipTitleBadge tierLevel={activeVipTier} size="xs" />
                                  )
                                )}
                                <VipStyledUserName
                                  name={entry.sender}
                                  vipLevel={activeVipTier}
                                  svipLevel={effectiveSvipLevel}
                                  className="text-[11px]"
                                />
                                {(() => {
                                  const senderRecord = managedUsers.find(
                                    (u) => u.id === activeId || u.name === entry.sender
                                  );
                                  if (!senderRecord) return null;
                                  return (
                                    <>
                                      {senderRecord.roles.superAdmin && (
                                        <span className="px-1.5 py-[1px] rounded bg-[#D97706] text-white text-[9px] font-extrabold">
                                          Super Admin
                                        </span>
                                      )}
                                      {senderRecord.roles.admin && (
                                        <span className="px-1.5 py-[1px] rounded bg-[#2563EB] text-white text-[9px] font-extrabold">
                                          Admin
                                        </span>
                                      )}
                                      {senderRecord.roles.bd && (
                                        <span className="px-1.5 py-[1px] rounded bg-[#059669] text-white text-[9px] font-extrabold">
                                          BD
                                        </span>
                                      )}
                                      {senderRecord.roles.rechargeAgency && (
                                        <span className="px-1.5 py-[1px] rounded bg-[#7C3AED] text-white text-[9px] font-extrabold">
                                          Agency
                                        </span>
                                      )}
                                    </>
                                  );
                                })()}
                              </button>
                              {equippedBubble ? (
                                <BackpackChatBubbleBox item={equippedBubble}>
                                  <span className="inline-flex items-center gap-1 flex-wrap text-[11px] font-semibold">
                                    {entry.svipEmoji === 'lion_crown' && <SvipLionBadge size={22} />}
                                    {entry.svipEmoji === 'crown' && <span>👑</span>}
                                    {entry.svipEmoji === 'diamond' && <span>💎</span>}
                                    {entry.svipEmoji === 'fire' && <span>🔥</span>}
                                    {entry.svipEmoji === 'trophy' && <span>🏆</span>}
                                    {entry.catSticker && (
                                      <SmixeCat size={32} variant={entry.catSticker} showPlatform={false} />
                                    )}
                                    {entry.imageUrl && (
                                      <img
                                        src={entry.imageUrl}
                                        alt="chat photo"
                                        className="w-24 h-20 rounded-lg object-cover border border-white/25"
                                      />
                                    )}
                                    {entry.text && <span>{entry.text}</span>}
                                  </span>
                                </BackpackChatBubbleBox>
                              ) : (
                                <VipChatBubble vipLevel={activeVipTier} className="text-[11px]">
                                  <span className="inline-flex items-center gap-1 flex-wrap">
                                    {entry.svipEmoji === 'lion_crown' && <SvipLionBadge size={22} />}
                                    {entry.svipEmoji === 'crown' && <span>👑</span>}
                                    {entry.svipEmoji === 'diamond' && <span>💎</span>}
                                    {entry.svipEmoji === 'fire' && <span>🔥</span>}
                                    {entry.svipEmoji === 'trophy' && <span>🏆</span>}
                                    {entry.catSticker && (
                                      <SmixeCat size={32} variant={entry.catSticker} showPlatform={false} />
                                    )}
                                    {entry.imageUrl && (
                                      <img
                                        src={entry.imageUrl}
                                        alt="chat photo"
                                        className="w-24 h-20 rounded-lg object-cover border border-white/25"
                                      />
                                    )}
                                    {entry.text && <span>{entry.text}</span>}
                                  </span>
                                </VipChatBubble>
                              )}
                            </div>
                          );
                        }
                        return (
                          <div key={entry.id} className="flex items-center gap-1.5 flex-wrap leading-snug">
                            {isSystemLabel ? (
                              <span className="font-bold shrink-0 text-[#F7D060]">
                                {entry.sender}:
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={openChatSender}
                                className={`font-bold shrink-0 cursor-pointer hover:underline text-left ${
                                  entry.isSystem ? 'text-[#F7D060]' : 'text-[#00C2A8]'
                                }`}
                              >
                                {entry.sender}:
                              </button>
                            )}
                            {entry.svipEmoji === 'lion_crown' && <SvipLionBadge size={22} />}
                            {entry.svipEmoji === 'crown' && <span>👑</span>}
                            {entry.svipEmoji === 'diamond' && <span>💎</span>}
                            {entry.svipEmoji === 'fire' && <span>🔥</span>}
                            {entry.svipEmoji === 'trophy' && <span>🏆</span>}
                            {entry.catSticker && (
                              <SmixeCat size={32} variant={entry.catSticker} showPlatform={false} />
                            )}
                            {entry.imageUrl && (
                              <img
                                src={entry.imageUrl}
                                alt="chat photo"
                                className="w-24 h-20 rounded-lg object-cover border border-white/25"
                              />
                            )}
                            {entry.text && <span className="text-white/95">{entry.text}</span>}
                          </div>
                        );
                      };

                      const syncedRoomAnn = activeRoomAnnouncementText;
                      return (
                        <>
                          {chatFilter === 'All' && syncedRoomAnn && (
                            <div className="leading-snug text-[11px]">
                              <span className="font-bold text-[#F7D060] mr-1">
                                Room announcement:
                              </span>
                              <span className="text-white/95 whitespace-pre-line">
                                {syncedRoomAnn}
                              </span>
                            </div>
                          )}
                          {visibleEntries.map(renderEntry)}
                        </>
                      );
                    })()}
                  </div>

                  {/* Right: Compact Floating Rocket % */}
                  <div className="shrink-0 flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActivePopup('rocket')}
                      className="flex flex-col items-center cursor-pointer group"
                      title="Rocket Event"
                    >
                      <span className="w-9 h-9 rounded-full bg-black/60 border border-[#00e5ff]/60 flex items-center justify-center text-base shadow-[0_0_14px_rgba(0,229,255,0.4)] group-hover:scale-105 transition-transform">
                        🚀
                      </span>
                      <span className="-mt-1.5 px-2 py-[1px] rounded-full bg-[#1C2029] border border-[#F7D060]/60 text-[9px] font-mono font-bold text-[#F7D060]">
                        {rocketProgressPct}%
                      </span>
                    </button>
                  </div>
                </div>
              </div>
              </div>

              {/* Bottom Fixed Action Zone: Chat Input + Gift Bar + 7 Fixed Icons (Always visible at bottom) */}
              <form onSubmit={handleSendText} className="shrink-0 space-y-1.5 pt-1">
                {showTopicsBar && (
                  <div className="flex items-center gap-2 bg-black/65 border border-white/20 rounded-2xl px-3 py-1.5">
                    <input
                      ref={chatInputRef}
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Topics share with everyone..."
                      className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder:text-white/50 focus:outline-none py-1.5"
                    />
                    <label
                      title="Send picture"
                      className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-[#00C2A8] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <ImagePlus className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSendRoomChatImage}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setEmojiDrawerOpen((v) => !v)}
                      aria-label="Emoji & Stickers"
                      className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-[#FFE999] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Smile className="w-4 h-4" />
                    </button>
                    <button
                      type="submit"
                      className="btn-gold px-4 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer shrink-0"
                    >
                      Send
                    </button>
                  </div>
                )}

                {/* Voice Room Bottom Bar: Chat, (Micro when seated), Emoji, Cadeau, Jeu, Message, 4 carrés */}
                <div className="flex items-center justify-between gap-1.5 px-1 pt-0.5">
                  <div className="flex items-center gap-2">
                    {/* 1. Chat */}
                    <button
                      type="button"
                      onClick={() => {
                        setShowTopicsBar((prev) => {
                          const next = !prev;
                          if (next) {
                            window.setTimeout(() => chatInputRef.current?.focus(), 40);
                          }
                          return next;
                        });
                      }}
                      aria-label="Chat"
                      title="Chat"
                      className={`w-10 h-10 rounded-full border text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors ${
                        showTopicsBar
                          ? 'bg-[#00C2A8]/35 border-[#00C2A8]'
                          : 'bg-black/55 hover:bg-black/75 border-white/15'
                      }`}
                    >
                      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                        <path
                          d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.72-.34-3.88-.94L4 20.5l1.48-4.26A8.46 8.46 0 0 1 4 11.5 8.5 8.5 0 1 1 21 11.5Z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="8.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
                        <circle cx="12" cy="11.5" r="1" fill="currentColor" stroke="none" />
                        <circle cx="15.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
                      </svg>
                    </button>

                    {/* 2. Micro (Hidden when NOT on a seat; visible when seated; driven by single isMuted variable) */}
                    {currentUserSeat && (
                      <button
                        type="button"
                        onClick={handleMicToggle}
                        aria-label={isMuted ? 'Unmute Mic' : 'Mute Mic'}
                        title={isMuted ? 'Unmute' : 'Mute'}
                        className={`relative w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 flex items-center justify-center cursor-pointer shrink-0 border transition-colors ${
                          isMuted ? 'border-[#ff3b30]/85 text-white' : 'border-white/20 text-white'
                        }`}
                      >
                        <Mic className="w-5 h-5" />
                        {isMuted && (
                          <span
                            aria-hidden="true"
                            className="absolute w-6 h-[2.5px] bg-[#ff3b30] -rotate-45 rounded-full shadow-[0_0_4px_rgba(0,0,0,0.9)] pointer-events-none"
                          />
                        )}
                      </button>
                    )}

                    {/* 3. Emoji */}
                    <button
                      type="button"
                      onClick={() => setEmojiDrawerOpen((v) => !v)}
                      aria-label="Emoji"
                      title="Emoji"
                      className="w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-white flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Smile className="w-5 h-5" />
                    </button>
                  </div>

                  {/* 4. Cadeau (Gift) */}
                  <button
                    type="button"
                    onClick={() => setActivePopup('gift')}
                    aria-label="Gift"
                    title="Gift"
                    className="w-11 h-11 rounded-full bg-gradient-to-b from-[#17683F] to-[#08351E] border-2 border-[#FFD700] text-xl flex items-center justify-center shadow-[0_0_16px_rgba(255,215,0,0.45)] cursor-pointer shrink-0"
                  >
                    🎁
                  </button>

                  <div className="flex items-center gap-2">
                    {/* 5. Jeu (Game) */}
                    <button
                      type="button"
                      onClick={() => setActivePopup('games')}
                      aria-label="Games"
                      title="Games"
                      className="w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-[#FFD700]/45 text-[#FFD700] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Gamepad2 className="w-5 h-5" />
                    </button>

                    {/* 6. Message */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoomChannel(null);
                        setActivePopup('messages');
                      }}
                      aria-label="Messages"
                      title="Message list"
                      className="relative w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-white flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Mail className="w-5 h-5" />
                      {unreadPmCount > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#ff3b30] text-[9px] font-black text-white flex items-center justify-center tabular-nums">
                          {unreadPmCount}
                        </span>
                      )}
                    </button>

                    {/* 7. 4 carrés (Basic Tools) */}
                    <button
                      type="button"
                      onClick={() => {
                        setToolsTab('basic');
                        setActivePopup('tools');
                      }}
                      aria-label="Basic tools"
                      title="Basic tools"
                      className="w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-white flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <LayoutGrid className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </form>

              {/* Emoji / Quick Phrases / SVIP Lion / SMIXE Cat Sticker Drawer (floats cleanly above fixed bottom bar) */}
              <AnimatePresence>
                {emojiDrawerOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 16 }}
                    className="absolute bottom-14 inset-x-2 z-30 max-h-[45dvh] overflow-y-auto"
                  >
                    <div className="rounded-2xl bg-[#111319]/95 backdrop-blur-md border border-[#D4AF37]/50 p-3.5 space-y-3 shadow-2xl">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#FFE999]">Quick Phrases</span>
                        <button
                          type="button"
                          onClick={() => setEmojiDrawerOpen(false)}
                          className="text-white/60 hover:text-white cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_CHAT_PHRASES.map((phrase) => (
                          <button
                            key={phrase}
                            type="button"
                            onClick={() => handleSendQuickPhrase(phrase)}
                            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[#00C2A8]/25 border border-white/10 text-xs font-semibold text-white cursor-pointer"
                          >
                            {phrase}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-[#00C2A8]">SVIP Emoji</span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleSendSvipEmoji('lion_crown', 'SVIP Lion')}
                            className="px-2.5 py-1.5 rounded-xl bg-[#003B3F] border border-[#D4AF37]/60 flex items-center gap-1.5 text-xs font-bold text-[#FFE999] cursor-pointer hover:brightness-110"
                          >
                            <SvipLionBadge size={24} />
                            <span>SVIP Lion</span>
                          </button>
                          {[
                            { id: 'crown' as const, icon: '👑', label: 'Crown' },
                            { id: 'diamond' as const, icon: '💎', label: 'VIP' },
                            { id: 'fire' as const, icon: '🔥', label: 'Fire' },
                            { id: 'trophy' as const, icon: '🏆', label: 'Champ' },
                          ].map((em) => (
                            <button
                              key={em.id}
                              type="button"
                              onClick={() => handleSendSvipEmoji(em.id, em.label)}
                              className="min-w-[40px] min-h-[38px] px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-base cursor-pointer"
                            >
                              {em.icon}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-[#D4AF37]">MYAW Cat Sticker Pack</span>
                        <div className="grid grid-cols-6 gap-2">
                          {CAT_STICKERS.map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => handleSendCatSticker(st.id, st.label)}
                              className="rounded-xl bg-[#003B3F] border border-[#00C2A8]/35 p-1.5 flex flex-col items-center gap-1 hover:border-[#D4AF37] cursor-pointer"
                            >
                              <SmixeCat size={36} variant={st.id} showPlatform={false} />
                              <span className="text-[10px] text-white/85">{st.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Points 1 & 6: Ultra-HD Glowing Flying Gift + Sparkle Trail + Seat Fireworks + Rebate x10 Purple Ball Explosion */}
            <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
              {flyingGifts.map((fg) => {
                const isScreenVideoImg =
                  Boolean(fg.image) &&
                  (fg.image!.includes('diamond_poster') || fg.image!.includes('sword_girl_poster'));
                return (
                  <motion.div
                    key={fg.id}
                    initial={{ x: fg.fromX - 30, y: fg.fromY - 30, scale: 0.45, opacity: 0.95 }}
                    animate={{
                      x: fg.toX - 30,
                      y: fg.toY - 30,
                      scale: [0.55, 1.32, 0.9],
                      opacity: [0.95, 1, 0.92],
                    }}
                    transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute w-15 h-15 flex items-center justify-center"
                  >
                    <div
                      className="absolute inset-0 rounded-full blur-md opacity-85"
                      style={{
                        background: fg.isRebate
                          ? 'radial-gradient(circle, rgba(253,224,71,0.85) 0%, rgba(168,85,247,0.45) 45%, rgba(124,58,237,0) 75%)'
                          : 'radial-gradient(circle, rgba(253,224,71,0.85) 0%, rgba(245,158,11,0) 70%)',
                      }}
                    />
                    <div
                      className="relative flex items-center justify-center rounded-full"
                      style={{
                        mixBlendMode: isScreenVideoImg ? 'screen' : undefined,
                        filter: fg.isRebate
                          ? 'drop-shadow(0 0 20px rgba(253,224,71,0.95))'
                          : 'drop-shadow(0 0 20px rgba(250,204,21,0.98))',
                      }}
                    >
                      <LuxuryGiftArtwork
                        giftId={fg.giftId}
                        fallbackIcon={fg.icon}
                        image={fg.image}
                      />
                    </div>
                    <span className="absolute -bottom-2 -left-1 text-xs animate-ping">✨</span>
                    <span className="absolute -top-1 -right-1 text-xs animate-pulse">⭐</span>
                  </motion.div>
                );
              })}

              {seatExplosions.map((exp) => (
                <div
                  key={exp.id}
                  style={{ left: exp.x, top: exp.y }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <motion.div
                    initial={{ scale: 0.35, opacity: 1 }}
                    animate={{ scale: 2.5, opacity: 0 }}
                    transition={{ duration: 0.85, ease: 'easeOut' }}
                    className="w-20 h-20 rounded-full border-4"
                    style={{
                      borderColor: exp.color,
                      boxShadow: `0 0 42px ${exp.color}, inset 0 0 24px ${exp.color}`,
                    }}
                  />
                  <motion.div
                    initial={{ scale: 0.2, opacity: 0.95 }}
                    animate={{ scale: 1.65, opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FFFBEB] via-[#FDE047] to-[#F59E0B] blur-sm"
                  />
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => {
                    const rad = (deg * Math.PI) / 180;
                    const dist = idx % 2 === 0 ? 54 : 38;
                    return (
                      <motion.span
                        key={deg}
                        initial={{ x: 0, y: 0, scale: 1.25, opacity: 1 }}
                        animate={{
                          x: Math.cos(rad) * dist,
                          y: Math.sin(rad) * dist,
                          scale: 0.3,
                          opacity: 0,
                        }}
                        transition={{ duration: 0.82, ease: 'easeOut' }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-base drop-shadow-[0_0_8px_rgba(253,224,71,0.95)]"
                      >
                        {idx % 3 === 0 ? '✨' : idx % 3 === 1 ? '🌟' : '💫'}
                      </motion.span>
                    );
                  })}
                </div>
              ))}

              <AnimatePresence>
                {rebateOrbExplosion && (
                  <motion.div
                    key={rebateOrbExplosion.id}
                    initial={{ scale: 0.35, opacity: 0 }}
                    animate={{ scale: [0.45, 1.15, 1], opacity: 1 }}
                    exit={{ scale: 1.35, opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="relative w-52 h-52 rounded-full flex flex-col items-center justify-center">
                      <div
                        className="absolute inset-0 rounded-full animate-pulse"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(232,121,249,0.92) 0%, rgba(147,51,234,0.85) 45%, rgba(88,28,135,0.25) 75%, transparent 100%)',
                          boxShadow:
                            '0 0 65px rgba(168,85,247,0.95), 0 0 110px rgba(236,72,153,0.75)',
                        }}
                      />
                      <div className="absolute inset-3 rounded-full border-2 border-[#F5D0FE]/75 animate-spin" />
                      <span className="relative z-10 text-3xl sm:text-4xl font-black italic text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)] whitespace-nowrap">
                        x{rebateOrbExplosion.count}
                        {rebateOrbExplosion.batchQty > 1
                          ? ` x${rebateOrbExplosion.batchQty}`
                          : ''}
                      </span>
                      <span className="relative z-10 mt-1 px-3 py-0.5 rounded-full bg-black/55 border border-[#FDE047]/80 text-sm font-black text-[#FDE047] shadow">
                        🪙 +{formatCompactCoins(rebateOrbExplosion.bonusCoins)}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ALL ROOM MODALS PORTALED TO BODY (z-[90] ABOVE BOTTOM DOCK) ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="relative z-[90]">

      {/* ==================== WHITE MIC ACTION SHEET (INVITE / LOCK / GET ON MIC / CANCEL) ==================== */}
      <AnimatePresence>
        {selectedSeat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSeat(null)}
            className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-[2px] flex items-end justify-center"
          >
            <motion.div
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-t-3xl bg-white text-slate-900 overflow-hidden shadow-2xl pb-4"
            >
              <button
                type="button"
                onClick={() => {
                  onShowToast(`تم إرسال دعوة للمايك #${selectedSeat.seatNumber} 🎤`);
                  setSelectedSeat(null);
                }}
                className="w-full py-4 text-center text-base font-medium text-slate-800 border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
              >
                Invite to the microphone
              </button>

              {!selectedSeat.isHost && (
                <button
                  type="button"
                  onClick={() => {
                    dispatchSeatAction(selectedSeat.seatNumber, 'toggle_lock');
                    setSelectedSeat(null);
                  }}
                  className="w-full py-4 text-center text-base font-medium text-slate-800 border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                >
                  {selectedSeat.isLocked ? 'Unlock Mic 🔓' : 'Mic Locked'}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const targetSeatNum = selectedSeat.isHost ? 0 : selectedSeat.seatNumber;
                  const occupiedByOther =
                    Boolean(selectedSeat.occupant) &&
                    (selectedSeat.occupantId
                      ? selectedSeat.occupantId !== activeId
                      : selectedSeat.occupant !== userName &&
                        selectedSeat.occupant !== 'Adam_Royal');
                  if (occupiedByOther) {
                    onShowToast(`المايك #${targetSeatNum} مشغول حالياً`);
                    setSelectedSeat(null);
                    return;
                  }
                  if (!micOn) {
                    onToggleMic(true);
                  }
                  dispatchSeatAction(targetSeatNum, 'up_mic', true);
                  setSelectedSeat(null);
                }}
                className="w-full py-4 text-center text-base font-semibold text-slate-900 border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
              >
                Get on the microphone by yourself
              </button>

              <button
                type="button"
                onClick={() => setSelectedSeat(null)}
                className="w-full py-4 text-center text-base font-medium text-slate-400 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== WINGED GLOSSY VIP ACCOUNT PANEL SHEET (OCCUPIED SEAT) ==================== */}
      <AnimatePresence>
        {profileCardSeat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setProfileCardSeat(null)}
            className="fixed inset-0 z-[90] bg-black/75 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ y: 80, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              className="w-full max-w-md my-auto pointer-events-none"
            >
              {(() => {
                const rawName = profileCardSeat.occupant ?? 'Host';
                const cleanName = rawName.replace(/\s*[\u{1F1E6}-\u{1F1FF}]{2}\s*$/u, '').trim();
                const isSelf = Boolean(
                  profileCardSeat.occupantId
                    ? profileCardSeat.occupantId === activeId
                    : rawName === userName
                );
                const matchedManaged =
                  managedUsers.find(
                    (u) =>
                      u.id === profileCardSeat.occupantId ||
                      u.name.toLowerCase() === rawName.toLowerCase() ||
                      u.name.toLowerCase() === cleanName.toLowerCase()
                  ) ?? (isSelf ? managedUsers.find((u) => u.id === activeId) : undefined);

                const knownPresets: Record<
                  string,
                  {
                    id: string;
                    avatar: string;
                    countryFlag: string;
                    gender: 'male' | 'female';
                    wealthLv: number;
                    charmLv: number;
                    vipTier: number;
                    svipLevel: number;
                    roomName: string;
                    bio: string;
                    followers: number;
                    following: number;
                    giftsReceived: number;
                  }
                > = {
                  Adam_Royal: {
                    id: '10000',
                    avatar: '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg',
                    countryFlag: '🇲🇦',
                    gender: 'male',
                    wealthLv: 120,
                    charmLv: 88,
                    vipTier: 1,
                    svipLevel: 1,
                    roomName: 'KINGDOM OF MOROCCO 👑',
                    bio: 'Royal Family Founder · Morocco 🇲🇦',
                    followers: 8420,
                    following: 65,
                    giftsReceived: 1940,
                  },
                  'U.S.M': {
                    id: '10072882',
                    avatar: '/src/assets/images/vip_yara4_sapphire_lion_1796659967601.jpg',
                    countryFlag: '🇺🇸',
                    gender: 'male',
                    wealthLv: 48,
                    charmLv: 36,
                    vipTier: 2,
                    svipLevel: 0,
                    roomName: 'USA Royal Lounge 🇺🇸',
                    bio: 'Music, Games & Good Vibes 🎮',
                    followers: 2150,
                    following: 118,
                    giftsReceived: 430,
                  },
                };
                const preset = knownPresets[cleanName];

                const uid = isSelf
                  ? activeId
                  : matchedManaged?.id ??
                    profileCardSeat.occupantId ??
                    preset?.id ??
                    (profileCardSeat.isHost ? '10032570' : '10072882');

                const countryFlag = isSelf
                  ? matchedManaged?.countryFlag ?? profile.countryFlag ?? '🇲🇦'
                  : matchedManaged?.countryFlag ?? preset?.countryFlag ?? (cleanName === 'U.S.M' ? '🇺🇸' : '🇲🇦');

                const displayName = isSelf
                  ? userName
                  : cleanName || rawName;

                const panelVipTier = isSelf
                  ? activeVipTier
                  : matchedManaged
                  ? matchedManaged.vipType === 'vip'
                    ? matchedManaged.vipTier
                    : 2
                  : preset?.vipTier ?? 2;

                const panelSvipLevel = isSelf
                  ? effectiveSvipLevel
                  : matchedManaged?.vipType === 'svip'
                  ? matchedManaged.vipTier
                  : preset?.svipLevel ?? 0;

                const resolvedWealthLv = isSelf
                  ? wealthLevel
                  : matchedManaged?.supportLevel ?? preset?.wealthLv ?? 22;

                const resolvedCharmLv = isSelf
                  ? charmLevel
                  : matchedManaged?.receivingLevel ?? preset?.charmLv ?? 18;

                const avatar = isSelf
                  ? userAvatarSrc
                  : matchedManaged?.avatar ??
                    profileCardSeat.occupantAvatar ??
                    preset?.avatar ??
                    '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg';

                const isSvipRoomCard = Boolean(
                  isSelf &&
                    effectiveSvipLevel > 0 &&
                    equippedCardBg?.id !== 'vip-pack-bg' &&
                    !equippedCardBg?.id?.startsWith('bg-')
                );

                const resolvedFullProfile = {
                  id: uid,
                  name: cleanName || rawName,
                  displayName,
                  avatar,
                  countryFlag,
                  gender: (isSelf ? (profile.gender === 'female' ? 'female' : 'male') : matchedManaged?.gender ?? preset?.gender ?? 'male') as 'male' | 'female',
                  wealthLv: resolvedWealthLv,
                  charmLv: resolvedCharmLv,
                  vipTier: panelVipTier,
                  svipLevel: panelSvipLevel,
                  isSelf,
                  isOwner: Boolean(isSelf ? matchedManaged?.isOwner || activeId === '10000' : matchedManaged?.isOwner),
                  roles: matchedManaged?.roles ?? {
                    bd: false,
                    admin: false,
                    superAdmin: false,
                    rechargeAgency: false,
                  },
                  roomName: isSelf
                    ? activeRoom.name
                    : matchedManaged?.roomName ?? preset?.roomName ?? `${cleanName}'s Room`,
                  bio: isSelf
                    ? profile.bio || 'Official VIP Member'
                    : preset?.bio ?? `VIP Member in ${activeRoom.name}`,
                  followers:
                    uid === '10000' || Boolean(matchedManaged?.isOwner)
                      ? preset?.followers ?? 1431
                      : 0,
                  following:
                    uid === '10000' || Boolean(matchedManaged?.isOwner)
                      ? preset?.following ?? 1030
                      : 0,
                  giftsReceived: isSelf ? 2480 : preset?.giftsReceived ?? 320,
                  familyName: '',
                  seatNumber: profileCardSeat.seatNumber,
                };

                const openFullProfile = () => {
                  setFullProfileTarget(resolvedFullProfile);
                  setProfileCardSeat(null);
                };

                const targetRoleFrame = getEffectiveUserFrameConfig({
                  id: resolvedFullProfile.id,
                  isOwner: resolvedFullProfile.isOwner || resolvedFullProfile.id === '10000',
                  roles: resolvedFullProfile.roles,
                });
                const miniProfileStats = getProfileStats(
                  uid,
                  resolvedFullProfile.isOwner || uid === '10000'
                );
                const avatarNode = isSelf ? (
                  equippedBackpackFrame && equippedBackpackFrame.id === 'svip-pack-frame' ? (
                    <AnimatedSvipAvatarFrame tierLevel={svipFrameTier || 1} size={108}>
                      <img
                        src={avatar}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </AnimatedSvipAvatarFrame>
                  ) : equippedBackpackFrame && equippedBackpackFrame.id === 'vip-pack-frame' ? (
                    <AnimatedVipAvatarFrame tierLevel={frameTier || activeVipTier || 1} size={108}>
                      <img
                        src={avatar}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </AnimatedVipAvatarFrame>
                  ) : equippedBackpackFrame ? (
                    <SculptedBackpackFrame
                      variant={equippedBackpackFrame.visualVariant}
                      image={equippedBackpackFrame.image}
                      videoUrl={equippedBackpackFrame.videoUrl}
                      videoLoopEnd={equippedBackpackFrame.videoLoopEnd}
                      chromaMode={equippedBackpackFrame.chromaMode}
                      frameLabel={equippedBackpackFrame.frameLabel}
                      frameLabelBottomPct={equippedBackpackFrame.frameLabelBottomPct}
                      size={108}
                    >
                      <img
                        src={avatar}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </SculptedBackpackFrame>
                  ) : (
                    <div className="w-[92px] h-[92px] rounded-full overflow-hidden border-[3px] border-white/75 shadow-lg bg-[#1A1A2E]">
                      <img
                        src={avatar}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )
                ) : targetRoleFrame ? (
                  <SculptedBackpackFrame
                    variant={targetRoleFrame.visualVariant}
                    videoUrl={targetRoleFrame.videoUrl}
                    chromaMode={targetRoleFrame.chromaMode}
                    frameLabel={targetRoleFrame.frameLabel}
                    frameLabelBottomPct={targetRoleFrame.labelBottomPct}
                    size={108}
                  >
                    <img
                      src={avatar}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </SculptedBackpackFrame>
                ) : (
                  <AnimatedVipAvatarFrame tierLevel={panelVipTier} size={104}>
                    <img
                      src={avatar}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </AnimatedVipAvatarFrame>
                );

                return (
                  <VipWingedAccountPanel
                    tierLevel={panelVipTier}
                    svipLevel={panelSvipLevel}
                    useSvipRoomCard={isSvipRoomCard}
                    avatarNode={avatarNode}
                    onAvatarClick={openFullProfile}
                  >
                    <div
                      onClick={openFullProfile}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') openFullProfile();
                      }}
                      className="relative flex flex-col items-center text-center cursor-pointer"
                    >
                      {isSelf && equippedEventTitle && (
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          <EventTitleCrest item={equippedEventTitle} compact />
                        </div>
                      )}

                      <div className="mt-2.5 flex items-center justify-center gap-1.5 flex-wrap">
                        <h3
                          className={`text-xl font-black ${
                            isSvipRoomCard ? 'text-slate-900' : 'text-white drop-shadow'
                          }`}
                        >
                          {(() => {
                            const hasGoldRole =
                              resolvedFullProfile.isOwner ||
                              uid === '10000' ||
                              resolvedFullProfile.roles.superAdmin ||
                              resolvedFullProfile.roles.admin;
                            if (hasGoldRole) {
                              return (
                                <VipStyledUserName
                                  name={displayName}
                                  vipLevel={panelVipTier}
                                  isGoldRole
                                />
                              );
                            }
                            if (isSvipRoomCard) return displayName;
                            if (panelVipTier > 0) {
                              return (
                                <VipStyledUserName name={displayName} vipLevel={panelVipTier} />
                              );
                            }
                            return displayName;
                          })()}
                        </h3>
                        {panelSvipLevel > 0 ? (
                          <>
                            <SvipNameplateBadge level={panelSvipLevel} height={22} />
                            <SvipShieldBadge level={panelSvipLevel} size={26} />
                          </>
                        ) : (
                          panelVipTier > 0 && <VipTitleBadge tierLevel={panelVipTier} size="sm" />
                        )}
                      </div>

                      <div dir="ltr" className="mt-1.5 flex items-center justify-center gap-1.5 flex-wrap text-xs">
                        <span
                          className={`inline-flex items-center gap-1 font-mono font-bold tabular-nums ${
                            isSvipRoomCard ? 'text-slate-700' : 'text-white/90'
                          }`}
                        >
                          <span>
                            ID:{' '}
                            <strong className={isSvipRoomCard ? 'text-amber-800' : 'text-[#FFD700]'}>
                              {uid}
                            </strong>
                          </span>
                          <button
                            type="button"
                            aria-label="Copy ID"
                            title="Copy ID"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigator.clipboard?.writeText(String(uid)).catch(() => {});
                              onShowToast(`ID ${uid} copied!`);
                            }}
                            className={`p-0.5 rounded transition-colors cursor-pointer ${
                              isSvipRoomCard
                                ? 'text-slate-600 hover:bg-black/10'
                                : 'text-white/80 hover:bg-white/10 hover:text-[#FFD700]'
                            }`}
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </span>
                        {countryFlag && (
                          <span className="text-base leading-none" aria-label="country-flag">
                            {countryFlag}
                          </span>
                        )}
                        <SupportLevelRocketBadge level={resolvedWealthLv} />
                        <ReceivingLevelRocketBadge level={resolvedCharmLv} />
                        <GenderCircleBadge gender={resolvedFullProfile.gender} />
                        {uid !== '10000' &&
                          !resolvedFullProfile.isOwner &&
                          isNewAccountMs(accountCreatedAtMsMap[uid]) && (
                            <span className="bg-[#ff2d78] text-white text-[10px] font-black px-2 py-0.5 rounded-[10px] tracking-wider shadow-[0_0_8px_rgba(255,45,120,0.65)]">
                              NEW
                            </span>
                          )}
                      </div>

                      <GrantedRolePills
                        className="mt-2"
                        isOfficial={Boolean(
                          matchedManaged?.isOwner || (isSelf && activeId === '10000')
                        )}
                        isSuperAdmin={Boolean(matchedManaged?.roles.superAdmin)}
                        isAdmin={Boolean(matchedManaged?.roles.admin)}
                        isRechargeAgency={Boolean(matchedManaged?.roles.rechargeAgency)}
                        isBD={Boolean(matchedManaged?.roles.bd)}
                      />

                      {Boolean(
                        matchedManaged?.isOwner || (isSelf && activeId === '10000')
                      ) && (
                        <div className="mt-2.5 w-full flex flex-wrap items-center justify-center gap-1.5 py-1.5 bg-transparent">
                          {OFFICIAL_ACCOUNT_BADGES.map((b) => (
                            <AnimatedOfficialBadge key={b.id} badge={b} size={42} />
                          ))}
                        </div>
                      )}

                      <div
                        className={`mt-2 w-full flex items-center justify-center gap-3 text-[11px] font-semibold ${
                          isSvipRoomCard ? 'text-slate-700' : 'text-white/85'
                        }`}
                      >
                        <span>
                          Following{' '}
                          <strong
                            className={`font-black tabular-nums ${
                              isSvipRoomCard ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {miniProfileStats.following}
                          </strong>
                        </span>
                        <span className={isSvipRoomCard ? 'text-slate-400' : 'text-white/30'}>|</span>
                        <span>
                          Fans{' '}
                          <strong
                            className={`font-black tabular-nums ${
                              isSvipRoomCard ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {miniProfileStats.fans}
                          </strong>
                        </span>
                        <span className={isSvipRoomCard ? 'text-slate-400' : 'text-white/30'}>|</span>
                        <span>
                          Visitors{' '}
                          <strong
                            className={`font-black tabular-nums ${
                              isSvipRoomCard ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {miniProfileStats.visitors}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl bg-[#131823] border border-[#D4AF37]/40 text-white px-2.5 py-2 flex items-center justify-center gap-1.5 text-xs font-extrabold shadow">
                        {(panelSvipLevel > 0 || panelVipTier > 0) ? (
                          <VipSvipLevelBadge
                            vipLevel={panelVipTier}
                            svipLevel={panelSvipLevel}
                          />
                        ) : (
                          <>
                            <span className="text-lg">🦁</span>
                            <span>VIP{panelVipTier}</span>
                          </>
                        )}
                      </div>
                      <div className="rounded-xl bg-[#8b0000] border border-rose-300/40 text-white px-2.5 py-2 flex items-center justify-center gap-1.5 text-xs font-extrabold shadow overflow-hidden">
                        {isSelf && activeSvipCfg ? (
                          <>
                            <img
                              src={activeSvipCfg.vehicleImage}
                              alt={activeSvipCfg.vehicleName}
                              className="w-6 h-6 rounded-full object-cover border border-amber-300 shrink-0"
                            />
                            <span className="truncate text-[10px]">{activeSvipCfg.vehicleName}</span>
                          </>
                        ) : (
                          <>
                            <span>🎁 x24</span>
                            <span>🖼️🖼️</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div
                      className={`grid grid-cols-2 border-t pt-3 text-center ${
                        isSvipRoomCard ? 'border-slate-900/15' : 'border-white/15'
                      }`}
                    >
                      {profileCardSeat.seatNumber >= 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (isSelf) {
                              dispatchSeatAction(profileCardSeat.seatNumber, 'leave');
                            } else {
                              const isProtectedUser =
                                uid === '10000' ||
                                Boolean(
                                  matchedManaged?.isOwner ||
                                    matchedManaged?.roles.superAdmin ||
                                    matchedManaged?.roles.admin
                                );
                              if (isProtectedUser) {
                                onShowToast('⛔ لا يمكن طرد Super Admin أو Admin أو Official من الغرفة');
                                setProfileCardSeat(null);
                                return;
                              }
                              setKickedRecords((prev) => [
                                {
                                  id: `kick-${Date.now()}`,
                                  userId: uid,
                                  userName: displayName,
                                  reason: 'Removed from mic by room admin',
                                  kickedAt: new Date().toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  }),
                                },
                                ...prev,
                              ]);
                              onShowToast(`تم إنزال ${displayName} من المايك`);
                            }
                            setProfileCardSeat(null);
                          }}
                          className={`flex flex-col items-center gap-1 text-xs font-semibold cursor-pointer ${
                            isSvipRoomCard
                              ? 'text-slate-700 hover:text-slate-950'
                              : 'text-white/80 hover:text-white'
                          }`}
                        >
                          <span className="text-2xl">👥</span>
                          <span>Leave the microphone</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={openFullProfile}
                          className={`flex flex-col items-center gap-1 text-xs font-semibold cursor-pointer ${
                            isSvipRoomCard
                              ? 'text-slate-700 hover:text-slate-950'
                              : 'text-white/90 hover:text-white'
                          }`}
                        >
                          <span className="text-2xl">👤</span>
                          <span>Full Profile</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setGiftTarget(profileCardSeat.occupant || 'All');
                          setProfileCardSeat(null);
                          setActivePopup('gift');
                        }}
                        className={`flex flex-col items-center gap-1 text-xs font-extrabold cursor-pointer ${
                          isSvipRoomCard
                            ? 'text-amber-700 hover:text-amber-900'
                            : 'text-[#FDE047] hover:text-white'
                        }`}
                      >
                        <span className="text-2xl">🎁</span>
                        <span>Send gifts</span>
                      </button>
                    </div>
                  </VipWingedAccountPanel>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== FULL PROFILE PAGE OVERLAY (2ND TAP ON MIC OR INSIDE MINI PROFILE) ==================== */}
      <FullProfileModal
        target={fullProfileTarget}
        onClose={() => setFullProfileTarget(null)}
        viewerId={activeId}
        profile={profile}
        onUpdateProfile={onUpdateProfile}
        backpackItems={backpackItems}
        equippedBackpackFrame={equippedBackpackFrame}
        liveWealthLv={wealthLevel}
        liveCharmLv={charmLevel}
        liveVipTier={activeVipTier}
        liveSvipLevel={effectiveSvipLevel}
        isFollowed={
          fullProfileTarget
            ? isFollowingUnified(fullProfileTarget.id, activeId ?? '10000') ||
              followedProfileIds.includes(fullProfileTarget.id)
            : false
        }
        onToggleFollow={() => {
          if (!fullProfileTarget) return;
          const viewer = activeId ?? '10000';
          const result = toggleUnifiedFollow(
            fullProfileTarget.id,
            viewer,
            fullProfileTarget.isOwner || fullProfileTarget.id === '10000',
            viewer === '10000'
          );
          setFollowedProfileIds((prev) =>
            result.isFollowing
              ? prev.includes(fullProfileTarget.id)
                ? prev
                : [...prev, fullProfileTarget.id]
              : prev.filter((id) => id !== fullProfileTarget.id)
          );
          onShowToast(
            result.isFollowing
              ? `✓ Following ${fullProfileTarget.name}`
              : `Unfollowed ${fullProfileTarget.name}`
          );
        }}
        onOpenCpPalace={() => {
          setFullProfileTarget(null);
          onOpenCpPalace?.();
        }}
        onSendGift={() => {
          if (!fullProfileTarget) return;
          setGiftTarget(fullProfileTarget.name);
          setFullProfileTarget(null);
          setActivePopup('gift');
        }}
        onOpenMessages={() => {
          setFullProfileTarget(null);
          setActiveRoomChannel(null);
          setActivePopup('messages');
        }}
        onShowToast={onShowToast}
        onTargetUpdated={(patch) => {
          setFullProfileTarget((prev) => (prev ? { ...prev, ...patch } : null));
        }}
      />

      {/* ==================== POPUP: OBSIDIAN DARK LUXURY GIFT DOCK (GIFTS + REBATE PRO) ==================== */}
      <AnimatePresence>
        {activePopup === 'gift' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setQtyPickerOpen(false);
              setActivePopup(null);
            }}
            className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[82dvh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl bg-[#111319] border-t border-white/10 sm:border p-4 pb-5 sm:pb-4 gap-2.5 shadow-[0_-16px_50px_rgba(0,0,0,0.85)]"
            >
              {/* FIXED HEADER — NEVER SCROLLS (CP banner, recipients, tabs) */}
              <div className="shrink-0 space-y-2.5">
              {/* CP Policy Header Banner (Luck / Rebate removed completely) */}
              {!giftRecentOnly && giftTab === 'CP' && (
                <div className="rounded-2xl bg-gradient-to-r from-[#4C0519] via-[#881337] to-[#3B0764] border border-[#F9A8D4]/55 px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-[0_0_24px_rgba(244,114,182,0.28)]">
                  <div className="min-w-0">
                    <p className="text-xs font-black text-[#FDE68A] flex items-center gap-1.5">
                      <span>💖</span>
                      <span>CP Exclusive Gifts · 100% Value</span>
                    </p>
                    <p className="text-[10px] font-semibold text-pink-100/85 truncate mt-0.5">
                      Free CP · Mutual Friends Only · Free Unbind (3d Cooldown)
                    </p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-full bg-black/35 border border-[#FDE68A]/55 text-[10px] font-black text-[#FDE68A]">
                    2 Gifts
                  </span>
                </div>
              )}

              {/* Top Recipient Selector Row */}
              {(() => {
                const seatRecipients = effectiveSeats
                  .filter((s) => Boolean(s.occupant))
                  .map((s) => s.occupant as string)
                  .filter((name) => name !== 'Host' && name !== 'U.S.M');
                const receiverChoices = Array.from(new Set(['All', ...seatRecipients]));
                return (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1">
                      {receiverChoices.map((rc) => {
                        const active = giftTarget === rc;
                        return (
                          <button
                            key={rc}
                            type="button"
                            onClick={() => setGiftTarget(rc)}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap cursor-pointer transition-all ${
                              active
                                ? 'bg-gradient-to-b from-[#FDE68A] via-[#F7D060] to-[#C89B2B] text-[#111319] shadow'
                                : 'bg-[#1C2029] text-white/75 border border-white/15 hover:text-white'
                            }`}
                          >
                            {rc === 'All' ? 'All Seats' : rc}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setQtyPickerOpen(false);
                        setActivePopup(null);
                      }}
                      aria-label="Close Gift Drawer"
                      className="w-8 h-8 rounded-full bg-[#1C2029] text-white/70 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              })()}

              {/* Tabs Row: History Clock + Gifts + CP */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
                <button
                  type="button"
                  onClick={() => setGiftRecentOnly((v) => !v)}
                  aria-label="Recent Gifts"
                  className={`w-10 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    giftRecentOnly
                      ? 'bg-[#F7D060] text-[#111319]'
                      : 'bg-[#1C2029] text-white/75 hover:text-white'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                </button>

                {(['gift', 'CP'] as const).map((tab) => {
                  const active = !giftRecentOnly && giftTab === tab;
                  const label = tab === 'gift' ? 'Gifts' : 'CP';
                  return (
                    <div key={tab} className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setGiftRecentOnly(false);
                          setGiftTab(tab);
                          setGiftQuantity(1);
                          setQtyPickerOpen(false);
                          const first = ROOM_GIFTS.find((g) => g.tab === tab && !g.locked);
                          if (first) setSelectedGift(first);
                        }}
                        className={`min-h-[36px] px-5 rounded-full text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap flex items-center gap-1.5 ${
                          active
                            ? tab === 'CP'
                              ? 'bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#F59E0B] text-white shadow-[0_2px_14px_rgba(236,72,153,0.55)]'
                              : 'bg-[#F7D060] text-[#111319] shadow-[0_2px_12px_rgba(247,208,96,0.45)]'
                            : 'bg-[#1C2029] text-white/80 hover:text-white'
                        }`}
                      >
                        {tab === 'CP' && <span>💖</span>}
                        <span>{label}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
              </div>

              {/* 3-Column Luxury Gift Grid — ONLY THIS SECTION SCROLLS */}
              <div className="flex-1 min-h-0 grid grid-cols-3 gap-2.5 overflow-y-auto pt-1 pb-1 pr-0.5 content-start">
                {visibleGifts.map((g) => {
                  const selected = selectedGift.id === g.id;
                  const isLocked = Boolean(g.locked);
                  const isRebateProItem = g.rebateTier === 'pro';
                  const isNormalRebateItem = g.tab === 'rebate' && !isRebateProItem;
                  const isRebateItem = Boolean(g.isRebate || g.tab === 'rebate');
                  const showNewBadge = Boolean(g.isNew);
                  const showMusic =
                    !isRebateItem && !g.videoUrl && g.id !== 'g-lucky' && !g.linkedMedalId;

                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        if (isLocked) {
                          onShowToast('🔒 This Rebate tier is locked');
                          return;
                        }
                        setSelectedGift(g);
                      }}
                      className={`relative rounded-2xl p-2 flex flex-col items-center gap-1 transition-all overflow-hidden bg-[#1e1e24] ${
                        isLocked
                          ? 'opacity-40 cursor-not-allowed border border-white/10'
                          : selected
                          ? isRebateProItem
                            ? 'bg-[#2E1065]/75 ring-2 ring-[#A855F7] border border-[#A855F7] cursor-pointer'
                            : isNormalRebateItem
                            ? 'bg-[#460407]/85 ring-2 ring-[#FACC15] border border-[#FACC15] shadow-[0_0_16px_rgba(250,204,21,0.38)] cursor-pointer'
                            : 'border-2 border-[#ffd83d] shadow-[0_0_14px_rgba(255,216,61,0.35)] cursor-pointer'
                          : showNewBadge
                          ? 'border-2 border-[#ffd83d]/75 hover:border-[#ffd83d] cursor-pointer'
                          : 'border border-white/10 hover:border-white/25 cursor-pointer'
                      }`}
                    >
                      {/* Top-left NEW badge for new animated gifts */}
                      {showNewBadge && (
                        <span className="absolute top-1.5 left-1.5 z-20 px-1.5 py-[2px] rounded-lg bg-[#ff2d55] text-white text-[9px] font-black leading-none shadow">
                          NEW
                        </span>
                      )}

                      {/* Corner CP / Pro / Coin / Medal / Music Badges */}
                      <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 pointer-events-none z-10">
                        {g.tab === 'CP' && (
                          <span className="px-1.5 py-[2px] rounded-md bg-gradient-to-r from-[#EC4899] to-[#F59E0B] text-white text-[8px] font-black leading-none shadow">
                            💖 CP
                          </span>
                        )}
                        {isRebateProItem && !isLocked && (
                          <span className="px-1 py-[1px] rounded bg-gradient-to-r from-[#7C3AED] to-[#2563EB] border border-[#FDE047]/60 text-[#FDE047] text-[8px] font-black leading-none">
                            🪙 Pro
                          </span>
                        )}
                        {isNormalRebateItem && !isLocked && (
                          <span className="w-4 h-4 rounded bg-[#7C2D12]/90 border border-[#FACC15]/80 text-[9px] flex items-center justify-center leading-none shadow">
                            🪙
                          </span>
                        )}
                        {isLocked && (
                          <span className="w-4 h-4 rounded bg-black/60 text-white/75 text-[9px] flex items-center justify-center leading-none">
                            🔒
                          </span>
                        )}
                        {showMusic && (
                          <span className="w-4 h-4 rounded-md bg-gradient-to-br from-[#38BDF8] to-[#6366F1] text-[9px] flex items-center justify-center text-white">
                            🎵
                          </span>
                        )}
                      </div>

                      {g.videoUrl ? (
                        <div className={`w-full ${g.tab === 'CP' ? 'h-[120px]' : 'h-[96px]'} rounded-xl overflow-hidden bg-black/70 flex items-center justify-center`}>
                          <video
                            src={g.videoUrl}
                            poster={g.image}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="auto"
                            style={isRebateProItem ? { mixBlendMode: 'screen' } : undefined}
                            className={`w-full h-full pointer-events-none ${
                              isRebateProItem ? 'object-contain' : 'object-cover'
                            }`}
                          />
                        </div>
                      ) : (
                        <div className="w-full h-[96px] flex items-center justify-center rounded-xl bg-black/35 p-1">
                          <LuxuryGiftArtwork
                            giftId={g.id}
                            fallbackIcon={g.icon}
                            image={g.image}
                          />
                        </div>
                      )}

                      <span className="text-[12px] font-bold text-white truncate max-w-full px-0.5 mt-0.5">
                        {g.name}
                      </span>

                      <span
                        className={`${
                          g.price >= 1_000_000_000 ? 'text-[9px] tracking-tight' : 'text-[11px]'
                        } font-mono font-bold text-[#ffd83d] tabular-nums flex items-center gap-0.5 whitespace-nowrap`}
                      >
                        {isLocked
                          ? 'Locked'
                          : g.id === 'g-royal-watch'
                          ? '1599999999'
                          : g.price.toLocaleString()}
                        {!isLocked && <span className="text-[10px]">🪙</span>}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* FIXED Bottom Bar: Coin Balance + Recharge >  |  Amount Dropdown + Send */}
              <div className="shrink-0 relative pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-white">
                  <span className="text-sm">🪙</span>
                  <strong className="text-white text-sm">{coins.toLocaleString()}</strong>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePopup(null);
                      onOpenWallet();
                    }}
                    className="text-[#F7D060] font-sans font-bold text-xs hover:underline cursor-pointer"
                  >
                    Recharge ›
                  </button>
                </div>

                <div className="relative flex items-center rounded-full border border-[#F7D060] overflow-visible shrink-0">
                  {qtyPickerOpen && (
                    <div className="absolute bottom-11 right-12 z-30 w-24 rounded-2xl bg-[#181B24] border border-[#F7D060]/70 py-1 shadow-2xl overflow-hidden">
                      {(giftTab === 'CP'
                        ? [10, 7, 3, 1]
                        : [520, 99, 10, 7, 3, 1]
                      ).map((qtyOpt) => (
                        <button
                          key={qtyOpt}
                          type="button"
                          onClick={() => {
                            setGiftQuantity(qtyOpt);
                            setQtyPickerOpen(false);
                          }}
                          className={`w-full px-3 py-1.5 text-xs font-bold text-center cursor-pointer transition-colors ${
                            giftQuantity === qtyOpt
                              ? 'bg-[#F7D060] text-[#111319]'
                              : 'text-white hover:bg-white/10'
                          }`}
                        >
                          {qtyOpt}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setQtyPickerOpen((v) => !v)}
                    className="bg-[#161922] hover:bg-[#1E222E] text-white px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer rounded-l-full"
                  >
                    <span>{giftQuantity}</span>
                    <ChevronUp className="w-3.5 h-3.5 text-white/80" />
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSendGift}
                    className={`px-6 py-2 text-xs font-extrabold cursor-pointer rounded-r-full ${
                      giftTab === 'CP'
                        ? 'bg-gradient-to-r from-[#EC4899] to-[#F59E0B] text-white'
                        : 'bg-[#F7D060] hover:brightness-105 text-[#111319]'
                    }`}
                  >
                    Send
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== POPUP: ROCKET EVENT ==================== */}
      <AnimatePresence>
        {activePopup === 'rocket' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup(null)}
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[86vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0f0a00] border-2 border-[#FFD700] p-5 pb-7 sm:pb-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#FFD700] flex items-center gap-2">
                  <Rocket className="w-5 h-5" />
                  🚀 Rocket - صواريخ
                </h3>
                <button
                  onClick={() => setActivePopup(null)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden border-2 border-[#00e5ff] p-4 text-center space-y-2">
                <img
                  src="/src/assets/images/smixe_rocket_event_1796573943069.jpg"
                  alt="Smixe Rocket Event"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/55" />
                <div className="relative z-10 space-y-1.5">
                  <p className="text-2xl font-black text-[#FFD700] drop-shadow-[0_0_14px_#00e5ff]">
                    🚀 ROCKET
                  </p>
                  <p className="text-xs font-mono text-white">
                    countdown {formatCountdown(rocketCountdownSec)}
                  </p>
                  <div className="bg-black/65 rounded-xl px-3 py-2 text-xs font-mono text-[#FFE999] space-y-1">
                    <div className="flex justify-between">
                      <span>Lv0</span>
                      <span>{(6700 + rocketProgressPct * 150000).toLocaleString()} / 15M</span>
                      <span>Lv1</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#00e5ff] to-[#FFD700] transition-all"
                        style={{ width: `${Math.max(4, rocketProgressPct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 5 Rocket Tiers */}
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((tier) => {
                  const sel = selectedRocketTier === tier;
                  return (
                    <button
                      key={tier}
                      onClick={() => setSelectedRocketTier(tier)}
                      className={`rounded-xl p-2 border text-center cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#1f1600] border-[#FFD700] shadow-[0_0_16px_rgba(255,215,0,0.6)]'
                          : 'bg-[#111] border-white/15'
                      }`}
                    >
                      <span className="text-2xl block">🚀</span>
                      <span className="text-[10px] font-bold text-white block mt-1">Lv.{tier}</span>
                      <span className="text-[9px] font-mono text-[#FFD700]">
                        {(tier * 2500).toLocaleString()}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleLaunchRocket}
                className="btn-gold w-full min-h-[46px] rounded-2xl text-sm cursor-pointer"
              >
                إطلاق الصاروخ 🚀 ({(selectedRocketTier * 2500).toLocaleString()} 🪙)
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== POPUP: ROOM TASKS & COIN RAIN ==================== */}
      <AnimatePresence>
        {activePopup === 'task' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup(null)}
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0f0a00] border-2 border-[#FFD700] p-5 pb-7 sm:pb-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#FFD700]">
                  ✅ مهام الروم - Coin Rain
                </h3>
                <button
                  onClick={() => setActivePopup(null)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-gradient-to-b from-[#0a4d1a] to-black border-2 border-[#FFD700] p-4 text-center space-y-2">
                <p className="text-lg font-extrabold text-[#FFD700]">
                  Money Rain - {coinRainState.poolCoins.toLocaleString()} 🪙
                </p>
                <button
                  onClick={handleClaimMoneyRain}
                  disabled={coinRainState.poolCoins <= 0}
                  className="btn-gold px-5 py-2 rounded-xl text-xs cursor-pointer disabled:opacity-45"
                >
                  Receive
                </button>
                <p className="text-[11px] text-white/85">
                  * If anyone sends gifts, room owner can get 5% coins
                </p>
              </div>

              <div className="space-y-2.5">
                {ROOM_TASKS.map((t) => {
                  const claimed = claimedTaskIds.includes(t.id);
                  return (
                    <div
                      key={t.id}
                      className="card-gold rounded-2xl p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-white truncate">{t.title}</p>
                        <p className="text-[11px] text-white/75 truncate">{t.desc}</p>
                      </div>
                      <button
                        disabled={claimed}
                        onClick={() => handleClaimRoomTask(t.id, t.title, t.rewardCoins)}
                        className={`min-h-[36px] px-3 rounded-xl text-xs font-extrabold shrink-0 cursor-pointer ${
                          claimed ? 'bg-white/10 text-white/50' : 'btn-gold'
                        }`}
                      >
                        {claimed ? 'Done ✓' : `+${t.rewardCoins}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== POPUP: SUPER ADMIN BIG WALLET CONTROL ==================== */}
      <AnimatePresence>
        {activePopup === 'wallet' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup(null)}
            className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0f0a00] border-2 border-[#FFD700] p-5 pb-7 sm:pb-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-extrabold text-[#FFD700] flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5" />
                  👑 المحفظة الكبيرة - Super Admin
                </h3>
                <button
                  onClick={() => setActivePopup(null)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="card-gold rounded-2xl p-4 text-center space-y-2.5">
                <p className="font-mono text-3xl font-black text-[#FFD700] drop-shadow-[0_2px_14px_#ff8a00]">
                  {coins.toLocaleString()} 🪙
                </p>
                <p className="text-xs text-white/80">الرصيد ديالك — نتا لي كتتحكم فيه كامل</p>

                <input
                  value={adminTargetId}
                  onChange={(e) => setAdminTargetId(e.target.value)}
                  placeholder="ID المستخدم - مثلا 10000 / SMIXE_1234"
                  className="w-full min-h-[40px] rounded-xl bg-black border border-[#FFD700] px-3 text-xs font-mono text-white focus:outline-none"
                />
                <input
                  type="number"
                  value={adminCoinAmount}
                  onChange={(e) => setAdminCoinAmount(e.target.value)}
                  placeholder="عدد الكوينز"
                  className="w-full min-h-[40px] rounded-xl bg-black border border-[#FFD700] px-3 text-xs font-mono text-[#FFD700] focus:outline-none"
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleWalletAdminAction('add')}
                    className="btn-gold flex-1 min-h-[40px] rounded-xl text-xs cursor-pointer"
                  >
                    ➕ اعطي كوينز
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWalletAdminAction('remove')}
                    className="flex-1 min-h-[40px] rounded-xl bg-gradient-to-b from-[#ff5252] to-[#b71c1c] text-white font-extrabold text-xs cursor-pointer"
                  >
                    ➖ اسحب كوينز
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleWalletAdminAction('block')}
                    className="flex-1 min-h-[38px] rounded-xl bg-black border border-[#FFD700] text-[#FFD700] text-xs font-bold cursor-pointer"
                  >
                    🚫 حظر ({blockedIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWalletAdminAction('unblock')}
                    className="flex-1 min-h-[38px] rounded-xl bg-black border border-[#FFD700] text-[#FFD700] text-xs font-bold cursor-pointer"
                  >
                    ✅ فك الحظر
                  </button>
                </div>

                <select
                  value={adminRole}
                  onChange={(e) => setAdminRole(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl bg-black border border-[#FFD700] px-3 text-xs text-white focus:outline-none"
                >
                  <option value="VIP">VIP</option>
                  <option value="SVIP">SVIP</option>
                  <option value="Admin">Admin - أدمين</option>
                  <option value="Super Admin">Super Admin - سوبر أدمين</option>
                </select>

                <button
                  type="button"
                  onClick={handleGiveRole}
                  className="btn-gold w-full min-h-[42px] rounded-xl text-xs cursor-pointer"
                >
                  👑 اعطي الرتبة
                </button>

                {adminResultText && (
                  <p className="text-xs font-bold text-[#FFD700] pt-1">{adminResultText}</p>
                )}
              </div>

              <button
                onClick={() => {
                  setActivePopup(null);
                  onOpenWallet();
                }}
                className="w-full min-h-[44px] rounded-2xl bg-[#003B3F] border border-[#00C2A8] text-[#00C2A8] font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Wallet className="w-4 h-4" />
                فتح صفحة الشحن والدفع الكاملة (SMIXE Table & Checkout)
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== POPUP: VIP / SVIP ==================== */}
      <AnimatePresence>
        {activePopup === 'vip' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup(null)}
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[86vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0f0a00] border-2 border-[#FFD700] p-5 pb-7 sm:pb-5 space-y-4 shadow-2xl text-center"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#FFD700]">
                  👑 Become VIP · Receive Double Rewards
                </h3>
                <button
                  onClick={() => setActivePopup(null)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <img
                src="/src/assets/images/smixe_vip_crown_1796573943289.jpg"
                alt="VIP Crown"
                referrerPolicy="no-referrer"
                className="w-full h-44 rounded-2xl object-cover border border-[#FFD700]/60"
              />
              <button
                onClick={() => {
                  onAdminSetSvip(Math.max(svipLevel, 3), 'VIP / SVIP Activation');
                  setActivePopup(null);
                }}
                className="btn-gold w-full min-h-[46px] rounded-2xl text-sm cursor-pointer"
              >
                GO VIP / SVIP 👑
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== COIN RAIN / MONEY RAIN FULL PAGE ==================== */}
      <CoinRainModal
        open={coinRainOpen}
        onClose={() => setCoinRainOpen(false)}
        dailyState={coinRainState}
        vipLevel={activeVipTier}
        isRoomOwner={isCurrentRoomOwner}
        roomVisitorsCount={roomVisitors.length}
        onClaimPool={handleClaimMoneyRain}
        onClaimTask={handleClaimCoinRainTask}
        onGoToTaskAction={handleGoToCoinRainTask}
        onOpenVip={() => {
          setCoinRainOpen(false);
          setInRoom(false);
          onOpenBannerLink?.('vip');
        }}
      />

      {/* Old GiftVideoOverlay removed per Point 3 — gifts fly directly to seat with small bottom bar */}

      {/* ==================== POPUP: IN-ROOM GAMES - AL QAMAR ==================== */}
      <AnimatePresence>
        {activePopup === 'games' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup(null)}
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[86vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#111319] border-t-2 sm:border-2 border-[#FFD700] p-4 pb-6 sm:p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#FFD700]">🎮 Games - Al Qamar</h3>
                <button
                  onClick={() => setActivePopup(null)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {ARCADE_GAMES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setActivePopup(null);
                      if (g.id === 'real-slot-777') {
                        setInRoomSlotOpen(true);
                      } else {
                        setInRoomSuperLionOpen(true);
                      }
                    }}
                    className="rounded-2xl p-2 bg-[#1A1D26] border border-[#FFD700]/35 hover:border-[#FFD700] flex flex-col items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <div className="w-full h-14 rounded-xl overflow-hidden border border-[#FDE047]/60 flex items-center justify-center bg-gradient-to-b from-[#4C1D95] to-[#7F1D1D]">
                      {g.id === 'real-slot-777' ? (
                        <span className="text-xl font-black text-[#FEF08A] drop-shadow">777</span>
                      ) : (
                        <img
                          src="/src/assets/images/super_lion_mascot_1797078822831.jpg"
                          alt={g.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-[#FFD700] truncate max-w-full">
                      {g.name}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== POPUP: PUBLIC SCREEN - WRITE ON ROOM ==================== */}
      <AnimatePresence>
        {activePopup === 'screen' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup(null)}
            className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[86vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white text-slate-900 p-5 pb-7 sm:pb-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900">
                  📺 Public Screen - Write on Room
                </h3>
                <button
                  onClick={() => setActivePopup(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600">
                Write something and it will show BIG on the room screen for everyone.
              </p>
              <input
                type="text"
                value={publicScreenInput}
                onChange={(e) => setPublicScreenInput(e.target.value)}
                placeholder="Write here..."
                className="w-full rounded-xl border-2 border-[#FFD700] px-3.5 py-3 text-sm text-slate-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const txt = publicScreenInput.trim();
                  if (!txt) return;
                  setFloatingScreenText(txt);
                  appendChat({ sender: '📺 Public Screen', text: txt, isSystem: true });
                  setPublicScreenInput('');
                  setActivePopup(null);
                  window.setTimeout(() => setFloatingScreenText(null), 5000);
                }}
                className="btn-gold w-full min-h-[46px] rounded-xl text-sm font-extrabold cursor-pointer"
              >
                Show on Room Screen ✨
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== POPUP: OFFICIAL SYSTEM MESSAGES (NO PERSONAL CHATS) ==================== */}
      <AnimatePresence>
        {activePopup === 'messages' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setActiveRoomChannel(null);
              setActivePopup(null);
            }}
            className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[82vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white text-slate-900 p-5 pb-7 sm:pb-5 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <h3 className="text-base font-black text-slate-900">
                  {activeRoomChannel === 'notice'
                    ? 'Notice'
                    : activeRoomChannel === 'reward_records'
                    ? 'Reward Records'
                    : activeRoomChannel === 'official_assistant'
                    ? 'Official Assistant'
                    : activeRoomChannel === 'new_followers'
                    ? 'new followers'
                    : activeRoomChannel === 'family_notice'
                    ? 'family notice'
                    : 'System Messages'}
                </h3>
                <button
                  onClick={() => {
                    if (activeRoomChannel) {
                      setActiveRoomChannel(null);
                    } else {
                      setActivePopup(null);
                    }
                  }}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {activeRoomChannel === 'notice' && (
                <div className="space-y-3">
                  {systemMessagesData.notices.map((n) => (
                    <div key={n.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                      <p className="text-xs font-extrabold text-slate-900">{n.title}</p>
                      <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{n.body}</p>
                      <p className="text-[10px] text-slate-400">{n.timestamp}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeRoomChannel === 'reward_records' && (
                <div className="divide-y divide-slate-100">
                  {systemMessagesData.rewardRecords.slice(0, 20).map((rec) => (
                    <div key={rec.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{rec.title}</p>
                        <p className="text-[10px] text-slate-400">{rec.timestamp}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-extrabold text-[#EA580C]">{rec.amountDisplay}</p>
                        <p className="text-[10px] text-slate-400">{rec.unitLabel}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeRoomChannel === 'official_assistant' && (
                <div className="space-y-2.5">
                  {systemMessagesData.officialAssistant.map((item) => (
                    <div key={item.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                      <p className="text-xs font-extrabold text-[#047857]">{item.title || 'Official Assistant'}</p>
                      <p className="text-xs text-slate-800 whitespace-pre-line leading-relaxed">{item.text}</p>
                      <p className="text-[10px] text-slate-400">{item.timestamp}</p>
                    </div>
                  ))}
                  <p className="text-center text-[10px] text-slate-400 pt-1">
                    Official broadcasts reach all users here · Controlled exclusively by Official
                  </p>
                </div>
              )}

              {activeRoomChannel === 'new_followers' && (
                <div className="divide-y divide-slate-100">
                  {systemMessagesData.followers.map((f) => (
                    <div key={f.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={f.avatar}
                          alt={f.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{f.name}</p>
                          <p className="text-[10px] text-slate-500">followed you · {f.dateLabel}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleSystemFollowBack?.(f.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer shrink-0 ${
                          f.isFollowingBack
                            ? 'bg-white border-slate-200 text-slate-600'
                            : 'bg-[#FFF5EA] border-[#EA580C]/50 text-[#EA580C]'
                        }`}
                      >
                        {f.isFollowingBack ? 'Following' : '+ Follow'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeRoomChannel === 'family_notice' && (
                <div className="space-y-2.5">
                  {systemMessagesData.familyNotices.map((fn) => (
                    <div key={fn.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                      <p className="text-xs text-slate-800 leading-relaxed">{fn.text}</p>
                      <p className="text-[10px] text-slate-400">{fn.timestamp}</p>
                    </div>
                  ))}
                </div>
              )}

              {!activeRoomChannel && (
                <div className="divide-y divide-slate-100">
                  {(
                    [
                      {
                        id: 'notice' as const,
                        name: 'Notice',
                        preview: systemMessagesData.notices[0]?.title ?? 'Platform announcements',
                        date: systemMessagesData.notices[0]?.timestamp.slice(11, 16) || '08:00',
                        unread: systemMessagesData.unreadCounts.notice ?? 0,
                        icon: <Bell className="w-5 h-5 text-white" />,
                        bg: 'from-[#FDE047] to-[#B45309]',
                      },
                      {
                        id: 'reward_records' as const,
                        name: 'Reward Records',
                        preview: systemMessagesData.rewardRecords[0]
                          ? `${systemMessagesData.rewardRecords[0].title} ${systemMessagesData.rewardRecords[0].amountDisplay}`
                          : 'Automatic wallet reward logs',
                        date: systemMessagesData.rewardRecords[0]?.timestamp.slice(11, 16) || '17:00',
                        unread: systemMessagesData.unreadCounts.reward_records ?? 0,
                        icon: <Gift className="w-5 h-5 text-white" />,
                        bg: 'from-[#FBBF24] to-[#047857]',
                      },
                      {
                        id: 'official_assistant' as const,
                        name: 'Official Assistant',
                        preview: systemMessagesData.officialAssistant[0]?.text ?? 'Official announcements',
                        date: systemMessagesData.officialAssistant[0]?.timestamp || '11-23',
                        unread: systemMessagesData.unreadCounts.official_assistant ?? 0,
                        icon: <Crown className="w-5 h-5 text-white" />,
                        bg: 'from-[#34D399] to-[#065F46]',
                      },
                      {
                        id: 'new_followers' as const,
                        name: 'new followers',
                        preview: systemMessagesData.followers[0]
                          ? `${systemMessagesData.followers[0].name} followed you`
                          : 'No new followers',
                        date: systemMessagesData.followers[0]?.dateLabel || '11-16',
                        unread: systemMessagesData.unreadCounts.new_followers ?? 0,
                        icon: <Users className="w-5 h-5 text-white" />,
                        bg: 'from-[#F59E0B] to-[#065F46]',
                      },
                      {
                        id: 'family_notice' as const,
                        name: 'family notice',
                        preview: systemMessagesData.familyNotices[0]?.text ?? 'Family updates',
                        date: systemMessagesData.familyNotices[0]?.timestamp || '11-09',
                        unread: systemMessagesData.unreadCounts.family_notice ?? 0,
                        icon: <Home className="w-5 h-5 text-white" />,
                        bg: 'from-[#D97706] to-[#064E3B]',
                      },
                    ]
                  ).map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setActiveRoomChannel(ch.id);
                        onMarkSystemChannelRead?.(ch.id);
                      }}
                      className="w-full py-3 flex items-center gap-3 text-left hover:bg-slate-50 rounded-xl px-1 cursor-pointer"
                    >
                      <div className="relative shrink-0">
                        <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${ch.bg} flex items-center justify-center border border-[#FDE68A]`}>
                          {ch.icon}
                        </div>
                        {ch.unread > 0 && (
                          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#ff3b30] text-white text-[10px] font-black flex items-center justify-center">
                            {ch.unread > 99 ? '99+' : ch.unread}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{ch.name}</p>
                        <p className="text-xs text-slate-500 truncate">{ch.preview}</p>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">{ch.date}</span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Basic Tools & Party Tools Drawer */}
      <AnimatePresence>
        {activePopup === 'tools' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup(null)}
            className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[86vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#111319] border-t-2 sm:border-2 border-[#FFD700]/60 p-4 pb-6 sm:p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#FFD700]" />
                  <h3 className="font-bold text-base text-white">Basic tools</h3>
                </div>
                <button
                  onClick={() => setActivePopup(null)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white/75 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setToolsTab('basic')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
                    toolsTab === 'basic' ? 'bg-[#FFD700] text-[#111319]' : 'bg-[#1C2029] text-white/75'
                  }`}
                >
                  Basic tools
                </button>
                <button
                  type="button"
                  onClick={() => setToolsTab('party')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
                    toolsTab === 'party' ? 'bg-[#FFD700] text-[#111319]' : 'bg-[#1C2029] text-white/75'
                  }`}
                >
                  Party Games ({PARTY_TOOLS.length})
                </button>
              </div>

              {toolsTab === 'basic' ? (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 max-h-80 overflow-y-auto pr-1 text-center">
                  {[
                    {
                      icon: roomSoundMuted ? '🔇' : '🔊',
                      label: 'Sound',
                      action: () => setActiveBasicToolModal('sound'),
                    },
                    {
                      icon: musicPlaying ? '🎶' : '🎵',
                      label: 'BGM',
                      action: () => {
                        setActivePopup(null);
                        setBgmModalOpen(true);
                      },
                    },
                    {
                      icon: '⊞',
                      label: 'Room mode',
                      action: () => setActiveBasicToolModal('room-mode'),
                    },
                    {
                      icon: '⭐',
                      label: 'Block effects',
                      action: () => setActiveBasicToolModal('block-effects'),
                    },
                    {
                      icon: '🎨',
                      label: 'Room theme',
                      action: () => setActiveBasicToolModal('room-theme'),
                    },
                    {
                      icon: '💺',
                      label: 'Seat',
                      action: () => setActiveBasicToolModal('seat'),
                    },
                    {
                      icon: '🔒',
                      label: 'Private room',
                      action: () => setActiveBasicToolModal('private-room'),
                    },
                    {
                      icon: '🧮',
                      label: 'Counter',
                      action: () => setActiveBasicToolModal('counter'),
                    },
                    {
                      icon: '💬',
                      label: 'Public Screen',
                      action: () => setActiveBasicToolModal('public-screen'),
                    },
                    {
                      icon: '⚙️',
                      label: 'Setting',
                      action: () => setActiveBasicToolModal('setting'),
                    },
                    {
                      icon: '⚠️',
                      label: 'Report',
                      action: () => setActiveBasicToolModal('report'),
                    },
                    ...(onOpenRoomSupport
                      ? [
                          {
                            icon: '🏆',
                            label: 'Room Support',
                            action: () => onOpenRoomSupport(),
                          },
                        ]
                      : []),
                    ...(canUseHiddenMode
                      ? [
                          {
                            icon: '🕵️',
                            label: profile.svipStealthMode ? 'Hidden ON' : 'Hidden OFF',
                            action: () => {
                              const nextStealth = !profile.svipStealthMode;
                              onUpdateProfile({ ...profile, svipStealthMode: nextStealth });
                              onShowToast(
                                nextStealth
                                  ? '🕵️ Hidden Mode ON (Invisible Room Entry)'
                                  : '🕵️ Hidden Mode OFF'
                              );
                            },
                          },
                        ]
                      : []),
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setActivePopup(null);
                        item.action();
                      }}
                      className="rounded-2xl bg-[#1C2029] hover:bg-[#252A36] border border-white/10 p-2.5 flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      <span className="text-2xl">{item.icon}</span>
                      <span className="text-[10px] font-semibold text-white/90 leading-tight">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-80 overflow-y-auto pr-1">
                  {PARTY_TOOLS.map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() => handleToolClick(tool)}
                      className="rounded-2xl bg-black/35 hover:bg-[#003B3F] border border-white/10 hover:border-[#D4AF37] p-2.5 flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer"
                    >
                      <span className="text-2xl">{tool.icon}</span>
                      <span className="text-[11px] font-semibold text-white leading-tight line-clamp-2">
                        {tool.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Party Tool Interactive Popup */}
      <AnimatePresence>
        {activeTool && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveTool(null)}
            className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-[#00282B] border-2 border-[#D4AF37]/60 p-6 text-center space-y-4 shadow-2xl"
            >
              <div className="text-5xl">{activeTool.icon}</div>
              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-white">{activeTool.name}</h3>
                <p className="text-xs text-white/75">{activeTool.description}</p>
              </div>

              {toolResult && (
                <div className="rounded-2xl bg-black/45 border border-[#00C2A8]/50 p-3 text-sm font-bold text-[#00C2A8]">
                  {toolResult}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={runToolInteractiveAction}
                  className="btn-gold flex-1 min-h-[44px] rounded-xl text-sm cursor-pointer"
                >
                  {activeTool.id === 'dice'
                    ? 'Roll Dice'
                    : activeTool.id === 'lucky-number'
                    ? 'Draw Number'
                    : activeTool.id === 'gold-box'
                    ? 'Open Box'
                    : 'Start / Trigger'}
                </button>
                <button
                  onClick={() => setActiveTool(null)}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 text-white font-semibold text-sm cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CP Ranking Modal */}
      <AnimatePresence>
        {activePopup === 'cp' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup(null)}
            className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-[#00282B] border-2 border-[#D4AF37] p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-extrabold text-gold-metallic flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#D4AF37]" />
                  CP Ranking
                </h3>
                <button
                  onClick={() => setActivePopup(null)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white/75 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {(() => {
                  const cpRanking = getRealCpRanking('Daily');
                  if (cpRanking.length === 0) {
                    return (
                      <div className="rounded-2xl bg-black/35 border border-[#D4AF37]/25 px-4 py-8 text-center space-y-1.5">
                        <p className="text-sm font-bold text-[#FFE999]">
                          No CP Ranking Yet
                        </p>
                        <p className="text-xs text-white/60">
                          CP pairs will appear here once real users send gifts and support.
                        </p>
                      </div>
                    );
                  }
                  return cpRanking.map((item, idx) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-black/40 border border-[#D4AF37]/35 px-4 py-3 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-sm font-black text-[#FFD700] shrink-0">
                          #{idx + 1}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white truncate">
                          {item.leftName} 💞 {item.rightName}
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-[#D4AF37] shrink-0">
                        {item.score}
                      </span>
                    </div>
                  ));
                })()}
              </div>

              <button
                onClick={() => setActivePopup(null)}
                className="btn-gold w-full min-h-[44px] rounded-xl text-sm cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== POPUP: RED NORMAL REBATE RULES PAGE (EXACT SCREENSHOT 2,3,4) ==================== */}
      <AnimatePresence>
        {activePopup === 'rebate-rules' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup('gift')}
            className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg h-full sm:h-auto sm:max-h-[90vh] flex flex-col bg-[#780A0E] sm:rounded-3xl overflow-hidden shadow-2xl"
            >
              {/* Top Crimson Header with Back Arrow */}
              <div className="relative flex items-center justify-center px-4 py-3.5 bg-[#780A0E] shrink-0">
                <button
                  type="button"
                  aria-label="Back to Gifts"
                  onClick={() => setActivePopup('gift')}
                  className="absolute left-3 w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-lg font-bold text-white tracking-tight">Rules</h2>
              </div>

              {/* Scrollable Rules Content */}
              <div className="flex-1 overflow-y-auto px-4 pb-8 space-y-4 text-white/95 text-[14px] leading-relaxed">
                <p>
                  1. Every time you send a rebate gift, there is a chance that you can get coins
                  back. The higher the price of the coin gift, the greater the chance of winning
                  and the higher the return multiple. You can get up to 1000 times the coin rebate.
                  Coins will go directly to your wallet.
                </p>

                {/* Dark Maroon Sparkling Gifts Grid Showcase */}
                <div className="rounded-2xl bg-[#460407] p-3.5 grid grid-cols-4 gap-2.5 shadow-inner">
                  {ROOM_GIFTS.filter(
                    (g) => g.tab === 'rebate' && g.rebateTier === 'normal'
                  ).map((g) => {
                    const isLocked = Boolean(g.locked);
                    const isSelected = !isLocked && rulesPreviewGiftId === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          if (!isLocked) {
                            setRulesPreviewGiftId(g.id);
                            setSelectedGift(g);
                          }
                        }}
                        className={`relative aspect-square rounded-xl flex items-center justify-center transition-all ${
                          isLocked
                            ? 'cursor-default opacity-60'
                            : isSelected
                            ? 'border-2 border-[#FDE047] bg-[#5C080C]/75 shadow-[0_0_16px_rgba(250,204,21,0.45)] cursor-pointer'
                            : 'hover:bg-white/5 cursor-pointer'
                        }`}
                      >
                        {/* Top-right coin badge / shining coin burst when selected */}
                        {!isLocked && (
                          <div
                            className={`absolute -top-1.5 -right-1.5 z-20 flex items-center justify-center ${
                              isSelected ? 'w-7 h-7' : 'w-5 h-5'
                            }`}
                          >
                            {isSelected && (
                              <span
                                aria-hidden="true"
                                className="absolute inset-[-6px] rounded-full bg-gradient-to-tr from-[#FFFBEB]/40 via-[#FDE047]/35 to-transparent blur-[2px] animate-pulse"
                              />
                            )}
                            <span
                              className={`relative rounded flex items-center justify-center border ${
                                isSelected
                                  ? 'w-6 h-6 bg-gradient-to-br from-[#FFFBEB] via-[#FDE047] to-[#D97706] border-[#FFFBEB] text-xs shadow-[0_0_14px_rgba(253,224,71,0.95)]'
                                  : 'w-4 h-4 bg-[#7C2D12] border-[#FACC15]/80 text-[9px]'
                              }`}
                            >
                              🪙
                            </span>
                          </div>
                        )}

                        <LuxuryGiftArtwork
                          giftId={g.id}
                          fallbackIcon={g.icon}
                          image={g.image}
                        />
                      </button>
                    );
                  })}
                </div>

                <p>
                  2. The charm value and wealth value generated by the rebate gift are 10% of that
                  of ordinary gifts. If the recipient is a host, the diamonds and host revenue
                  generated by the rebate gift are also 10% of those of ordinary gifts.
                </p>

                <p>
                  3. Every time coins are sent, the jackpot pool will increase by a certain amount
                  of coins. Every night at 23:59, the top 1-3 of the lucky day ranking will share
                  all the coins in the jackpot pool according to the following ratio.
                </p>

                <p className="text-white/95">
                  ***Lucky Day Ranking: Ranking according to the number of coins returned to players
                  today, and settlement will be at 23:59:59 (UTC+3).
                </p>

                {/* Ranking / Prize Pool Ratio Table */}
                <div className="rounded-lg overflow-hidden text-center text-sm font-medium">
                  <div className="grid grid-cols-2 bg-[#66080C] text-white/90 py-2.5">
                    <span>ranking</span>
                    <span>prize pool ratio</span>
                  </div>
                  <div className="grid grid-cols-2 bg-[#5A0609] text-white py-2.5 tabular-nums">
                    <span>NO.1</span>
                    <span>50%</span>
                  </div>
                  <div className="grid grid-cols-2 bg-[#66080C] text-white py-2.5 tabular-nums">
                    <span>NO.2</span>
                    <span>35%</span>
                  </div>
                  <div className="grid grid-cols-2 bg-[#5A0609] text-white py-2.5 tabular-nums">
                    <span>NO.3</span>
                    <span>15%</span>
                  </div>
                </div>

                <p>
                  4. The final right of interpretation of the above content belongs to APP. If you
                  have any questions, please consult the official customer service.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== POPUP: REBATE PRO RULES DESCRIPTION + WINNING RECORDS + MY RECORDS (IMAGE 1) ==================== */}
      <AnimatePresence>
        {activePopup === 'rebate-pro-info' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup('gift')}
            className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[86vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#16102B] border border-[#A855F7]/30 overflow-hidden shadow-2xl"
            >
              {/* Header */}
              <div className="relative flex items-center justify-center px-4 py-3.5 border-b border-white/10 shrink-0">
                <button
                  type="button"
                  aria-label="Back to Gifts"
                  onClick={() => setActivePopup('gift')}
                  className="absolute left-3 w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-base font-bold text-white">
                  {proInfoTab === 'rules'
                    ? 'Rules description'
                    : proInfoTab === 'winning'
                    ? 'Winning Records'
                    : 'My Records'}
                </h2>
              </div>

              {/* Sub-tabs: Rules description | Winning Records | My Records */}
              <div className="grid grid-cols-3 gap-1.5 px-4 pt-3 pb-2 shrink-0">
                {(
                  [
                    { id: 'rules', label: 'Rules description' },
                    { id: 'winning', label: 'Winning Records' },
                    { id: 'my', label: 'My Records' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setProInfoTab(t.id)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                      proInfoTab === t.id
                        ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white shadow'
                        : 'bg-[#231942] text-white/70 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-5 pb-6 pt-2">
                {proInfoTab === 'rules' && (
                  <div className="space-y-4 text-[14px] leading-relaxed text-white/90">
                    <p className="font-semibold text-white">
                      with a higher maximum rebate multiplier!
                    </p>
                    <p>
                      1. Rebate Gift Pro offers up to 100,000x rewards. Gift everyone on the mic
                      with multiple gifts for higher multipliers.
                    </p>
                    <p>
                      2. Diamonds, Charm, Room Gift Earnings, Host Earnings, Ranking data (Room,
                      Game, Charm, Wealth, Family, and Room Member Contribution), Badges, CP
                      Sweetness, Hall of Fame, Recharge Events, and Lucky Draw Events generated by
                      Super Rebate are all calculated at 5% of the gift value.
                    </p>
                    <p>
                      3. Winning records include high-multiplier wins from across the platform in
                      the past 7 days (UTC+3).
                    </p>
                    <p>4. My Records displays all my winning records from the past 7 days.</p>
                  </div>
                )}

                {proInfoTab === 'winning' && (
                  <div className="space-y-2.5">
                    <p className="text-[11px] text-[#C4B5FD]">
                      Platform winners in the past 7 days (UTC+3)
                    </p>
                    {last7DaysWinningRecords.length === 0 ? (
                      <div className="py-10 text-center text-xs text-white/60">
                        No winning records in the last 7 days yet.
                      </div>
                    ) : (
                      last7DaysWinningRecords.map((rec) => (
                        <div
                          key={rec.id}
                          className="rounded-2xl bg-[#221840] border border-[#A855F7]/25 px-3 py-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={rec.winnerAvatar}
                              alt={rec.winnerName}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-full object-cover border border-[#FDE047]/80 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-extrabold text-white truncate max-w-[110px]">
                                  {rec.winnerName}
                                </span>
                                <span className="text-[10px] text-[#C4B5FD]">
                                  {rec.mode === 'pro' ? 'Pro' : 'Rebate'}
                                </span>
                              </div>
                              <p className="text-[11px] text-white/75 truncate">
                                {rec.giftIcon} {rec.giftName} · {formatUtcPlus3Timestamp(rec.timestampMs)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-black italic text-[#FDE047]">
                              x{rec.multiplier.toLocaleString()}
                            </p>
                            <p className="text-[11px] font-mono font-bold text-[#A7F3D0] tabular-nums">
                              +{formatCompactCoins(rec.winCoins)} 🪙
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {proInfoTab === 'my' && (
                  <div className="space-y-2.5">
                    <p className="text-[11px] text-[#C4B5FD]">
                      My winning records in the past 7 days (UTC+3)
                    </p>
                    {my7DaysRecords.length === 0 ? (
                      <div className="py-10 text-center text-xs text-white/60">
                        You have no winning records in the past 7 days yet. Send Rebate or Rebate Pro gifts to win!
                      </div>
                    ) : (
                      my7DaysRecords.map((rec) => (
                        <div
                          key={rec.id}
                          className="rounded-2xl bg-[#221840] border border-[#FDE047]/30 px-3 py-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-9 h-9 rounded-full bg-[#31225B] flex items-center justify-center text-lg shrink-0">
                              {rec.giftIcon}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-white truncate">
                                {rec.giftName} · {rec.mode === 'pro' ? 'Rebate Pro' : 'Rebate'}
                              </p>
                              <p className="text-[11px] text-white/70">
                                {formatUtcPlus3Timestamp(rec.timestampMs)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-black italic text-[#FDE047]">
                              x{rec.multiplier.toLocaleString()}
                            </p>
                            <p className="text-[11px] font-mono font-bold text-[#A7F3D0] tabular-nums">
                              +{formatCompactCoins(rec.winCoins)} 🪙
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== POPUP: LUCKY DAY RANKING (UTC+3 23:59:59 JACKPOT POOL) ==================== */}
      <AnimatePresence>
        {activePopup === 'lucky-day' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup('gift')}
            className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#6E080C] border border-[#FACC15]/45 overflow-hidden shadow-2xl"
            >
              <div className="relative flex items-center justify-center px-4 py-3.5 border-b border-white/15 shrink-0">
                <button
                  type="button"
                  aria-label="Back to Gifts"
                  onClick={() => setActivePopup('gift')}
                  className="absolute left-3 w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-base font-bold text-white">Lucky Day Ranking</h2>
              </div>

              <div className="p-4 space-y-3 overflow-y-auto">
                <div className="rounded-2xl bg-[#460407] border border-[#FACC15]/45 p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#FEF08A]">Jackpot Pool</p>
                    <p className="text-[11px] text-white/80 font-mono mt-0.5">
                      Settlement 23:59:59 (UTC+3) · {formatSettlementClock(utc3CountdownSec)}
                    </p>
                  </div>
                  <p className="text-lg font-mono font-black text-[#FDE047] tabular-nums">
                    🪙 {formatCompactCoins(normalJackpotPool)}
                  </p>
                </div>

                <div className="space-y-2">
                  {sortedLuckyDayRanking.length === 0 ? (
                    <div className="py-8 text-center text-xs text-white/75">
                      No returned coins recorded today yet. Send Rebate gifts to rank!
                    </div>
                  ) : (
                    sortedLuckyDayRanking.slice(0, 10).map((entry, idx) => {
                      const ratio = idx === 0 ? '50%' : idx === 1 ? '35%' : idx === 2 ? '15%' : '—';
                      return (
                        <div
                          key={entry.userId}
                          className="rounded-2xl bg-[#54060A] border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-9 text-xs font-black text-[#FDE047] shrink-0">
                              NO.{idx + 1}
                            </span>
                            <img
                              src={entry.userAvatar}
                              alt={entry.userName}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full object-cover border border-[#FACC15]/60 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white truncate">
                                {entry.userName}
                              </p>
                              <p className="text-[10px] text-white/70 font-mono">
                                Returned today: {formatCompactCoins(entry.returnedCoins)} 🪙
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-black text-[#FEF08A] shrink-0 tabular-nums">
                            {ratio}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* ==================== VIP1-VIP7 ENTRANCE SHOW BANNER OVERLAY ==================== */}
      <AnimatePresence>
        {inRoom && !roomMinimized && isVipEntranceEquipped && activeTierCfg && vipEntranceBannerVisible && (
          <motion.div
            key={`vip-entrance-banner-${activeRoom.id}-${activeTierCfg.level}`}
            initial={{ opacity: 0, x: -120, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 120, scale: 0.96 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-20 inset-x-0 z-[125] pointer-events-none flex justify-center px-3 select-none"
          >
            <div className="relative w-full max-w-[390px] flex items-center justify-center">
              <img
                src={activeTierCfg.entranceShow}
                alt={`${activeTierCfg.code} Entrance Show`}
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain"
                style={{
                  mixBlendMode: 'screen',
                  filter: `drop-shadow(0 0 18px ${activeTierCfg.accentGlow})`,
                }}
              />
              <div className="pointer-events-none absolute inset-y-0 left-[29%] right-[12%] flex items-center gap-2 min-w-0">
                <img
                  src={userAvatarSrc}
                  alt={userName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border-2 shrink-0"
                  style={{ borderColor: activeTierCfg.usernameColor }}
                />
                <div className="min-w-0 leading-tight">
                  <p
                    className="text-xs sm:text-sm font-black truncate"
                    style={{
                      color: activeTierCfg.usernameColor,
                      textShadow: '0 1px 4px rgba(0,0,0,0.95)',
                    }}
                  >
                    {userName}
                  </p>
                  <p className="text-[9px] font-extrabold text-white/85 truncate drop-shadow">
                    {activeTierCfg.code} · {activeTierCfg.guardianName} entered
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== VIP1-VIP7 OFFICIAL FULL-SCREEN ENTRANCE OVERLAY ==================== */}
      <AnimatePresence>
        {inRoom && !roomMinimized && isVipEntranceEquipped && activeTierCfg && activeVipTier >= 1 && activeVipTier <= 7 && whiteLionPhase !== 'idle' && (
          <motion.div
            key={`vip-official-entry-${activeTierCfg.level}-${whiteLionPlayKey}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: whiteLionPhase === 'fadeout' ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: whiteLionPhase === 'fadeout' ? 0.55 : 0.35, ease: 'easeOut' }}
            className="fixed inset-0 z-[130] pointer-events-none flex flex-col items-center justify-center px-3 select-none"
            style={{
              background:
                'radial-gradient(circle at 50% 46%, rgba(8,10,16,0.68) 0%, rgba(5,7,12,0.42) 56%, rgba(0,0,0,0.12) 85%)',
            }}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{
                scale: whiteLionPhase === 'fadeout' ? 0.98 : 1,
                opacity: whiteLionPhase === 'fadeout' ? 0 : 1,
              }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-[540px] flex flex-col items-center"
            >
              {/* Soft tier-matched atmospheric aura */}
              <div
                aria-hidden="true"
                className="absolute inset-x-4 top-2 bottom-10 rounded-full pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 50% 48%, ${activeTierCfg.accentGlow.replace(/0\.\d+\)$/, '0.3)')} 0%, transparent 74%)`,
                }}
              />

              {/* Feathered transparent-edge video stage */}
              <div
                className="relative w-full aspect-[9/14] max-h-[72vh] overflow-hidden flex items-center justify-center"
                style={{
                  maskImage:
                    'radial-gradient(ellipse 76% 74% at 50% 48%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0.34) 84%, rgba(0,0,0,0) 98%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 76% 74% at 50% 48%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0.34) 84%, rgba(0,0,0,0) 98%)',
                }}
              >
                <video
                  ref={whiteLionVideoRef}
                  src={activeTierCfg.entranceVideo}
                  poster={activeTierCfg.entrancePoster}
                  autoPlay
                  playsInline
                  preload="auto"
                  muted={roomSoundMuted}
                  onEnded={() => startWhiteLionReveal(whiteLionPlayKey)}
                  onError={() => startWhiteLionReveal(whiteLionPlayKey)}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Post-entrance VIP Badge + Username + Guardian Name */}
              <AnimatePresence>
                {(whiteLionPhase === 'reveal' || whiteLionPhase === 'fadeout') && (
                  <motion.div
                    initial={{ opacity: 0, y: 14, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="-mt-12 sm:-mt-14 relative z-20 flex flex-col items-center gap-2 text-center"
                  >
                    <div
                      className="h-[2px] w-48 rounded-full"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${activeTierCfg.accentLight} 35%, #FFFFFF 50%, ${activeTierCfg.usernameColor} 65%, transparent 100%)`,
                        boxShadow: `0 0 14px ${activeTierCfg.accentGlow}`,
                      }}
                    />

                    <div
                      className="relative flex items-center justify-center gap-2.5 px-5 py-2 rounded-full bg-gradient-to-r from-black/65 via-black/80 to-black/65 border overflow-hidden"
                      style={{
                        borderColor: `${activeTierCfg.usernameColor}CC`,
                        boxShadow: `0 0 28px ${activeTierCfg.accentGlow}`,
                      }}
                    >
                      <VipTitleBadge tierLevel={activeTierCfg.level} size="md" />
                      <div className="relative z-10 flex flex-col items-start leading-tight">
                        <span
                          className="text-lg sm:text-xl font-black tracking-wide"
                          style={{
                            color: activeTierCfg.usernameColor,
                            textShadow: `0 0 12px ${activeTierCfg.accentGlow}, 0 2px 6px rgba(0,0,0,0.95)`,
                          }}
                        >
                          {userName}
                        </span>
                        <span className="text-[10px] font-extrabold tracking-widest text-white/85 uppercase">
                          {activeTierCfg.code} · {activeTierCfg.guardianName}
                        </span>
                      </div>
                      <span className="animate-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
                    </div>

                    <div
                      className="h-[1.5px] w-36 rounded-full"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${activeTierCfg.usernameColor} 50%, transparent 100%)`,
                        boxShadow: `0 0 10px ${activeTierCfg.accentGlow}`,
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== ROYAL WATCH GIFT CENTER ANIMATION OVERLAY (NO TEXT, NO CAPCUT) ==================== */}
      {inRoom && !roomMinimized && watchGiftPlay && (
        <div
          key={watchGiftPlay.id}
          className="fixed inset-0 z-[135] pointer-events-none flex items-center justify-center select-none"
        >
          <div
            className="relative w-[92vw] max-w-[440px] aspect-square overflow-hidden flex items-center justify-center"
            style={{
              mixBlendMode: 'screen',
              maskImage:
                'radial-gradient(ellipse 68% 68% at 50% 50%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.82) 70%, rgba(0,0,0,0) 94%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 68% 68% at 50% 50%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.82) 70%, rgba(0,0,0,0) 94%)',
            }}
          >
            <video
              key={watchGiftPlay.key}
              src="/assets/aistudio/lv_0_20261215184731_7e675386.mp4"
              autoPlay
              playsInline
              preload="auto"
              muted={roomSoundMuted}
              onEnded={() => {
                if (watchGiftTimerRef.current) {
                  window.clearTimeout(watchGiftTimerRef.current);
                  watchGiftTimerRef.current = null;
                }
                setWatchGiftPlay(null);
              }}
              onError={() => {
                if (watchGiftTimerRef.current) {
                  window.clearTimeout(watchGiftTimerRef.current);
                  watchGiftTimerRef.current = null;
                }
                setWatchGiftPlay(null);
              }}
              className="w-full h-full object-cover"
              style={{
                objectPosition: '50% 53%',
                transform: 'scale(1.16)',
              }}
            />
          </div>
        </div>
      )}

      {/* ==================== LOBBY POPUP: DAILY LOGIN TASKS ==================== */}
      <AnimatePresence>
        {lobbyModal === 'daily' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLobbyModal(null)}
            className="fixed inset-0 z-[205] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60, opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#002225] border border-[#D4AF37]/45 text-white p-5 pb-24 sm:pb-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#003B3F] border border-[#D4AF37]/40 text-[#F3D179] flex items-center justify-center shrink-0">
                    <CalendarDays className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-extrabold text-white">Daily Login Tasks</h2>
                </div>
                <button
                  type="button"
                  aria-label="Close Daily Login Tasks"
                  onClick={() => setLobbyModal(null)}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Check-in for today */}
              <div className="rounded-2xl bg-[#003538] border border-[#D4AF37]/40 p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#F3D179]">Check-in for Today</p>
                  <p className="text-xs text-slate-300 font-mono tabular-nums mt-0.5">
                    {todayDateKey} · ID {activeId}
                  </p>
                </div>
                {hasCheckedInToday ? (
                  <div className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-emerald-300 text-xs font-extrabold flex items-center gap-1.5 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Checked In
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDailyCheckInByUser((prev) => ({
                        ...prev,
                        [activeId]: todayDateKey,
                      }));
                      onShowToast('✅ Daily check-in completed for today!');
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#F3D179] via-[#E5BE52] to-[#D4AF37] text-[#111827] text-xs font-extrabold shadow cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    Check In Today
                  </button>
                )}
              </div>

              {/* Placeholder Task List */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-200">Daily Tasks</h3>
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#001A1C] p-6 text-center space-y-1.5">
                  <p className="text-sm font-semibold text-slate-200">
                    No daily tasks added yet
                  </p>
                  <p className="text-xs text-slate-400">
                    Daily login tasks will appear in this list soon.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== LOBBY POPUP: CREATE MY ROOM ==================== */}
      <AnimatePresence>
        {lobbyModal === 'create-room' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLobbyModal(null)}
            className="fixed inset-0 z-[205] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60, opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#002225] border border-[#D4AF37]/45 text-white p-5 pb-24 sm:pb-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#003B3F] border border-[#D4AF37]/40 text-[#F3D179] flex items-center justify-center shrink-0">
                    <PlusCircle className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-extrabold text-white">Create Room</h2>
                </div>
                <button
                  type="button"
                  aria-label="Close Create Room"
                  onClick={() => setLobbyModal(null)}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanName = newRoomName.trim();
                  if (!cleanName) {
                    onShowToast('Please enter a room name');
                    return;
                  }
                  const created = onCreateRoom?.({
                    roomName: cleanName,
                    country: newRoomCountry,
                    tag: newRoomTag.trim() || 'Party',
                  });
                  setLobbyModal(null);
                  if (created) {
                    enterRoom(created);
                  }
                }}
                className="space-y-4"
              >
                <div className="rounded-xl bg-[#003538] border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-slate-300">Room ID</span>
                  <span className="font-mono font-bold text-[#F3D179] tabular-nums">
                    {activeId}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-200">
                    Room Name
                  </label>
                  <input
                    type="text"
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    placeholder="Enter your room name"
                    className="w-full min-h-[46px] rounded-xl bg-[#00181A] border border-[#D4AF37]/40 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F3D179]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-200">
                    Country
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'Morocco' as const, label: '🇲🇦 Morocco' },
                        { id: 'Saudi' as const, label: '🇸🇦 Saudi' },
                        { id: 'Egypt' as const, label: '🇪🇬 Egypt' },
                      ]
                    ).map((c) => {
                      const active = newRoomCountry === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setNewRoomCountry(c.id)}
                          className={`min-h-[44px] rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#00C2A8]/20 border-[#00C2A8] text-white'
                              : 'bg-[#00181A] border-white/10 text-slate-300 hover:bg-[#002D30]'
                          }`}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-200">
                    Room Tag
                  </label>
                  <input
                    type="text"
                    value={newRoomTag}
                    onChange={(e) => setNewRoomTag(e.target.value)}
                    placeholder="Party, Chat, Music..."
                    className="w-full min-h-[46px] rounded-xl bg-[#00181A] border border-white/15 px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F3D179]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#F3D179] via-[#E5BE52] to-[#D4AF37] text-[#111827] text-sm font-extrabold shadow-lg cursor-pointer"
                >
                  Create & Enter Room
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== LOBBY POPUP: SEARCH USER / ROOM ==================== */}
      <AnimatePresence>
        {lobbyModal === 'search' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLobbyModal(null)}
            className="fixed inset-0 z-[205] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60, opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#002225] border border-[#D4AF37]/45 text-white p-5 pb-24 sm:pb-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-lg font-extrabold text-white">Search</h2>
                <button
                  type="button"
                  aria-label="Close Search"
                  onClick={() => setLobbyModal(null)}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 2 Tabs at top: User | Room */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#00181A] border border-white/10">
                {(['User', 'Room'] as const).map((tab) => {
                  const active = searchTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setSearchTab(tab);
                        setSearchQuery('');
                        setSubmittedSearchQuery('');
                      }}
                      className={`min-h-[44px] rounded-lg text-sm font-extrabold transition-colors cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#F3D179] via-[#E5BE52] to-[#D4AF37] text-[#111827] shadow'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              {/* Search Input + Button */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmittedSearchQuery(searchQuery.trim());
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchTab === 'User' ? 'Enter User ID' : 'Enter Room ID'}
                  className="flex-1 min-w-0 min-h-[46px] rounded-xl bg-[#00181A] border border-[#D4AF37]/40 px-3.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#F3D179]"
                />
                <button
                  type="submit"
                  className="min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#F3D179] via-[#E5BE52] to-[#D4AF37] text-[#111827] text-sm font-extrabold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Search
                </button>
              </form>

              {/* Results */}
              <div className="space-y-2.5">
                {!submittedSearchQuery ? (
                  <div className="rounded-2xl border border-white/10 bg-[#001A1C] p-6 text-center text-xs text-slate-400">
                    {searchTab === 'User'
                      ? 'Enter a User ID and tap Search to find a user.'
                      : 'Enter a Room ID and tap Search to find a room.'}
                  </div>
                ) : searchTab === 'User' ? (
                  userSearchResults.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-[#001A1C] p-6 text-center text-xs text-slate-400">
                      No user found for &ldquo;{submittedSearchQuery}&rdquo;.
                    </div>
                  ) : (
                    userSearchResults.map((user) => {
                      const liveSvip = user.id === activeId ? svipLevel : 0;
                      const liveVip = user.id === activeId ? (profile.activeVipTier ?? 0) : 0;
                      const userVipTier = user.vipTier ?? 0;
                      const vipLabel =
                        liveSvip > 0
                          ? `SVIP ${liveSvip}`
                          : liveVip > 0
                            ? `VIP ${liveVip}`
                            : user.vipType === 'svip' && userVipTier > 0
                              ? `SVIP ${userVipTier}`
                              : user.vipType === 'vip' && userVipTier > 0
                                ? `VIP ${userVipTier}`
                                : 'Normal';

                      return (
                        <div
                          key={user.id}
                          className="rounded-2xl bg-[#003538] border border-white/10 p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={
                                user.id === activeId && profile.avatarType === 'custom' && profile.customAvatarUrl
                                  ? profile.customAvatarUrl
                                  : user.avatar
                              }
                              alt={user.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-full object-cover border border-[#D4AF37]/60 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-white truncate">
                                {user.id === activeId ? userName : user.name}
                              </p>
                              <p className="text-xs text-slate-300 font-mono tabular-nums mt-0.5">
                                ID: {user.id}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-extrabold text-[#F3D179] shrink-0 whitespace-nowrap">
                            {vipLabel}
                          </span>
                        </div>
                      );
                    })
                  )
                ) : roomSearchResults.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-[#001A1C] p-6 text-center text-xs text-slate-400">
                    No room found for &ldquo;{submittedSearchQuery}&rdquo;.
                  </div>
                ) : (
                  roomSearchResults.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => {
                        setLobbyModal(null);
                        enterRoom(room);
                      }}
                      className="w-full text-left rounded-2xl bg-[#003538] hover:bg-[#05484C] border border-white/10 p-3 flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <img
                        src={room.coverImage}
                        alt={room.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover border border-[#D4AF37]/50 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold text-white truncate flex items-center gap-1.5">
                          {room.isPrivate && <Lock className="w-3.5 h-3.5 text-[#FDE068] shrink-0" />}
                          <span className="truncate">{room.name}</span>
                        </p>
                        <p className="text-xs text-slate-300 font-mono tabular-nums mt-0.5">
                          ID: {room.id} · Owner: {room.host}
                        </p>
                      </div>
                      <span className="text-xs font-extrabold text-[#00C2A8] shrink-0">
                        {room.isPrivate ? '🔒 Enter ›' : 'Enter ›'}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== 10 REAL BASIC TOOLS PANELS & FULL PAGES ==================== */}
      <AnimatePresence>
        {activeBasicToolModal && (
          <RoomBasicToolsModals
            activeToolModal={activeBasicToolModal}
            onClose={() => setActiveBasicToolModal(null)}
            onSwitchModal={(next) => setActiveBasicToolModal(next)}
            activeRoom={activeRoom}
            roomSeats={micSeats}
            managedUsers={managedUsers}
            roomSoundMuted={roomSoundMuted}
            onToggleRoomSoundMuted={(muted) => {
              setRoomSoundMuted(muted);
              onShowToast(muted ? '🔇 Room sound muted' : '🔊 Room sound active');
            }}
            musicPlaying={musicPlaying}
            onToggleMusic={() =>
              setMusicPlaying((prev) => {
                const next = !prev;
                onShowToast(next ? '🎵 Palace music ON' : '🔇 Palace music paused');
                return next;
              })
            }
            roomModeType={roomModeType}
            roomMicCount={activeMicCount === 8 ? 10 : activeMicCount}
            onConfirmRoomMode={(mode, mics) => {
              setRoomModeType(mode);
              setActiveMicCount(mics);
              onShowToast(`✅ ${mode} · ${mics} mics confirmed`);
            }}
            blockEffects={blockEffects}
            onToggleBlockEffects={(val) => {
              setBlockEffects(val);
              if (val) {
                setFlyingGifts([]);
                setSeatExplosions([]);
                setRebateOrbExplosion(null);
              }
              onShowToast(val ? '⭐ Animated effects blocked (ON)' : '✨ Animated effects allowed (OFF)');
            }}
            roomThemeId={roomThemeId}
            onSelectRoomTheme={(themeId) => {
              setRoomThemeId(themeId);
              const t = ROOM_THEMES.find((item) => item.id === themeId);
              onShowToast(`🎨 Room theme: ${t?.name ?? themeId}`);
            }}
            allMicsLocked={allMicsLocked}
            onToggleSeatLock={(seatNum) => {
              dispatchSeatAction(seatNum, 'toggle_lock');
            }}
            onSetAllMicsLocked={(locked) => {
              setAllMicsLocked(locked);
              if (inRoom) {
                agoraVoice.broadcastAllMicsLocked(locked);
              }
              onShowToast(locked ? '🔒 All seats locked' : '🔓 All seats unlocked');
            }}
            isPrivateRoom={isPrivateRoom}
            onTogglePrivateRoom={(val) => {
              setIsPrivateRoom(val);
              onUpdateRoomInfo?.(activeRoom.id, { isPrivate: val });
              onShowToast(
                val
                  ? '🔒 Private room ON (will not be recommended by the system)'
                  : '🌐 Public room ON'
              );
            }}
            privateRoomPassword={privateRoomPassword}
            onChangePrivateRoomPassword={(val) => {
              setPrivateRoomPassword(val);
              onUpdateRoomInfo?.(activeRoom.id, { privatePassword: val });
            }}
            counterVisible={counterVisible}
            onResetCounter={() => {
              setRoomHeat(0);
              setUserHearts({});
              onShowToast('🧮 Counter reset to 0 ✓');
            }}
            onToggleCounterVisible={() => {
              setCounterVisible((prev) => {
                const next = !prev;
                onShowToast(next ? '🧮 Counter turned ON' : '🧮 Counter turned OFF');
                return next;
              });
            }}
            ownerAdminCommentOnly={ownerAdminCommentOnly}
            onOpenPublicScreenInput={() => setActivePopup('screen')}
            onToggleOwnerAdminCommentOnly={() => {
              setOwnerAdminCommentOnly((prev) => {
                const next = !prev;
                onShowToast(
                  next
                    ? '💬 Room owner and admin comment only: ON'
                    : '💬 Everyone can comment in room chat'
                );
                return next;
              });
            }}
            onClearComments={() => {
              setChatFeed([
                {
                  id: `rc-clr-${Date.now()}`,
                  sender: 'System',
                  text: 'Comments cleared 🧹',
                  isSystem: true,
                  time: 'الآن',
                },
              ]);
              onShowToast('🧹 Comments cleared');
            }}
            roomAnnouncement={roomAnnouncement}
            roomTopic={roomTopic}
            membershipTag={membershipTag}
            kickedRecords={kickedRecords}
            onUpdateRoomInfo={(updates) => {
              onUpdateRoomInfo?.(activeRoom.id, updates);
              setActiveRoom((prev) => ({ ...prev, ...updates }));
            }}
            onUpdateAnnouncement={(val) => {
              setRoomAnnouncement(val);
              onUpdateRoomInfo?.(activeRoom.id, { announcement: val });
              setActiveRoom((prev) => ({ ...prev, announcement: val }));
              if (inRoom) {
                agoraVoice.sendRoomChat({
                  sender: 'Room announcement',
                  text: val,
                  isSystem: true,
                });
              }
              onShowToast(
                val
                  ? '📢 تم حفظ إعلان الغرفة وسيظهر للجميع ✓'
                  : '📢 تم مسح إعلان الغرفة ✓'
              );
            }}
            onUpdateTopic={(val) => {
              setRoomTopic(val);
              onShowToast('Room topic updated ✓');
            }}
            onUpdateMembershipTag={(val) => {
              setMembershipTag(val);
              onShowToast('Membership tag updated ✓');
            }}
            onRemoveKickedRecord={(id) => {
              setKickedRecords((prev) => prev.filter((r) => r.id !== id));
              onShowToast('Record removed ✓');
            }}
            onSubmitReport={(reason, details) => {
              onShowToast(
                details
                  ? `⚠️ Report submitted (${reason}) ✓`
                  : `⚠️ Report submitted: ${reason} ✓`
              );
            }}
            roomSupportPartners={
              normalizeRoomSupportRoomState(activeRoom.id, roomSupportStore[activeRoom.id]).partners
            }
            roomSupportLevel={(() => {
              const st = normalizeRoomSupportRoomState(activeRoom.id, roomSupportStore[activeRoom.id]);
              return (
                getReachedRoomSupportLevel(st.thisWeek.visitorIds.length, st.thisWeek.roomCoins)
                  ?.level ?? 0
              );
            })()}
            onUpdateRoomSupportPartners={(partners) =>
              onUpdateRoomSupportPartners?.(activeRoom.id, partners)
            }
            isRoomOwner={isCurrentRoomOwner}
            onShowToast={onShowToast}
          />
        )}
      </AnimatePresence>

      {/* ==================== FULL-SCREEN TRANSPARENT GIFT VIDEO PLAYER (100% AUDIO + AUTO-CLOSE) ==================== */}
      <div
        id="giftPlayer"
        onClick={closeGiftVideo}
        style={{ display: activeGiftVideo ? 'flex' : 'none' }}
        className="fixed inset-0 z-[9999] bg-transparent items-center justify-center"
      >
        <video
          id="giftVideo"
          ref={giftVideoRef}
          playsInline
          preload="auto"
          onEnded={closeGiftVideo}
          onError={closeGiftVideo}
          className="w-full h-full object-contain bg-transparent"
        />
        {activeGiftVideo && (
          <div className="absolute bottom-[80px] left-1/2 -translate-x-1/2 bg-black/60 text-white px-[22px] py-[10px] rounded-[25px] text-sm font-black whitespace-nowrap pointer-events-none">
            {activeGiftVideo.senderName} → <span>{activeGiftVideo.name}</span>
            {activeGiftVideo.qty > 1 ? ` x${activeGiftVideo.qty}` : ''}
          </div>
        )}
      </div>

      {/* ==================== IN-ROOM SUPER 777 SLOT MODAL ==================== */}
      <AnimatePresence>
        {inRoomSlotOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInRoomSlotOpen(false)}
            className="fixed inset-0 z-[95] bg-[#1D0835]/95 backdrop-blur-sm flex items-center justify-center p-0 overflow-hidden"
          >
            <div onClick={(e) => e.stopPropagation()} className="w-full h-[100dvh] max-h-[100dvh] max-w-[440px] flex items-center justify-center overflow-hidden">
              <RealSlotGame
                embedded
                coins={coins}
                userId={activeId}
                userName={userName}
                userAvatar={userAvatarSrc}
                onBack={() => setInRoomSlotOpen(false)}
                onOpenWallet={() => {
                  setInRoomSlotOpen(false);
                  onOpenWallet();
                }}
                onSpinResult={(bet, win, label, isJackpot) => {
                  if (isCurrentRoomOwner) {
                    setCoinRainState((prev) => ({
                      ...prev,
                      progress: { ...prev.progress, o_game_consume: 1 },
                    }));
                  }
                  if (onGameSpinResult) {
                    onGameSpinResult(bet, win, label, isJackpot);
                  } else {
                    const delta = win - bet;
                    if (delta !== 0) {
                      onAdminAdjustCoins(delta, label || 'Super 777 Slot');
                    }
                  }
                }}
                onRoundWinner={(winner) => {
                  triggerTopWinnerBanner(winner);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== IN-ROOM SUPER LION GAME MODAL ==================== */}
      <AnimatePresence>
        {inRoomSuperLionOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInRoomSuperLionOpen(false)}
            className="fixed inset-0 z-[95] bg-[#1C0B04]/95 backdrop-blur-sm flex items-center justify-center p-0 overflow-hidden"
          >
            <div onClick={(e) => e.stopPropagation()} className="w-full h-[100dvh] max-h-[100dvh] max-w-[440px] flex items-center justify-center overflow-hidden">
              <SuperLionGame
                embedded
                coins={coins}
                userName={userName}
                userAvatar={userAvatarSrc}
                onBack={() => setInRoomSuperLionOpen(false)}
                onOpenWallet={() => {
                  setInRoomSuperLionOpen(false);
                  onOpenWallet();
                }}
                onSpinResult={(bet, win, label, isJackpot) => {
                  if (isCurrentRoomOwner) {
                    setCoinRainState((prev) => ({
                      ...prev,
                      progress: { ...prev.progress, o_game_consume: 1 },
                    }));
                  }
                  if (onGameSpinResult) {
                    onGameSpinResult(bet, win, label, isJackpot);
                  } else {
                    const delta = win - bet;
                    if (delta !== 0) {
                      onAdminAdjustCoins(delta, label || 'Super Lion');
                    }
                  }
                }}
                onRoundWinner={(winner) => {
                  triggerTopWinnerBanner(winner);
                }}
              />
            </div>

            {/* Top Winner Banner visible over game result screen (Blue Game Bar — ONLY Top 1 >= 500B) */}
            <AnimatePresence>
              {topWinnerBanner && !blockEffects && (
                <motion.div
                  key={`game-top-winner-${topWinnerBanner.id}`}
                  initial={{ opacity: 0, y: -32, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -32, scale: 0.94 }}
                  transition={{ duration: 0.35 }}
                  className="fixed top-6 inset-x-2 z-[98] pointer-events-none flex justify-center"
                >
                  <CosmicBanner
                    banner={{
                      kind: 'game',
                      winnerName: topWinnerBanner.winnerName,
                      winnerAvatar: topWinnerBanner.winnerAvatar,
                      winnerVip:
                        activeVipTier > 0 ? `VIP${activeVipTier}` : undefined,
                      amountLabel: `${formatWinnerBillions(topWinnerBanner.winAmount)}B`,
                      gameName: topWinnerBanner.gameName || 'SUPER LION',
                      gameImage: '/assets/banners/super_lion_icon.jpg',
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      {/* ==================== POPUP: ROOM VISITORS LIST ==================== */}
      <AnimatePresence>
        {activePopup === 'visitors' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePopup(null)}
            className="fixed inset-0 z-[95] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[75vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0B1715] border-2 border-[#D4AF37]/80 p-5 pb-7 sm:pb-5 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#FFD700]" />
                  <h3 className="text-base font-extrabold text-[#FFD700]">
                    Visitors in Room ({roomVisitors.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePopup(null)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {roomVisitors.length === 0 ? (
                <p className="text-xs text-center text-white/70 py-6">
                  No visitors inside the room right now.
                </p>
              ) : (
                <div className="space-y-2">
                  {roomVisitors.map((v) => (
                    <div
                      key={v.userId}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-black/45 border border-white/10 px-3 py-2"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={v.avatar}
                          alt={v.userName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-[#FFD700]/75 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-white truncate">
                            {v.userName}
                          </p>
                          <p className="text-[11px] font-mono text-white/60">
                            ID: {v.userId}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {v.seatLabel && (
                          <span className="px-2 py-0.5 rounded-full bg-[#00C2A8]/20 border border-[#00C2A8]/60 text-[10px] font-bold text-[#6EE7B7]">
                            🎤 {v.seatLabel}
                          </span>
                        )}
                        {v.isSelf && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFD700]/20 border border-[#FFD700]/60 text-[10px] font-bold text-[#FDE047]">
                            You
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* ==================== POPUP: SHARE ROOM (IN-APP FRIEND / WHATSAPP / FACEBOOK / COPY LINK) ==================== */}
      <AnimatePresence>
        {shareRoomSheetOpen && (() => {
          const shareUrl =
            typeof window !== 'undefined'
              ? `${window.location.origin}/?room=${encodeURIComponent(activeRoom.id)}`
              : `https://ihapi.app/?room=${encodeURIComponent(activeRoom.id)}`;
          const shareText =
            language === 'en'
              ? `Join me live in "${activeRoom.name}" (ID:${activeRoom.id}) on IHapi! ${shareUrl}`
              : language === 'fr'
                ? `Rejoins-moi en direct dans "${activeRoom.name}" (ID:${activeRoom.id}) sur IHapi ! ${shareUrl}`
                : `انضم معي الآن في غرفة "${activeRoom.name}" (ID:${activeRoom.id}) على IHapi! ${shareUrl}`;
          const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
          const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            shareUrl
          )}&quote=${encodeURIComponent(shareText)}`;
          const friendList = managedUsers.filter(
            (u) =>
              u.id !== activeId &&
              (!shareFriendSearch.trim() ||
                u.name.toLowerCase().includes(shareFriendSearch.trim().toLowerCase()) ||
                u.id.toLowerCase().includes(shareFriendSearch.trim().toLowerCase()))
          );
          const markShared = () => {
            setCoinRainState((prev) => ({
              ...prev,
              progress: { ...prev.progress, p_share_room: 1 },
            }));
          };

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShareRoomSheetOpen(false)}
              className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            >
              <motion.div
                initial={{ y: 70 }}
                animate={{ y: 0 }}
                exit={{ y: 70 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#0D1A18] border-2 border-[#D4AF37]/75 p-5 pb-7 sm:pb-5 space-y-4 shadow-2xl"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-[#FFD700]" />
                    <h3 className="text-base font-extrabold text-[#FFD700]">
                      {language === 'en'
                        ? 'Share Room'
                        : language === 'fr'
                          ? 'Partager le salon'
                          : 'مشاركة الغرفة'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShareRoomSheetOpen(false)}
                    className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Room Preview Strip */}
                <div className="flex items-center gap-3 rounded-2xl bg-black/45 border border-white/10 p-2.5">
                  <img
                    src={activeRoom.coverImage}
                    alt={activeRoom.name}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover border border-[#FFD700]/60 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-white truncate">{activeRoom.name}</p>
                    <p className="text-[11px] font-mono text-[#00C2A8]">ID:{activeRoom.id}</p>
                  </div>
                </div>

                {!shareFriendStep ? (
                  <>
                    <div className="grid grid-cols-3 gap-2.5">
                      {/* Option 1: Share with friend in app */}
                      <button
                        type="button"
                        onClick={() => setShareFriendStep(true)}
                        className="rounded-2xl bg-[#0B2D28] hover:bg-[#11423B] border border-[#00C2A8]/55 p-3 flex flex-col items-center gap-2 cursor-pointer transition-colors"
                      >
                        <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#00C2A8] to-[#059669] text-white flex items-center justify-center shadow-lg">
                          <Send className="w-5 h-5" />
                        </span>
                        <span className="text-[11px] font-bold text-white text-center leading-tight">
                          {language === 'en'
                            ? 'Friend in App'
                            : language === 'fr'
                              ? 'Ami dans app'
                              : 'صديق بالتطبيق'}
                        </span>
                      </button>

                      {/* Option 2: WhatsApp */}
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          markShared();
                          onShowToast(
                            language === 'en'
                              ? 'Opening WhatsApp share...'
                              : language === 'fr'
                                ? 'Ouverture de WhatsApp...'
                                : 'جاري فتح مشاركة واتساب...'
                          );
                        }}
                        className="rounded-2xl bg-[#0D2B18] hover:bg-[#134224] border border-[#25D366]/55 p-3 flex flex-col items-center gap-2 cursor-pointer transition-colors"
                      >
                        <span className="w-11 h-11 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg text-lg font-black">
                          💬
                        </span>
                        <span className="text-[11px] font-bold text-white text-center leading-tight flex items-center gap-1">
                          <span>WhatsApp</span>
                          <ExternalLink className="w-2.5 h-2.5 text-white/60" />
                        </span>
                      </a>

                      {/* Option 3: Facebook */}
                      <a
                        href={facebookHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          markShared();
                          onShowToast(
                            language === 'en'
                              ? 'Opening Facebook share...'
                              : language === 'fr'
                                ? 'Ouverture de Facebook...'
                                : 'جاري فتح مشاركة فيسبوك...'
                          );
                        }}
                        className="rounded-2xl bg-[#0F1E3A] hover:bg-[#162C54] border border-[#1877F2]/60 p-3 flex flex-col items-center gap-2 cursor-pointer transition-colors"
                      >
                        <span className="w-11 h-11 rounded-full bg-[#1877F2] text-white flex items-center justify-center shadow-lg text-lg font-black">
                          f
                        </span>
                        <span className="text-[11px] font-bold text-white text-center leading-tight flex items-center gap-1">
                          <span>Facebook</span>
                          <ExternalLink className="w-2.5 h-2.5 text-white/60" />
                        </span>
                      </a>
                    </div>

                    {/* Copy Link Button */}
                    <button
                      type="button"
                      onClick={() => {
                        markShared();
                        try {
                          void navigator.clipboard?.writeText(shareText);
                        } catch {
                          // ignore clipboard fallback
                        }
                        setShareCopied(true);
                        onShowToast(
                          language === 'en'
                            ? `Room link ID:${activeRoom.id} copied!`
                            : language === 'fr'
                              ? `Lien du salon ID:${activeRoom.id} copié !`
                              : `تم نسخ رابط الغرفة ID:${activeRoom.id} للمشاركة ✨`
                        );
                      }}
                      className="w-full min-h-[44px] rounded-2xl bg-gradient-to-r from-[#F3D179] to-[#D4AF37] text-[#111827] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      {shareCopied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>
                            {language === 'en'
                              ? 'Link Copied!'
                              : language === 'fr'
                                ? 'Lien copié !'
                                : 'تم نسخ الرابط'}
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>
                            {language === 'en'
                              ? 'Copy Room Link'
                              : language === 'fr'
                                ? 'Copier le lien'
                                : 'نسخ رابط الغرفة'}
                          </span>
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShareFriendStep(false)}
                        className="text-xs font-bold text-[#00C2A8] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>
                          {language === 'en'
                            ? 'Back'
                            : language === 'fr'
                              ? 'Retour'
                              : 'رجوع'}
                        </span>
                      </button>
                      <span className="text-xs font-bold text-white/80">
                        {language === 'en'
                          ? 'Choose a friend'
                          : language === 'fr'
                            ? 'Choisir un ami'
                            : 'اختر صديقاً للمشاركة'}
                      </span>
                    </div>

                    <input
                      type="text"
                      value={shareFriendSearch}
                      onChange={(e) => setShareFriendSearch(e.target.value)}
                      placeholder={
                        language === 'en'
                          ? 'Search friend name or ID...'
                          : language === 'fr'
                            ? 'Rechercher un ami...'
                            : 'ابحث باسم الصديق أو ID...'
                      }
                      className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#00C2A8]"
                    />

                    <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                      {friendList.length === 0 ? (
                        <p className="text-xs text-center text-white/60 py-6">
                          {language === 'en'
                            ? 'No matching friends found'
                            : language === 'fr'
                              ? 'Aucun ami trouvé'
                              : 'لا يوجد أصدقاء مطابقون'}
                        </p>
                      ) : (
                        friendList.map((friend) => (
                          <div
                            key={friend.id}
                            className="flex items-center justify-between gap-3 rounded-2xl bg-black/45 border border-white/10 px-3 py-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={friend.avatar}
                                alt={friend.name}
                                referrerPolicy="no-referrer"
                                className="w-9 h-9 rounded-full object-cover border border-[#FFD700]/65 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-extrabold text-white truncate">
                                  {friend.name} {friend.countryFlag}
                                </p>
                                <p className="text-[10px] font-mono text-white/60">
                                  ID:{friend.id}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                markShared();
                                onShareRoomWithFriend?.(
                                  { id: friend.id, name: friend.name },
                                  activeRoom
                                );
                                setShareRoomSheetOpen(false);
                              }}
                              className="px-3 py-1.5 rounded-full bg-[#00C2A8] text-[#003B3F] text-[11px] font-extrabold cursor-pointer shrink-0 hover:brightness-110"
                            >
                              {language === 'en'
                                ? 'Send'
                                : language === 'fr'
                                  ? 'Envoyer'
                                  : 'إرسال'}
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* ==================== POPUP: EXIT ROOM (KEEP ROOM LIVE OR LEAVE ROOM) ==================== */}
      <AnimatePresence>
        {exitRoomSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExitRoomSheetOpen(false)}
            className="fixed inset-0 z-[95] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center justify-center gap-6"
            >
              {/* Green Keep Room Icon (no text) */}
              <button
                type="button"
                aria-label="Keep Room"
                onClick={() => {
                  setExitRoomSheetOpen(false);
                  onSetRoomMinimized?.(true);
                }}
                className="w-16 h-16 rounded-2xl bg-[#16A34A] hover:bg-[#22C55E] border-2 border-[#86EFAC]/85 text-white flex items-center justify-center shadow-[0_10px_28px_rgba(22,163,74,0.55)] active:scale-95 transition-transform cursor-pointer"
              >
                <Minimize2 className="w-8 h-8" />
              </button>

              {/* Red Leave Room Icon (no text) */}
              <button
                type="button"
                aria-label="Leave Room"
                onClick={handleLeaveRoomCompletely}
                className="w-16 h-16 rounded-2xl bg-[#DC2626] hover:bg-[#EF4444] border-2 border-[#FCA5A5]/85 text-white flex items-center justify-center shadow-[0_10px_28px_rgba(220,38,38,0.55)] active:scale-95 transition-transform cursor-pointer"
              >
                <LogOut className="w-8 h-8" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

          </div>,
          document.body
        )}
      <HomeRankingPagesModal
        page={homeRankingPage}
        onClose={() => setHomeRankingPage(null)}
        userName={userName}
        userAvatar={userAvatarSrc}
        rooms={rooms}
        onEnterRoom={enterRoom}
      />

      {typeof document !== 'undefined' &&
        pendingPrivateRoom &&
        createPortal(
          <div
            onClick={() => setPendingPrivateRoom(null)}
            className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-[#131722] border-2 border-[#D4AF37] p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/60 flex items-center justify-center text-[#FDE068] shrink-0">
                    <Lock className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-white truncate">
                      {pendingPrivateRoom.name}
                    </h3>
                    <p className="text-[11px] font-mono text-white/65">
                      ID:{pendingPrivateRoom.id} · Private Room
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingPrivateRoom(null)}
                  className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white/80 block">
                  Enter Room Passcode
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={privatePassInput}
                  onChange={(e) => {
                    setPrivatePassInput(e.target.value);
                    if (privatePassError) setPrivatePassError('');
                  }}
                  placeholder="Passcode..."
                  className="w-full min-h-[44px] rounded-xl bg-[#1B2030] border border-[#D4AF37]/50 px-3.5 text-sm font-mono text-white focus:outline-none"
                />
                {privatePassError && (
                  <p className="text-xs font-bold text-rose-400">{privatePassError}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingPrivateRoom(null)}
                  className="min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const expected = (pendingPrivateRoom.privatePassword || '4271').trim();
                    if (privatePassInput.trim() !== expected) {
                      setPrivatePassError('⛔ Incorrect passcode');
                      return;
                    }
                    const target = pendingPrivateRoom;
                    setPendingPrivateRoom(null);
                    setPrivatePassInput('');
                    setPrivatePassError('');
                    proceedEnterRoom(target);
                  }}
                  className="min-h-[44px] rounded-xl btn-gold text-xs font-extrabold cursor-pointer"
                >
                  Unlock &amp; Enter
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      <audio
        ref={bgmAudioRef}
        onEnded={() => {
          setMusicPlaying(false);
          setBgmActiveTrackId(null);
        }}
        className="hidden"
      />
      <BgmPlaylistModal
        open={bgmModalOpen}
        tracks={bgmTracks}
        activeTrackId={bgmActiveTrackId}
        isPlaying={musicPlaying}
        volume={bgmVolume}
        onClose={() => setBgmModalOpen(false)}
        onAddFiles={handleAddBgmFiles}
        onPlayTrack={(track) => {
          void handlePlayBgmTrack(track);
        }}
        onStopMusic={() => {
          void handleStopBgm();
        }}
        onDeleteTrack={handleDeleteBgmTrack}
        onDeleteAll={handleDeleteAllBgm}
        onVolumeChange={handleBgmVolumeChange}
      />
    </div>
  );
}
