import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  HelpCircle,
  Home,
  Compass,
  MessageCircle,
  Crown,
  Coins,
  Award,
  Sparkles,
  X,
} from 'lucide-react';
import {
  GradeTab,
  INITIAL_WEALTH_EXP,
  INITIAL_CHARM_EXP,
  getLevelProgress,
  getMinExpForLevel,
  getStepExpRequired,
  MAX_LEVEL,
  formatExp,
  WealthReward,
  CharmMedalBracket,
  CharmEquityItem,
} from './data/gradeData';
import {
  SmixePage,
  INITIAL_COINS,
  INITIAL_SMIXE_ID,
  INITIAL_MESSAGES,
  INITIAL_ROOM_SEATS,
  ROOM_LISTINGS,
  ChatMessage,
  RoomSeat,
  RoomGift,
  RoomListing,
} from './data/smixeData';
import { BackpackItem, INITIAL_BACKPACK_ITEMS, REMOVED_LEGACY_CAR_IDS } from './data/backpackData';
import { recordReceivedGift } from './data/receivedGiftsData';
import {
  AGENT_FRAME_BACKPACK_ID,
  ALL_ROLE_ENTRANCE_IDS,
  ALL_ROLE_FRAME_IDS,
  AgencySendHistoryItem,
  BanDurationKey,
  INITIAL_MANAGED_USERS,
  ManagedUserRecord,
  NEW_ACCOUNT_CAT_VIDEO,
  OfficialRoleKey,
  OWNER_ACCOUNT_ID,
  OWNER_INITIAL_AGENCY_WALLET,
  RECHARGE_AGENCY_PACKAGES,
  ROLE_ENTRANCE_BACKPACK_CONFIGS,
  ROLE_FRAME_CONFIGS,
  RechargeAgencyOrder,
  RechargeAgencyPackageUsd,
  RoleEntryKey,
  RoleFrameKey,
  ALL_ROLE_CAR_IDS,
  buildAgentFrameBackpackItem,
  buildRoleCarBackpackItems,
  buildRoleEntranceBackpackItems,
  buildRoleFrameBackpackItems,
  computeBanMetadata,
  computeExpiryDateLabel,
  formatCoinsCompact,
  getHighestRoleEntranceId,
  getHighestRoleFrameConfig,
  normalizeManagedUsers,
  parseAgencyBigInt,
  pickRoleEntryVideo,
} from './data/officialPanelData';
import {
  MEDAL_CATALOG,
  INITIAL_MEDAL_PROGRESS_STATE,
  MedalProgressState,
  computeSingleMedalStatus,
  getTodayDDMMYYYY,
} from './data/medalData';
import { WealthView } from './components/WealthView';
import { CharmView } from './components/CharmView';
import {
  RechargeModal,
  WealthRewardModal,
  CharmEquityModal,
  CharmMedalModal,
  RulesModal,
  LevelUpModal,
  LevelUpCelebrationData,
} from './components/ActionModals';
import { RoomView } from './components/RoomView';
import { DiscoverView } from './components/DiscoverView';
import {
  WalletView,
  DiamondRecordEntry,
  CoinRecordEntry,
  DiamondExchangeResult,
  FirstRechargePack,
  FirstRechargeClaimRecord,
} from './components/RoomWalletViews';
import { MeView, MessagesView } from './components/MeAndMessagesView';
import { ProfileSettingsData, MeSubPageId } from './components/MeInnerPages';
import { OfficialGrantAgencyResult } from './components/OfficialPanelView';
import { DEFAULT_CP_PRIVILEGES } from './components/CpPrivilegesView';
import { OFFICIAL_MASCOT_IMAGE, SmixeAppIcon, SmixeSplashScreen } from './components/SmixeCatMascot';
import { LoginVideoScreen } from './components/LoginVideoScreen';
import {
  RoleEntryOverlay,
  RoleEntryPayload,
  RewardsPolicySection,
} from './components/RoleEntryOverlay';
import { getVipTierConfig, buildVipBackpackItems, VipTierConfig } from './components/VipCenterView';
import { getSvipTierConfig, buildSvipBackpackItems } from './components/SvipClubView';
import {
  MonthlyRechargeReward,
  RechargeRewardsStore,
  WeeklyRechargeReward,
  normalizeUserRechargeLedger,
} from './data/vipRewardsData';
import { MedalColorFilterDefs } from './components/MedalColorEngine';
import {
  DailySignInModal,
  DAILY_SIGNIN_REWARDS,
  DAY5_FRAME_VIDEO_URL,
  DAY6_ENTRANCE_VIDEO_URL,
  DailySignInUserState,
} from './components/DailySignInModal';
import { playCoinSound, playWinSound } from './utils/soundFx';
import { RoomSupportView } from './components/RoomSupportView';
import {
  RoomSupportStore,
  getReachedRoomSupportLevel,
  getUtc530WeekInfo,
  normalizeRoomSupportRoomState,
} from './data/roomSupportData';
import { recordRealSupportEvent } from './data/rankingLedger';
import {
  BannerLinkTarget,
  DAY_MS,
  HomeBannerRecord,
  normalizeHomeBanners,
} from './data/bannerData';
import { CosmicBanner, CosmicBannerPayload } from './components/CosmicBanner';
import { RechargeRewardModal } from './components/RechargeRewardModal';
import {
  BD_LEVELS,
  BD_STORAGE_KEY,
  BD_WELCOME_CLAIMED_DEVICES_KEY,
  BD_WELCOME_COINS,
  BD_WELCOME_DAYS,
  BD_WELCOME_PENDING_KEY,
  BdExchangePack,
  BdLevelConfig,
  BdRecordEntry,
  BdSystemState,
  checkWelcomeEligibility,
  createEmptyBdLedger,
  extractBdOwnerIdFromInput,
  getBdWeekCycleKey,
  loadInitialBdState,
} from './data/bdData';
import {
  INVITE_GIFT_COMMISSION_RATE,
  INVITE_RECHARGE_BONUS_COINS,
  INVITE_RECHARGE_THRESHOLD_COINS,
  INVITE_REGISTRATION_WINDOW_MS,
  INVITE_SIGNUP_REWARD_COINS,
  INVITE_STORAGE_KEY,
  InviteSystemState,
  createEmptyInviterLedger,
  extractInviterIdFromInput,
  loadInitialInviteState,
} from './data/inviteData';
import {
  OfficialMessageTemplates,
  SystemChannelId,
  SystemMessagesStore,
  applyTemplate,
  formatNoticeTimestamp,
  formatRecordTimestamp as formatSysRecordTs,
  formatShortTime,
  loadSystemMessagesStore,
  saveSystemMessagesStore,
} from './data/systemMessagesData';

export default function App() {
  // Branded Splash Screen (2s, tap to skip) & Video Login Gate
  const [showSplash, setShowSplash] = useState(true);
  const [showLoginGate, setShowLoginGate] = useState(true);
  const [openOfficialAgentSignal, setOpenOfficialAgentSignal] = useState(0);
  const [rewardsPolicyOpen, setRewardsPolicyOpen] = useState(false);
  const [rechargeRewardOpen, setRechargeRewardOpen] = useState(false);
  const [activeRoleEntry, setActiveRoleEntry] = useState<RoleEntryPayload | null>(null);

  const triggerRoleEntry = useCallback(
    (input: {
      roleKey?: RoleEntryKey;
      title?: string;
      videoUrl?: string;
      userName?: string;
      userAvatar?: string;
      durationMs?: number;
      forceMuted?: boolean;
    }) => {
      const videoUrl =
        input.videoUrl ?? (input.roleKey ? pickRoleEntryVideo(input.roleKey) : '');
      if (!videoUrl) return;
      setActiveRoleEntry({
        id: Date.now() + Math.floor(Math.random() * 1000),
        roleTitle: input.title ?? input.roleKey ?? 'VIP ENTRY',
        videoUrl,
        userName: input.userName,
        userAvatar: input.userAvatar,
        durationMs: input.durationMs,
        forceMuted: input.forceMuted,
      });
    },
    []
  );

  const handleCloseRoleEntry = useCallback(() => {
    setActiveRoleEntry(null);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  // Official Owner Panel Managed Users & Rooms (single shared DB persisted in localStorage)
  const [managedUsers, setManagedUsers] = useState<ManagedUserRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_official_users_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as ManagedUserRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return normalizeManagedUsers(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
    return normalizeManagedUsers(INITIAL_MANAGED_USERS);
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_official_users_v1', JSON.stringify(managedUsers));
    } catch {
      // ignore storage errors
    }
  }, [managedUsers]);

  const [ownerAuthorized, setOwnerAuthorized] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('myaw_owner_auth_v1') === '1';
    } catch {
      return false;
    }
  });

  const [activeId, setActiveId] = useState<string>(() => {
    try {
      const hasSession = window.localStorage.getItem('myaw_auth_session_v2') === 'authenticated';
      const isAuthOwner = window.localStorage.getItem('myaw_owner_auth_v1') === '1';
      if (!hasSession) {
        return '';
      }
      const saved = window.localStorage.getItem('smixe_active_account_id_v1');
      if (saved && saved.trim()) {
        const clean = saved.trim() === '1063' ? OWNER_ACCOUNT_ID : saved.trim();
        if (clean === OWNER_ACCOUNT_ID && !isAuthOwner) {
          return '';
        }
        return clean;
      }
    } catch {
      // ignore storage errors
    }
    return '';
  });

  useEffect(() => {
    document.title = 'MYAW CHAT';
  }, []);

  useEffect(() => {
    try {
      if (activeId) {
        window.localStorage.setItem('smixe_active_account_id_v1', activeId);
        window.localStorage.setItem('userId', activeId);
        const isCurrentOfficial =
          ownerAuthorized &&
          (activeId === OWNER_ACCOUNT_ID ||
            Boolean(managedUsers.find((u) => u.id === activeId)?.isOwner));
        window.localStorage.setItem('role', isCurrentOfficial ? 'OFFICIAL OWNER' : 'USER');
      } else {
        window.localStorage.removeItem('smixe_active_account_id_v1');
        window.localStorage.removeItem('userId');
        window.localStorage.removeItem('role');
      }
    } catch {
      // ignore storage errors
    }
  }, [activeId, ownerAuthorized, managedUsers]);

  const MAX_ACCOUNTS_PER_DEVICE = 3;
  const [deviceId] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_device_id_v1');
      if (saved && saved.trim().length >= 6) return saved.trim();
      const generated =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? `dev_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`
          : `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem('smixe_device_id_v1', generated);
      return generated;
    } catch {
      return `dev_${Date.now().toString(36)}`;
    }
  });

  const [deviceAccountIds, setDeviceAccountIds] = useState<string[]>(() => {
    try {
      const hasSession = window.localStorage.getItem('myaw_auth_session_v2') === 'authenticated';
      const isAuthOwner = window.localStorage.getItem('myaw_owner_auth_v1') === '1';
      if (!hasSession) {
        return [];
      }
      const saved = window.localStorage.getItem('smixe_device_accounts_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (Array.isArray(parsed)) {
          const clean = parsed
            .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
            .map((v) => (v.trim() === '1063' ? OWNER_ACCOUNT_ID : v.trim()))
            .filter((v) => isAuthOwner || v !== OWNER_ACCOUNT_ID)
            .filter((v, idx, arr) => arr.indexOf(v) === idx)
            .slice(0, 3);
          return clean;
        }
      }
    } catch {
      // ignore storage errors
    }
    return activeId ? [activeId] : [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_device_accounts_v1', JSON.stringify(deviceAccountIds));
    } catch {
      // ignore storage errors
    }
  }, [deviceAccountIds]);

  // Per-user main coin balances (keeps active user's `coins` synced with target recipients)
  const [userMainBalances, setUserMainBalances] = useState<Record<string, number>>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_user_main_balances_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, number>;
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return { [OWNER_ACCOUNT_ID]: INITIAL_COINS };
  });

  // Primary SMIXE CHAT Navigation (opens directly on Rooms list page)
  const [activePage, setActivePage] = useState<SmixePage>('room');
  const [coins, setCoins] = useState<number>(() => {
    const bal = userMainBalances[activeId];
    if (typeof bal === 'number') return bal;
    return activeId === '10000' || activeId === OWNER_ACCOUNT_ID ? INITIAL_COINS : 0;
  });
  // Per-user Jewelry / Diamond Wallet balances (persisted in localStorage)
  const [userDiamondBalances, setUserDiamondBalances] = useState<Record<string, number>>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_user_diamond_balances_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, number>;
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    const initial: Record<string, number> = {};
    INITIAL_MANAGED_USERS.forEach((u) => {
      initial[u.id] = u.diamonds ?? (u.id === OWNER_ACCOUNT_ID ? 48_500 : 0);
    });
    return initial;
  });
  const [diamonds, setDiamonds] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_user_diamond_balances_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, number>;
        if (typeof parsed[activeId] === 'number' && Number.isFinite(parsed[activeId])) {
          return parsed[activeId];
        }
      }
    } catch {
      // ignore storage errors
    }
    const rec = managedUsers.find((u) => u.id === activeId);
    return rec?.diamonds ?? (activeId === OWNER_ACCOUNT_ID ? 48_500 : 0);
  });
  const [svipLevel, setSvipLevel] = useState<number>(() => {
    const rec = managedUsers.find((u) => u.id === activeId);
    return rec?.vipType === 'svip' ? rec.vipTier : 0;
  });
  const [language, setLanguage] = useState<'en' | 'ar' | 'fr'>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_app_language_v1');
      if (saved === 'en' || saved === 'ar' || saved === 'fr') return saved;
    } catch {
      // ignore storage errors
    }
    return 'ar';
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_app_language_v1', language);
    } catch {
      // ignore storage errors
    }
  }, [language]);
  const [profile, setProfile] = useState<ProfileSettingsData>(() => {
    const rec = managedUsers.find((u) => u.id === activeId);
    const vipTier = rec?.vipType === 'vip' ? Math.min(7, Math.max(0, rec.vipTier)) : 0;
    const svipTier = rec?.vipType === 'svip' ? rec.vipTier : 0;
    const isDefaultOwner = activeId === OWNER_ACCOUNT_ID || Boolean(rec?.isOwner);
    const recAvatar = rec?.avatar?.trim() ?? '';
    const avatarType: ProfileSettingsData['avatarType'] =
      recAvatar === OFFICIAL_MASCOT_IMAGE ||
      recAvatar === '/assets/aistudio/IMG-20261216-WA0041_bab4ceeb.jpg' ||
      recAvatar === '/src/assets/images/smixe_real_cat_1796573942488.jpg' ||
      (!recAvatar && !isDefaultOwner)
        ? 'real_cat'
        : !recAvatar || recAvatar === '/src/assets/images/vip_user_avatar_1796472708211.jpg'
        ? 'vip_photo'
        : 'custom';
    return {
      name: rec?.name ?? 'MYAW Member',
      bio: isDefaultOwner
        ? 'Official Owner · MYAW CHAT 🇲🇦'
        : `MYAW Member · ID ${activeId}`,
      gender: rec?.gender ?? 'male',
      countryFlag: rec?.countryFlag ?? '🇲🇦',
      avatarType,
      customAvatarUrl: avatarType === 'custom' ? recAvatar : undefined,
      loggedInMethod: rec?.linkedGmail
        ? `Gmail (${rec.linkedGmail})`
        : rec?.linkedPhone
        ? `Phone (${rec.linkedPhone})`
        : isDefaultOwner
        ? `OWNER · ID ${activeId}`
        : `MYAW ID (${activeId})`,
      equippedMedalId: INITIAL_MEDAL_PROGRESS_STATE.equippedPrimaryMedalId,
      cpPrivileges: DEFAULT_CP_PRIVILEGES,
      activeVipTier: vipTier,
      equippedVipFrameTier: vipTier,
      activeSvipTier: svipTier,
      equippedSvipFrameTier: svipTier,
      equippedBackpackFrameId: isDefaultOwner
        ? 'role-frame-official'
        : getHighestRoleFrameConfig(rec?.roles)?.backpackId,
    };
  });
  const [medalState, setMedalState] = useState<MedalProgressState>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_medal_state_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as MedalProgressState;
        if (parsed && parsed.counters && parsed.unlockedDates && Array.isArray(parsed.showcaseIds)) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_MEDAL_PROGRESS_STATE;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_medal_state_v1', JSON.stringify(medalState));
    } catch {
      // ignore storage errors
    }
  }, [medalState]);

  const [pendingRoomGiftId, setPendingRoomGiftId] = useState<string | null>(null);
  const [backpackItems, setBackpackItems] = useState<BackpackItem[]>(() =>
    INITIAL_BACKPACK_ITEMS.filter((it) => !REMOVED_LEGACY_CAR_IDS.includes(it.id))
  );
  const [giftedRoleItemsByUser, setGiftedRoleItemsByUser] = useState<
    Record<string, { frames: RoleFrameKey[]; entrances: RoleEntryKey[] }>
  >(() => {
    try {
      const raw = window.localStorage.getItem('myaw_gifted_role_items_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Record<
          string,
          { frames?: RoleFrameKey[]; entrances?: RoleEntryKey[] }
        >;
        if (parsed && typeof parsed === 'object') {
          const out: Record<string, { frames: RoleFrameKey[]; entrances: RoleEntryKey[] }> = {};
          for (const [k, v] of Object.entries(parsed)) {
            out[k] = {
              frames: Array.isArray(v?.frames) ? v.frames : [],
              entrances: Array.isArray(v?.entrances) ? v.entrances : [],
            };
          }
          return out;
        }
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'myaw_gifted_role_items_v1',
        JSON.stringify(giftedRoleItemsByUser)
      );
    } catch {
      // ignore storage errors
    }
  }, [giftedRoleItemsByUser]);

  // Global Top Announcement Banners — strict single-slot queue (one after another, 3s display + 400ms gap, NEVER stacked)
  const [globalBanner, setGlobalBanner] = useState<CosmicBannerPayload | null>(null);
  const [globalBannerSeq, setGlobalBannerSeq] = useState<number>(0);
  const bannerQueueRef = React.useRef<CosmicBannerPayload[]>([]);
  const isBannerShowingRef = React.useRef<boolean>(false);
  const bannerShowTimerRef = React.useRef<number | null>(null);
  const bannerGapTimerRef = React.useRef<number | null>(null);

  const processBannerQueue = React.useCallback(() => {
    if (isBannerShowingRef.current) return;
    if (bannerQueueRef.current.length === 0) return;

    isBannerShowingRef.current = true;
    const nextBanner = bannerQueueRef.current.shift()!;
    setGlobalBannerSeq((s) => s + 1);
    setGlobalBanner(nextBanner);

    if (bannerShowTimerRef.current) window.clearTimeout(bannerShowTimerRef.current);
    if (bannerGapTimerRef.current) window.clearTimeout(bannerGapTimerRef.current);

    // Stay visible for 3000ms, then remove and wait 400ms gap before next banner
    bannerShowTimerRef.current = window.setTimeout(() => {
      setGlobalBanner(null);
      bannerGapTimerRef.current = window.setTimeout(() => {
        isBannerShowingRef.current = false;
        processBannerQueue();
      }, 400);
    }, 3000);
  }, []);

  const enqueueGlobalBanner = React.useCallback(
    (payload: CosmicBannerPayload) => {
      bannerQueueRef.current.push(payload);
      processBannerQueue();
    },
    [processBannerQueue]
  );

  useEffect(() => {
    return () => {
      if (bannerShowTimerRef.current) window.clearTimeout(bannerShowTimerRef.current);
      if (bannerGapTimerRef.current) window.clearTimeout(bannerGapTimerRef.current);
    };
  }, []);

  // Room & Messages State
  const [inActiveRoom, setInActiveRoom] = useState<boolean>(false);
  const [roomMinimized, setRoomMinimized] = useState<boolean>(false);
  const [keptRoomMeta, setKeptRoomMeta] = useState<{
    inRoom: boolean;
    roomName: string;
    roomId: string;
    coverImage: string;
    onSeat: boolean;
  }>({
    inRoom: false,
    roomName: '',
    roomId: '',
    coverImage: '',
    onSeat: false,
  });
  const [leaveKeptRoomSignal, setLeaveKeptRoomSignal] = useState<number>(0);
  const [keptCirclePos, setKeptCirclePos] = useState<{ x: number; y: number } | null>(null);
  const keptDragRef = React.useRef<{
    dragging: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const [inFullscreenVip, setInFullscreenVip] = useState<boolean>(false);
  const [roomSeats, setRoomSeats] = useState<RoomSeat[]>(INITIAL_ROOM_SEATS);
  const [micOn, setMicOn] = useState<boolean>(true);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);

  const handleShareRoomWithFriend = useCallback(
    (friend: { id: string; name: string }, room: RoomListing) => {
      const nowId = `msg-share-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setMessages((prev) => [
        {
          id: nowId,
          sender: friend.name,
          preview: `🎙️ دعوة للانضمام لغرفة ${room.name} (ID:${room.id})`,
          time: 'الآن',
          unread: false,
          targetPage: 'room',
        },
        ...prev,
      ]);
      showToast(
        language === 'en'
          ? `Room invite sent to ${friend.name}`
          : language === 'fr'
            ? `Invitation envoyée à ${friend.name}`
            : `تمت مشاركة الغرفة مع ${friend.name} داخل التطبيق 💌`
      );
    },
    [language]
  );

  // Grade / Level State (Support = Wealth & Receiving = Charm, initialized from active user DB)
  const [activeTab, setActiveTab] = useState<GradeTab>('wealth');
  const [wealthExp, setWealthExp] = useState<number>(() => {
    const rec = managedUsers.find((u) => u.id === activeId);
    return typeof rec?.supportExp === 'number' ? rec.supportExp : INITIAL_WEALTH_EXP;
  });
  const [charmExp, setCharmExp] = useState<number>(() => {
    const rec = managedUsers.find((u) => u.id === activeId);
    return typeof rec?.receivingExp === 'number' ? rec.receivingExp : INITIAL_CHARM_EXP;
  });
  const [equippedRewards, setEquippedRewards] = useState<string[]>(['w-31']);
  const [equityToggles, setEquityToggles] = useState<Record<string, boolean>>({
    gif_avatar: true,
    visitors: true,
    stealth: false,
    send_image: true,
  });

  // Modals state
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<WealthReward | null>(null);
  const [selectedEquity, setSelectedEquity] = useState<CharmEquityItem | null>(null);
  const [selectedCharmBracket, setSelectedCharmBracket] = useState<CharmMedalBracket | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [levelUpData, setLevelUpData] = useState<LevelUpCelebrationData | null>(null);

  // Centered Toast (.toast), white bg, black text, 2 sec, never block screen
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const [systemMessagesStore, setSystemMessagesStore] = useState<SystemMessagesStore>(() =>
    loadSystemMessagesStore()
  );

  useEffect(() => {
    saveSystemMessagesStore(systemMessagesStore);
  }, [systemMessagesStore]);

  const appendRewardRecord = useCallback(
    (params: {
      title?: string;
      amountCoins?: number;
      amountDisplay?: string;
      unitLabel?: 'coins' | 'Profile photo' | 'car';
      source: string;
    }) => {
      const unitLabel = params.unitLabel ?? 'coins';
      const now = new Date();
      setSystemMessagesStore((prev) => {
        const tpl = prev.templates;
        const resolvedTitle =
          params.title ||
          (unitLabel === 'coins' ? tpl.rewardCoinsTitle : tpl.rewardItemTitle);
        const amountDisplay =
          params.amountDisplay ||
          (params.amountCoins ? `x${params.amountCoins}` : 'x1');
        const nextRec = {
          id: `rr-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
          title: resolvedTitle,
          timestamp: formatSysRecordTs(now),
          createdAtMs: now.getTime(),
          amountDisplay,
          unitLabel,
          source: params.source,
        };
        return {
          ...prev,
          rewardRecords: [nextRec, ...prev.rewardRecords].slice(0, 120),
          unreadCounts: {
            ...prev.unreadCounts,
            reward_records: (prev.unreadCounts.reward_records ?? 0) + 1,
          },
        };
      });
    },
    []
  );

  const pushPrivateSystemMessage = useCallback((title: string, text: string) => {
    const cleanText = text.replace(/\s+/g, ' ').trim();
    if (!cleanText) return;
    const now = new Date();
    setSystemMessagesStore((prev) => ({
      ...prev,
      officialAssistant: [
        {
          id: `oa-priv-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
          senderName: 'Official Assistant',
          timestamp: formatShortTime(now),
          title,
          text: cleanText,
          unread: true,
        },
        ...prev.officialAssistant,
      ].slice(0, 80),
      unreadCounts: {
        ...prev.unreadCounts,
        official_assistant: (prev.unreadCounts.official_assistant ?? 0) + 1,
      },
    }));
    setMessages((prev) => [
      {
        id: `msg-priv-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'MYAW Official',
        preview: cleanText,
        time: formatShortTime(now),
        unread: true,
        targetPage: 'messages',
      },
      ...prev,
    ]);
    try {
      const saved = JSON.parse(window.localStorage.getItem('privateMsgs') || '[]');
      const list = Array.isArray(saved) ? saved : [];
      list.unshift({ title, text: cleanText, time: now.getTime(), read: false });
      window.localStorage.setItem('privateMsgs', JSON.stringify(list.slice(0, 100)));
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleOpenSystemChannel = useCallback((channelId: SystemChannelId) => {
    setSystemMessagesStore((prev) => ({
      ...prev,
      unreadCounts: {
        ...prev.unreadCounts,
        [channelId]: 0,
      },
    }));
  }, []);

  const handleToggleFollowBack = useCallback((followerId: string) => {
    setSystemMessagesStore((prev) => ({
      ...prev,
      followers: prev.followers.map((f) =>
        f.id === followerId ? { ...f, isFollowingBack: !f.isFollowingBack } : f
      ),
    }));
  }, []);

  const handleMarkAllSystemRead = useCallback(() => {
    setSystemMessagesStore((prev) => ({
      ...prev,
      unreadCounts: {
        notice: 0,
        reward_records: 0,
        official_assistant: 0,
        new_followers: 0,
        family_notice: 0,
      },
    }));
    setMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
  }, []);

  const handleSendOfficialBroadcast = useCallback(
    (input: {
      target: 'official_assistant' | 'notice' | 'family_notice';
      title: string;
      body: string;
    }) => {
      if (activeId !== OWNER_ACCOUNT_ID) {
        showToast('متاح فقط لحساب Official الرسمي');
        return;
      }
      const now = new Date();
      setSystemMessagesStore((prev) => {
        if (input.target === 'notice') {
          return {
            ...prev,
            notices: [
              {
                id: `notice-${now.getTime()}`,
                senderName: prev.templates.noticeSenderName || 'MYAW Official',
                timestamp: formatNoticeTimestamp(now),
                title: input.title,
                body: input.body,
                unread: true,
              },
              ...prev.notices,
            ].slice(0, 50),
            unreadCounts: {
              ...prev.unreadCounts,
              notice: (prev.unreadCounts.notice ?? 0) + 1,
            },
          };
        }
        if (input.target === 'family_notice') {
          return {
            ...prev,
            familyNotices: [
              {
                id: `fn-${now.getTime()}`,
                timestamp: formatShortTime(now),
                text: input.body,
                unread: true,
              },
              ...prev.familyNotices,
            ].slice(0, 50),
            unreadCounts: {
              ...prev.unreadCounts,
              family_notice: (prev.unreadCounts.family_notice ?? 0) + 1,
            },
          };
        }
        return {
          ...prev,
          officialAssistant: [
            {
              id: `oa-${now.getTime()}`,
              senderName: 'Official Assistant',
              timestamp: formatShortTime(now),
              title: input.title,
              text: applyTemplate(input.body, { user: profile.name, id: activeId }),
              unread: true,
            },
            ...prev.officialAssistant,
          ].slice(0, 60),
          unreadCounts: {
            ...prev.unreadCounts,
            official_assistant: (prev.unreadCounts.official_assistant ?? 0) + 1,
          },
        };
      });
      showToast('✅ تم إرسال الرسالة الرسمية إلى جميع المستخدمين');
    },
    [activeId, profile.name]
  );

  const handleUpdateOfficialTemplates = useCallback(
    (templates: OfficialMessageTemplates) => {
      if (activeId !== OWNER_ACCOUNT_ID) return;
      setSystemMessagesStore((prev) => ({
        ...prev,
        templates,
      }));
      showToast('✅ تم حفظ القوالب الرسمية بنجاح');
    },
    [activeId]
  );

  const handleSpendMomentGift = useCallback(
    (authorName: string, amountCoins: number): boolean => {
      if (coins < amountCoins) {
        showToast('الرصيد غير كافٍ لإرسال هدية 500 🪙');
        return false;
      }
      setCoins((prev) => prev - amountCoins);
      const nextWExp = wealthExp + amountCoins;
      setWealthExp(nextWExp);
      syncAndAdvanceMedals({}, nextWExp, charmExp);
      recordInviteFriendGiftSent(activeId, profile.name, amountCoins);
      playCoinSound(false);
      showToast(`🎁 أرسلت ${amountCoins.toLocaleString()} 🪙 إلى ${authorName}`);
      return true;
    },
    [activeId, coins, wealthExp, charmExp, profile.name]
  );

  const wealthProgress = useMemo(() => getLevelProgress(wealthExp, 'wealth'), [wealthExp]);
  const charmProgress = useMemo(() => getLevelProgress(charmExp, 'charm'), [charmExp]);
  const unreadCount = useMemo(
    () =>
      (systemMessagesStore.unreadCounts.notice ?? 0) +
      (systemMessagesStore.unreadCounts.reward_records ?? 0) +
      (systemMessagesStore.unreadCounts.official_assistant ?? 0) +
      (systemMessagesStore.unreadCounts.new_followers ?? 0) +
      (systemMessagesStore.unreadCounts.family_notice ?? 0),
    [systemMessagesStore.unreadCounts]
  );

  // Owner Recharge Agency Master Wallet (starts at 150Q, persisted in localStorage)
  const [ownerAgencyWallet, setOwnerAgencyWallet] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_owner_agency_wallet_v1');
      if (saved && /^\d+$/.test(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return OWNER_INITIAL_AGENCY_WALLET;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_owner_agency_wallet_v1', ownerAgencyWallet);
    } catch {
      // ignore storage errors
    }
  }, [ownerAgencyWallet]);

  // Special Official Account Wallet receiving 67% cuts from all Diamond -> Coin exchanges (visible ONLY to OFFICIEL)
  const [officialExchangeWallet, setOfficialExchangeWallet] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_official_exchange_wallet_v1');
      if (saved !== null) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed) && parsed >= 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return 0;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'smixe_official_exchange_wallet_v1',
        String(officialExchangeWallet)
      );
    } catch {
      // ignore storage errors
    }
  }, [officialExchangeWallet]);

  // Diamond Record & Coin Record ledgers (persisted per userId across account switches)
  const [walletDiamondRecords, setWalletDiamondRecords] = useState<DiamondRecordEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_diamond_records_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as DiamondRecordEntry[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'smixe_diamond_records_v1',
        JSON.stringify(walletDiamondRecords.slice(0, 400))
      );
    } catch {
      // ignore storage errors
    }
  }, [walletDiamondRecords]);

  const [walletCoinRecords, setWalletCoinRecords] = useState<CoinRecordEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_coin_records_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as CoinRecordEntry[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'smixe_coin_records_v1',
        JSON.stringify(walletCoinRecords.slice(0, 400))
      );
    } catch {
      // ignore storage errors
    }
  }, [walletCoinRecords]);

  // First Recharge monthly claims per user (resets automatically every new YYYY-MM month)
  const [firstRechargeClaims, setFirstRechargeClaims] = useState<
    Record<string, FirstRechargeClaimRecord>
  >(() => {
    try {
      const saved = window.localStorage.getItem('smixe_first_recharge_claims_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, FirstRechargeClaimRecord>;
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'smixe_first_recharge_claims_v1',
        JSON.stringify(firstRechargeClaims)
      );
    } catch {
      // ignore storage errors
    }
  }, [firstRechargeClaims]);

  // Weekly & Monthly Recharge Rewards ledger per user (auto-resets each ISO week / calendar month)
  const [rechargeRewardsStore, setRechargeRewardsStore] = useState<RechargeRewardsStore>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_recharge_rewards_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as RechargeRewardsStore;
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'smixe_recharge_rewards_v1',
        JSON.stringify(rechargeRewardsStore)
      );
    } catch {
      // ignore storage errors
    }
  }, [rechargeRewardsStore]);

  const activeRechargeLedger = useMemo(
    () => normalizeUserRechargeLedger(rechargeRewardsStore[activeId]),
    [rechargeRewardsStore, activeId]
  );

  const recordUserRechargeCoins = (userId: string, coinsAmount: number) => {
    if (!coinsAmount || coinsAmount <= 0) return;
    setRechargeRewardsStore((prev) => {
      const current = normalizeUserRechargeLedger(prev[userId]);
      return {
        ...prev,
        [userId]: {
          ...current,
          weeklyRechargeCoins: current.weeklyRechargeCoins + coinsAmount,
          monthlyRechargeCoins: current.monthlyRechargeCoins + coinsAmount,
        },
      };
    });
  };

  // Room Support State (persisted per room, UTC+5:30 weekly visitors/coins + partners)
  const [roomSupportOpen, setRoomSupportOpen] = useState(false);
  const [openRoomSettingsSignal, setOpenRoomSettingsSignal] = useState(0);
  const [roomSupportStore, setRoomSupportStore] = useState<RoomSupportStore>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_room_support_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as RoomSupportStore;
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_room_support_v1', JSON.stringify(roomSupportStore));
    } catch {
      // ignore storage errors
    }
  }, [roomSupportStore]);

  const recordRoomSupportVisit = useCallback((roomId: string, visitorId: string) => {
    const cleanRoomId = roomId.trim();
    const cleanVisitorId = visitorId.trim();
    if (!cleanRoomId || !cleanVisitorId) return;
    setRoomSupportStore((prev) => {
      const current = normalizeRoomSupportRoomState(cleanRoomId, prev[cleanRoomId]);
      if (current.thisWeek.visitorIds.includes(cleanVisitorId)) {
        if (prev[cleanRoomId] === current) return prev;
        return { ...prev, [cleanRoomId]: current };
      }
      return {
        ...prev,
        [cleanRoomId]: {
          ...current,
          thisWeek: {
            ...current.thisWeek,
            visitorIds: [...current.thisWeek.visitorIds, cleanVisitorId],
          },
        },
      };
    });
  }, []);

  const recordRoomSupportGift = useCallback((roomId: string, coinAmount: number) => {
    if (!roomId || coinAmount <= 0) return;
    setRoomSupportStore((prev) => {
      const current = normalizeRoomSupportRoomState(roomId, prev[roomId]);
      return {
        ...prev,
        [roomId]: {
          ...current,
          thisWeek: {
            ...current.thisWeek,
            roomCoins: current.thisWeek.roomCoins + coinAmount,
          },
        },
      };
    });
  }, []);

  const handleUpdateRoomSupportPartners = useCallback((roomId: string, partners: string[]) => {
    setRoomSupportStore((prev) => {
      const current = normalizeRoomSupportRoomState(roomId, prev[roomId]);
      return {
        ...prev,
        [roomId]: {
          ...current,
          partners,
        },
      };
    });
  }, []);

  // BD Partner Center state (linked friend recharges, weekly rewards, cash balance, records)
  const [bdState, setBdState] = useState<BdSystemState>(() => loadInitialBdState());

  useEffect(() => {
    try {
      window.localStorage.setItem(BD_STORAGE_KEY, JSON.stringify(bdState));
    } catch {
      // ignore storage errors
    }
  }, [bdState]);

  const handleBindBdInviteCode = useCallback(
    (
      rawInput: string
    ): { ok: boolean; message: string; bdOwnerId?: string } => {
      const targetOwnerId = extractBdOwnerIdFromInput(rawInput);
      if (!targetOwnerId) {
        return { ok: false, message: 'Please enter a valid BD invitation code or link.' };
      }
      if (targetOwnerId === activeId) {
        return { ok: false, message: 'You cannot link your own BD invitation code.' };
      }
      const ownerRec = managedUsers.find((u) => u.id === targetOwnerId);
      if (!ownerRec || (!ownerRec.roles.bd && !ownerRec.isOwner)) {
        return {
          ok: false,
          message: `BD Owner ID ${targetOwnerId} was not found or does not have BD role.`,
        };
      }
      if (bdState.friendToOwner[activeId]) {
        const existing = bdState.friendToOwner[activeId];
        return {
          ok: false,
          message: `Your account is already linked to BD Owner ID: ${existing}.`,
        };
      }

      const nowTs = formatRecordTimestamp();
      setBdState((prev) => {
        if (prev.friendToOwner[activeId]) return prev;
        const currentLedger =
          prev.ledgersByOwner[targetOwnerId] ?? createEmptyBdLedger(targetOwnerId);
        const alreadyInList = currentLedger.linkedFriends.some(
          (f) => f.friendId === activeId
        );
        return {
          friendToOwner: {
            ...prev.friendToOwner,
            [activeId]: targetOwnerId,
          },
          ledgersByOwner: {
            ...prev.ledgersByOwner,
            [targetOwnerId]: {
              ...currentLedger,
              linkedFriends: alreadyInList
                ? currentLedger.linkedFriends
                : [
                    {
                      friendId: activeId,
                      friendName: profile.name,
                      linkedAt: nowTs,
                      rechargedUsd: 0,
                    },
                    ...currentLedger.linkedFriends,
                  ],
            },
          },
        };
      });

      return {
        ok: true,
        bdOwnerId: targetOwnerId,
        message: `Account linked to BD Owner ID: ${targetOwnerId} ✓`,
      };
    },
    [activeId, bdState.friendToOwner, managedUsers, profile.name]
  );

  // Auto-link if user opened app with ?bd=CODE link
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const bdParam = params.get('bd');
      if (bdParam && !bdState.friendToOwner[activeId]) {
        const extracted = extractBdOwnerIdFromInput(bdParam);
        if (extracted && extracted !== activeId) {
          handleBindBdInviteCode(bdParam);
        }
      }
    } catch {
      // ignore URL parsing errors
    }
  }, [activeId, bdState.friendToOwner, handleBindBdInviteCode]);

  const recordBdFriendRecharge = useCallback(
    (friendId: string, friendName: string, usdAmount: number, label: string) => {
      if (!friendId || usdAmount <= 0) return;
      const nowTs = formatRecordTimestamp();
      const weekKey = getBdWeekCycleKey();

      setBdState((prev) => {
        // ONLY count recharges if this user is explicitly linked to a BD owner's link/code
        const bdOwnerId = prev.friendToOwner[friendId];
        if (!bdOwnerId || bdOwnerId === friendId) return prev;

        const baseLedger =
          prev.ledgersByOwner[bdOwnerId] ?? createEmptyBdLedger(bdOwnerId);
        const resetForWeek = baseLedger.weekCycleKey !== weekKey;
        const activeLedger = resetForWeek
          ? {
              ...baseLedger,
              friendsRechargeUsd: 0,
              claimedLevels: [],
              weekCycleKey: weekKey,
              linkedFriends: baseLedger.linkedFriends.map((f) => ({
                ...f,
                rechargedUsd: 0,
              })),
            }
          : baseLedger;

        const nextFriendsRechargeUsd = Number(
          (activeLedger.friendsRechargeUsd + usdAmount).toFixed(2)
        );
        const updatedFriends = activeLedger.linkedFriends.map((f) =>
          f.friendId === friendId
            ? { ...f, rechargedUsd: Number((f.rechargedUsd + usdAmount).toFixed(2)) }
            : f
        );

        const newRecords: BdRecordEntry[] = [
          {
            id: `bdrec-fr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            bdOwnerId,
            type: 'friend_recharge',
            title: `Friend Recharge (${friendName} · ${label})`,
            amountUsd: usdAmount,
            friendId,
            friendName,
            timestamp: nowTs,
          },
          ...activeLedger.records,
        ];

        // Rule 3: Rewards automatically distributed based on task progress
        let nextCashBalance = activeLedger.cashBalanceUsd;
        let nextTotalRewards = activeLedger.totalRewardsUsd;
        const nextClaimed = [...activeLedger.claimedLevels];

        for (const lvl of BD_LEVELS) {
          if (
            nextFriendsRechargeUsd >= lvl.targetRechargeUsd &&
            !nextClaimed.includes(lvl.level)
          ) {
            nextClaimed.push(lvl.level);
            nextCashBalance = Number((nextCashBalance + lvl.cashUsd).toFixed(2));
            nextTotalRewards = Number((nextTotalRewards + lvl.cashUsd).toFixed(2));
            newRecords.unshift({
              id: `bdrec-lvl-${lvl.level}-${Date.now()}`,
              bdOwnerId,
              type: 'reward',
              title: `BD ${lvl.code} Reward Auto-Distributed`,
              amountUsd: lvl.cashUsd,
              timestamp: nowTs,
            });
          }
        }

        return {
          ...prev,
          ledgersByOwner: {
            ...prev.ledgersByOwner,
            [bdOwnerId]: {
              ...activeLedger,
              friendsRechargeUsd: nextFriendsRechargeUsd,
              cashBalanceUsd: nextCashBalance,
              totalRewardsUsd: nextTotalRewards,
              claimedLevels: nextClaimed,
              linkedFriends: updatedFriends,
              records: newRecords.slice(0, 80),
            },
          },
        };
      });
    },
    []
  );

  // Invite Friends Sharing Policy state (450M invite, 750M on >1.5B recharge, 5% gift commission)
  const [inviteState, setInviteState] = useState<InviteSystemState>(() =>
    loadInitialInviteState()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(INVITE_STORAGE_KEY, JSON.stringify(inviteState));
    } catch {
      // ignore storage errors
    }
  }, [inviteState]);

  useEffect(() => {
    const existingMs = inviteState.accountCreatedAtMs[activeId];
    if (existingMs) {
      try {
        window.localStorage.setItem('createdAt', new Date(existingMs).toISOString());
      } catch {
        // ignore storage errors
      }
      return;
    }
    const nowMs = Date.now();
    try {
      window.localStorage.setItem('createdAt', new Date(nowMs).toISOString());
    } catch {
      // ignore storage errors
    }
    setInviteState((prev) => {
      if (prev.accountCreatedAtMs[activeId]) return prev;
      return {
        ...prev,
        accountCreatedAtMs: {
          ...prev.accountCreatedAtMs,
          [activeId]: nowMs,
        },
      };
    });
  }, [activeId, inviteState.accountCreatedAtMs]);

  const handleBindInviteCode = useCallback(
    (rawInput: string): { ok: boolean; message: string } => {
      const targetInviterId = extractInviterIdFromInput(rawInput);
      if (!targetInviterId) {
        return { ok: false, message: 'Please enter a valid invitation code or link.' };
      }
      if (targetInviterId === activeId) {
        return { ok: false, message: 'You cannot use your own invitation link or code.' };
      }
      const inviterExists = managedUsers.some((u) => u.id === targetInviterId);
      if (!inviterExists) {
        return {
          ok: false,
          message: `Inviter ID ${targetInviterId} was not found.`,
        };
      }
      if (inviteState.friendToInviter[activeId]) {
        return {
          ok: false,
          message: 'Binding unsuccessful: already invited by someone else.',
        };
      }

      const createdAtMs = inviteState.accountCreatedAtMs[activeId] ?? Date.now();
      if (Date.now() - createdAtMs > INVITE_REGISTRATION_WINDOW_MS) {
        return {
          ok: false,
          message: 'Binding unsuccessful: registration time exceeds 72 hours.',
        };
      }

      const nowMs = Date.now();
      const nowTs = formatRecordTimestamp();
      setInviteState((prev) => {
        if (prev.friendToInviter[activeId]) return prev;
        const ledger =
          prev.ledgersByInviter[targetInviterId] ??
          createEmptyInviterLedger(targetInviterId);
        if (ledger.invitedFriends.some((f) => f.friendId === activeId)) {
          return prev;
        }
        const newFriend = {
          friendId: activeId,
          friendName: profile.name,
          linkedAt: nowTs,
          linkedAtMs: nowMs,
          signupBonusAwarded: true,
          rechargedCoins: 0,
          rechargeBonusAwarded: false,
          giftsSentCoins: 0,
          hasSentGifts: false,
          rewardCoins: INVITE_SIGNUP_REWARD_COINS,
        };
        return {
          ...prev,
          friendToInviter: {
            ...prev.friendToInviter,
            [activeId]: targetInviterId,
          },
          ledgersByInviter: {
            ...prev.ledgersByInviter,
            [targetInviterId]: {
              ...ledger,
              totalRewardsCoins: ledger.totalRewardsCoins + INVITE_SIGNUP_REWARD_COINS,
              claimableCoins: ledger.claimableCoins + INVITE_SIGNUP_REWARD_COINS,
              invitedFriends: [newFriend, ...ledger.invitedFriends],
            },
          },
        };
      });

      return {
        ok: true,
        message: `Invite linked to ID ${targetInviterId}! Inviter earned +450,000,000 Coins ✓`,
      };
    },
    [
      activeId,
      inviteState.accountCreatedAtMs,
      inviteState.friendToInviter,
      managedUsers,
      profile.name,
    ]
  );

  // Auto-link if user opened app with ?invite=CODE link
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const inviteParam = params.get('invite');
      if (inviteParam && !inviteState.friendToInviter[activeId]) {
        const extracted = extractInviterIdFromInput(inviteParam);
        if (extracted && extracted !== activeId) {
          handleBindInviteCode(inviteParam);
        }
      }
    } catch {
      // ignore URL parsing errors
    }
  }, [activeId, inviteState.friendToInviter, handleBindInviteCode]);

  const recordInviteFriendRecharge = useCallback(
    (friendId: string, friendName: string, rechargedCoins: number) => {
      if (!friendId || rechargedCoins <= 0) return;
      setInviteState((prev) => {
        const inviterId = prev.friendToInviter[friendId];
        if (!inviterId || inviterId === friendId) return prev;
        const ledger =
          prev.ledgersByInviter[inviterId] ?? createEmptyInviterLedger(inviterId);
        let addedBonus = 0;
        const updatedFriends = ledger.invitedFriends.map((f) => {
          if (f.friendId !== friendId) return f;
          const nextRecharged = f.rechargedCoins + rechargedCoins;
          const shouldGrantBonus =
            !f.rechargeBonusAwarded && nextRecharged >= INVITE_RECHARGE_THRESHOLD_COINS;
          if (shouldGrantBonus) {
            addedBonus = INVITE_RECHARGE_BONUS_COINS;
          }
          return {
            ...f,
            friendName: friendName || f.friendName,
            rechargedCoins: nextRecharged,
            rechargeBonusAwarded: f.rechargeBonusAwarded || shouldGrantBonus,
            rewardCoins: f.rewardCoins + (shouldGrantBonus ? INVITE_RECHARGE_BONUS_COINS : 0),
          };
        });
        return {
          ...prev,
          ledgersByInviter: {
            ...prev.ledgersByInviter,
            [inviterId]: {
              ...ledger,
              totalRewardsCoins: ledger.totalRewardsCoins + addedBonus,
              claimableCoins: ledger.claimableCoins + addedBonus,
              invitedFriends: updatedFriends,
            },
          },
        };
      });
    },
    []
  );

  const recordInviteFriendGiftSent = useCallback(
    (senderId: string, senderName: string, giftCoins: number) => {
      if (!senderId || giftCoins <= 0) return;
      const commission = Math.round(giftCoins * INVITE_GIFT_COMMISSION_RATE);
      setInviteState((prev) => {
        const inviterId = prev.friendToInviter[senderId];
        if (!inviterId || inviterId === senderId) return prev;
        const ledger =
          prev.ledgersByInviter[inviterId] ?? createEmptyInviterLedger(inviterId);
        const updatedFriends = ledger.invitedFriends.map((f) =>
          f.friendId === senderId
            ? {
                ...f,
                friendName: senderName || f.friendName,
                giftsSentCoins: f.giftsSentCoins + giftCoins,
                hasSentGifts: true,
                rewardCoins: f.rewardCoins + commission,
              }
            : f
        );
        return {
          ...prev,
          ledgersByInviter: {
            ...prev.ledgersByInviter,
            [inviterId]: {
              ...ledger,
              totalRewardsCoins: ledger.totalRewardsCoins + commission,
              claimableCoins: ledger.claimableCoins + commission,
              invitedFriends: updatedFriends,
            },
          },
        };
      });
    },
    []
  );

  const handleClaimInviteRewards = useCallback((): { ok: boolean; message: string } => {
    const ledger = inviteState.ledgersByInviter[activeId];
    if (!ledger || ledger.claimableCoins <= 0) {
      return { ok: false, message: 'No claimable invitation rewards yet.' };
    }
    const claimAmount = ledger.claimableCoins;
    const nowTs = formatRecordTimestamp();

    setInviteState((prev) => {
      const current = prev.ledgersByInviter[activeId];
      if (!current || current.claimableCoins <= 0) return prev;
      return {
        ...prev,
        ledgersByInviter: {
          ...prev.ledgersByInviter,
          [activeId]: {
            ...current,
            claimableCoins: 0,
            claimedTotalCoins: current.claimedTotalCoins + claimAmount,
          },
        },
      };
    });

    const nextWExp = wealthExp + claimAmount;
    setCoins((prev) => prev + claimAmount);
    setWealthExp(nextWExp);
    setWalletCoinRecords((prev) => [
      {
        id: `crec-inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        orderId: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
        method: 'Invite Friends Reward',
        coins: claimAmount,
        priceText: 'Invitation',
        time: nowTs,
      },
      ...prev,
    ]);
    appendRewardRecord({
      title: 'Invite Friends Reward',
      amountCoins: claimAmount,
      unitLabel: 'coins',
      source: 'Invite Friends',
    });
    syncAndAdvanceMedals({}, nextWExp, charmExp);
    playWinSound(false, true);

    return {
      ok: true,
      message: `Claimed +${claimAmount.toLocaleString()} Coins from Invite Friends!`,
    };
  }, [activeId, charmExp, inviteState.ledgersByInviter, wealthExp]);

  useEffect(() => {
    const settleCompletedWeeks = () => {
      const nowMs = Date.now();
      const { currentWeekKey } = getUtc530WeekInfo(nowMs);
      setRoomSupportStore((prev) => {
        let changed = false;
        const nextStore: RoomSupportStore = {};
        const maxRewardByUser: Record<string, number> = {};

        Object.entries(prev).forEach(([roomId, rawState]) => {
          const normalized = normalizeRoomSupportRoomState(roomId, rawState, nowMs);
          if (normalized !== rawState) changed = true;

          if (!normalized.lastWeek.settled && normalized.lastWeek.weekKey < currentWeekKey) {
            changed = true;
            const lvl = getReachedRoomSupportLevel(
              normalized.lastWeek.visitorIds.length,
              normalized.lastWeek.roomCoins
            );
            if (lvl) {
              maxRewardByUser[roomId] = Math.max(maxRewardByUser[roomId] ?? 0, lvl.ownerCoins);
              normalized.partners.slice(0, lvl.noOfPartners).forEach((partnerId) => {
                maxRewardByUser[partnerId] = Math.max(
                  maxRewardByUser[partnerId] ?? 0,
                  lvl.partnerCoins
                );
              });
            }
            nextStore[roomId] = {
              ...normalized,
              lastWeek: { ...normalized.lastWeek, settled: true },
            };
          } else {
            nextStore[roomId] = normalized;
          }
        });

        if (!changed) return prev;

        const rewardEntries = Object.entries(maxRewardByUser).filter(([, amt]) => amt > 0);
        if (rewardEntries.length > 0) {
          queueMicrotask(() => {
            setUserMainBalances((balPrev) => {
              const updated = { ...balPrev };
              rewardEntries.forEach(([uid, amt]) => {
                updated[uid] = (updated[uid] ?? 0) + amt;
              });
              return updated;
            });
            const myReward = maxRewardByUser[activeId];
            if (myReward && myReward > 0) {
              setCoins((c) => c + myReward);
              showToast(`🏆 Room Support Weekly Reward: +${myReward.toLocaleString()} Coins!`);
            }
          });
        }
        return nextStore;
      });
    };

    settleCompletedWeeks();
    const timer = window.setInterval(settleCompletedWeeks, 30_000);
    return () => window.clearInterval(timer);
  }, [activeId]);

  const getCurrentMonthKey = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  const activeUserFirstRechargeThisMonth = useMemo(() => {
    const claim = firstRechargeClaims[activeId];
    if (!claim) return null;
    return claim.monthKey === getCurrentMonthKey() ? claim : null;
  }, [firstRechargeClaims, activeId]);

  // Auto-expire 5-day First Recharge VIP if its 5-day timestamp has elapsed
  useEffect(() => {
    const claim = firstRechargeClaims[activeId];
    const userRec = managedUsers.find((u) => u.id === activeId);
    if (
      claim &&
      userRec?.vipType === 'vip' &&
      userRec.vipDays === 5 &&
      userRec.vipTier === claim.vipLevel &&
      Date.now() > claim.vipExpiresAtMs
    ) {
      setManagedUsers((prev) =>
        prev.map((u) =>
          u.id === activeId
            ? { ...u, vipType: 'none', vipTier: 0, vipDays: 0, vipExpiresAt: null }
            : u
        )
      );
      setProfile((prev) => ({
        ...prev,
        activeVipTier: 0,
        equippedVipFrameTier: 0,
      }));
    }
  }, [activeId, firstRechargeClaims, managedUsers]);

  // Daily Sign-in Calendar (7-day weekly streak per user + once-per-day auto-popup)
  const [dailySignInByUser, setDailySignInByUser] = useState<
    Record<string, DailySignInUserState>
  >(() => {
    try {
      const saved = window.localStorage.getItem('smixe_daily_signin_v2');
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, DailySignInUserState>;
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });
  const [dailySignInOpen, setDailySignInOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_daily_signin_v2', JSON.stringify(dailySignInByUser));
    } catch {
      // ignore storage errors
    }
  }, [dailySignInByUser]);

  const todaySignInDateKey = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  }, []);

  const activeUserSignInState: DailySignInUserState = dailySignInByUser[activeId] ?? {
    streak: 0,
    lastSignInDate: null,
    lastAutoPopupDate: null,
  };
  const hasSignedInToday = activeUserSignInState.lastSignInDate === todaySignInDateKey;
  const effectiveSignInStreak =
    !hasSignedInToday && activeUserSignInState.streak >= 7
      ? 0
      : Math.min(7, Math.max(0, activeUserSignInState.streak));

  // Auto-open Daily Sign-in Calendar ONCE per new day if user hasn't signed in today
  useEffect(() => {
    if (showSplash || showLoginGate) return;
    const state = dailySignInByUser[activeId];
    const signedToday = state?.lastSignInDate === todaySignInDateKey;
    const autoShownToday = state?.lastAutoPopupDate === todaySignInDateKey;
    if (!signedToday && !autoShownToday) {
      setDailySignInOpen(true);
      setDailySignInByUser((prev) => ({
        ...prev,
        [activeId]: {
          streak:
            prev[activeId]?.lastSignInDate !== todaySignInDateKey &&
            (prev[activeId]?.streak ?? 0) >= 7
              ? 0
              : prev[activeId]?.streak ?? 0,
          lastSignInDate: prev[activeId]?.lastSignInDate ?? null,
          lastAutoPopupDate: todaySignInDateKey,
          frameExpiresAtMs: prev[activeId]?.frameExpiresAtMs ?? null,
          entranceExpiresAtMs: prev[activeId]?.entranceExpiresAtMs ?? null,
          vip1ExpiresAtMs: prev[activeId]?.vip1ExpiresAtMs ?? null,
        },
      }));
    }
  }, [showSplash, showLoginGate, activeId, dailySignInByUser, todaySignInDateKey]);

  // Auto-expire 3-day Frame / Entrance / VIP 1 rewards from Daily Sign-in
  useEffect(() => {
    const state = dailySignInByUser[activeId];
    if (!state) return;
    const now = Date.now();
    let changed = false;
    const nextState: DailySignInUserState = { ...state };

    if (state.frameExpiresAtMs && now > state.frameExpiresAtMs) {
      changed = true;
      nextState.frameExpiresAtMs = null;
      setBackpackItems((prev) =>
        prev.map((it) =>
          it.id === 'signin-day5-frame'
            ? { ...it, expired: true, durationLabel: 'Expired' }
            : it
        )
      );
      setProfile((prev) =>
        prev.equippedBackpackFrameId === 'signin-day5-frame'
          ? { ...prev, equippedBackpackFrameId: undefined }
          : prev
      );
    }

    if (state.entranceExpiresAtMs && now > state.entranceExpiresAtMs) {
      changed = true;
      nextState.entranceExpiresAtMs = null;
      setBackpackItems((prev) =>
        prev.map((it) =>
          it.id === 'signin-day6-entrance'
            ? { ...it, expired: true, durationLabel: 'Expired' }
            : it
        )
      );
      setProfile((prev) =>
        prev.equippedEntranceId === 'signin-day6-entrance'
          ? { ...prev, equippedEntranceId: undefined }
          : prev
      );
    }

    if (state.vip1ExpiresAtMs && now > state.vip1ExpiresAtMs) {
      changed = true;
      nextState.vip1ExpiresAtMs = null;
      const userRec = managedUsers.find((u) => u.id === activeId);
      if (userRec?.vipType === 'vip' && userRec.vipTier === 1 && userRec.vipDays === 3) {
        setManagedUsers((prev) =>
          prev.map((u) =>
            u.id === activeId
              ? { ...u, vipType: 'none', vipTier: 0, vipDays: 0, vipExpiresAt: null }
              : u
          )
        );
        setProfile((prev) =>
          (prev.activeVipTier ?? 0) === 1
            ? { ...prev, activeVipTier: 0, equippedVipFrameTier: 0 }
            : prev
        );
      }
    }

    if (changed) {
      setDailySignInByUser((prev) => ({ ...prev, [activeId]: nextState }));
    }
  }, [activeId, dailySignInByUser, managedUsers]);

  useEffect(() => {
    setUserMainBalances((prev) => {
      if (prev[activeId] === coins) return prev;
      const next = { ...prev, [activeId]: coins };
      try {
        window.localStorage.setItem('smixe_user_main_balances_v1', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, [activeId, coins]);

  useEffect(() => {
    setUserDiamondBalances((prev) => {
      if (prev[activeId] === diamonds) return prev;
      const next = { ...prev, [activeId]: diamonds };
      try {
        window.localStorage.setItem('smixe_user_diamond_balances_v1', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, [activeId, diamonds]);

  // Persist active user's Support Level (wealthExp), Receiving Level (charmExp), and Jewelry Wallet (diamonds) in per-user DB
  useEffect(() => {
    const nextSupportLvl = getLevelProgress(wealthExp, 'wealth').level;
    const nextReceivingLvl = getLevelProgress(charmExp, 'charm').level;
    setManagedUsers((prev) => {
      let changed = false;
      const next = prev.map((u) => {
        if (u.id !== activeId) return u;
        if (
          u.supportExp === wealthExp &&
          u.supportLevel === nextSupportLvl &&
          u.receivingExp === charmExp &&
          u.receivingLevel === nextReceivingLvl &&
          u.diamonds === diamonds
        ) {
          return u;
        }
        changed = true;
        return {
          ...u,
          supportExp: wealthExp,
          supportLevel: nextSupportLvl,
          receivingExp: charmExp,
          receivingLevel: nextReceivingLvl,
          diamonds,
        };
      });
      return changed ? next : prev;
    });
  }, [activeId, wealthExp, charmExp, diamonds]);

  // History of Recharge Agent -> User transfers
  const [agencySendHistory, setAgencySendHistory] = useState<AgencySendHistoryItem[]>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_agency_send_history_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as AgencySendHistoryItem[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'smixe_agency_send_history_v1',
        JSON.stringify(agencySendHistory)
      );
    } catch {
      // ignore storage errors
    }
  }, [agencySendHistory]);

  // Unified USDT Recharge Agency Orders (First Activation + Re-Recharge — ALL require Admin/Official approval)
  const [agencyOrders, setAgencyOrders] = useState<RechargeAgencyOrder[]>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_agency_orders_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as RechargeAgencyOrder[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_agency_orders_v1', JSON.stringify(agencyOrders.slice(0, 200)));
    } catch {
      // ignore storage errors
    }
  }, [agencyOrders]);

  // Device Ban registry (enforced for Fake TXID penalties)
  const [bannedDeviceIds, setBannedDeviceIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_banned_devices_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (Array.isArray(parsed)) {
          return parsed.filter((d): d is string => typeof d === 'string' && d.trim().length > 0);
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_banned_devices_v1', JSON.stringify(bannedDeviceIds));
    } catch {
      // ignore storage errors
    }
  }, [bannedDeviceIds]);

  const activeUserRecord = useMemo(
    () => managedUsers.find((u) => u.id === activeId),
    [managedUsers, activeId]
  );

  const isDeviceBanned = useMemo(
    () => bannedDeviceIds.includes(deviceId),
    [bannedDeviceIds, deviceId]
  );

  const isActiveWalletFrozen = Boolean(activeUserRecord?.walletFrozen);
  const isActiveAccountBanned = Boolean(activeUserRecord?.isBanned);

  // Sync Official Role Frames & Entrances (OFFICIAL OWNER, SUPER ADMIN, ADMIN, BD-ADMIN) in Backpack and myBag
  useEffect(() => {
    const isCurrentOwner = Boolean(activeUserRecord?.isOwner || activeId === OWNER_ACCOUNT_ID);
    const gifted = giftedRoleItemsByUser[activeId] ?? { frames: [], entrances: [] };
    const mergedRoles = {
      bd: Boolean(activeUserRecord?.roles.bd || gifted.frames.includes('bd')),
      admin: Boolean(activeUserRecord?.roles.admin || gifted.frames.includes('admin')),
      superAdmin: Boolean(
        activeUserRecord?.roles.superAdmin || gifted.frames.includes('superAdmin')
      ),
    };
    const roleFrameItems = buildRoleFrameBackpackItems(mergedRoles, isCurrentOwner);
    const roleCarItems = buildRoleCarBackpackItems(mergedRoles, isCurrentOwner);
    const baseEntranceItems = buildRoleEntranceBackpackItems(mergedRoles, isCurrentOwner);
    const entranceIdSet = new Set(baseEntranceItems.map((it) => it.id));
    const giftedEntranceItems: BackpackItem[] = [];
    for (const key of gifted.entrances) {
      const cfg = ROLE_ENTRANCE_BACKPACK_CONFIGS[key];
      if (!cfg || entranceIdSet.has(cfg.backpackId)) continue;
      entranceIdSet.add(cfg.backpackId);
      giftedEntranceItems.push({
        id: cfg.backpackId,
        category: 'entrance',
        name: cfg.name,
        subtitle: cfg.subtitle,
        durationLabel: 'Official Role',
        owned: true,
        priceCoins: 0,
        videoUrl: cfg.videoUrl,
        visualVariant: cfg.visualVariant,
        accentFrom: cfg.accentFrom,
        accentTo: cfg.accentTo,
        glowColor: cfg.glowColor,
      });
    }
    const roleEntranceItems = [...baseEntranceItems, ...giftedEntranceItems];
    const allowedFrameIds = new Set(roleFrameItems.map((it) => it.id));
    const allowedEntranceIds = new Set(roleEntranceItems.map((it) => it.id));
    const allowedCarIds = new Set(roleCarItems.map((it) => it.id));
    const highestFrameCfg = getHighestRoleFrameConfig(mergedRoles);
    const highestEntranceId =
      getHighestRoleEntranceId(mergedRoles, isCurrentOwner) ?? roleEntranceItems[0]?.id ?? null;

    const activeVipItems =
      (profile.activeVipTier ?? 0) > 0
        ? buildVipBackpackItems(getVipTierConfig(profile.activeVipTier!))
        : [];
    const activeSvipItems =
      (profile.activeSvipTier ?? 0) > 0
        ? buildSvipBackpackItems(getSvipTierConfig(profile.activeSvipTier!))
        : [];

    setBackpackItems((prev) => [
      ...roleFrameItems,
      ...roleCarItems,
      ...roleEntranceItems,
      ...activeVipItems,
      ...activeSvipItems,
      ...prev.filter(
        (it) =>
          !ALL_ROLE_FRAME_IDS.includes(it.id) &&
          !ALL_ROLE_ENTRANCE_IDS.includes(it.id) &&
          !ALL_ROLE_CAR_IDS.includes(it.id) &&
          !(activeVipItems.length > 0 && it.id.startsWith('vip-pack-')) &&
          !(activeSvipItems.length > 0 && it.id.startsWith('svip-pack-')) &&
          !REMOVED_LEGACY_CAR_IDS.includes(it.id)
      ),
    ]);

    try {
      const myBagEntries = [
        ...roleFrameItems.map((it) => ({
          type: 'frame',
          id: it.id,
          name: it.name,
          equipped: it.id === profile.equippedBackpackFrameId,
        })),
        ...roleEntranceItems.map((it) => ({
          type: 'entrance',
          id: it.id,
          name: it.name,
          equipped: it.id === profile.equippedEntranceId,
        })),
      ];
      window.localStorage.setItem('myBag', JSON.stringify(myBagEntries));
      const roleLabel = isCurrentOwner
        ? 'OFFICIAL OWNER'
        : activeUserRecord?.roles.superAdmin
          ? 'Super Admin'
          : activeUserRecord?.roles.admin
            ? 'Admin'
            : activeUserRecord?.roles.bd
              ? 'BD'
              : 'User';
      window.localStorage.setItem('userId', activeId);
      window.localStorage.setItem('role', roleLabel);
      window.localStorage.setItem(
        'country',
        activeUserRecord?.countryFlag ?? profile.countryFlag ?? '🇲🇦'
      );
      const canStealth = isCurrentOwner || Boolean(activeUserRecord?.roles.superAdmin);
      window.localStorage.setItem(
        'invisible',
        canStealth && profile.svipStealthMode ? 'true' : 'false'
      );
    } catch {
      // ignore storage errors
    }

    setProfile((prev) => {
      // Only clear role items if the user LOST that role. NEVER force-equip removed items!
      let nextFrameId = prev.equippedBackpackFrameId;
      if (nextFrameId && ALL_ROLE_FRAME_IDS.includes(nextFrameId) && !allowedFrameIds.has(nextFrameId)) {
        nextFrameId = undefined;
      }

      let nextEntranceId = prev.equippedEntranceId;
      if (nextEntranceId && ALL_ROLE_ENTRANCE_IDS.includes(nextEntranceId) && !allowedEntranceIds.has(nextEntranceId)) {
        nextEntranceId = undefined;
      }

      let nextCarId = prev.equippedCarId;
      if (nextCarId && REMOVED_LEGACY_CAR_IDS.includes(nextCarId)) {
        nextCarId = undefined;
      } else if (nextCarId && ALL_ROLE_CAR_IDS.includes(nextCarId) && !allowedCarIds.has(nextCarId)) {
        nextCarId = undefined;
      }

      void highestFrameCfg;
      void highestEntranceId;

      if (
        nextFrameId === prev.equippedBackpackFrameId &&
        nextEntranceId === prev.equippedEntranceId &&
        nextCarId === prev.equippedCarId
      ) {
        return prev;
      }
      return {
        ...prev,
        equippedBackpackFrameId: nextFrameId,
        equippedEntranceId: nextEntranceId,
        equippedCarId: nextCarId,
      };
    });
  }, [
    activeId,
    activeUserRecord?.isOwner,
    activeUserRecord?.roles.bd,
    activeUserRecord?.roles.admin,
    activeUserRecord?.roles.superAdmin,
    profile.activeVipTier,
    profile.activeSvipTier,
    giftedRoleItemsByUser,
  ]);

  // Sync Agent Frame item in Backpack and agency status flags whenever active user's Recharge Agency status changes
  useEffect(() => {
    const isActiveAgency = Boolean(
      activeUserRecord?.roles.rechargeAgency &&
        !activeUserRecord?.isBanned &&
        !activeUserRecord?.walletFrozen
    );
    try {
      window.localStorage.setItem('isRechargeAgency', String(isActiveAgency));
      window.localStorage.setItem('agencyActivated', String(isActiveAgency));
    } catch {
      // ignore storage errors
    }

    const expMs = activeUserRecord?.agentFrameExpiresAtMs ?? null;
    const hasActiveAgentFrame = Boolean(expMs && expMs > Date.now() && isActiveAgency);

    if (hasActiveAgentFrame && expMs) {
      const daysLeft = Math.max(1, Math.ceil((expMs - Date.now()) / (24 * 60 * 60 * 1000)));
      const agentItem = buildAgentFrameBackpackItem(daysLeft);
      setBackpackItems((prev) => [
        agentItem,
        ...prev.filter((it) => it.id !== AGENT_FRAME_BACKPACK_ID),
      ]);
      setProfile((prev) =>
        !prev.equippedBackpackFrameId
          ? { ...prev, equippedBackpackFrameId: AGENT_FRAME_BACKPACK_ID }
          : prev
      );
    } else {
      setBackpackItems((prev) => {
        if (!prev.some((it) => it.id === AGENT_FRAME_BACKPACK_ID)) return prev;
        return prev.filter((it) => it.id !== AGENT_FRAME_BACKPACK_ID);
      });
      setProfile((prev) =>
        prev.equippedBackpackFrameId === AGENT_FRAME_BACKPACK_ID
          ? { ...prev, equippedBackpackFrameId: undefined }
          : prev
      );
    }
  }, [
    activeId,
    activeUserRecord?.agentFrameExpiresAtMs,
    activeUserRecord?.roles.rechargeAgency,
    activeUserRecord?.isBanned,
    activeUserRecord?.walletFrozen,
  ]);

  const isOwner = useMemo(
    () =>
      activeId === OWNER_ACCOUNT_ID ||
      Boolean(managedUsers.find((u) => u.id === activeId)?.isOwner),
    [activeId, managedUsers]
  );

  const officialAccountId = useMemo(() => {
    const found = managedUsers.find(
      (u) => u.isOwner || u.name.trim().toUpperCase() === 'OFFICIEL'
    );
    return found?.id ?? OWNER_ACCOUNT_ID;
  }, [managedUsers]);

  const isOfficialViewer = useMemo(
    () =>
      isOwner ||
      activeId === OWNER_ACCOUNT_ID ||
      profile.name.trim().toUpperCase() === 'OFFICIEL',
    [isOwner, activeId, profile.name]
  );

  // Home Carousel Banners (Permanent: Room Support, First Recharge Pack, CP RANKING + Official Temporary Announcements)
  const [homeBanners, setHomeBanners] = useState<HomeBannerRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_home_banners_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as HomeBannerRecord[];
        return normalizeHomeBanners(parsed);
      }
    } catch {
      // ignore storage errors
    }
    return normalizeHomeBanners(null);
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_home_banners_v1', JSON.stringify(homeBanners));
    } catch {
      // ignore storage quota errors
    }
  }, [homeBanners]);

  const [pendingMeSubPage, setPendingMeSubPage] = useState<MeSubPageId | null>(null);
  const handleClearPendingMeSubPage = useCallback(() => {
    setPendingMeSubPage(null);
  }, []);

  const formatRecordTimestamp = () => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
  };

  const [userCreatedRooms, setUserCreatedRooms] = useState<RoomListing[]>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_user_created_rooms_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as RoomListing[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'smixe_user_created_rooms_v1',
        JSON.stringify(userCreatedRooms)
      );
    } catch {
      // ignore storage errors
    }
  }, [userCreatedRooms]);

  const [roomOverrides, setRoomOverrides] = useState<Record<string, Partial<RoomListing>>>(() => {
    try {
      const saved = window.localStorage.getItem('smixe_room_overrides_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, Partial<RoomListing>>;
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('smixe_room_overrides_v1', JSON.stringify(roomOverrides));
    } catch {
      // ignore storage errors
    }
  }, [roomOverrides]);

  const dynamicRooms = useMemo<RoomListing[]>(() => {
    const baseIds = new Set(ROOM_LISTINGS.map((r) => r.id));
    const mergedRooms = [
      ...ROOM_LISTINGS,
      ...userCreatedRooms.filter((r) => !baseIds.has(r.id)),
    ];
    return mergedRooms.map((room) => {
      const ownerRecord = managedUsers.find((u) => u.roomId === room.id);
      const override = roomOverrides[room.id];
      return {
        ...room,
        ...(ownerRecord
          ? { name: ownerRecord.roomName, host: ownerRecord.name }
          : {}),
        ...(override ?? {}),
        isPinned: ownerRecord?.isRoomPinned ?? override?.isPinned ?? Boolean(room.isPinned),
      };
    });
  }, [managedUsers, userCreatedRooms, roomOverrides]);

  const handleUpdateRoomInfo = (
    roomId: string,
    updates: Partial<
      Pick<
        RoomListing,
        'name' | 'coverImage' | 'country' | 'flag' | 'tag' | 'isPrivate' | 'privatePassword' | 'announcement'
      >
    >
  ) => {
    setRoomOverrides((prev) => ({
      ...prev,
      [roomId]: {
        ...(prev[roomId] ?? {}),
        ...updates,
      },
    }));
    setUserCreatedRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, ...updates } : r))
    );
    if (updates.name) {
      setManagedUsers((prev) =>
        prev.map((u) => (u.roomId === roomId ? { ...u, roomName: updates.name! } : u))
      );
    }
  };

  const handleCreateUserRoom = ({
    roomName,
    country,
    tag,
  }: {
    roomName: string;
    country: 'Morocco' | 'Saudi' | 'Egypt';
    tag: string;
  }): RoomListing => {
    const cleanName = roomName.trim() || `${profile.name}'s Room`;
    const cleanTag = tag.trim() || 'Party';
    const flagMap: Record<'Morocco' | 'Saudi' | 'Egypt', string> = {
      Morocco: '🇲🇦',
      Saudi: '🇸🇦',
      Egypt: '🇪🇬',
    };
    const newRoom: RoomListing = {
      id: activeId,
      name: cleanName,
      host: profile.name,
      flag: flagMap[country],
      country,
      members: 0,
      fireCount: '1.0K',
      isLive: true,
      category: 'Mine',
      tag: cleanTag,
      coverImage: '/src/assets/images/palace_room_bg_1796559229360.jpg',
    };

    setUserCreatedRooms((prev) => {
      const filtered = prev.filter((r) => r.id !== activeId);
      return [newRoom, ...filtered];
    });

    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === activeId);
      if (exists) {
        return prev.map((u) =>
          u.id === activeId
            ? { ...u, roomId: activeId, roomName: cleanName, name: profile.name }
            : u
        );
      }
      return [
        ...prev,
        {
          ...createDefaultManagedUser(activeId),
          name: profile.name,
          roomId: activeId,
          roomName: cleanName,
        },
      ];
    });

    showToast(`🏠 Room "${cleanName}" (ID: ${activeId}) created!`);
    return newRoom;
  };

  const bannedRoomIds = useMemo(
    () => managedUsers.filter((u) => u.isRoomBanned).map((u) => u.roomId),
    [managedUsers]
  );

  const showToast = (msg: string) => {
    const isSvipGrant = msg.includes('تم منح') && (msg.includes('SVIP') || msg.includes('VIP'));
    const isNewAcc = msg.includes('New account created');
    if (isSvipGrant || isNewAcc) {
      pushPrivateSystemMessage(
        isSvipGrant ? 'VIP / SVIP Notice' : 'Welcome to MYAW CHAT',
        msg
      );
      return;
    }
    setToastMessage(msg);
  };

  const GAME_BANNER_MIN_COINS = 500_000_000_000; // 500B

  const formatBannerBillions = (amountCoins: number): string => {
    const b = amountCoins / 1_000_000_000;
    return Number.isInteger(b) ? String(b) : b.toFixed(1).replace(/\.0$/, '');
  };

  const triggerGlobalBanner = (
    text: string,
    _kind: 'game' | 'fixed_gift' | 'lucky_gift' = 'fixed_gift'
  ) => {
    enqueueGlobalBanner({ kind: 'notice', text });
  };

  // Blue Game Bar: STRICTLY only Top 1 winning >= 500B
  const showGameBar = (
    winnerName: string,
    amountCoins: number,
    rank: number = 1,
    gameName: string = 'SUPER LION'
  ) => {
    if (rank !== 1 || amountCoins < GAME_BANNER_MIN_COINS) {
      return;
    }
    const winnerAvatar =
      profile.avatarType === 'custom' && profile.customAvatarUrl
        ? profile.customAvatarUrl
        : profile.avatarType === 'real_cat'
        ? OFFICIAL_MASCOT_IMAGE
        : '/src/assets/images/vip_user_avatar_1796472708211.jpg';
    const vipLabel =
      (profile.activeVipTier ?? 0) > 0 ? `VIP${profile.activeVipTier}` : undefined;
    enqueueGlobalBanner({
      kind: 'game',
      winnerName,
      winnerAvatar,
      winnerVip: vipLabel,
      amountLabel: `${formatBannerBillions(amountCoins)}B`,
      gameName,
      gameImage: '/assets/banners/super_lion_icon.jpg',
    });
  };

  const activateVipTier = (lvl: number) => {
    const tierCfg = getVipTierConfig(lvl);
    const vipItems = buildVipBackpackItems(tierCfg);
    setBackpackItems((prev) => [
      ...vipItems,
      ...prev.filter((it) => !it.id.startsWith('vip-pack-')),
    ]);
    setProfile((prev) => ({
      ...prev,
      activeVipTier: lvl,
      equippedVipFrameTier: lvl,
      equippedCarId: 'vip-pack-car',
      equippedBackpackFrameId: 'vip-pack-frame',
      equippedRingId: 'vip-pack-ring',
      equippedCardBgId: 'vip-pack-bg',
      equippedEntranceId: 'vip-pack-entrance',
      equippedEventTitleId: 'vip-pack-title',
      equippedBubbleId: 'vip-pack-bubble',
    }));
  };

  const createDefaultManagedUser = (cleanId: string): ManagedUserRecord => ({
    id: cleanId,
    name: `User_${cleanId}`,
    avatar: OFFICIAL_MASCOT_IMAGE,
    countryFlag: '🇲🇦',
    gender: 'male',
    supportExp: INITIAL_WEALTH_EXP,
    supportLevel: 1,
    receivingExp: INITIAL_CHARM_EXP,
    receivingLevel: 1,
    diamonds: 0,
    isOwner: false,
    roles: {
      bd: false,
      admin: false,
      superAdmin: false,
      rechargeAgency: false,
    },
    vipType: 'none',
    vipTier: 0,
    vipDays: 0,
    vipExpiresAt: null,
    isBanned: false,
    roomId: cleanId,
    roomName: `Room ${cleanId}`,
    isRoomBanned: false,
    agencyWalletBalance: '0',
    linkedGmail: null,
    linkedPhone: null,
  });

  const handleOfficialToggleRole = (
    userId: string,
    role: OfficialRoleKey,
    grant: boolean
  ): ManagedUserRecord | null => {
    const cleanId = userId.trim();
    if (!cleanId) return null;

    const isOfficialOwner = activeId === OWNER_ACCOUNT_ID || isOwner;
    const callerRecord = managedUsers.find((u) => u.id === activeId);
    const isCallerSuperAdmin = Boolean(callerRecord?.roles.superAdmin);
    if (role === 'bd' && !grant && !isOfficialOwner) {
      showToast('⛔ Super Admin ما يقدرش ينزع BD — فقط OFFICIAL OWNER');
      return null;
    }
    if (!isOfficialOwner && !(isCallerSuperAdmin && role === 'bd' && grant)) {
      showToast('⛔ هذه الصلاحية متاحة فقط لحساب Official');
      return null;
    }

    const existing = managedUsers.find((u) => u.id === cleanId);
    const updatedRecord: ManagedUserRecord = existing
      ? {
          ...existing,
          roles: {
            ...existing.roles,
            [role]: grant,
          },
        }
      : {
          ...createDefaultManagedUser(cleanId),
          roles: {
            bd: role === 'bd' && grant,
            admin: role === 'admin' && grant,
            superAdmin: role === 'superAdmin' && grant,
            rechargeAgency: role === 'rechargeAgency' && grant,
          },
        };

    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === cleanId);
      if (exists) {
        return prev.map((u) => (u.id === cleanId ? updatedRecord : u));
      }
      return [...prev, updatedRecord];
    });

    if (role === 'bd' || role === 'admin' || role === 'superAdmin') {
      const roleCfg = ROLE_FRAME_CONFIGS[role];
      if (cleanId === activeId) {
        if (grant) {
          setProfile((prev) => ({
            ...prev,
            equippedBackpackFrameId: roleCfg.backpackId,
          }));
        } else {
          const nextHighest = getHighestRoleFrameConfig(updatedRecord.roles);
          setProfile((prev) =>
            prev.equippedBackpackFrameId === roleCfg.backpackId
              ? { ...prev, equippedBackpackFrameId: nextHighest?.backpackId }
              : prev
          );
        }
      }
      if (grant) {
        triggerRoleEntry({
          roleKey: roleCfg.frameLabel,
          userName: updatedRecord.name,
          userAvatar: updatedRecord.avatar,
        });
      }
    }

    const roleLabelMap: Record<OfficialRoleKey, string> = {
      bd: 'BD',
      admin: 'Admin',
      superAdmin: 'Super Admin',
      rechargeAgency: 'Recharge Agency',
    };
    const roleTitle = roleLabelMap[role];
    showToast(
      grant
        ? `✅ تم منح صلاحية ${roleTitle} إلى ${updatedRecord.name} (#${cleanId})`
        : `🗑️ تم إزالة صلاحية ${roleTitle} من ${updatedRecord.name} (#${cleanId})`
    );
    return updatedRecord;
  };

  const handleGrantRechargeAgency = (
    userId: string,
    coinsAmount: string
  ): OfficialGrantAgencyResult => {
    const cleanId = userId.trim();
    if (!cleanId) {
      return { success: false, error: 'المرجو إدخال رقم الـ ID للمستخدم' };
    }

    const grantVal = parseAgencyBigInt(coinsAmount);
    if (grantVal <= 0n) {
      return { success: false, error: 'المرجو إدخال مبلغ عملات أكبر من 0' };
    }

    const currentOwnerBal = parseAgencyBigInt(ownerAgencyWallet);
    if (grantVal > currentOwnerBal) {
      return {
        success: false,
        error: `المبلغ المطلوب (${formatCoinsCompact(grantVal)}) أكبر من رصيد محفظة الوكالة الخاصة بك (${formatCoinsCompact(currentOwnerBal)})`,
      };
    }

    const nextOwnerBal = currentOwnerBal - grantVal;
    const existing = managedUsers.find((u) => u.id === cleanId);
    const currentUserBal = parseAgencyBigInt(existing?.agencyWalletBalance);
    const nextUserBal =
      cleanId === OWNER_ACCOUNT_ID ? nextOwnerBal : currentUserBal + grantVal;

    const updatedTarget: ManagedUserRecord = existing
      ? {
          ...existing,
          roles: {
            ...existing.roles,
            rechargeAgency: true,
          },
          agencyWalletBalance: nextUserBal.toString(),
        }
      : {
          ...createDefaultManagedUser(cleanId),
          roles: {
            bd: false,
            admin: false,
            superAdmin: false,
            rechargeAgency: true,
          },
          agencyWalletBalance: nextUserBal.toString(),
        };

    setOwnerAgencyWallet(nextOwnerBal.toString());
    setManagedUsers((prev) => {
      const hasTarget = prev.some((u) => u.id === cleanId);
      const nextList = hasTarget
        ? prev.map((u) => (u.id === cleanId ? updatedTarget : u))
        : [...prev, updatedTarget];
      return nextList.map((u) =>
        u.id === OWNER_ACCOUNT_ID && cleanId !== OWNER_ACCOUNT_ID
          ? { ...u, agencyWalletBalance: nextOwnerBal.toString() }
          : u
      );
    });

    playWinSound(false, true);
    showToast(
      `✅ تم منح ${formatCoinsCompact(grantVal)} كوينز لـ ID ${cleanId} · محفظته الآن ${formatCoinsCompact(nextUserBal)}`
    );

    return {
      success: true,
      user: updatedTarget,
      grantedAmount: grantVal.toString(),
      newUserBalance: nextUserBal.toString(),
      newOwnerBalance: nextOwnerBal.toString(),
    };
  };

  const handleAgentSendRecharge = (
    agentId: string,
    targetUserId: string,
    coinsAmount: string
  ) => {
    const cleanAgentId = agentId.trim();
    const cleanTargetId = targetUserId.trim();
    const agent = managedUsers.find((u) => u.id === cleanAgentId);
    const canAgentSend = Boolean(
      agent && (agent.roles.rechargeAgency || agent.id === OWNER_ACCOUNT_ID || agent.isOwner)
    );
    if (!agent || !canAgentSend) {
      return {
        success: false,
        error: 'هذه الميزة متاحة فقط لحسابات وكالة الشحن المفعّلة.',
      };
    }
    if (agent.isBanned || agent.walletFrozen || (isDeviceBanned && cleanAgentId !== OWNER_ACCOUNT_ID)) {
      return {
        success: false,
        error: '⛔ تم حظر الحساب وتجميد محفظة الوكالة. لا يمكن إرسال الشحنات.',
      };
    }
    if (!cleanTargetId) {
      return {
        success: false,
        error: 'المرجو إدخال رقم الـ ID للمستخدم المستلم.',
      };
    }

    const sendVal = parseAgencyBigInt(coinsAmount);
    if (sendVal <= 0n) {
      return {
        success: false,
        error: 'المرجو إدخال مبلغ عملات صحيح أكبر من 0.',
      };
    }

    const agentWalletBal = parseAgencyBigInt(
      cleanAgentId === OWNER_ACCOUNT_ID ? ownerAgencyWallet : agent.agencyWalletBalance
    );
    if (sendVal > agentWalletBal) {
      return {
        success: false,
        error: `المبلغ المطلوب (${formatCoinsCompact(sendVal)}) أكبر من رصيد محفظة وكالتك (${formatCoinsCompact(agentWalletBal)}).`,
      };
    }

    const nextAgentWallet = (agentWalletBal - sendVal).toString();
    const numSendAmount = Number(sendVal);
    const targetExisting = managedUsers.find((u) => u.id === cleanTargetId);
    const targetName = targetExisting?.name ?? `User_${cleanTargetId}`;
    const currentTargetBal =
      cleanTargetId === activeId ? coins : userMainBalances[cleanTargetId] ?? 0;
    const nextTargetBalance = currentTargetBal + numSendAmount;

    const nextAgentSupportDelta = Number.isFinite(numSendAmount) && numSendAmount > 0 ? numSendAmount : 0;
    const prevAgentSupportExp = agent.supportExp ?? INITIAL_WEALTH_EXP;
    const nextAgentSupportExp = prevAgentSupportExp + nextAgentSupportDelta;
    const nextAgentSupportLevel = getLevelProgress(nextAgentSupportExp, 'wealth').level;

    if (cleanAgentId === OWNER_ACCOUNT_ID) {
      setOwnerAgencyWallet(nextAgentWallet);
    }

    setManagedUsers((prev) => {
      const updatedWithAgent = prev.map((u) =>
        u.id === cleanAgentId
          ? {
              ...u,
              agencyWalletBalance: nextAgentWallet,
              supportExp: nextAgentSupportExp,
              supportLevel: nextAgentSupportLevel,
            }
          : u
      );
      if (targetExisting) {
        return updatedWithAgent;
      }
      return [...updatedWithAgent, createDefaultManagedUser(cleanTargetId)];
    });

    if (cleanAgentId === activeId && nextAgentSupportDelta > 0) {
      setWealthExp(nextAgentSupportExp);
    }

    setUserMainBalances((prev) => {
      const next = {
        ...prev,
        [cleanAgentId]: cleanAgentId === cleanTargetId ? nextTargetBalance : coins,
        [cleanTargetId]: nextTargetBalance,
      };
      try {
        window.localStorage.setItem('smixe_user_main_balances_v1', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    if (cleanTargetId === activeId) {
      setCoins(nextTargetBalance);
    }

    const now = new Date();
    const timestampLabel = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const historyItem: AgencySendHistoryItem = {
      id: `sh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      agentId: agent.id,
      agentName: agent.name,
      targetUserId: cleanTargetId,
      targetUserName: targetName,
      amount: sendVal.toString(),
      timestampLabel,
    };

    setAgencySendHistory((prev) => [historyItem, ...prev]);
    if (numSendAmount > 0 && Number.isFinite(numSendAmount)) {
      recordInviteFriendRecharge(cleanTargetId, targetName, numSendAmount);
    }
    playWinSound(false, true);
    showToast(
      `✅ تم إرسال ${formatCoinsCompact(sendVal)} عملة إلى ID ${cleanTargetId} بنجاح!`
    );

    return {
      success: true,
      newAgentWallet: nextAgentWallet,
      newTargetBalance: nextTargetBalance,
      grantedAmount: sendVal.toString(),
      targetUserId: cleanTargetId,
      targetUserName: targetName,
      historyItem,
    };
  };

  const handleSubmitAgencyOrder = (input: {
    packageUsd: RechargeAgencyPackageUsd;
    usdtNetwork: 'TRC20' | 'BEP20';
    txid: string;
    proofText?: string;
    proofImageUrl?: string;
    whatsapp?: string;
  }): { ok: boolean; message: string; order?: RechargeAgencyOrder } => {
    if (
      activeUserRecord?.isBanned ||
      activeUserRecord?.walletFrozen ||
      (isDeviceBanned && activeId !== OWNER_ACCOUNT_ID)
    ) {
      const msg =
        '⛔ Account banned & wallet frozen (Device Ban). Recharge requests are blocked.';
      showToast(msg);
      return { ok: false, message: msg };
    }

    const pkg = RECHARGE_AGENCY_PACKAGES.find((p) => p.usd === input.packageUsd);
    if (!pkg) {
      return { ok: false, message: 'Invalid package selected.' };
    }

    const cleanTxid = input.txid.trim();
    const cleanProofText = (input.proofText ?? '').trim();
    const cleanWhatsapp = (input.whatsapp ?? '').trim();
    const cleanProof =
      input.proofImageUrl && input.proofImageUrl.startsWith('data:image/')
        ? input.proofImageUrl
        : undefined;

    if (cleanTxid.length < 6 && !cleanProof && cleanProofText.length < 3) {
      return {
        ok: false,
        message: 'Please enter a valid USDT TXID (min 6 chars) or upload payment proof.',
      };
    }

    if (cleanTxid.length > 0 && cleanTxid.length < 6) {
      return {
        ok: false,
        message: 'TXID is too short. Please enter the full USDT transaction hash.',
      };
    }

    if (cleanTxid) {
      const duplicate = agencyOrders.find(
        (o) =>
          o.txid.toLowerCase() === cleanTxid.toLowerCase() &&
          (o.status === 'PENDING' || o.status === 'APPROVED' || o.flaggedFakeTxid)
      );
      if (duplicate) {
        return {
          ok: false,
          message: duplicate.flaggedFakeTxid
            ? '⛔ This TXID was flagged as Fake TXID and is blocked.'
            : '⚠️ This TXID has already been submitted. Duplicate TXID is not allowed.',
        };
      }
    }

    const userAvatar =
      profile.avatarType === 'custom' && profile.customAvatarUrl
        ? profile.customAvatarUrl
        : profile.avatarType === 'vip_photo'
        ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
        : OFFICIAL_MASCOT_IMAGE;

    const newOrder: RechargeAgencyOrder = {
      id: `AG-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      userId: activeId,
      userName: profile.name,
      userAvatar,
      countryFlag: profile.countryFlag ?? '🇲🇦',
      deviceId,
      requestKind: activeUserRecord?.roles.rechargeAgency ? 'RE_RECHARGE' : 'FIRST_ACTIVATION',
      packageUsd: pkg.usd,
      bonusPercent: pkg.bonusPercent,
      coinsAmount: pkg.totalCoins,
      coinsDisplay: pkg.totalLabel,
      paymentMethod: 'USDT',
      usdtNetwork: input.usdtNetwork,
      txid: cleanTxid || cleanProofText || 'PROOF_IMAGE_UPLOADED',
      proofText: cleanProofText || undefined,
      proofImageUrl: cleanProof,
      whatsapp: cleanWhatsapp || undefined,
      status: 'PENDING',
      createdAtLabel: formatRecordTimestamp(),
      createdAtMs: Date.now(),
    };

    // IMPORTANT: Status = PENDING. Zero coins credited without Official Owner (ID 10000) approval.
    setAgencyOrders((prev) => [newOrder, ...prev]);
    showToast(`✅ Sent! Official Owner ID ${OWNER_ACCOUNT_ID} will check it`);
    return {
      ok: true,
      message: `✅ Request Sent! Waiting for Official Owner (ID ${OWNER_ACCOUNT_ID}) approval. Status = PENDING until approved (${pkg.totalLabel} Coins).`,
      order: newOrder,
    };
  };

  const handleReviewAgencyOrder = (
    orderId: string,
    decision: 'APPROVE' | 'REJECT' | 'FAKE_TXID',
    reason?: string
  ): { ok: boolean; message: string } => {
    const canReview = isOwner || activeId === OWNER_ACCOUNT_ID;
    if (!canReview) {
      const msg = `⛔ Only Official Owner (ID: ${OWNER_ACCOUNT_ID}) can approve or reject agency requests.`;
      showToast(msg);
      return { ok: false, message: msg };
    }

    const targetOrder = agencyOrders.find((o) => o.id === orderId);
    if (!targetOrder) {
      return { ok: false, message: 'Order not found.' };
    }
    if (targetOrder.status !== 'PENDING') {
      return { ok: false, message: `Order is already ${targetOrder.status}.` };
    }

    const nowMs = Date.now();
    const nowLabel = formatRecordTimestamp();

    if (decision === 'APPROVE') {
      const creditVal = parseAgencyBigInt(targetOrder.coinsAmount);
      const frameDurationMs = 30 * 24 * 60 * 60 * 1000;

      setManagedUsers((prev) => {
        const exists = prev.some((u) => u.id === targetOrder.userId);
        const targetRec = prev.find((u) => u.id === targetOrder.userId);
        const prevWallet = parseAgencyBigInt(
          targetOrder.userId === OWNER_ACCOUNT_ID
            ? ownerAgencyWallet
            : targetRec?.agencyWalletBalance
        );
        const nextWallet = (prevWallet + creditVal).toString();
        const baseExp =
          targetRec?.agentFrameExpiresAtMs && targetRec.agentFrameExpiresAtMs > nowMs
            ? targetRec.agentFrameExpiresAtMs
            : nowMs;
        const nextFrameExp = baseExp + frameDurationMs;

        if (targetOrder.userId === OWNER_ACCOUNT_ID) {
          setOwnerAgencyWallet(nextWallet);
        }

        if (exists) {
          return prev.map((u) =>
            u.id === targetOrder.userId
              ? {
                  ...u,
                  roles: {
                    ...u.roles,
                    rechargeAgency: true,
                  },
                  agencyWalletBalance: nextWallet,
                  agentFrameExpiresAtMs: nextFrameExp,
                  agentBadgeGrantedAtMs: nowMs,
                  agentWhatsapp:
                    targetOrder.whatsapp?.trim() ||
                    u.agentWhatsapp ||
                    u.linkedPhone ||
                    null,
                  isOnline: true,
                }
              : u
          );
        }

        return [
          ...prev,
          {
            ...createDefaultManagedUser(targetOrder.userId),
            name: targetOrder.userName,
            avatar: targetOrder.userAvatar || OFFICIAL_MASCOT_IMAGE,
            countryFlag: targetOrder.countryFlag || '🇲🇦',
            roles: {
              bd: false,
              admin: false,
              superAdmin: false,
              rechargeAgency: true,
            },
            agencyWalletBalance: nextWallet,
            agentFrameExpiresAtMs: nextFrameExp,
            agentBadgeGrantedAtMs: nowMs,
            agentWhatsapp: targetOrder.whatsapp?.trim() || null,
            isOnline: true,
          },
        ];
      });

      setAgencyOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'APPROVED',
                reviewedBy: activeId,
                reviewedAtLabel: nowLabel,
              }
            : o
        )
      );

      appendRewardRecord({
        title: `Recharge Agency Approved ($${targetOrder.packageUsd})`,
        amountDisplay: `+${targetOrder.coinsDisplay}`,
        unitLabel: 'coins',
        source: `USDT ${targetOrder.usdtNetwork} · Agent Frame + Badge`,
      });

      playWinSound(false, true);
      const msg = `✅ Approved $${targetOrder.packageUsd} → ${targetOrder.coinsDisplay} Coins credited + Agent Frame & Badge granted to ID ${targetOrder.userId}!`;
      showToast(msg);
      return { ok: true, message: msg };
    }

    if (decision === 'REJECT') {
      setAgencyOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'REJECTED',
                reviewedBy: activeId,
                reviewedAtLabel: nowLabel,
                rejectionReason:
                  reason?.trim() || 'USDT payment not verified — No coins credited',
              }
            : o
        )
      );
      const msg = `❌ Order ${orderId} REJECTED (No coins credited).`;
      showToast(msg);
      return { ok: true, message: msg };
    }

    // FAKE_TXID -> Account Ban + Freeze Wallet + Device Ban
    setAgencyOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'REJECTED',
              reviewedBy: activeId,
              reviewedAtLabel: nowLabel,
              flaggedFakeTxid: true,
              rejectionReason:
                'FAKE TXID — Account Banned + Wallet Frozen + Device Banned',
            }
          : o
      )
    );

    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === targetOrder.userId);
      const applyPenalty = (u: ManagedUserRecord): ManagedUserRecord => ({
        ...u,
        isBanned: true,
        banType: 'permanent',
        banExpiresAtMs: null,
        banDurationLabel: 'Fake TXID — Ban + Freeze Wallet + Device Ban',
        walletFrozen: true,
        bannedDeviceId: targetOrder.deviceId,
        agentFrameExpiresAtMs: null,
        roles: {
          ...u.roles,
          rechargeAgency: false,
        },
      });
      if (exists) {
        return prev.map((u) => (u.id === targetOrder.userId ? applyPenalty(u) : u));
      }
      return [
        ...prev,
        applyPenalty({
          ...createDefaultManagedUser(targetOrder.userId),
          name: targetOrder.userName,
          avatar: targetOrder.userAvatar || OFFICIAL_MASCOT_IMAGE,
          countryFlag: targetOrder.countryFlag || '🇲🇦',
        }),
      ];
    });

    if (targetOrder.deviceId) {
      setBannedDeviceIds((prev) =>
        prev.includes(targetOrder.deviceId) ? prev : [...prev, targetOrder.deviceId]
      );
      void fetch('/api/auth/ban-device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: targetOrder.deviceId,
          userId: targetOrder.userId,
          reason: 'Fake TXID',
        }),
      }).catch(() => {});
    }

    const msg = `🚫 FAKE TXID PENALTY: User ${targetOrder.userId} Banned + Wallet Frozen + Device Banned!`;
    showToast(msg);
    return { ok: true, message: msg };
  };

  const handleOfficialGrantVipSvip = (
    userId: string,
    vipType: 'vip' | 'svip',
    tier: number,
    days: number
  ) => {
    const cleanId = userId.trim();
    if (!cleanId) return;
    const existing = managedUsers.find((u) => u.id === cleanId);
    const targetName = existing?.name ?? `User_${cleanId}`;
    const expiresAt = computeExpiryDateLabel(days);

    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === cleanId);
      if (exists) {
        return prev.map((u) =>
          u.id === cleanId
            ? { ...u, vipType, vipTier: tier, vipDays: days, vipExpiresAt: expiresAt }
            : u
        );
      }
      return [
        ...prev,
        {
          ...createDefaultManagedUser(cleanId),
          vipType,
          vipTier: tier,
          vipDays: days,
          vipExpiresAt: expiresAt,
        },
      ];
    });

    if (cleanId === activeId) {
      if (vipType === 'svip') {
        activateSvipTier(tier, `SVIP ${tier} · ${days} يوم`);
      } else {
        activateVipTier(tier);
      }
    }

    playWinSound(false, true);
    triggerGlobalBanner(
      `👑 منح رسمي: ${targetName} (#${cleanId}) حصل على ${vipType.toUpperCase()} ${tier} لمدة ${days} يوم ✨`
    );
    pushPrivateSystemMessage(
      `${vipType.toUpperCase()} ${tier} Granted`,
      `👑 تم منح ${vipType.toUpperCase()} ${tier} لـ ${targetName} (#${cleanId}) لمدة ${days} يوم (ينتهي ${expiresAt})`
    );
  };

  const handleOfficialSendRoleItems = (targetId: string) => {
    const cleanId = targetId.trim();
    if (!cleanId) return;
    if (activeId !== OWNER_ACCOUNT_ID && !isOwner) {
      pushPrivateSystemMessage(
        'Access Restricted',
        '⛔ فقط حساب OFFICIAL OWNER (ID: 10000) يمكنه إرسال الإطار والدخولية.'
      );
      return;
    }
    const targetUser = managedUsers.find((u) => u.id === cleanId);
    const targetName = targetUser?.name ?? `User_${cleanId}`;
    let frameKey: RoleFrameKey = 'superAdmin';
    let entryKey: RoleEntryKey = 'SUPER ADMIN';
    if (targetUser?.roles.superAdmin) {
      frameKey = 'superAdmin';
      entryKey = 'SUPER ADMIN';
    } else if (targetUser?.roles.admin) {
      frameKey = 'admin';
      entryKey = 'ADMIN';
    } else if (targetUser?.roles.bd) {
      frameKey = 'bd';
      entryKey = 'BD-ADMIN';
    }

    setGiftedRoleItemsByUser((prev) => {
      const existing = prev[cleanId] ?? { frames: [], entrances: [] };
      const frames = existing.frames.includes(frameKey)
        ? existing.frames
        : [...existing.frames, frameKey];
      const entrances = existing.entrances.includes(entryKey)
        ? existing.entrances
        : [...existing.entrances, entryKey];
      return {
        ...prev,
        [cleanId]: { frames, entrances },
      };
    });

    const msg = `🎁 تم إرسال إطار ${entryKey} + دخولية ${entryKey} إلى حقيبة ${targetName} (ID: ${cleanId})`;
    pushPrivateSystemMessage('Role Frame & Entrance Sent', msg);
    showToast(msg);
  };

  const handleOfficialToggleBanUser = (
    userId: string,
    duration: BanDurationKey = '7d'
  ) => {
    const cleanId = userId.trim();
    if (!cleanId) return;
    const isOfficialOwner = activeId === OWNER_ACCOUNT_ID || isOwner;
    const callerRecord = managedUsers.find((u) => u.id === activeId);
    const isCallerMod =
      isOfficialOwner ||
      Boolean(callerRecord?.roles.superAdmin || callerRecord?.roles.admin);

    if (!isCallerMod) {
      showToast('⛔ لا تملك صلاحية الحظر');
      return;
    }
    if (cleanId === OWNER_ACCOUNT_ID) {
      showToast('⛔ لا يمكن حظر حساب Official الأساسي');
      return;
    }

    const existing = managedUsers.find((u) => u.id === cleanId);
    const currentlyBanned = Boolean(existing?.isBanned);
    const targetName = existing?.name ?? `User_${cleanId}`;
    const callerCountry = callerRecord?.countryFlag ?? profile.countryFlag ?? '🇲🇦';
    const targetCountry = existing?.countryFlag ?? callerCountry;

    if (!isOfficialOwner && existing && targetCountry !== callerCountry) {
      showToast('⛔ غير من نفس البلد ديالك');
      return;
    }

    if (currentlyBanned) {
      if (existing?.banType === 'permanent' && !isOfficialOwner) {
        showToast('⛔ فك الحظر الدائم غير OFFICIAL OWNER');
        return;
      }
      setManagedUsers((prev) =>
        prev.map((u) =>
          u.id === cleanId
            ? {
                ...u,
                isBanned: false,
                banType: null,
                banExpiresAtMs: null,
                banDurationLabel: null,
              }
            : u
        )
      );
      showToast(`✅ تم إلغاء حظر المستخدم ${targetName} (#${cleanId})`);
      return;
    }

    if (duration === 'permanent' && !isOfficialOwner) {
      showToast('⛔ الحظر الدائم غير OFFICIAL OWNER (الحد ديالك أسبوع فقط)');
      return;
    }

    const banMeta = computeBanMetadata(duration);
    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === cleanId);
      if (exists) {
        return prev.map((u) =>
          u.id === cleanId
            ? {
                ...u,
                isBanned: true,
                banType: banMeta.banType,
                banExpiresAtMs: banMeta.banExpiresAtMs,
                banDurationLabel: banMeta.banDurationLabel,
              }
            : u
        );
      }
      return [
        ...prev,
        {
          ...createDefaultManagedUser(cleanId),
          isBanned: true,
          banType: banMeta.banType,
          banExpiresAtMs: banMeta.banExpiresAtMs,
          banDurationLabel: banMeta.banDurationLabel,
        },
      ];
    });

    showToast(
      `⛔ تم حظر المستخدم ${targetName} (#${cleanId}) · ${banMeta.banDurationLabel}`
    );
  };

  const handleOfficialUpdateUserName = (userId: string, newName: string) => {
    const cleanId = userId.trim();
    if (!cleanId) return;
    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === cleanId);
      if (exists) {
        return prev.map((u) => (u.id === cleanId ? { ...u, name: newName } : u));
      }
      return [...prev, { ...createDefaultManagedUser(cleanId), name: newName }];
    });
    if (cleanId === activeId) {
      setProfile((prev) => ({ ...prev, name: newName }));
    }
    showToast(`✏️ تم تعديل اسم البروفايل إلى "${newName}"`);
  };

  const handleOfficialUpdateRoomName = (userId: string, newRoomName: string) => {
    const cleanId = userId.trim();
    if (!cleanId) return;
    const existing = managedUsers.find((u) => u.id === cleanId);
    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === cleanId);
      if (exists) {
        return prev.map((u) =>
          u.id === cleanId ? { ...u, roomName: newRoomName } : u
        );
      }
      return [
        ...prev,
        { ...createDefaultManagedUser(cleanId), roomName: newRoomName },
      ];
    });
    showToast(
      `🏠 تم تعديل اسم الغرفة #${existing?.roomId ?? cleanId} إلى "${newRoomName}"`
    );
  };

  const handleOfficialToggleBanRoom = (userId: string) => {
    const cleanId = userId.trim();
    if (!cleanId) return;
    const existing = managedUsers.find((u) => u.id === cleanId);
    const nextRoomBanned = existing ? !existing.isRoomBanned : true;
    const targetRoomId = existing?.roomId ?? cleanId;
    const targetRoomName = existing?.roomName ?? `Room ${cleanId}`;

    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === cleanId);
      if (exists) {
        return prev.map((u) =>
          u.id === cleanId ? { ...u, isRoomBanned: nextRoomBanned } : u
        );
      }
      return [
        ...prev,
        { ...createDefaultManagedUser(cleanId), isRoomBanned: nextRoomBanned },
      ];
    });
    showToast(
      nextRoomBanned
        ? `🔒 تم حظر الغرفة #${targetRoomId} (${targetRoomName})`
        : `🔓 تم إلغاء حظر الغرفة #${targetRoomId} (${targetRoomName})`
    );
  };

  const handleOfficialTogglePinRoom = (userId: string) => {
    if (activeId !== OWNER_ACCOUNT_ID && !isOwner) {
      showToast('⛔ ميزة تثبيت الغرف متاحة لحساب Official فقط');
      return;
    }
    const cleanId = userId.trim();
    if (!cleanId) return;
    const existing = managedUsers.find((u) => u.id === cleanId);
    const nextPinned = existing ? !existing.isRoomPinned : true;
    const targetRoomId = existing?.roomId ?? cleanId;
    const targetRoomName = existing?.roomName ?? `Room ${cleanId}`;

    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === cleanId);
      if (exists) {
        return prev.map((u) =>
          u.id === cleanId ? { ...u, isRoomPinned: nextPinned } : u
        );
      }
      return [
        ...prev,
        { ...createDefaultManagedUser(cleanId), isRoomPinned: nextPinned },
      ];
    });
    showToast(
      nextPinned
        ? `📌 تم تثبيت الغرفة #${targetRoomId} (${targetRoomName}) في الأعلى`
        : `تم إلغاء تثبيت الغرفة #${targetRoomId} (${targetRoomName})`
    );
  };

  const handleOfficialUpdateAccountLinks = (
    userId: string,
    field: 'gmail' | 'phone',
    value: string | null
  ) => {
    if (activeId !== OWNER_ACCOUNT_ID && !isOwner) {
      showToast('⛔ هذه الصلاحية متاحة فقط لحساب Official (ID: 10000)');
      return;
    }
    const cleanId = userId.trim();
    if (!cleanId) return;
    const cleanVal = value ? value.trim() : null;

    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === cleanId);
      const patch =
        field === 'gmail' ? { linkedGmail: cleanVal } : { linkedPhone: cleanVal };
      if (exists) {
        return prev.map((u) => (u.id === cleanId ? { ...u, ...patch } : u));
      }
      return [...prev, { ...createDefaultManagedUser(cleanId), ...patch }];
    });

    if (cleanVal) {
      showToast(
        field === 'gmail'
          ? `✅ تم ربط Gmail (${cleanVal}) بالحساب #${cleanId}`
          : `✅ تم ربط رقم الهاتف (${cleanVal}) بالحساب #${cleanId}`
      );
    } else {
      showToast(
        field === 'gmail'
          ? `🔓 تم إلغاء ربط Gmail من الحساب #${cleanId}`
          : `🔓 تم إلغاء ربط رقم الهاتف من الحساب #${cleanId}`
      );
    }
  };

  const handleAddBanner = (input: {
    title: string;
    imageUrl: string;
    linkTarget: BannerLinkTarget;
    durationDays: number;
  }) => {
    if (activeId !== OWNER_ACCOUNT_ID && !isOwner) {
      showToast('⛔ هذه الصلاحية متاحة فقط لحساب Official (ID: 10000)');
      return;
    }
    const cleanTitle = input.title.trim();
    const cleanImage = input.imageUrl.trim();
    const days = Math.max(1, Math.round(input.durationDays || 3));
    if (!cleanTitle || !cleanImage) return;

    const nowMs = Date.now();
    const newBanner: HomeBannerRecord = {
      id: `banner-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'temporary',
      kind: 'announcement',
      title: cleanTitle,
      imageUrl: cleanImage,
      linkTarget: input.linkTarget,
      isActive: true,
      createdAtMs: nowMs,
      durationDays: days,
      expiresAtMs: nowMs + days * DAY_MS,
    };

    setHomeBanners((prev) => normalizeHomeBanners([...prev, newBanner]));
    showToast(`✓ Added "${cleanTitle}" banner for ${days} ${days === 1 ? 'day' : 'days'}`);
  };

  const handleUpdateBannerDays = (bannerId: string, durationDays: number) => {
    if (activeId !== OWNER_ACCOUNT_ID && !isOwner) {
      showToast('⛔ هذه الصلاحية متاحة فقط لحساب Official (ID: 10000)');
      return;
    }
    const days = Math.max(1, Math.round(durationDays || 3));
    const nowMs = Date.now();
    setHomeBanners((prev) =>
      normalizeHomeBanners(
        prev.map((b) =>
          b.id === bannerId && b.type === 'temporary'
            ? {
                ...b,
                durationDays: days,
                expiresAtMs: nowMs + days * DAY_MS,
                isActive: true,
              }
            : b
        )
      )
    );
    showToast(`✓ Banner updated to ${days} ${days === 1 ? 'day' : 'days'}`);
  };

  const handleToggleBannerActive = (bannerId: string) => {
    if (activeId !== OWNER_ACCOUNT_ID && !isOwner) {
      showToast('⛔ هذه الصلاحية متاحة فقط لحساب Official (ID: 10000)');
      return;
    }
    const nowMs = Date.now();
    setHomeBanners((prev) =>
      normalizeHomeBanners(
        prev.map((b) => {
          if (b.id !== bannerId || b.type !== 'temporary') return b;
          const isExpired = typeof b.expiresAtMs === 'number' && b.expiresAtMs <= nowMs;
          if (!b.isActive || isExpired) {
            const resetDays = b.durationDays && b.durationDays > 0 ? b.durationDays : 3;
            return {
              ...b,
              isActive: true,
              expiresAtMs: isExpired ? nowMs + resetDays * DAY_MS : b.expiresAtMs,
            };
          }
          return { ...b, isActive: false };
        })
      )
    );
    showToast('✓ Banner visibility updated');
  };

  const handleDeleteBanner = (bannerId: string) => {
    if (activeId !== OWNER_ACCOUNT_ID && !isOwner) {
      showToast('⛔ هذه الصلاحية متاحة فقط لحساب Official (ID: 10000)');
      return;
    }
    setHomeBanners((prev) =>
      normalizeHomeBanners(
        prev.filter((b) => !(b.id === bannerId && b.type === 'temporary'))
      )
    );
    showToast('✓ Temporary banner deleted');
  };

  const handleOpenBannerLink = (target: BannerLinkTarget) => {
    if (target === 'official_owner') {
      navigateTo('room');
      showToast('👑 Official Owner · ID: 10000');
    } else if (target === 'rewards_policy') {
      setRewardsPolicyOpen(true);
    } else if (target === 'room_support') {
      setRoomSupportOpen(true);
    } else if (target === 'recharge_agency') {
      setOpenOfficialAgentSignal((n) => n + 1);
      navigateTo('wallet');
    } else if (target === 'recharge') {
      navigateTo('wallet');
    } else if (target === 'recharge_reward') {
      setRechargeRewardOpen(true);
    } else if (target === 'discover') {
      navigateTo('discover');
    } else if (target === 'grade') {
      navigateTo('grade');
    } else if (target === 'daily_signin') {
      setDailySignInOpen(true);
    } else if (target === 'vip' || target === 'svip' || target === 'store' || target === 'medal') {
      setPendingMeSubPage(target);
      navigateTo('me');
    }
  };

  const activateManagedAccount = (
    record: ManagedUserRecord,
    foundInList: boolean,
    toastMsg?: string
  ) => {
    const prevSupportLvl = getLevelProgress(wealthExp, 'wealth').level;
    const prevReceivingLvl = getLevelProgress(charmExp, 'charm').level;

    setManagedUsers((prev) => {
      const savedPrev = prev.map((u) =>
        u.id === activeId
          ? {
              ...u,
              supportExp: wealthExp,
              supportLevel: prevSupportLvl,
              receivingExp: charmExp,
              receivingLevel: prevReceivingLvl,
              diamonds,
            }
          : u
      );
      if (foundInList) {
        return savedPrev.map((u) => (u.id === record.id ? record : u));
      }
      return [...savedPrev, record];
    });

    setDeviceAccountIds((prev) => {
      if (prev.includes(record.id)) return prev;
      if (prev.length >= MAX_ACCOUNTS_PER_DEVICE) return prev;
      return [...prev, record.id];
    });

    const savedTargetCoins =
      record.id === activeId ? coins : userMainBalances[record.id] ?? 0;
    const savedTargetDiamonds =
      record.id === activeId
        ? diamonds
        : userDiamondBalances[record.id] ?? record.diamonds ?? (record.id === OWNER_ACCOUNT_ID ? 48_500 : 0);
    const targetSupportExp =
      record.id === activeId
        ? wealthExp
        : record.supportExp ?? INITIAL_WEALTH_EXP;
    const targetReceivingExp =
      record.id === activeId
        ? charmExp
        : record.receivingExp ?? INITIAL_CHARM_EXP;

    if (activeId) {
      setUserMainBalances((prev) => {
        const next = { ...prev, [activeId]: coins };
        try {
          window.localStorage.setItem('smixe_user_main_balances_v1', JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
      setUserDiamondBalances((prev) => {
        const next = { ...prev, [activeId]: diamonds };
        try {
          window.localStorage.setItem('smixe_user_diamond_balances_v1', JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
    }
    const isNextOwner = record.id === OWNER_ACCOUNT_ID || Boolean(record.isOwner);
    try {
      window.localStorage.setItem('myaw_auth_session_v2', 'authenticated');
      if (isNextOwner) {
        window.localStorage.setItem('myaw_owner_auth_v1', '1');
        setOwnerAuthorized(true);
      }
    } catch {
      // ignore storage errors
    }
    setActiveId(record.id);
    setCoins(savedTargetCoins);
    setDiamonds(savedTargetDiamonds);
    setWealthExp(targetSupportExp);
    setCharmExp(targetReceivingExp);
    const nextVip = record.vipType === 'vip' ? record.vipTier : 0;
    const nextSvip = record.vipType === 'svip' ? record.vipTier : 0;
    setSvipLevel(nextSvip);
    const recAvatar = record.avatar?.trim() ?? '';
    const nextAvatarType: ProfileSettingsData['avatarType'] =
      recAvatar === OFFICIAL_MASCOT_IMAGE ||
      recAvatar === '/assets/aistudio/IMG-20261216-WA0041_bab4ceeb.jpg' ||
      recAvatar === '/src/assets/images/smixe_real_cat_1796573942488.jpg' ||
      (!recAvatar && !isNextOwner)
        ? 'real_cat'
        : !recAvatar || recAvatar === '/src/assets/images/vip_user_avatar_1796472708211.jpg'
        ? 'vip_photo'
        : 'custom';
    const canNextHidden = isNextOwner || Boolean(record.roles.superAdmin);
    const nextRoleFrameCfg = getHighestRoleFrameConfig(record.roles);
    setProfile((prev) => ({
      ...prev,
      name: record.name,
      bio: isNextOwner ? 'Official Owner · MYAW CHAT 🇲🇦' : `MYAW Member · ID ${record.id}`,
      gender: record.gender ?? 'male',
      countryFlag: record.countryFlag ?? '🇲🇦',
      avatarType: nextAvatarType,
      customAvatarUrl: nextAvatarType === 'custom' ? recAvatar : undefined,
      loggedInMethod: record.linkedGmail
        ? `Gmail (${record.linkedGmail})`
        : record.linkedPhone
        ? `Phone (${record.linkedPhone})`
        : isNextOwner
        ? `OWNER · ID ${record.id}`
        : `MYAW ID (${record.id})`,
      activeVipTier: nextVip,
      equippedVipFrameTier: nextVip,
      activeSvipTier: nextSvip,
      equippedSvipFrameTier: nextSvip,
      equippedBackpackFrameId: isNextOwner
        ? 'role-frame-official'
        : nextRoleFrameCfg?.backpackId,
      svipStealthMode: canNextHidden ? Boolean(record.hiddenMode) : false,
    }));
    if (toastMsg !== '') {
      showToast(toastMsg || `🔄 تم التبديل إلى حساب ${record.name} (ID: ${record.id})`);
    }
  };

  const handleSwitchAccountId = (targetId: string) => {
    const cleanId = targetId.trim();
    if (!cleanId) return;
    if (isDeviceBanned && cleanId !== OWNER_ACCOUNT_ID) {
      showToast('⛔ Device Banned due to Fake TXID / security violation.');
      return;
    }
    if (!deviceAccountIds.includes(cleanId) && deviceAccountIds.length >= MAX_ACCOUNTS_PER_DEVICE) {
      showToast('Limit reached: You cannot log in with more than 3 accounts from one phone.');
      return;
    }
    const found = managedUsers.find((u) => u.id === cleanId);
    if (!found) {
      showToast('Please create a new account using Gmail or Phone OTP.');
      return;
    }
    if (found.walletFrozen && cleanId !== OWNER_ACCOUNT_ID) {
      showToast('⛔ Account banned & wallet frozen due to Fake TXID.');
      return;
    }
    void fetch('/api/auth/check-switch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId,
        targetAccountId: cleanId,
        knownDeviceAccountIds: deviceAccountIds,
      }),
    }).catch(() => {});
    activateManagedAccount(found, true);
  };

  const handleSendLoginOtp = async (
    phone: string
  ): Promise<{ ok: boolean; error?: string; previewCode?: string }> => {
    try {
      const resp = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        previewCode?: string;
      };
      if (!resp.ok || !data.ok) {
        return { ok: false, error: data.error || 'Could not send OTP.' };
      }
      return { ok: true, previewCode: data.previewCode };
    } catch {
      return { ok: false, error: 'Network error while sending OTP.' };
    }
  };

  const handleLoginWithCredential = async (input: {
    method: 'gmail' | 'phone';
    identifier: string;
    otp?: string;
    countryFlag?: string;
    displayName?: string;
  }): Promise<{ ok: boolean; error?: string; accountId?: string }> => {
    const cleanIdentifier =
      input.method === 'gmail'
        ? input.identifier.trim().toLowerCase()
        : input.identifier.replace(/[\s()-]/g, '');

    const matched = managedUsers.find((u) =>
      input.method === 'gmail'
        ? u.linkedGmail?.trim().toLowerCase() === cleanIdentifier
        : u.linkedPhone?.replace(/[\s()-]/g, '') === cleanIdentifier
    );

    if (isDeviceBanned) {
      const msg = '⛔ This device is banned due to Fake TXID / security violation.';
      showToast(msg);
      return { ok: false, error: msg };
    }

    if (matched?.walletFrozen || (matched?.isBanned && matched?.banType === 'permanent')) {
      const msg = '⛔ This account is permanently banned & wallet frozen due to Fake TXID.';
      showToast(msg);
      return { ok: false, error: msg };
    }

    if (
      matched &&
      !deviceAccountIds.includes(matched.id) &&
      deviceAccountIds.length >= MAX_ACCOUNTS_PER_DEVICE
    ) {
      const msg = 'Limit reached: You cannot log in with more than 3 accounts from one phone.';
      showToast(msg);
      return { ok: false, error: msg };
    }
    if (!matched && deviceAccountIds.length >= MAX_ACCOUNTS_PER_DEVICE) {
      const msg = 'Limit reached: You cannot log in with more than 3 accounts from one phone.';
      showToast(msg);
      return { ok: false, error: msg };
    }

    try {
      const resp = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          method: input.method,
          identifier: cleanIdentifier,
          otp: input.otp,
          existingAccountId: matched?.id,
          knownDeviceAccountIds: deviceAccountIds,
        }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        accountId?: string;
        error?: string;
      };
      if (!resp.ok || !data.ok || !data.accountId) {
        const msg = data.error || 'Login failed.';
        showToast(msg);
        return { ok: false, error: msg };
      }

      if (matched) {
        const updatedMatched: ManagedUserRecord = {
          ...matched,
          linkedGmail: input.method === 'gmail' ? cleanIdentifier : matched.linkedGmail ?? null,
          linkedPhone: input.method === 'phone' ? cleanIdentifier : matched.linkedPhone ?? null,
        };
        activateManagedAccount(
          updatedMatched,
          true,
          `✓ Signed in to ${updatedMatched.name} (ID: ${updatedMatched.id})`
        );
        return { ok: true, accountId: updatedMatched.id };
      }

      const newId = data.accountId;
      const defaultName =
        input.displayName?.trim() ||
        (input.method === 'gmail'
          ? cleanIdentifier.split('@')[0].slice(0, 18) || `User_${newId}`
          : `User_${newId}`);
      const baseRecord = createDefaultManagedUser(newId);
      const newRecord: ManagedUserRecord = {
        ...baseRecord,
        name: defaultName,
        avatar: OFFICIAL_MASCOT_IMAGE,
        countryFlag: input.countryFlag || '🇲🇦',
        linkedGmail: input.method === 'gmail' ? cleanIdentifier : null,
        linkedPhone: input.method === 'phone' ? cleanIdentifier : null,
      };
      setInviteState((prev) => ({
        ...prev,
        accountCreatedAtMs: {
          ...prev.accountCreatedAtMs,
          [newRecord.id]: Date.now(),
        },
      }));
      activateManagedAccount(newRecord, false, '');
      pushPrivateSystemMessage(
        'Welcome to MYAW CHAT',
        `✓ New account created: ${newRecord.name} (ID: ${newRecord.id})`
      );
      triggerRoleEntry({
        title: 'WELCOME · NEW',
        videoUrl: NEW_ACCOUNT_CAT_VIDEO,
        userName: newRecord.name,
        userAvatar: OFFICIAL_MASCOT_IMAGE,
        durationMs: 4000,
        forceMuted: true,
      });
      return { ok: true, accountId: newRecord.id };
    } catch {
      return { ok: false, error: 'Network error during login.' };
    }
  };

  const handleUpdateProfileWithSync = (nextProfile: ProfileSettingsData) => {
    const canStealth =
      activeId === OWNER_ACCOUNT_ID ||
      isOwner ||
      Boolean(activeUserRecord?.isOwner || activeUserRecord?.roles.superAdmin);
    if (nextProfile.svipStealthMode && !profile.svipStealthMode && !canStealth) {
      showToast('⛔ غير Super Admin و OFFICIAL OWNER');
      nextProfile = { ...nextProfile, svipStealthMode: false };
    }
    try {
      window.localStorage.setItem(
        'invisible',
        canStealth && nextProfile.svipStealthMode ? 'true' : 'false'
      );
    } catch {
      // ignore storage errors
    }
    setProfile(nextProfile);
    const nextAvatar =
      nextProfile.avatarType === 'custom' && nextProfile.customAvatarUrl
        ? nextProfile.customAvatarUrl
        : nextProfile.avatarType === 'real_cat'
        ? OFFICIAL_MASCOT_IMAGE
        : nextProfile.avatarType === 'vip_photo'
        ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
        : undefined;
    setManagedUsers((prev) =>
      prev.map((u) =>
        u.id === activeId
          ? {
              ...u,
              name: nextProfile.name,
              gender: nextProfile.gender ?? u.gender ?? 'male',
              countryFlag: nextProfile.countryFlag ?? u.countryFlag ?? '🇲🇦',
              hiddenMode: canStealth ? Boolean(nextProfile.svipStealthMode) : false,
              ...(nextAvatar ? { avatar: nextAvatar } : {}),
            }
          : u
      )
    );
  };

  const navigateTo = (page: SmixePage) => {
    if (page !== 'me') {
      setInFullscreenVip(false);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const syncAndAdvanceMedals = (
    counterDeltas: Record<string, number>,
    nextWealthExp: number = wealthExp,
    nextCharmExp: number = charmExp,
    nextWealthLevel: number = getLevelProgress(nextWealthExp, 'wealth').level
  ) => {
    const prev = medalState;
    const nextCounters: Record<string, number> = { ...prev.counters };
    for (const [key, delta] of Object.entries(counterDeltas)) {
      if (delta) {
        nextCounters[key] = (nextCounters[key] ?? 0) + delta;
      }
    }

    const nextUnlockedDates: Record<string, string> = { ...prev.unlockedDates };
    let nextShowcaseIds = [...prev.showcaseIds];
    let nextPrimaryId = prev.equippedPrimaryMedalId;
    const newlyUnlockedOrUpgraded: { titleAr: string; newLevel: number; isNew: boolean }[] = [];

    const draftState: MedalProgressState = {
      ...prev,
      counters: nextCounters,
      unlockedDates: nextUnlockedDates,
      showcaseIds: nextShowcaseIds,
      equippedPrimaryMedalId: nextPrimaryId,
    };

    for (const def of MEDAL_CATALOG) {
      const prevSt = computeSingleMedalStatus(
        def,
        prev,
        wealthProgress.level,
        wealthExp,
        charmExp
      );
      const nextSt = computeSingleMedalStatus(
        def,
        draftState,
        nextWealthLevel,
        nextWealthExp,
        nextCharmExp
      );

      if (nextSt.currentLevel > prevSt.currentLevel) {
        const isNew = prevSt.currentLevel === 0;
        if (isNew) {
          nextUnlockedDates[def.id] = getTodayDDMMYYYY();
          nextShowcaseIds = [def.id, ...nextShowcaseIds.filter((id) => id !== def.id)].slice(0, 10);
          nextPrimaryId = def.id;
        }
        newlyUnlockedOrUpgraded.push({
          titleAr: def.titleAr,
          newLevel: nextSt.currentLevel,
          isNew,
        });
      }
    }

    const finalState: MedalProgressState = {
      counters: nextCounters,
      unlockedDates: nextUnlockedDates,
      showcaseIds: nextShowcaseIds,
      equippedPrimaryMedalId: nextPrimaryId,
    };

    setMedalState(finalState);

    if (nextPrimaryId !== profile.equippedMedalId) {
      setProfile((p) => ({ ...p, equippedMedalId: nextPrimaryId }));
    }

    if (newlyUnlockedOrUpgraded.length > 0) {
      const nowStamp = Date.now();
      const systemEntries: ChatMessage[] = newlyUnlockedOrUpgraded.map((item, idx) => ({
        id: `msg-medal-${nowStamp}-${idx}`,
        sender: 'MYAW System',
        preview: item.isNew
          ? `🏅 مبروك! تم فتح ميدالية "${item.titleAr}" (المستوى ${item.newLevel})، تمت إضافتها لحسابك تلقائيا ✨`
          : `🏅 مبروك! ترقية ميدالية! ${item.titleAr} → المستوى ${item.newLevel}، تمت إضافتها لحسابك تلقائيا ✨`,
        time: 'الآن',
        unread: true,
      }));
      setMessages((prevMsgs) => [...systemEntries, ...prevMsgs]);
    }
  };

  const handleUpdateMedalState = (next: MedalProgressState) => {
    setMedalState(next);
    if (next.equippedPrimaryMedalId && next.equippedPrimaryMedalId !== profile.equippedMedalId) {
      setProfile((p) => ({ ...p, equippedMedalId: next.equippedPrimaryMedalId }));
    }
  };

  const handleOpenRoomGiftFromMedal = (giftId?: string) => {
    if (giftId) {
      setPendingRoomGiftId(giftId);
    }
    navigateTo('room');
  };

  const handleLaunchGameById = (_gameId: string) => {
    navigateTo('room');
    showToast('🎮 ادخل أي غرفة واضغط على أيقونة الألعاب بالأسفل للعب');
  };

  const activateSvipTier = (lvl: number, customLabel?: string) => {
    const svipCfg = getSvipTierConfig(lvl);
    const svipItems = buildSvipBackpackItems(svipCfg);
    const nextWExp = wealthExp + svipCfg.monthlyCoins;
    setSvipLevel(svipCfg.level);
    setCoins((c) => c + svipCfg.monthlyCoins);
    setWealthExp(nextWExp);
    playWinSound(false, svipCfg.level >= 5);
    setBackpackItems((prev) => [
      ...svipItems,
      ...prev.filter((it) => !it.id.startsWith('svip-pack-')),
    ]);
    setProfile((prev) => ({
      ...prev,
      activeSvipTier: svipCfg.level,
      equippedSvipFrameTier: svipCfg.level,
      equippedBackpackFrameId: 'svip-pack-frame',
      equippedCarId: 'svip-pack-vehicle',
      equippedCardBgId: 'svip-pack-bg',
      equippedEntranceId: 'svip-pack-entrance',
      equippedEventTitleId: 'svip-pack-title',
      equippedBubbleId: 'svip-pack-bubble',
    }));
    syncAndAdvanceMedals({}, nextWExp, charmExp);
    triggerGlobalBanner(
      `👑 ${profile.name} activated ${svipCfg.code} · ${svipCfg.guardianName}! All SVIP features & +${svipCfg.monthlyCoinsLabel} Coins active ✨`
    );
    showToast(
      customLabel
        ? `👑 ${customLabel} (${svipCfg.code} +${svipCfg.monthlyCoinsLabel} 🪙)`
        : `👑 ${svipCfg.code} Active! +${svipCfg.monthlyCoinsLabel} Coins, Room Info Card, Vehicle & All Perks Unlocked`
    );
  };

  // SMIXE CHAT In-Room Game Spin Handler
  const handleSpinResult = (
    bet: number,
    win: number,
    label: string,
    isJackpot?: boolean
  ) => {
    setCoins((prev) => Math.max(0, prev - bet + win));
    const nextWExp = bet > 0 ? wealthExp + bet : wealthExp;
    if (bet > 0) {
      setWealthExp(nextWExp);
    }
    const isSuperLionContext = label.includes('SUPER LION');
    if (win > 0) {
      appendRewardRecord({
        title: isJackpot ? 'Jackpot Rewards' : 'Game Rewards',
        amountCoins: win,
        unitLabel: 'coins',
        source: label || 'Super Lion',
      });
    }
    if (win >= GAME_BANNER_MIN_COINS) {
      showGameBar(profile.name, win, 1);
    }
    if (!isSuperLionContext && label) {
      showToast(label);
    }

    const deltas: Record<string, number> = {};
    for (const def of MEDAL_CATALOG) {
      if (def.linkedGameIds?.includes('super-lion')) {
        if (def.id === 'greedy-king') {
          if (bet > 0) deltas[def.id] = (deltas[def.id] ?? 0) + bet;
        } else {
          deltas[def.id] = (deltas[def.id] ?? 0) + 1;
        }
      }
    }
    syncAndAdvanceMedals(deltas, nextWExp, charmExp);
  };

  const handleWalletAddCoins = (amount: number, label: string, svipReward?: number) => {
    if (isActiveWalletFrozen || isActiveAccountBanned) {
      showToast('⛔ Wallet is frozen — transactions disabled.');
      return;
    }
    const nextWExp = wealthExp + amount;
    setCoins((prev) => prev + amount);
    setWealthExp(nextWExp);
    if (svipReward && svipReward > svipLevel) {
      setSvipLevel(svipReward);
    }
    setWalletCoinRecords((prev) => [
      {
        id: `crec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        orderId: `SMX-${Math.floor(100000 + Math.random() * 900000)}`,
        method: label,
        coins: amount,
        priceText: 'Recharge',
        time: formatRecordTimestamp(),
      },
      ...prev,
    ]);
    if (
      !label.includes('BD Cash Exchange') &&
      !label.includes('Official Agent Credit') &&
      !label.includes('Invite Friends Reward')
    ) {
      const usdMatch = label.match(/([\d.]+)\s*\$|\$([\d.]+)/);
      const parsedUsd = usdMatch
        ? Number(usdMatch[1] ?? usdMatch[2] ?? 0)
        : Number((amount / 500_000_000).toFixed(2));
      if (parsedUsd > 0) {
        recordBdFriendRecharge(activeId, profile.name, parsedUsd, label);
      }
      recordInviteFriendRecharge(activeId, profile.name, amount);
      if (
        !label.includes('Bonus Coins') &&
        !label.includes('Weekly Recharge Reward') &&
        !label.includes('Monthly Recharge Reward')
      ) {
        recordUserRechargeCoins(activeId, amount);
      }
    }
    syncAndAdvanceMedals({}, nextWExp, charmExp);
    playCoinSound(false);
    showToast(`تم الشحن +${amount.toLocaleString()} 🪙 (${label})`);
  };

  const handlePurchaseFirstRechargePack = (
    pack: FirstRechargePack
  ): { ok: boolean; message: string; claim?: FirstRechargeClaimRecord } => {
    if (isActiveWalletFrozen || isActiveAccountBanned) {
      return {
        ok: false,
        message: '⛔ Wallet is frozen — transactions disabled.',
      };
    }
    const monthKey = getCurrentMonthKey();
    const existingClaim = firstRechargeClaims[activeId];
    if (existingClaim && existingClaim.monthKey === monthKey) {
      return {
        ok: false,
        message: 'Claimed - Renews next month',
      };
    }

    const vipExpiresAt = computeExpiryDateLabel(pack.durationDays);
    const vipExpiresAtMs = Date.now() + pack.durationDays * 24 * 60 * 60 * 1000;
    const nowTs = formatRecordTimestamp();

    const newClaim: FirstRechargeClaimRecord = {
      userId: activeId,
      monthKey,
      packId: pack.id,
      vipLevel: pack.vipLevel,
      totalCoins: pack.totalCoins,
      claimedAt: nowTs,
      vipExpiresAt,
      vipExpiresAtMs,
    };

    const nextWExp = wealthExp + pack.totalCoins;
    setCoins((prev) => prev + pack.totalCoins);
    setWealthExp(nextWExp);

    // Activate selected VIP level immediately for 5 days and persist expiry per user
    activateVipTier(pack.vipLevel);
    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === activeId);
      if (exists) {
        return prev.map((u) =>
          u.id === activeId
            ? {
                ...u,
                vipType: 'vip',
                vipTier: pack.vipLevel,
                vipDays: pack.durationDays,
                vipExpiresAt,
              }
            : u
        );
      }
      return [
        ...prev,
        {
          ...createDefaultManagedUser(activeId),
          vipType: 'vip',
          vipTier: pack.vipLevel,
          vipDays: pack.durationDays,
          vipExpiresAt,
        },
      ];
    });

    setFirstRechargeClaims((prev) => ({
      ...prev,
      [activeId]: newClaim,
    }));

    setWalletCoinRecords((prev) => [
      {
        id: `crec-fr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        orderId: `FR-${Math.floor(100000 + Math.random() * 900000)}`,
        method: `First Recharge Pack (${pack.priceText}) · VIP ${pack.vipLevel} (5 Days)`,
        coins: pack.totalCoins,
        priceText: pack.priceText,
        time: nowTs,
      },
      ...prev,
    ]);

    if (pack.priceAmount > 0) {
      recordBdFriendRecharge(
        activeId,
        profile.name,
        pack.priceAmount,
        `First Recharge (${pack.priceText})`
      );
    }
    if (pack.totalCoins > 0) {
      recordInviteFriendRecharge(activeId, profile.name, pack.totalCoins);
      recordUserRechargeCoins(activeId, pack.totalCoins);
    }

    syncAndAdvanceMedals({}, nextWExp, charmExp);
    playWinSound(false, true);

    const message = `First Recharge Success! VIP ${pack.vipLevel} activated for 5 days (expires ${vipExpiresAt}) + ${pack.totalCoins.toLocaleString()} Coins added!`;
    showToast(message);

    return {
      ok: true,
      message,
      claim: newClaim,
    };
  };

  const handlePurchaseVipTier = (tier: VipTierConfig) => {
    if (isActiveWalletFrozen || isActiveAccountBanned) {
      showToast('⛔ Wallet is frozen — transactions disabled.');
      return;
    }
    const vipExpiresAt = computeExpiryDateLabel(tier.days);
    activateVipTier(tier.level);
    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === activeId);
      if (exists) {
        return prev.map((u) =>
          u.id === activeId
            ? {
                ...u,
                vipType: 'vip',
                vipTier: tier.level,
                vipDays: tier.days,
                vipExpiresAt,
              }
            : u
        );
      }
      return [
        ...prev,
        {
          ...createDefaultManagedUser(activeId),
          vipType: 'vip',
          vipTier: tier.level,
          vipDays: tier.days,
          vipExpiresAt,
        },
      ];
    });
    setCoins((c) => c + tier.bonusCoins);
    setWalletCoinRecords((prev) => [
      {
        id: `crec-vip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        orderId: `VIP-${Math.floor(100000 + Math.random() * 900000)}`,
        method: `VIP ${tier.level} (${tier.days} Days) Bonus Coins`,
        coins: tier.bonusCoins,
        priceText: `$${tier.priceUSD}`,
        time: formatRecordTimestamp(),
      },
      ...prev,
    ]);
    playWinSound(false, true);
    showToast(
      `👑 VIP ${tier.level} (${tier.days}d) activated! +${tier.bonusText} Bonus Coins added (expires ${vipExpiresAt})`
    );
  };

  const applyVipOnlyWithDays = (vipLevel: number, vipDays: number) => {
    const vipExpiresAt = computeExpiryDateLabel(vipDays);
    // ONLY VIP + Coins — intentionally does NOT grant car, frame, background, chatbox, medal, or title
    setProfile((prev) => ({
      ...prev,
      activeVipTier: vipLevel,
    }));
    setManagedUsers((prev) => {
      const exists = prev.some((u) => u.id === activeId);
      if (exists) {
        return prev.map((u) =>
          u.id === activeId
            ? {
                ...u,
                vipType: 'vip',
                vipTier: vipLevel,
                vipDays,
                vipExpiresAt,
              }
            : u
        );
      }
      return [
        ...prev,
        {
          ...createDefaultManagedUser(activeId),
          vipType: 'vip',
          vipTier: vipLevel,
          vipDays,
          vipExpiresAt,
        },
      ];
    });
    return vipExpiresAt;
  };

  const handleClaimWeeklyReward = (
    reward: WeeklyRechargeReward
  ): { ok: boolean; message: string } => {
    const current = normalizeUserRechargeLedger(rechargeRewardsStore[activeId]);
    if (current.weeklyRechargeCoins < reward.recharge) {
      return { ok: false, message: `Recharge ${reward.rechargeText} this week to unlock.` };
    }
    if (current.claimedWeeklyTiers.includes(reward.recharge)) {
      return { ok: false, message: 'Already claimed this week.' };
    }
    setRechargeRewardsStore((prev) => ({
      ...prev,
      [activeId]: {
        ...current,
        claimedWeeklyTiers: [...current.claimedWeeklyTiers, reward.recharge],
      },
    }));
    const expiresAt = applyVipOnlyWithDays(reward.vipLevel, reward.vipDays);
    setCoins((c) => c + reward.coins);
    setWalletCoinRecords((prev) => [
      {
        id: `crec-wk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        orderId: `WKR-${Math.floor(100000 + Math.random() * 900000)}`,
        method: `Weekly Recharge Reward (${reward.rechargeText}) · VIP${reward.vipLevel} (${reward.vipDays}d)`,
        coins: reward.coins,
        priceText: reward.rebate,
        time: formatRecordTimestamp(),
      },
      ...prev,
    ]);
    playWinSound(false, true);
    return {
      ok: true,
      message: `Claimed! VIP${reward.vipLevel} (${reward.vipDays}d, until ${expiresAt}) + ${reward.coinsText} Coins`,
    };
  };

  const handleClaimMonthlyReward = (
    reward: MonthlyRechargeReward
  ): { ok: boolean; message: string } => {
    const current = normalizeUserRechargeLedger(rechargeRewardsStore[activeId]);
    if (current.monthlyRechargeCoins < reward.recharge) {
      return { ok: false, message: `Recharge ${reward.rechargeText} this month to unlock.` };
    }
    if (current.claimedMonthlyTiers.includes(reward.recharge)) {
      return { ok: false, message: 'Already claimed this month.' };
    }
    setRechargeRewardsStore((prev) => ({
      ...prev,
      [activeId]: {
        ...current,
        claimedMonthlyTiers: [...current.claimedMonthlyTiers, reward.recharge],
      },
    }));
    const expiresAt = applyVipOnlyWithDays(reward.vipLevel, reward.vipDays);
    setCoins((c) => c + reward.coins);
    setWalletCoinRecords((prev) => [
      {
        id: `crec-mo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        orderId: `MOR-${Math.floor(100000 + Math.random() * 900000)}`,
        method: `Monthly Recharge Reward (${reward.rechargeText}) · VIP${reward.vipLevel} (${reward.vipDays}d)`,
        coins: reward.coins,
        priceText: 'VIP+Coins',
        time: formatRecordTimestamp(),
      },
      ...prev,
    ]);
    playWinSound(false, true);
    return {
      ok: true,
      message: `Claimed! VIP${reward.vipLevel} (${reward.vipDays}d, until ${expiresAt}) + ${reward.coinsText} Coins (Only VIP + Coins)`,
    };
  };

  const handleClaimDailySignIn = () => {
    if (hasSignedInToday) return;
    const claimDay = Math.min(7, effectiveSignInStreak + 1);
    const reward = DAILY_SIGNIN_REWARDS[claimDay - 1] ?? DAILY_SIGNIN_REWARDS[0];
    const nowMs = Date.now();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const nowTs = formatRecordTimestamp();

    const nextWExp = wealthExp + reward.coins;
    setCoins((prev) => prev + reward.coins);
    setWealthExp(nextWExp);
    syncAndAdvanceMedals({}, nextWExp, charmExp);

    setWalletCoinRecords((prev) => [
      {
        id: `crec-signin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        orderId: `SIGN-${claimDay}-${Math.floor(1000 + Math.random() * 9000)}`,
        method: `Daily Sign-in Day ${claimDay}`,
        coins: reward.coins,
        priceText: 'Daily Sign-in',
        time: nowTs,
      },
      ...prev,
    ]);

    let nextFrameExp = activeUserSignInState.frameExpiresAtMs ?? null;
    let nextEntranceExp = activeUserSignInState.entranceExpiresAtMs ?? null;
    let nextVip1Exp = activeUserSignInState.vip1ExpiresAtMs ?? null;
    let extraMsg = '';

    if (reward.bonusType === 'frame') {
      nextFrameExp = nowMs + threeDaysMs;
      setBackpackItems((prev) => [
        {
          id: 'signin-day5-frame',
          category: 'frame',
          name: 'Royal Violet Gold Frame (اطار)',
          subtitle: 'Daily Sign-in Day 5 Reward',
          durationLabel: '3 days left',
          expired: false,
          owned: true,
          priceCoins: 0,
          videoUrl: DAY5_FRAME_VIDEO_URL,
          chromaMode: 'flood_black',
          visualVariant: 'daily_day5_frame',
          accentFrom: '#F5C518',
          accentTo: '#9333EA',
          glowColor: 'rgba(192, 132, 252, 0.8)',
        },
        ...prev.filter((it) => it.id !== 'signin-day5-frame'),
      ]);
      setProfile((prev) => ({
        ...prev,
        equippedBackpackFrameId: 'signin-day5-frame',
      }));
      extraMsg = ' + Frame (اطار) 3 Days!';
    } else if (reward.bonusType === 'entrance') {
      nextEntranceExp = nowMs + threeDaysMs;
      setBackpackItems((prev) => [
        {
          id: 'signin-day6-entrance',
          category: 'entrance',
          name: 'Neon Drift Car Entrance (دخولية)',
          subtitle: 'Daily Sign-in Day 6 Reward',
          durationLabel: '3 days left',
          expired: false,
          owned: true,
          priceCoins: 0,
          videoUrl: DAY6_ENTRANCE_VIDEO_URL,
          visualVariant: 'ent_aurora',
          accentFrom: '#38BDF8',
          accentTo: '#9333EA',
          glowColor: 'rgba(147, 51, 234, 0.8)',
        },
        ...prev.filter((it) => it.id !== 'signin-day6-entrance'),
      ]);
      setProfile((prev) => ({
        ...prev,
        equippedEntranceId: 'signin-day6-entrance',
      }));
      extraMsg = ' + Entrance Effect (دخولية) 3 Days!';
    } else if (reward.bonusType === 'vip1') {
      nextVip1Exp = nowMs + threeDaysMs;
      const vipExpiresAt = computeExpiryDateLabel(3);
      if ((profile.activeVipTier ?? 0) < 1) {
        activateVipTier(1);
        setManagedUsers((prev) => {
          const exists = prev.some((u) => u.id === activeId);
          if (exists) {
            return prev.map((u) =>
              u.id === activeId
                ? {
                    ...u,
                    vipType: 'vip',
                    vipTier: 1,
                    vipDays: 3,
                    vipExpiresAt,
                  }
                : u
            );
          }
          return [
            ...prev,
            {
              ...createDefaultManagedUser(activeId),
              vipType: 'vip',
              vipTier: 1,
              vipDays: 3,
              vipExpiresAt,
            },
          ];
        });
      }
      extraMsg = ' + VIP 1 (3 Days) Big Reward!';
    }

    setDailySignInByUser((prev) => ({
      ...prev,
      [activeId]: {
        streak: claimDay,
        lastSignInDate: todaySignInDateKey,
        lastAutoPopupDate: todaySignInDateKey,
        frameExpiresAtMs: nextFrameExp,
        entranceExpiresAtMs: nextEntranceExp,
        vip1ExpiresAtMs: nextVip1Exp,
      },
    }));

    if (claimDay >= 5) {
      playWinSound(false, true);
    } else {
      playCoinSound(false);
    }

    appendRewardRecord({
      title: `Daily Sign-in Day ${claimDay}`,
      amountCoins: reward.coins,
      unitLabel: 'coins',
      source: 'Daily Sign-in',
    });
    if (reward.bonusType === 'frame') {
      appendRewardRecord({
        title: 'Daily Sign-in Frame',
        amountDisplay: 'x3d',
        unitLabel: 'Profile photo',
        source: `Day ${claimDay}`,
      });
    }

    // Deliver reward notifications privately to Inbox (no blocking popup over the Sign-In modal)
    const privateMsgText =
      reward.bonusType === 'frame'
        ? `🎁 رسالة خاصة: مبروك! ربحتي الإطار ديال اليوم 5 + ${reward.coins.toLocaleString()} عملة، راه تحط ليك فالتصويرة ديالك.`
        : reward.bonusType === 'entrance'
          ? `🎁 رسالة خاصة: مبروك! ربحتي الدخولية ديال اليوم 6 + ${reward.coins.toLocaleString()} عملة، من دابا ملي تدخل للغرفة غادي تبان ليك الدخولية ديال الطموبيل.`
          : reward.bonusType === 'vip1'
            ? `🎁 رسالة خاصة: مبروك! ربحتي VIP خاص ديال اليوم 7 + ${reward.coins.toLocaleString()} عملة، راه بان ليك دابا. واصل تسجيل الدخول كل يوم.`
            : `🎁 رسالة خاصة: ربحتي ${reward.coins.toLocaleString()} عملة ديال اليوم ${claimDay}${extraMsg}`;
    pushPrivateSystemMessage(`Daily Sign-In · Day ${claimDay}`, privateMsgText);
  };

  const handleExchangeDiamonds = (diamondAmount: number): DiamondExchangeResult => {
    if (isActiveWalletFrozen || isActiveAccountBanned) {
      return {
        ok: false,
        diamondsExchanged: 0,
        userCoinsReceived: 0,
        officialCoinsSent: 0,
        message: '⛔ Wallet is frozen — exchange disabled.',
      };
    }
    const cleanAmount = Math.floor(diamondAmount);
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      return {
        ok: false,
        diamondsExchanged: 0,
        userCoinsReceived: 0,
        officialCoinsSent: 0,
        message: 'Please enter a valid diamond amount',
      };
    }
    if (diamonds < cleanAmount) {
      return {
        ok: false,
        diamondsExchanged: cleanAmount,
        userCoinsReceived: 0,
        officialCoinsSent: 0,
        message: 'Insufficient diamonds in your wallet',
      };
    }

    // Exact 33% to exchanging user, 67% to Official Account Wallet (100% total)
    const userCoinsReceived = Math.floor(cleanAmount * 0.33);
    const officialCoinsSent = cleanAmount - userCoinsReceived;
    const nowTs = formatRecordTimestamp();
    const exOrderId = `EX-${Math.floor(100000 + Math.random() * 900000)}`;

    setDiamonds((d) => Math.max(0, d - cleanAmount));
    setCoins((c) => c + userCoinsReceived);
    setOfficialExchangeWallet((w) => w + officialCoinsSent);

    setWalletDiamondRecords((prev) => [
      {
        id: `drec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        title: 'Diamond Exchange',
        amount: -cleanAmount,
        timestamp: nowTs,
        sublabel: `Received ${userCoinsReceived.toLocaleString()} Coins (33%)`,
      },
      ...prev,
    ]);

    setWalletCoinRecords((prev) => [
      {
        id: `crec-usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        orderId: exOrderId,
        method: 'Diamond Exchange (33%)',
        coins: userCoinsReceived,
        priceText: `${cleanAmount.toLocaleString()} 💎`,
        time: nowTs,
      },
      ...prev,
    ]);

    playCoinSound(false);
    const message = `Exchanged ${cleanAmount.toLocaleString()} Diamonds = ${userCoinsReceived.toLocaleString()} Coins received`;

    const now = new Date();
    setSystemMessagesStore((prev) => ({
      ...prev,
      officialAssistant: [
        {
          id: `oa-ex-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
          senderName: 'Official Assistant',
          timestamp: formatShortTime(now),
          title: '💎 Diamond Exchange',
          text: `You exchanged ${cleanAmount.toLocaleString()} Diamonds and received ${userCoinsReceived.toLocaleString()} Coins in your wallet. (${exOrderId})`,
          unread: true,
        },
        ...prev.officialAssistant,
      ].slice(0, 80),
      unreadCounts: {
        ...prev.unreadCounts,
        official_assistant: (prev.unreadCounts.official_assistant ?? 0) + 1,
      },
    }));

    return {
      ok: true,
      diamondsExchanged: cleanAmount,
      userCoinsReceived,
      officialCoinsSent,
      message,
    };
  };

  const handlePurchaseBackpackItem = (item: BackpackItem): boolean => {
    if (coins < item.priceCoins) {
      showToast('Insufficient coins — top up in Wallet');
      return false;
    }
    setCoins((prev) => prev - item.priceCoins);
    setWealthExp((prev) => prev + item.priceCoins);
    setBackpackItems((prev) =>
      prev.map((it) =>
        it.id === item.id
          ? {
              ...it,
              owned: true,
              expired: false,
              durationLabel:
                it.category === 'ring' ? 'Permanent' : it.videoUrl ? '7 days' : '7 day',
            }
          : it
      )
    );
    if (item.category === 'frame') {
      setProfile((prev) => ({
        ...prev,
        equippedBackpackFrameId: item.id,
      }));
    }
    playCoinSound(false);
    showToast(`✓ Purchased ${item.name} and activated for 7 days!`);
    return true;
  };

  const handleBdClaimLevelReward = (
    levelCfg: BdLevelConfig
  ): { ok: boolean; message: string } => {
    const ledger = bdState.ledgersByOwner[activeId] ?? createEmptyBdLedger(activeId);
    if (ledger.friendsRechargeUsd < levelCfg.targetRechargeUsd) {
      return {
        ok: false,
        message: `Requires ${levelCfg.targetRechargeUsd} USD Friends' Recharges first.`,
      };
    }
    if (ledger.claimedLevels.includes(levelCfg.level)) {
      return {
        ok: false,
        message: `BD ${levelCfg.code} reward is already claimed this week.`,
      };
    }

    const nowTs = formatRecordTimestamp();
    const cashPayoutUsd = levelCfg.level === 12 ? 0 : levelCfg.cashUsd;
    setBdState((prev) => {
      const current = prev.ledgersByOwner[activeId] ?? createEmptyBdLedger(activeId);
      if (current.claimedLevels.includes(levelCfg.level)) return prev;
      return {
        ...prev,
        ledgersByOwner: {
          ...prev.ledgersByOwner,
          [activeId]: {
            ...current,
            cashBalanceUsd: Number((current.cashBalanceUsd + cashPayoutUsd).toFixed(2)),
            totalRewardsUsd: Number((current.totalRewardsUsd + cashPayoutUsd).toFixed(2)),
            claimedLevels: [...current.claimedLevels, levelCfg.level],
            records: [
              {
                id: `bdrec-claim-${levelCfg.level}-${Date.now()}`,
                bdOwnerId: activeId,
                type: 'reward' as const,
                title: `BD ${levelCfg.code} Reward Claimed`,
                amountUsd: cashPayoutUsd,
                timestamp: nowTs,
              },
              ...current.records,
            ].slice(0, 80),
          },
        },
      };
    });

    // Grant 7-day Avatar Frame, Vehicle, and BD Badge items to Backpack
    const bdRewardItems: BackpackItem[] = [
      {
        id: `bd-frame-lv${levelCfg.level}`,
        category: 'frame',
        name: levelCfg.frameName,
        subtitle: `BD ${levelCfg.code} Reward`,
        durationLabel: '7 days left',
        owned: true,
        expired: false,
        priceCoins: 0,
        image: levelCfg.frameImage,
        visualVariant: 'golden_lion',
        accentFrom: '#FFD700',
        accentTo: '#B45309',
        glowColor: 'rgba(255, 215, 0, 0.72)',
      },
      ...(levelCfg.hasVehicle && levelCfg.vehicleImage
        ? [
            {
              id: `bd-vehicle-lv${levelCfg.level}`,
              category: 'car' as const,
              name: levelCfg.vehicleName ?? `BD ${levelCfg.code} Vehicle`,
              subtitle: `BD ${levelCfg.code} Reward`,
              durationLabel: '7 days left',
              owned: true,
              expired: false,
              priceCoins: 0,
              image: levelCfg.vehicleImage,
              visualVariant: 'gold_lambo',
              accentFrom: '#E2E8F0',
              accentTo: '#475569',
              glowColor: 'rgba(203, 213, 225, 0.7)',
            },
          ]
        : []),
      ...(levelCfg.hasBadge && levelCfg.badgeImage
        ? [
            {
              id: `bd-badge-lv${levelCfg.level}`,
              category: 'title' as const,
              name: levelCfg.badgeName ?? `BD ${levelCfg.code} Badge`,
              subtitle: `BD ${levelCfg.code} Badge`,
              durationLabel: '7 days left',
              owned: true,
              expired: false,
              priceCoins: 0,
              image: levelCfg.badgeImage,
              visualVariant: 'title_king',
              accentFrom: '#10B981',
              accentTo: '#047857',
              glowColor: 'rgba(16, 185, 129, 0.7)',
            },
          ]
        : []),
    ];

    setBackpackItems((prev) => [
      ...bdRewardItems,
      ...prev.filter((it) => !bdRewardItems.some((r) => r.id === it.id)),
    ]);

    playWinSound(false, true);
    return {
      ok: true,
      message:
        levelCfg.level === 12
          ? `Claimed BD ${levelCfg.code} 7-day rewards (Frame + Vehicle + Badge)!`
          : `Claimed ${levelCfg.cashUsd.toFixed(1)} USD + BD ${levelCfg.code} 7-day rewards!`,
    };
  };

  const handleSendWelcomePackage = (
    targetFriendId: string
  ): { ok: boolean; message: string } => {
    const cleanTargetId = targetFriendId.trim();
    const ledger = bdState.ledgersByOwner[activeId] ?? createEmptyBdLedger(activeId);
    const linked = ledger.linkedFriends.find((f) => f.friendId === cleanTargetId);
    if (!linked) {
      return { ok: false, message: 'Not linked to BD code' };
    }
    let claimedDevices: string[] = [];
    let pendingMap: Record<
      string,
      { bdOwnerId: string; sentAt: number; claimed?: boolean }
    > = {};
    try {
      const c = JSON.parse(
        window.localStorage.getItem(BD_WELCOME_CLAIMED_DEVICES_KEY) || '[]'
      );
      if (Array.isArray(c)) claimedDevices = c;
    } catch {
      claimedDevices = [];
    }
    try {
      const p = JSON.parse(
        window.localStorage.getItem(BD_WELCOME_PENDING_KEY) || '{}'
      );
      if (p && typeof p === 'object') pendingMap = p;
    } catch {
      pendingMap = {};
    }

    if (pendingMap[cleanTargetId]?.claimed) {
      return { ok: false, message: 'Already claimed' };
    }

    const eligibility = checkWelcomeEligibility({
      createdAtMs: inviteState.accountCreatedAtMs?.[cleanTargetId] ?? Date.now(),
      invitedByBD: bdState.friendToOwner[cleanTargetId] ?? activeId,
      deviceId: '',
      claimedDevices,
    });
    if (!eligibility.ok) {
      return { ok: false, message: eligibility.msg };
    }

    pendingMap[cleanTargetId] = {
      bdOwnerId: activeId,
      sentAt: Date.now(),
      claimed: false,
    };
    try {
      window.localStorage.setItem(BD_WELCOME_PENDING_KEY, JSON.stringify(pendingMap));
    } catch {
      // ignore storage errors
    }

    pushPrivateSystemMessage(
      '🎁 BD Welcome Package Invitation',
      `BD Owner (${profile.name} · ID ${activeId}) sent you a Welcome Package for ID ${cleanTargetId}: VIP1 (${BD_WELCOME_DAYS} days) + 5B Coins. Open Get Cash → Welcome Package to accept!`
    );
    playWinSound(false, true);
    return { ok: true, message: 'Invitation sent!' };
  };

  const handleAcceptWelcomePackage = (): { ok: boolean; message: string } => {
    let claimedDevices: string[] = [];
    let pendingMap: Record<
      string,
      { bdOwnerId: string; sentAt: number; claimed?: boolean }
    > = {};
    try {
      const c = JSON.parse(
        window.localStorage.getItem(BD_WELCOME_CLAIMED_DEVICES_KEY) || '[]'
      );
      if (Array.isArray(c)) claimedDevices = c;
    } catch {
      claimedDevices = [];
    }
    try {
      const p = JSON.parse(
        window.localStorage.getItem(BD_WELCOME_PENDING_KEY) || '{}'
      );
      if (p && typeof p === 'object') pendingMap = p;
    } catch {
      pendingMap = {};
    }

    const pending = pendingMap[activeId];
    if (!pending || pending.claimed) {
      return { ok: false, message: 'No pending welcome package invitation.' };
    }

    const eligibility = checkWelcomeEligibility({
      createdAtMs: inviteState.accountCreatedAtMs?.[activeId] ?? Date.now(),
      invitedByBD: bdState.friendToOwner[activeId] ?? pending.bdOwnerId,
      deviceId,
      claimedDevices,
    });
    if (!eligibility.ok) {
      return { ok: false, message: eligibility.msg };
    }

    // Grant VIP1 for 5 days
    const expiresAt = computeExpiryDateLabel(BD_WELCOME_DAYS);
    setManagedUsers((prev) =>
      prev.map((u) =>
        u.id === activeId
          ? {
              ...u,
              vipType: 'vip' as const,
              vipTier: 1,
              vipDays: BD_WELCOME_DAYS,
              vipExpiresAt: expiresAt,
            }
          : u
      )
    );
    activateVipTier(1);

    // Grant 5B Coins
    setCoins((prev) => prev + BD_WELCOME_COINS);

    // Lock this device so the same phone cannot claim twice
    pendingMap[activeId] = { ...pending, claimed: true };
    const nextClaimed = deviceId
      ? Array.from(new Set([...claimedDevices, deviceId]))
      : claimedDevices;
    try {
      window.localStorage.setItem(BD_WELCOME_PENDING_KEY, JSON.stringify(pendingMap));
      window.localStorage.setItem(
        BD_WELCOME_CLAIMED_DEVICES_KEY,
        JSON.stringify(nextClaimed)
      );
    } catch {
      // ignore storage errors
    }

    playWinSound(false, true);
    return {
      ok: true,
      message: `Welcome! VIP1 (${BD_WELCOME_DAYS} days) + 5B Coins`,
    };
  };

  const handleBdExchangeCashToCoins = (
    pack: BdExchangePack
  ): { ok: boolean; message: string } => {
    const ledger = bdState.ledgersByOwner[activeId] ?? createEmptyBdLedger(activeId);
    if (ledger.cashBalanceUsd + 1e-6 < pack.usdAmount) {
      return {
        ok: false,
        message: `Insufficient Cash Balance (${ledger.cashBalanceUsd.toFixed(2)} USD < ${pack.usdLabel}).`,
      };
    }

    const nowTs = formatRecordTimestamp();
    setBdState((prev) => {
      const current = prev.ledgersByOwner[activeId] ?? createEmptyBdLedger(activeId);
      if (current.cashBalanceUsd + 1e-6 < pack.usdAmount) return prev;
      return {
        ...prev,
        ledgersByOwner: {
          ...prev.ledgersByOwner,
          [activeId]: {
            ...current,
            cashBalanceUsd: Math.max(
              0,
              Number((current.cashBalanceUsd - pack.usdAmount).toFixed(2))
            ),
            records: [
              {
                id: `bdrec-ex-${Date.now()}`,
                bdOwnerId: activeId,
                type: 'exchange' as const,
                title: `Exchange ${pack.usdLabel} → ${pack.coinsLabel}`,
                amountUsd: pack.usdAmount,
                coinsDelta: pack.coins,
                timestamp: nowTs,
              },
              ...current.records,
            ].slice(0, 80),
          },
        },
      };
    });

    const nextWExp = wealthExp + pack.coins;
    setCoins((prev) => prev + pack.coins);
    setWealthExp(nextWExp);
    setWalletCoinRecords((prev) => [
      {
        id: `crec-bdex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: activeId,
        orderId: `BDEX-${Math.floor(100000 + Math.random() * 900000)}`,
        method: `BD Cash Exchange (${pack.usdLabel})`,
        coins: pack.coins,
        priceText: pack.usdLabel,
        time: nowTs,
      },
      ...prev,
    ]);
    syncAndAdvanceMedals({}, nextWExp, charmExp);
    playCoinSound(false);
    return {
      ok: true,
      message: `Exchanged ${pack.usdLabel} → +${pack.coins.toLocaleString()} Coins ✓`,
    };
  };

  // Super Admin seat control: supports up to 17 mic seats dynamically (0 = host, 1..17 = mics)
  const handleSeatAction = (
    seatNumber: number,
    action: 'up_mic' | 'toggle_lock' | 'leave',
    overrideMicOn?: boolean,
    silent?: boolean
  ) => {
    if (seatNumber < 0 || seatNumber > 17) return;
    setRoomSeats((prev) => {
      const hasSeat = prev.some((s) => s.seatNumber === seatNumber);
      const nextBase: RoomSeat[] = hasSeat
        ? prev
        : [
            ...prev,
            {
              seatNumber,
              occupant: null,
              isHost: seatNumber === 0,
              isThrone: seatNumber === 0,
              isLocked: false,
            },
          ].sort((a, b) => a.seatNumber - b.seatNumber);

      const target = nextBase.find((s) => s.seatNumber === seatNumber);
      if (!target) return nextBase;

      if (action === 'leave') {
        if (!silent) {
          showToast(seatNumber === 0 ? 'نزلتي من كرسي المضيف' : `نزلتي من المايك ${seatNumber}`);
        }
        return nextBase.map((s) =>
          s.seatNumber === seatNumber
            ? { ...s, occupant: null, occupantId: null, occupantAvatar: null, agoraUid: null }
            : s
        );
      }

      if (action === 'toggle_lock') {
        const nextLocked = !target.isLocked;
        showToast(
          nextLocked
            ? `تم قفل المايك ${seatNumber} 🔒`
            : `تم فتح المايك ${seatNumber} 🔓`
        );
        return nextBase.map((s) =>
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
      }

      // action === 'up_mic': Super Admin unlocks & takes mic even if locked
      if (
        target.occupant &&
        target.occupantId !== activeId &&
        target.occupant !== profile.name
      ) {
        showToast(`المايك ${seatNumber} مشغول بـ ${target.occupant}`);
        return nextBase;
      }

      const effectiveMicOn = overrideMicOn ?? micOn;
      return nextBase.map((s) => {
        if (s.occupantId === activeId || s.occupant === profile.name) {
          return { ...s, occupant: null, occupantId: null, occupantAvatar: null, agoraUid: null };
        }
        if (s.seatNumber === seatNumber) {
          return {
            ...s,
            occupant: profile.name,
            occupantId: activeId,
            isLocked: false,
            isMuted: !effectiveMicOn,
          };
        }
        return s;
      });
    });
  };

  const handleSendRoomGift = (
    gift: RoomGift,
    quantity: number,
    roomId: string,
    recipientMeta?: {
      targetName: string;
      targetSeatNumber?: number;
      recipientUserIds?: string[];
    }
  ): boolean => {
    if (isActiveWalletFrozen || isActiveAccountBanned) {
      showToast('⛔ Account banned / wallet frozen — sending gifts disabled.');
      return false;
    }
    const totalCost = gift.price * quantity;
    if (coins < totalCost) {
      showToast('رصيدك غير كافي — اشحن من Wallet');
      return false;
    }

    const isRebatePro = gift.rebateTier === 'pro';
    const isNormalRebate = !isRebatePro && Boolean(gift.rebateTier === 'normal' || gift.isRebate || gift.tab === 'rebate');
    // Rebate Pro = ONLY 5% of ordinary gift value for EXP/Rankings; Normal Rebate = ONLY 10%; Ordinary gifts = 100%
    const valueRate = isRebatePro ? 0.05 : isNormalRebate ? 0.10 : 1.0;

    const prevWLevel = wealthProgress.level;
    const gainedExp = Math.max(1, Math.round(totalCost * valueRate));
    const nextWExp = wealthExp + gainedExp;
    const hostUser = managedUsers.find((u) => u.roomId === roomId);
    const isSelfRoom = !hostUser || hostUser.id === activeId;
    const nextCExp = isSelfRoom ? charmExp + gainedExp : charmExp;
    const nextWInfo = getLevelProgress(nextWExp, 'wealth');

    setCoins((c) => c - totalCost);
    setWealthExp(nextWExp);
    if (isSelfRoom) {
      setCharmExp(nextCExp);
    }
    recordRoomSupportGift(roomId, totalCost);
    recordInviteFriendGiftSent(activeId, profile.name, totalCost);

    // 100% Gift Payout Rule for ALL gifts:
    // Receiver(s) get 100% of the gift price directly in their Jewels/Diamonds wallet immediately.
    // No division by 1000, no commission, and no agency cut.
    const totalJewelryDeposit = totalCost;
    const fallbackRecipientId = hostUser?.id ?? roomId;
    const normalizeRecipientId = (rawId: string): string => {
      const trimmed = rawId.trim();
      if (!trimmed) return fallbackRecipientId;
      if (trimmed === activeId || trimmed === profile.name || trimmed === 'Adam_Royal') {
        return activeId;
      }
      const matched = managedUsers.find(
        (u) => u.id === trimmed || u.name === trimmed
      );
      return matched ? matched.id : trimmed;
    };

    const rawRecipients =
      recipientMeta?.recipientUserIds && recipientMeta.recipientUserIds.length > 0
        ? recipientMeta.recipientUserIds.map(normalizeRecipientId)
        : [fallbackRecipientId];
    const uniqueRecipients = Array.from(new Set(rawRecipients.filter(Boolean)));
    const recipientList = uniqueRecipients.length > 0 ? uniqueRecipients : [fallbackRecipientId];
    const baseShare = Math.floor(totalJewelryDeposit / recipientList.length);
    const remainder = totalJewelryDeposit % recipientList.length;

    const shareById: Record<string, number> = {};
    recipientList.forEach((recId, idx) => {
      const share = baseShare + (idx < remainder ? 1 : 0);
      if (share > 0) {
        shareById[recId] = (shareById[recId] ?? 0) + share;
      }
      recordReceivedGift(
        recId,
        { id: gift.id, name: gift.name, image: gift.image },
        quantity
      );
    });

    const activeShare = shareById[activeId] ?? 0;
    if (activeShare > 0) {
      setDiamonds((d) => d + activeShare);
    }

    setUserDiamondBalances((prev) => {
      const next = { ...prev };
      Object.entries(shareById).forEach(([recId, addAmt]) => {
        const baseBal =
          typeof next[recId] === 'number'
            ? next[recId]
            : recId === activeId
            ? diamonds
            : managedUsers.find((u) => u.id === recId)?.diamonds ??
              (recId === OWNER_ACCOUNT_ID ? 48_500 : 0);
        next[recId] = baseBal + addAmt;
      });
      try {
        window.localStorage.setItem('smixe_user_diamond_balances_v1', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    setManagedUsers((prev) =>
      prev.map((u) => {
        const addAmt = shareById[u.id] ?? shareById[u.name] ?? 0;
        const isTargetHost = !isSelfRoom && hostUser && u.id === hostUser.id;
        if (addAmt <= 0 && !isTargetHost) return u;
        const targetNextRecExp = isTargetHost
          ? (u.receivingExp ?? INITIAL_CHARM_EXP) + gainedExp
          : u.receivingExp;
        const targetNextRecLevel = isTargetHost
          ? getLevelProgress(targetNextRecExp ?? INITIAL_CHARM_EXP, 'charm').level
          : u.receivingLevel;
        return {
          ...u,
          ...(isTargetHost
            ? {
                receivingExp: targetNextRecExp,
                receivingLevel: targetNextRecLevel,
              }
            : {}),
          ...(addAmt > 0
            ? {
                diamonds: (u.diamonds ?? (u.id === OWNER_ACCOUNT_ID ? 48_500 : 0)) + addAmt,
              }
            : {}),
        };
      })
    );

    // Log Diamond Record entries ("receive gifts") for every receiver
    const giftRecordTimestamp = formatRecordTimestamp();
    const newDiamondEntries: DiamondRecordEntry[] = Object.entries(shareById)
      .filter(([, amt]) => amt > 0)
      .map(([recId, amt], idx) => ({
        id: `drec-gift-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        userId: recId,
        title: 'receive gifts',
        amount: amt,
        timestamp: giftRecordTimestamp,
        sublabel: `${profile.name} · ${gift.name} x${quantity}`,
      }));
    if (newDiamondEntries.length > 0) {
      setWalletDiamondRecords((prev) => [...newDiamondEntries, ...prev]);
    }

    const senderAvatar =
      profile.avatarType === 'custom' && profile.customAvatarUrl
        ? profile.customAvatarUrl
        : profile.avatarType === 'real_cat'
        ? OFFICIAL_MASCOT_IMAGE
        : '/src/assets/images/vip_user_avatar_1796472708211.jpg';
    const targetRoomObj = dynamicRooms.find((r) => r.id === roomId);
    const receiverEntries = Object.entries(shareById)
      .filter(([, amt]) => amt > 0)
      .map(([recId, amt]) => {
        const recUser = managedUsers.find((u) => u.id === recId);
        return {
          id: recId,
          name:
            recUser?.name ??
            (recId === activeId
              ? profile.name
              : recipientMeta?.targetName ?? recId),
          avatar:
            recUser?.avatar ||
            (recId === activeId
              ? senderAvatar
              : OFFICIAL_MASCOT_IMAGE),
          coins: Math.max(1, Math.round(amt * valueRate)),
        };
      });

    recordRealSupportEvent({
      senderId: activeId,
      senderName: profile.name || 'OFFICIEL',
      senderAvatar,
      roomId,
      roomName: targetRoomObj
        ? `${targetRoomObj.flag} ${targetRoomObj.name}`
        : `Room ${roomId}`,
      roomAvatar:
        targetRoomObj?.coverImage ||
        '/src/assets/images/palace_room_bg_1796559229360.jpg',
      totalCoins: gainedExp,
      receivers: receiverEntries,
    });

    playWinSound(false, totalCost >= 25_000);

    // Trigger emerald Lucky Gift banner (ONLY >= x200) OR crimson Fixed Gift banner
    // Rebate/lucky gifts NEVER trigger the red fixed gift banner!
    const isLuckyOrRebateGift =
      Boolean(gift.isRebate) ||
      gift.tab === 'rebate' ||
      gift.rebateTier === 'pro' ||
      gift.rebateTier === 'normal' ||
      gift.id === 'g-lucky' ||
      gift.linkedMedalId === 'lucky-gift' ||
      gift.name.toLowerCase().includes('lucky');
    const senderVipLabel =
      (profile.activeVipTier ?? 0) > 0 ? `VIP${profile.activeVipTier}` : undefined;
    const primaryReceiver = receiverEntries[0];
    const receiverName =
      recipientMeta?.targetName === 'All'
        ? 'All'
        : primaryReceiver?.name ?? recipientMeta?.targetName ?? 'Host';
    const receiverAvatar =
      primaryReceiver?.avatar ??
      targetRoomObj?.coverImage ??
      senderAvatar;

    if (isLuckyOrRebateGift) {
      if (quantity >= 200) {
        enqueueGlobalBanner({
          kind: 'lucky_gift',
          senderName: profile.name || 'OFFICIEL',
          senderAvatar,
          senderVip: senderVipLabel,
          receiverName,
          receiverAvatar,
          giftId: gift.id,
          giftName: gift.name,
          giftIcon: gift.icon,
          giftImage: gift.image,
          multiplier: quantity,
        });
      }
    } else {
      enqueueGlobalBanner({
        kind: 'fixed_gift',
        senderName: profile.name || 'OFFICIEL',
        senderAvatar,
        senderVip: senderVipLabel,
        receiverName,
        receiverAvatar,
        giftId: gift.id,
        giftName: gift.name,
        giftIcon: gift.icon,
        giftImage: gift.image,
        count: quantity,
      });
    }

    // Level up tracking (silent inside room so no big EXP toast or banner blocks gift flow)
    if (nextWInfo.level > prevWLevel) {
      playWinSound(false, true);
      setLevelUpData({
        type: 'wealth',
        oldLevel: prevWLevel,
        newLevel: nextWInfo.level,
        expGained: gainedExp,
      });
    }

    // Automatically advance any Gift Medal / Ranking Points linked to this gift (scaled by policy rate)
    const deltas: Record<string, number> = {};
    if (gift.linkedMedalId) {
      deltas[gift.linkedMedalId] = isRebatePro
        ? Math.max(1, Math.round(quantity * 0.05))
        : isNormalRebate
        ? Math.max(1, Math.round(quantity * 0.1))
        : quantity;
    }
    syncAndAdvanceMedals(deltas, nextWExp, nextCExp, nextWInfo.level);

    return true;
  };

  const handleOpenMessage = (msg: ChatMessage) => {
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, unread: false } : m)));
    if (msg.targetPage) {
      navigateTo(msg.targetPage);
    }
  };

  // Grade / Level Handlers: Sending gift = +100% EXP, Receiving gift = +100% EXP
  // Gift 100000000 = +100000000 EXP. Level up automatically.
  const handleSendGiftExp = (goldAmount: number, giftName: string = 'Gift') => {
    const prevLevel = wealthProgress.level;
    const gainedExp = goldAmount; // Sending gift = +100% EXP (1:1 ratio)
    const nextExp = wealthExp + gainedExp;
    const nextInfo = getLevelProgress(nextExp, 'wealth');
    setWealthExp(nextExp);
    syncAndAdvanceMedals({}, nextExp, charmExp, nextInfo.level);

    if (nextInfo.level > prevLevel) {
      playWinSound(false, true);
      setLevelUpData({
        type: 'wealth',
        oldLevel: prevLevel,
        newLevel: nextInfo.level,
        expGained: gainedExp,
      });
      triggerGlobalBanner(
        `👑 LEVEL UP! ${profile.name} reached Wealth Lv.${nextInfo.level}! (+${formatExp(gainedExp)} EXP) ✨`
      );
      showToast(`🎉 Level Up! Reached Wealth Lv.${nextInfo.level}! (+${formatExp(gainedExp)} EXP)`);
    } else {
      playCoinSound(false);
      showToast(`Sent ${giftName} (+${formatExp(gainedExp)} Wealth EXP)`);
    }
  };

  const handleRecharge = (goldAmount: number) => {
    const prevLevel = wealthProgress.level;
    const nextExp = wealthExp + goldAmount;
    const nextInfo = getLevelProgress(nextExp, 'wealth');
    setWealthExp(nextExp);
    setCoins((c) => c + goldAmount);
    syncAndAdvanceMedals({}, nextExp, charmExp, nextInfo.level);

    if (nextInfo.level > prevLevel) {
      playWinSound(false, true);
      setLevelUpData({
        type: 'wealth',
        oldLevel: prevLevel,
        newLevel: nextInfo.level,
        expGained: goldAmount,
      });
      showToast(`Level Up! Reached Wealth Lv.${nextInfo.level} (+${formatExp(goldAmount)} EXP)`);
    } else {
      showToast(`Recharged +${formatExp(goldAmount)} Gold EXP`);
    }
  };

  const handleReceiveGift = (goldAmount: number, giftName: string) => {
    const prevLevel = charmProgress.level;
    const gainedExp = goldAmount; // Receiving gift = +100% EXP (1:1 ratio)
    const nextExp = charmExp + gainedExp;
    const nextInfo = getLevelProgress(nextExp, 'charm');
    setCharmExp(nextExp);
    syncAndAdvanceMedals({}, wealthExp, nextExp);

    if (nextInfo.level > prevLevel) {
      playWinSound(false, true);
      setLevelUpData({
        type: 'charm',
        oldLevel: prevLevel,
        newLevel: nextInfo.level,
        expGained: gainedExp,
      });
      triggerGlobalBanner(
        `🌸 LEVEL UP! ${profile.name} reached Charm Lv.${nextInfo.level} from ${giftName}! ✨`
      );
      showToast(`🎉 Charm Level Up! Reached Lv.${nextInfo.level} (+${formatExp(gainedExp)} EXP)`);
    } else {
      playCoinSound(false);
      showToast(`Received ${giftName} (+${formatExp(gainedExp)} Charm EXP)`);
    }
  };

  const handleActivateReward = (reward: WealthReward) => {
    setEquippedRewards((prev) => (prev.includes(reward.id) ? prev : [...prev, reward.id]));
    if (reward.category === 'id' && reward.claimedIdValue) {
      setActiveId(reward.claimedIdValue);
      showToast(`Claimed & equipped Premium ID: ${reward.claimedIdValue}`);
    } else if (reward.category === 'club') {
      showToast(`Super Rich Club VIP pass verified for Lv.${wealthProgress.level}`);
    } else {
      showToast(`Activated: ${reward.title}`);
    }
  };

  const handleClaimPremiumId = (sampleId: string, levelRequired: number) => {
    if (wealthProgress.level < levelRequired) {
      showToast(`Reach Wealth Lv.${levelRequired} to claim ID: ${sampleId}`);
      return;
    }
    setActiveId(sampleId);
    showToast(`Profile ID updated to ${sampleId}`);
  };

  const handleToggleEquity = (id: CharmEquityItem['id']) => {
    setEquityToggles((prev) => {
      const nextVal = !prev[id];
      if (id !== 'visitors') {
        showToast(`${id.replace('_', ' ').toUpperCase()} ${nextVal ? 'enabled' : 'disabled'}`);
      }
      return { ...prev, [id]: nextVal };
    });
  };

  const handleJumpLevel = (type: GradeTab, targetLevel: number) => {
    const clamped = Math.max(0, Math.min(targetLevel, MAX_LEVEL));
    const min = getMinExpForLevel(clamped, type);
    const next = getMinExpForLevel(clamped + 1, type);
    const step = next > min ? next - min : getStepExpRequired(clamped);
    const targetExp = clamped === 0 ? 0 : min + Math.round(step * 0.1);

    if (type === 'wealth') {
      setWealthExp(targetExp);
      showToast(`Wealth set to Lv.${clamped} (${formatExp(targetExp)} EXP)`);
    } else {
      setCharmExp(targetExp);
      showToast(`Charm set to Lv.${clamped} (${formatExp(targetExp)} EXP)`);
    }
  };

  const handleResetAll = () => {
    setWealthExp(INITIAL_WEALTH_EXP);
    setCharmExp(INITIAL_CHARM_EXP);
    setCoins(INITIAL_COINS);
    setSvipLevel(0);
    setActiveId(INITIAL_SMIXE_ID);
    setEquippedRewards(['w-1']);
    showToast('Reset to default Lv.1 state (Wealth & Charm 2.5B base)');
  };

  const isGradePage = activePage === 'grade';
  const isWealth = activeTab === 'wealth';
  const isMePage = activePage === 'me';

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        isGradePage
          ? isWealth
            ? 'bg-[#090807] text-[#F5EFE6]'
            : 'bg-[#110618] text-[#FDF2F8]'
          : 'bg-[#07110d] text-white'
      }`}
    >
      <MedalColorFilterDefs />
      {/* Branded Splash Screen */}
      <AnimatePresence>
        {showSplash && <SmixeSplashScreen onSkip={() => setShowSplash(false)} />}
      </AnimatePresence>

      {/* Video Login Gate after Splash */}
      <AnimatePresence>
        {!showSplash && showLoginGate && (
          <LoginVideoScreen
            activeId={activeId}
            managedUsers={managedUsers}
            deviceAccountIds={deviceAccountIds}
            maxDeviceAccounts={MAX_ACCOUNTS_PER_DEVICE}
            isOfficialOwnerAuthorized={ownerAuthorized}
            onSendLoginOtp={handleSendLoginOtp}
            onLoginWithCredential={handleLoginWithCredential}
            onSwitchAccountId={handleSwitchAccountId}
            onEnterSuccess={() => setShowLoginGate(false)}
            onShowToast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Full-screen Animated Entry Videos (دخوليات الرتب والسيارات) */}
      <RoleEntryOverlay entry={activeRoleEntry} onClose={handleCloseRoleEntry} />

      {/* Global Top Cosmic Banners (Blue Game Top1>=500B, Crimson Fixed Gift, Emerald Lucky Gift >= x200) */}
      <AnimatePresence mode="wait">
        {globalBanner && (
          <motion.div
            key={`gb-${globalBannerSeq}-${globalBanner.kind}`}
            initial={{ y: -56, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -56, opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-2 inset-x-0 z-[110] pointer-events-none px-2 flex justify-center"
          >
            <CosmicBanner banner={globalBanner} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Ambient Aura */}
      {isGradePage && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-x-0 top-0 h-[420px] transition-opacity duration-500 ${
            isWealth
              ? 'bg-gradient-to-b from-[#3A280C]/35 via-[#1C1408]/20 to-transparent'
              : 'bg-gradient-to-b from-[#5B185A]/40 via-[#280B36]/20 to-transparent'
          }`}
        />
      )}

      {/* Header: Switches cleanly between Grade Header and SMIXE CHAT Topbar */}
      {isGradePage ? (
        <header
          className={`sticky top-0 z-30 backdrop-blur-xl border-b transition-colors duration-300 ${
            isWealth
              ? 'bg-[#0C0A07]/85 border-[#D4AF37]/20'
              : 'bg-[#14071B]/85 border-[#F472B6]/20'
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="h-12 flex items-center justify-between gap-4">
              <button
                onClick={() => navigateTo('me')}
                aria-label="Back to Profile"
                className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <span className="font-display text-base sm:text-lg font-bold tracking-wide text-white whitespace-nowrap shrink-0">
                Grade
              </span>

              <button
                onClick={() => setRulesOpen(true)}
                aria-label="Open rules and level preview"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            </div>

            <nav
              aria-label="Grade category"
              className="grid grid-cols-2 max-w-xs mx-auto pb-2.5 gap-2"
            >
              {(['wealth', 'charm'] as const).map((tab) => {
                const selected = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`relative min-h-[40px] rounded-xl text-sm font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? tab === 'wealth'
                          ? 'text-[#FDE68A]'
                          : 'text-[#F9A8D4]'
                        : 'text-white/55 hover:text-white/85'
                    }`}
                  >
                    <span className="relative z-10 capitalize">{tab}</span>
                    {selected && (
                      <motion.div
                        layoutId="grade-tab-indicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className={`absolute bottom-0 left-4 right-4 h-[2.5px] rounded-full ${
                          tab === 'wealth'
                            ? 'bg-gradient-to-r from-[#B7841E] via-[#FDE68A] to-[#B7841E]'
                            : 'bg-gradient-to-r from-[#A855F7] via-[#F472B6] to-[#A855F7]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>
      ) : null}

      {/* Main Page Content */}
      <main
        className={`relative z-10 mx-auto ${
          isGradePage
            ? 'max-w-6xl px-4 sm:px-6 pt-4 sm:pt-5'
            : activePage === 'me' && inFullscreenVip
            ? 'max-w-lg px-0 pt-0'
            : activePage === 'room' && inActiveRoom
            ? 'max-w-5xl px-2 pt-1.5'
            : 'max-w-5xl px-3 sm:px-4 pt-2 sm:pt-3'
        }`}
      >
        {/* Keep RoomView always mounted so Keep Room keeps Agora voice & mic LIVE across all tabs */}
        <div className={activePage === 'room' ? 'block' : 'hidden'}>
          <RoomView
            key="room"
            seats={roomSeats}
            micOn={micOn}
            coins={coins}
            wealthLevel={wealthProgress.level}
            charmLevel={charmProgress.level}
            svipLevel={svipLevel}
            language={language}
            userName={profile.name}
            profile={profile}
            backpackItems={backpackItems}
            pendingGiftId={pendingRoomGiftId}
            onClearPendingGift={() => setPendingRoomGiftId(null)}
            onPkBattleTriggered={() => syncAndAdvanceMedals({ 'pk-star': 1 })}
            onUpdateProfile={handleUpdateProfileWithSync}
            onToggleMic={(silent?: boolean) => {
              const next = !micOn;
              setMicOn(next);
              setRoomSeats((seatsPrev) =>
                seatsPrev.map((s) =>
                  s.occupantId === activeId || s.occupant === profile.name
                    ? { ...s, isMuted: !next }
                    : s
                )
              );
              if (!silent) {
                showToast(next ? 'Mic مفتوح 🎤' : 'Mic مكتوم 🔇');
              }
            }}
            onSeatAction={handleSeatAction}
            onSendGift={handleSendRoomGift}
            onReceiveRebateProDiamonds={(diamondAmount, senderName, giftName) => {
              if (diamondAmount > 0) {
                setDiamonds((d) => d + diamondAmount);
                setWalletDiamondRecords((prev) => [
                  {
                    id: `drec-rpro-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    userId: activeId,
                    title: 'receive gifts',
                    amount: diamondAmount,
                    timestamp: formatRecordTimestamp(),
                    sublabel: `${senderName} · ${giftName}`,
                  },
                  ...prev,
                ]);
                showToast(
                  `💎 +${diamondAmount.toLocaleString()} Jewels/Diamonds added to your wallet from ${senderName} (${giftName})`
                );
              }
            }}
            onRoomBonusCoins={(amount, label, silent) => {
              setCoins((c) => c + amount);
              const isSmallSpin = label === 'Rebate Pro Win' || label === 'Rebate Win';
              if (!isSmallSpin || amount >= 100_000) {
                appendRewardRecord({
                  title: label.includes('Coin Rain')
                    ? 'Coin Rain Rewards'
                    : label.includes('Money Rain')
                    ? 'Money Rain Rewards'
                    : isSmallSpin
                    ? 'Lucky Gift Rewards'
                    : 'Room Rewards',
                  amountCoins: amount,
                  unitLabel: 'coins',
                  source: label,
                });
              }
              if (!silent) {
                showToast(`+${amount.toLocaleString()} 🪙 (${label})`);
              }
            }}
            onGameSpinResult={handleSpinResult}
            onAdminAdjustCoins={(delta, label) => {
              setCoins((prev) => Math.max(0, prev + delta));
              if (delta > 0) {
                const nextWExp = wealthExp + delta;
                setWealthExp(nextWExp);
                syncAndAdvanceMedals({}, nextWExp, charmExp);
                playCoinSound(false);
              }
              showToast(label);
            }}
            onAdminSetSvip={(level, label) => {
              activateSvipTier(level, label);
            }}
            onOpenWallet={() => navigateTo('wallet')}
            onOpenCpPalace={() => {
              setPendingMeSubPage('cp');
              navigateTo('me');
            }}
            onShowToast={showToast}
            onInRoomChange={setInActiveRoom}
            roomMinimized={roomMinimized}
            onSetRoomMinimized={setRoomMinimized}
            onKeepAliveRoomMeta={setKeptRoomMeta}
            leaveRoomSignal={leaveKeptRoomSignal}
            onShareRoomWithFriend={handleShareRoomWithFriend}
            onBack={() => navigateTo('room')}
            rooms={dynamicRooms}
            bannedRoomIds={bannedRoomIds}
            activeId={activeId}
            managedUsers={managedUsers}
            onCreateRoom={handleCreateUserRoom}
            onUpdateRoomInfo={handleUpdateRoomInfo}
            onOpenDailySignIn={() => setDailySignInOpen(true)}
            roomSupportStore={roomSupportStore}
            onOpenRoomSupport={() => setRoomSupportOpen(true)}
            onRecordRoomSupportVisit={recordRoomSupportVisit}
            onUpdateRoomSupportPartners={handleUpdateRoomSupportPartners}
            openRoomSettingsSignal={openRoomSettingsSignal}
            homeBanners={homeBanners}
            onOpenBannerLink={handleOpenBannerLink}
            systemMessagesStore={systemMessagesStore}
            onMarkSystemChannelRead={handleOpenSystemChannel}
            onToggleSystemFollowBack={handleToggleFollowBack}
            onTriggerRoleEntry={triggerRoleEntry}
            accountCreatedAtMsMap={inviteState.accountCreatedAtMs}
          />
        </div>

        <AnimatePresence mode="wait">

          {activePage === 'discover' && (
            <DiscoverView
              key="discover"
              onEnterRoom={() => navigateTo('room')}
              onOpenRoomSupport={() => setRoomSupportOpen(true)}
              rooms={dynamicRooms}
              userName={profile.name}
              userAvatar={
                profile.avatarType === 'custom' && profile.customAvatarUrl
                  ? profile.customAvatarUrl
                  : profile.avatarType === 'vip_photo'
                  ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
                  : OFFICIAL_MASCOT_IMAGE
              }
              userId={activeId}
              coins={coins}
              managedUsers={managedUsers}
              onSpendMomentGift={handleSpendMomentGift}
              onShowToast={showToast}
            />
          )}

          {activePage === 'wallet' && (
            <WalletView
              key="wallet"
              coins={coins}
              diamonds={diamonds}
              wealthLevel={wealthProgress.level}
              svipLevel={svipLevel}
              activeUserId={activeId}
              userName={profile.name}
              isOfficialViewer={isOfficialViewer}
              officialExchangeWallet={officialExchangeWallet}
              diamondRecords={walletDiamondRecords}
              coinRecords={walletCoinRecords}
              firstRechargeClaimThisMonth={activeUserFirstRechargeThisMonth}
              onPurchaseFirstRechargePack={handlePurchaseFirstRechargePack}
              onExchangeDiamonds={handleExchangeDiamonds}
              onAddCoins={handleWalletAddCoins}
              onAddDiamonds={(diaAmt, label) => {
                setDiamonds((d) => d + diaAmt);
                setWalletDiamondRecords((prev) => [
                  {
                    id: `drec-topup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    userId: activeId,
                    title: 'receive gifts',
                    amount: diaAmt,
                    timestamp: formatRecordTimestamp(),
                    sublabel: label,
                  },
                  ...prev,
                ]);
                showToast(label);
              }}
              onShowToast={showToast}
              isOwner={isOwner}
              managedUsers={managedUsers}
              agencyOrders={agencyOrders}
              agencySendHistory={agencySendHistory}
              isDeviceBanned={isDeviceBanned}
              onSubmitAgencyOrder={handleSubmitAgencyOrder}
              onReviewAgencyOrder={handleReviewAgencyOrder}
              openOfficialAgentSignal={openOfficialAgentSignal}
              onBack={() => navigateTo('me')}
            />
          )}

          {activePage === 'messages' && (
            <MessagesView
              key="messages"
              messages={messages}
              profile={profile}
              backpackItems={backpackItems}
              systemMessagesStore={systemMessagesStore}
              isOfficialViewer={isOfficialViewer}
              onOpenChannel={handleOpenSystemChannel}
              onToggleFollowBack={handleToggleFollowBack}
              onOpenOfficialBroadcast={() => {
                setPendingMeSubPage('official');
                navigateTo('me');
              }}
              onOpenMessage={handleOpenMessage}
              onMarkAllRead={() => {
                handleMarkAllSystemRead();
                showToast('تم تحديد كل الرسائل كمقروءة');
              }}
            />
          )}

          {activePage === 'me' && (
            <MeView
              key="me"
              activeId={activeId}
              wealthLevel={wealthProgress.level}
              wealthExp={wealthExp}
              charmExp={charmExp}
              charmLevel={charmProgress.level}
              svipLevel={svipLevel}
              language={language}
              coins={coins}
              backpackItems={backpackItems}
              medalState={medalState}
              onUpdateMedalState={handleUpdateMedalState}
              onOpenRoomGift={handleOpenRoomGiftFromMedal}
              onLaunchGameById={handleLaunchGameById}
              profile={profile}
              onUpdateProfile={handleUpdateProfileWithSync}
              onActivateVipLevel={(lvl) => {
                activateVipTier(lvl);
              }}
              onPurchaseVipTier={handlePurchaseVipTier}
              rechargeLedger={activeRechargeLedger}
              onClaimWeeklyReward={handleClaimWeeklyReward}
              onClaimMonthlyReward={handleClaimMonthlyReward}
              onActivateSvipLevel={(lvl) => {
                activateSvipTier(lvl);
              }}
              onPurchaseBackpackItem={handlePurchaseBackpackItem}
              onSetLanguage={(lang) => setLanguage(lang)}
              onClaimBonusCoins={(amount, label) => {
                setCoins((c) => c + amount);
                playCoinSound(false);
                showToast(`+${amount.toLocaleString()} 🪙 (${label})`);
              }}
              onShowToast={showToast}
              onNavigate={navigateTo}
              onOpenGradeTab={(tab) => {
                setActiveTab(tab);
                navigateTo('grade');
              }}
              onVipFullscreenChange={setInFullscreenVip}
              isOwner={isOwner}
              managedUsers={managedUsers}
              ownerAgencyWallet={ownerAgencyWallet}
              userMainBalances={userMainBalances}
              agencySendHistory={agencySendHistory}
              onOfficialToggleRole={handleOfficialToggleRole}
              onGrantRechargeAgency={handleGrantRechargeAgency}
              onAgentSendRecharge={handleAgentSendRecharge}
              onOfficialGrantVipSvip={handleOfficialGrantVipSvip}
              onOfficialSendRoleItems={handleOfficialSendRoleItems}
              onOfficialToggleBanUser={handleOfficialToggleBanUser}
              onOfficialUpdateUserName={handleOfficialUpdateUserName}
              onOfficialUpdateRoomName={handleOfficialUpdateRoomName}
              onOfficialToggleBanRoom={handleOfficialToggleBanRoom}
              onOfficialTogglePinRoom={handleOfficialTogglePinRoom}
              onOfficialUpdateAccountLinks={handleOfficialUpdateAccountLinks}
              homeBanners={homeBanners}
              onAddBanner={handleAddBanner}
              onUpdateBannerDays={handleUpdateBannerDays}
              onToggleBannerActive={handleToggleBannerActive}
              onDeleteBanner={handleDeleteBanner}
              pendingSubPage={pendingMeSubPage}
              onClearPendingSubPage={handleClearPendingMeSubPage}
              onSwitchAccountId={handleSwitchAccountId}
              bdState={bdState}
              onBindBdInviteCode={handleBindBdInviteCode}
              onBdClaimLevelReward={handleBdClaimLevelReward}
              deviceId={deviceId}
              accountCreatedAtMsMap={inviteState.accountCreatedAtMs}
              onBdExchangeCashToCoins={handleBdExchangeCashToCoins}
              onSendWelcomePackage={handleSendWelcomePackage}
              onAcceptWelcomePackage={handleAcceptWelcomePackage}
              inviteState={inviteState}
              onBindInviteCode={handleBindInviteCode}
              onClaimInviteRewards={handleClaimInviteRewards}
              systemMessagesStore={systemMessagesStore}
              onSendOfficialBroadcast={handleSendOfficialBroadcast}
              onUpdateOfficialTemplates={handleUpdateOfficialTemplates}
              deviceAccountIds={deviceAccountIds}
              maxDeviceAccounts={MAX_ACCOUNTS_PER_DEVICE}
              onSendLoginOtp={handleSendLoginOtp}
              onLoginWithCredential={handleLoginWithCredential}
              agencyOrders={agencyOrders}
              isDeviceBanned={isDeviceBanned}
              onSubmitAgencyOrder={handleSubmitAgencyOrder}
              onReviewAgencyOrder={handleReviewAgencyOrder}
              onPreviewRoleEntry={(entryRole) =>
                triggerRoleEntry({
                  roleKey: entryRole,
                  userName: profile.name,
                  userAvatar:
                    profile.avatarType === 'custom' && profile.customAvatarUrl
                      ? profile.customAvatarUrl
                      : profile.avatarType === 'vip_photo'
                      ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
                      : OFFICIAL_MASCOT_IMAGE,
                })
              }
            />
          )}

          {activePage === 'grade' && (
            <div key="grade">
              <AnimatePresence mode="wait">
                {activeTab === 'wealth' ? (
                  <WealthView
                    key="wealth"
                    progress={wealthProgress}
                    activeId={activeId}
                    userName={profile.name}
                    userAvatar={
                      profile.avatarType === 'custom' && profile.customAvatarUrl
                        ? profile.customAvatarUrl
                        : profile.avatarType === 'vip_photo'
                        ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
                        : OFFICIAL_MASCOT_IMAGE
                    }
                    equippedRewards={equippedRewards}
                    onOpenRecharge={() => setRechargeOpen(true)}
                    onSendGiftExp={handleSendGiftExp}
                    onSelectReward={(reward) => setSelectedReward(reward)}
                    onClaimPremiumId={handleClaimPremiumId}
                    onOpenRules={() => setRulesOpen(true)}
                  />
                ) : (
                  <CharmView
                    key="charm"
                    progress={charmProgress}
                    activeId={activeId}
                    userName={profile.name}
                    userAvatar={
                      profile.avatarType === 'custom' && profile.customAvatarUrl
                        ? profile.customAvatarUrl
                        : profile.avatarType === 'vip_photo'
                        ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
                        : OFFICIAL_MASCOT_IMAGE
                    }
                    equityToggles={equityToggles}
                    onReceiveGift={handleReceiveGift}
                    onSelectMedalBracket={(bracket) => setSelectedCharmBracket(bracket)}
                    onSelectEquity={(eq) => setSelectedEquity(eq)}
                    onOpenRules={() => setRulesOpen(true)}
                  />
                )}
              </AnimatePresence>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Movable Circular Kept-Room Bubble across ALL pages when user chose Keep Room */}
      {keptRoomMeta.inRoom && (roomMinimized || activePage !== 'room') && (
        <div
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button[data-exit-kept="true"]')) {
              return;
            }
            const rect = e.currentTarget.getBoundingClientRect();
            keptDragRef.current = {
              dragging: true,
              moved: false,
              startX: e.clientX,
              startY: e.clientY,
              origX: rect.left,
              origY: rect.top,
            };
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // ignore pointer capture issues
            }
          }}
          onPointerMove={(e) => {
            if (!keptDragRef.current.dragging) return;
            const dx = e.clientX - keptDragRef.current.startX;
            const dy = e.clientY - keptDragRef.current.startY;
            if (Math.hypot(dx, dy) > 5) {
              keptDragRef.current.moved = true;
            }
            if (!keptDragRef.current.moved) return;
            const maxX = Math.max(8, window.innerWidth - 64);
            const maxY = Math.max(56, window.innerHeight - 82);
            const nextX = Math.min(maxX, Math.max(8, keptDragRef.current.origX + dx));
            const nextY = Math.min(maxY, Math.max(56, keptDragRef.current.origY + dy));
            setKeptCirclePos({ x: nextX, y: nextY });
          }}
          onPointerUp={(e) => {
            if (!keptDragRef.current.dragging) return;
            const wasMoved = keptDragRef.current.moved;
            keptDragRef.current.dragging = false;
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
              // ignore pointer capture issues
            }
            if (!wasMoved) {
              setRoomMinimized(false);
              navigateTo('room');
            }
          }}
          onPointerCancel={() => {
            keptDragRef.current.dragging = false;
          }}
          style={
            keptCirclePos
              ? { left: `${keptCirclePos.x}px`, top: `${keptCirclePos.y}px` }
              : { right: '16px', bottom: '82px' }
          }
          className="fixed z-40 touch-none select-none cursor-grab active:cursor-grabbing"
        >
          <div className="relative w-14 h-14">
            <div
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setRoomMinimized(false);
                  navigateTo('room');
                }
              }}
              aria-label={keptRoomMeta.roomName || 'Return to room'}
              className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#22C55E] bg-[#092421] shadow-[0_8px_24px_rgba(0,0,0,0.65),0_0_16px_rgba(34,197,94,0.45)]"
            >
              <img
                src={keptRoomMeta.coverImage || '/src/assets/images/palace_room_bg_1796559229360.jpg'}
                alt={keptRoomMeta.roomName}
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover pointer-events-none"
              />
            </div>

            <button
              type="button"
              data-exit-kept="true"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setLeaveKeptRoomSignal((n) => n + 1);
              }}
              aria-label="Exit room"
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#EF4444] hover:bg-[#DC2626] border border-white/90 text-white flex items-center justify-center shadow-md cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Fixed Bottom Green Navigation Dock: Room / Discover / Message / Me */}
      {!isGradePage && !(activePage === 'me' && inFullscreenVip) && !(activePage === 'room' && inActiveRoom) && (
        <nav
          aria-label="Main navigation"
          className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-md bg-[#28a745] rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.55)] px-2 py-1.5 grid grid-cols-4 items-center border border-white/15"
        >
          {[
            { id: 'room' as const, label: 'Room', icon: <Home className="w-5 h-5" /> },
            { id: 'discover' as const, label: 'Discover', icon: <Compass className="w-5 h-5" /> },
            {
              id: 'messages' as const,
              label: 'Message',
              icon: <MessageCircle className="w-5 h-5" />,
              badge:
                unreadCount +
                (isOwner ? agencyOrders.filter((o) => o.status === 'PENDING').length : 0),
            },
            {
              id: 'me' as const,
              label: 'Me',
              icon: <Crown className="w-5 h-5" />,
              alsoActiveOn: ['wallet'] as SmixePage[],
            },
          ].map((item) => {
            const isActive =
              activePage === item.id ||
              (item.alsoActiveOn ? item.alsoActiveOn.includes(activePage) : false);

            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`relative min-h-[46px] rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isActive ? 'bg-[#0d7a2e] text-white' : 'text-white/90 hover:text-white'
                }`}
              >
                <div className="relative">
                  {item.icon}
                  {item.badge ? (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#FFD700] text-[#111] text-[9px] font-extrabold flex items-center justify-center">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                <span className="leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* .toast center screen 2 sec, white bg, black text, never block screen */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.16 }}
            className="toast fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[250] pointer-events-none max-w-[85vw]"
          >
            <div className="rounded-2xl bg-white text-black px-5 py-3.5 shadow-2xl border border-black/10 text-center text-xs sm:text-sm font-bold">
              {toastMessage}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grade / Level Action Modals */}
      <RechargeModal
        open={rechargeOpen}
        onClose={() => setRechargeOpen(false)}
        currentExp={wealthProgress.currentExp}
        currentLevel={wealthProgress.level}
        remainingExp={wealthProgress.remainingExp}
        onRecharge={handleRecharge}
      />

      <WealthRewardModal
        reward={selectedReward}
        onClose={() => setSelectedReward(null)}
        userLevel={wealthProgress.level}
        remainingExp={wealthProgress.remainingExp}
        isActivated={selectedReward ? equippedRewards.includes(selectedReward.id) : false}
        activeId={activeId}
        onActivateReward={handleActivateReward}
        onOpenRecharge={() => setRechargeOpen(true)}
      />

      <CharmEquityModal
        equity={selectedEquity}
        onClose={() => setSelectedEquity(null)}
        charmLevel={charmProgress.level}
        activeToggles={equityToggles}
        onToggleEquity={handleToggleEquity}
        onReceiveGift={handleReceiveGift}
      />

      <CharmMedalModal
        bracket={selectedCharmBracket}
        onClose={() => setSelectedCharmBracket(null)}
        charmLevel={charmProgress.level}
      />

      <RulesModal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        activeTab={activeTab}
        onJumpLevel={handleJumpLevel}
        onResetAll={handleResetAll}
      />

      <LevelUpModal
        data={levelUpData}
        onClose={() => setLevelUpData(null)}
      />

      <DailySignInModal
        open={dailySignInOpen}
        streak={effectiveSignInStreak}
        signedToday={hasSignedInToday}
        userAvatar={profile.customAvatarUrl || undefined}
        onClose={() => setDailySignInOpen(false)}
        onClaimSignIn={handleClaimDailySignIn}
      />

      <AnimatePresence>
        {roomSupportOpen && (
          <RoomSupportView
            onClose={() => setRoomSupportOpen(false)}
            rooms={dynamicRooms}
            currentRoom={dynamicRooms.find((r) => r.id === activeId) ?? dynamicRooms[0]}
            roomSupportStore={roomSupportStore}
            activeId={activeId}
            onOpenRoomSettings={() => {
              setRoomSupportOpen(false);
              navigateTo('room');
              setOpenRoomSettingsSignal((n) => n + 1);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {rewardsPolicyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRewardsPolicyOpen(false)}
            className="fixed inset-0 z-[220] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl bg-[#071D18] border-2 border-[#D4AF37]/70 p-3.5 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black tracking-wide text-[#FFE999]">
                  REWARDS POLICY
                </span>
                <button
                  type="button"
                  onClick={() => setRewardsPolicyOpen(false)}
                  aria-label="Close Rewards Policy"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <img
                src="/assets/banners/rewards_policy.jpg"
                alt="Rewards Policy"
                className="w-full rounded-xl border border-[#FFD700]/50 block"
              />
              <RewardsPolicySection
                onPreviewEntry={(entryRole) => {
                  setRewardsPolicyOpen(false);
                  triggerRoleEntry({
                    roleKey: entryRole,
                    userName: profile.name,
                    userAvatar: OFFICIAL_MASCOT_IMAGE,
                  });
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <RechargeRewardModal
        open={rechargeRewardOpen}
        onClose={() => setRechargeRewardOpen(false)}
        ledger={activeRechargeLedger}
        userAvatar={profile.customAvatarUrl || undefined}
        userName={profile.name}
        onClaimWeekly={handleClaimWeeklyReward}
        onClaimMonthly={handleClaimMonthlyReward}
        onRechargeNow={() => {
          setRechargeRewardOpen(false);
          navigateTo('wallet');
        }}
        onShowToast={showToast}
      />
    </div>
  );
}
