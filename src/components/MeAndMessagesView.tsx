import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  Crown,
  ChevronRight,
  ChevronLeft,
  MessageCircle,
  Coins,
  Building2,
  BadgeDollarSign,
  LifeBuoy,
  MessageSquarePlus,
  Globe,
  Settings,
  UserCog,
  LogIn,
  CheckCircle2,
  Shield,
  Bell,
  Gift,
  Search,
  HelpCircle,
  Users,
  Home,
  Sparkles,
  Camera,
  Image as ImageIcon,
  Check,
  X,
  FileText,
  Copy,
} from 'lucide-react';
import {
  ChatMessage,
  SmixePage,
} from '../data/smixeData';
import { OFFICIAL_MASCOT_IMAGE, SmixeCat } from './SmixeCatMascot';
import {
  MeInnerPage,
  MeSubPageId,
  ProfileSettingsData,
} from './MeInnerPages';
import { ProfileActionIcon, ProfileActionIconId } from './ProfileActionIcons';
import {
  AnimatedVipAvatarFrame,
  VipTitleBadge,
  VipStyledUserName,
  VipSvipLevelBadge,
  getVipPageSkinStyle,
  getVipTierConfig,
  VipTierConfig,
} from './VipCenterView';
import {
  MonthlyRechargeReward,
  UserRechargeRewardLedger,
  WeeklyRechargeReward,
} from '../data/vipRewardsData';
import {
  AnimatedSvipAvatarFrame,
  SvipNameplateBadge,
  SvipShieldBadge,
  getSvipRoomCardTheme,
  getSvipTierConfig,
} from './SvipClubView';
import {
  OFFICIAL_ACCOUNT_BADGES,
  OfficialAccountBadgeDef,
  AnimatedOfficialBadge,
  Real3DMedal,
} from './Real3DMedals';
import { BackpackItem, INITIAL_BACKPACK_ITEMS } from '../data/backpackData';
import {
  EventTitleCrest,
  SculptedBackpackFrame,
} from './BackpackArtwork';
import {
  INITIAL_MEDAL_PROGRESS_STATE,
  MedalProgressState,
} from '../data/medalData';
import { INITIAL_WEALTH_EXP, INITIAL_CHARM_EXP } from '../data/gradeData';
import {
  AgencySendHistoryItem,
  INITIAL_MANAGED_USERS,
  ManagedUserRecord,
  OfficialRoleKey,
  OWNER_INITIAL_AGENCY_WALLET,
  RechargeAgencyOrder,
  RechargeAgencyPackageUsd,
} from '../data/officialPanelData';
import { OfficialGrantAgencyResult } from './OfficialPanelView';
import {
  BannerLinkTarget,
  HomeBannerRecord,
  PERMANENT_HOME_BANNERS,
} from '../data/bannerData';
import {
  GenderCircleBadge,
  GrantedRolePills,
  ReceivingLevelRocketBadge,
  SupportLevelRocketBadge,
} from './ProfileLevelBadges';
import {
  BdExchangePack,
  BdLevelConfig,
  BdSystemState,
} from '../data/bdData';
import { InviteSystemState } from '../data/inviteData';
import {
  OfficialMessageTemplates,
  RewardCategoryFilter,
  SystemChannelId,
  SystemMessagesStore,
} from '../data/systemMessagesData';
import {
  STATS_UPDATED_EVENT,
  getProfileStats,
} from '../data/profileStatsData';

export interface AgentSendRechargeResult {
  success: boolean;
  error?: string;
  newAgentWallet?: string;
  newTargetBalance?: number;
  grantedAmount?: string;
  targetUserId?: string;
  targetUserName?: string;
  historyItem?: AgencySendHistoryItem;
}

interface MeViewProps {
  activeId: string;
  wealthLevel: number;
  wealthExp?: number;
  charmExp?: number;
  charmLevel: number;
  svipLevel: number;
  language: 'en' | 'ar' | 'fr';
  coins?: number;
  backpackItems?: BackpackItem[];
  medalState?: MedalProgressState;
  onUpdateMedalState?: (next: MedalProgressState) => void;
  onOpenRoomGift?: (giftId?: string) => void;
  onLaunchGameById?: (gameId: string) => void;
  profile: ProfileSettingsData;
  onUpdateProfile: (next: ProfileSettingsData) => void;
  onActivateVipLevel?: (level: number) => void;
  onPurchaseVipTier?: (tier: VipTierConfig) => void;
  rechargeLedger?: UserRechargeRewardLedger;
  onClaimWeeklyReward?: (reward: WeeklyRechargeReward) => { ok: boolean; message: string };
  onClaimMonthlyReward?: (reward: MonthlyRechargeReward) => { ok: boolean; message: string };
  onActivateSvipLevel?: (level: number) => void;
  onPurchaseBackpackItem?: (item: BackpackItem) => boolean;
  onSetLanguage: (lang: 'en' | 'ar' | 'fr') => void;
  onClaimBonusCoins: (amount: number, label: string) => void;
  onShowToast: (msg: string) => void;
  onNavigate: (page: SmixePage) => void;
  onOpenGradeTab?: (tab: 'wealth' | 'charm') => void;
  onVipFullscreenChange?: (isVip: boolean) => void;
  isOwner?: boolean;
  managedUsers?: ManagedUserRecord[];
  ownerAgencyWallet?: string;
  userMainBalances?: Record<string, number>;
  agencySendHistory?: AgencySendHistoryItem[];
  onOfficialToggleRole?: (
    userId: string,
    role: OfficialRoleKey,
    grant: boolean
  ) => ManagedUserRecord | null;
  onGrantRechargeAgency?: (
    userId: string,
    coinsAmount: string
  ) => OfficialGrantAgencyResult;
  onAgentSendRecharge?: (
    agentId: string,
    targetUserId: string,
    coinsAmount: string
  ) => AgentSendRechargeResult;
  onOfficialGrantVipSvip?: (
    userId: string,
    vipType: 'vip' | 'svip',
    tier: number,
    days: number
  ) => void;
  onOfficialSendRoleItems?: (targetId: string) => void;
  onOfficialToggleBanUser?: (
    userId: string,
    duration?: import('../data/officialPanelData').BanDurationKey
  ) => void;
  onOfficialUpdateUserName?: (userId: string, newName: string) => void;
  onOfficialUpdateRoomName?: (userId: string, newRoomName: string) => void;
  onOfficialToggleBanRoom?: (userId: string) => void;
  onOfficialTogglePinRoom?: (userId: string) => void;
  onOfficialUpdateAccountLinks?: (
    userId: string,
    field: 'gmail' | 'phone',
    value: string | null
  ) => void;
  homeBanners?: HomeBannerRecord[];
  onAddBanner?: (input: {
    title: string;
    imageUrl: string;
    linkTarget: BannerLinkTarget;
    durationDays: number;
  }) => void;
  onUpdateBannerDays?: (bannerId: string, durationDays: number) => void;
  onToggleBannerActive?: (bannerId: string) => void;
  onDeleteBanner?: (bannerId: string) => void;
  pendingSubPage?: MeSubPageId | null;
  onClearPendingSubPage?: () => void;
  onSwitchAccountId?: (userId: string) => void;
  bdState?: BdSystemState;
  onBindBdInviteCode?: (rawInput: string) => {
    ok: boolean;
    message: string;
    bdOwnerId?: string;
  };
  onBdClaimLevelReward?: (levelCfg: BdLevelConfig) => {
    ok: boolean;
    message: string;
  };
  onBdExchangeCashToCoins?: (pack: BdExchangePack) => {
    ok: boolean;
    message: string;
  };
  deviceId?: string;
  onSendWelcomePackage?: (targetFriendId: string) => {
    ok: boolean;
    message: string;
  };
  onAcceptWelcomePackage?: () => {
    ok: boolean;
    message: string;
  };
  inviteState?: InviteSystemState;
  onBindInviteCode?: (rawInput: string) => {
    ok: boolean;
    message: string;
  };
  onClaimInviteRewards?: () => {
    ok: boolean;
    message: string;
  };
  systemMessagesStore?: SystemMessagesStore;
  onSendOfficialBroadcast?: (input: {
    target: 'official_assistant' | 'notice' | 'family_notice';
    title: string;
    body: string;
  }) => void;
  onUpdateOfficialTemplates?: (templates: OfficialMessageTemplates) => void;
  deviceAccountIds?: string[];
  maxDeviceAccounts?: number;
  onSendLoginOtp?: (phone: string) => Promise<{
    ok: boolean;
    error?: string;
    previewCode?: string;
  }>;
  onLoginWithCredential?: (input: {
    method: 'gmail' | 'phone';
    identifier: string;
    otp?: string;
    countryFlag?: string;
    displayName?: string;
  }) => Promise<{
    ok: boolean;
    error?: string;
    accountId?: string;
  }>;
  agencyOrders?: RechargeAgencyOrder[];
  isDeviceBanned?: boolean;
  onSubmitAgencyOrder?: (input: {
    packageUsd: RechargeAgencyPackageUsd;
    usdtNetwork: 'TRC20' | 'BEP20';
    txid: string;
    proofText?: string;
    proofImageUrl?: string;
    whatsapp?: string;
  }) => { ok: boolean; message: string; order?: RechargeAgencyOrder };
  onReviewAgencyOrder?: (
    orderId: string,
    decision: 'APPROVE' | 'REJECT' | 'FAKE_TXID',
    reason?: string
  ) => { ok: boolean; message: string };
  onPreviewRoleEntry?: (entryRole: import('../data/officialPanelData').RoleEntryKey) => void;
  accountCreatedAtMsMap?: Record<string, number>;
}

export function MeView({
  activeId,
  wealthLevel,
  wealthExp = INITIAL_WEALTH_EXP,
  charmExp = INITIAL_CHARM_EXP,
  charmLevel,
  svipLevel,
  language,
  coins = 0,
  backpackItems = INITIAL_BACKPACK_ITEMS,
  medalState = INITIAL_MEDAL_PROGRESS_STATE,
  onUpdateMedalState,
  onOpenRoomGift,
  onLaunchGameById,
  profile,
  onUpdateProfile,
  onActivateVipLevel,
  onPurchaseVipTier,
  rechargeLedger,
  onClaimWeeklyReward,
  onClaimMonthlyReward,
  onActivateSvipLevel,
  onPurchaseBackpackItem,
  onSetLanguage,
  onClaimBonusCoins,
  onShowToast,
  onNavigate,
  onOpenGradeTab,
  onVipFullscreenChange,
  isOwner = false,
  managedUsers = INITIAL_MANAGED_USERS,
  ownerAgencyWallet = OWNER_INITIAL_AGENCY_WALLET,
  userMainBalances = {},
  agencySendHistory = [],
  onOfficialToggleRole,
  onGrantRechargeAgency,
  onAgentSendRecharge,
  onOfficialGrantVipSvip,
  onOfficialSendRoleItems,
  onOfficialToggleBanUser,
  onOfficialUpdateUserName,
  onOfficialUpdateRoomName,
  onOfficialToggleBanRoom,
  onOfficialTogglePinRoom,
  onOfficialUpdateAccountLinks,
  homeBanners = PERMANENT_HOME_BANNERS,
  onAddBanner,
  onUpdateBannerDays,
  onToggleBannerActive,
  onDeleteBanner,
  pendingSubPage = null,
  onClearPendingSubPage,
  onSwitchAccountId,
  bdState,
  onBindBdInviteCode,
  onBdClaimLevelReward,
  onBdExchangeCashToCoins,
  deviceId = '',
  onSendWelcomePackage,
  onAcceptWelcomePackage,
  accountCreatedAtMsMap = {},
  inviteState,
  onBindInviteCode,
  onClaimInviteRewards,
  systemMessagesStore,
  onSendOfficialBroadcast,
  onUpdateOfficialTemplates,
  deviceAccountIds,
  maxDeviceAccounts = 3,
  onSendLoginOtp,
  onLoginWithCredential,
  agencyOrders = [],
  isDeviceBanned = false,
  onSubmitAgencyOrder,
  onReviewAgencyOrder,
  onPreviewRoleEntry,
}: MeViewProps) {
  const [subPage, setSubPage] = useState<MeSubPageId | null>(null);
  const [previewBadge, setPreviewBadge] = useState<OfficialAccountBadgeDef | null>(null);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [selectedPresetAvatar, setSelectedPresetAvatar] = useState<string | null>(null);
  const [, setStatsRevision] = useState(0);

  useEffect(() => {
    const onStatsUpdated = () => setStatsRevision((n) => n + 1);
    window.addEventListener(STATS_UPDATED_EVENT, onStatsUpdated);
    return () => window.removeEventListener(STATS_UPDATED_EVENT, onStatsUpdated);
  }, []);

  const PRESET_PROFILE_PHOTOS = [
    { id: 'vip-1', label: 'VIP Royal', src: '/src/assets/images/vip_user_avatar_1796472708211.jpg' },
    { id: 'cat-1', label: 'MYAW Cat', src: OFFICIAL_MASCOT_IMAGE },
    { id: 'lion-g', label: 'Golden Lion', src: '/src/assets/images/vip_yara1_golden_lion_1796659967183.jpg' },
    { id: 'lion-s', label: 'Sapphire Lion', src: '/src/assets/images/vip_yara4_sapphire_lion_1796659967601.jpg' },
    { id: 'rose-c', label: 'Crimson Rose', src: '/src/assets/images/vip_yara7_crimson_rose_1796659967563.jpg' },
    { id: 'dragon-n', label: 'Neon Dragon', src: '/src/assets/images/vip_yara9_neon_dragon_1796659969645.jpg' },
    { id: 'eagle-1', label: 'Royal Eagle', src: '/src/assets/images/vip1_eagle_roaring_4k_1796597192291.jpg' },
    { id: 'bear-e', label: 'Ember Bear', src: '/src/assets/images/vip_yara2_ember_bear_1796659966866.jpg' },
    { id: 'emerald-g', label: 'Emerald Guard', src: '/src/assets/images/vip_yara6_emerald_guardian_1796659967585.jpg' },
    { id: 'lion-m', label: 'Super Lion', src: '/src/assets/images/super_lion_mascot_1797078822831.jpg' },
    { id: 'velvet-c', label: 'Charm Velvet', src: '/src/assets/images/charm_velvet_banner_1796472709000.jpg' },
    { id: 'rich-s', label: 'Super Rich', src: '/src/assets/images/super_rich_banner_1796472707659.jpg' },
    { id: 'crown-v', label: 'VIP Crown', src: '/src/assets/images/smixe_vip_crown_1796573943289.jpg' },
    { id: 'palace-r', label: 'Royal Palace', src: '/src/assets/images/palace_room_bg_1796559229360.jpg' },
    { id: 'bestie-b', label: 'Royal Crest', src: '/src/assets/images/bestie_banner_bg_1796559230253.jpg' },
  ];

  const currentManagedUser =
    managedUsers.find((u) => u.id === activeId) ??
    (isOwner ? managedUsers.find((u) => u.isOwner) : undefined);

  const userGender = currentManagedUser?.gender ?? profile.gender ?? 'male';
  const supportLevel = currentManagedUser?.supportLevel ?? wealthLevel;
  const receivingLevel = currentManagedUser?.receivingLevel ?? charmLevel;

  const isBD = Boolean(currentManagedUser?.roles.bd);
  const isAdmin = Boolean(currentManagedUser?.roles.admin);
  const isSuperAdmin = Boolean(currentManagedUser?.roles.superAdmin);
  const isRechargeAgency = Boolean(currentManagedUser?.roles.rechargeAgency);
  const canAccessModeration = isOwner || isSuperAdmin || isAdmin;

  const openOfficial = () => setSubPage('official');

  useEffect(() => {
    setSubPage(null);
  }, [activeId]);

  useEffect(() => {
    if (pendingSubPage) {
      setSubPage(pendingSubPage);
      onClearPendingSubPage?.();
    }
  }, [pendingSubPage, onClearPendingSubPage]);

  useEffect(() => {
    onVipFullscreenChange?.(
      subPage === 'vip' ||
        subPage === 'svip' ||
        subPage === 'backpack' ||
        subPage === 'store' ||
        subPage === 'cp' ||
        subPage === 'medal' ||
        subPage === 'bd' ||
        subPage === 'invite'
    );
    return () => onVipFullscreenChange?.(false);
  }, [subPage, onVipFullscreenChange]);

  useEffect(() => {
    if (subPage === 'bd' && !isBD) {
      setSubPage(null);
    } else if (subPage === 'recharge' && !isOwner) {
      setSubPage(null);
    } else if (subPage === 'official' && !canAccessModeration) {
      setSubPage(null);
    }
  }, [subPage, isBD, isOwner, canAccessModeration]);

  const canRenderSubPage =
    subPage &&
    !(subPage === 'bd' && !isBD) &&
    !(subPage === 'recharge' && !isOwner) &&
    !(subPage === 'official' && !canAccessModeration);

  if (canRenderSubPage) {
    return (
      <MeInnerPage
        pageId={subPage}
        activeId={activeId}
        wealthLevel={wealthLevel}
        wealthExp={wealthExp}
        charmExp={charmExp}
        charmLevel={charmLevel}
        svipLevel={svipLevel}
        language={language}
        coins={coins}
        backpackItems={backpackItems}
        medalState={medalState}
        onUpdateMedalState={onUpdateMedalState}
        onOpenRoomGift={onOpenRoomGift}
        onLaunchGameById={onLaunchGameById}
        profile={profile}
        onUpdateProfile={onUpdateProfile}
        onActivateVipLevel={onActivateVipLevel}
        onPurchaseVipTier={onPurchaseVipTier}
        rechargeLedger={rechargeLedger}
        onClaimWeeklyReward={onClaimWeeklyReward}
        onClaimMonthlyReward={onClaimMonthlyReward}
        onActivateSvipLevel={onActivateSvipLevel}
        onPurchaseBackpackItem={onPurchaseBackpackItem}
        onToggleLanguage={(lang) => {
          onSetLanguage(lang);
          onShowToast(lang === 'en' ? 'Language: English' : 'اللغة: العربية');
        }}
        onClaimBonusCoins={onClaimBonusCoins}
        onShowToast={onShowToast}
        onNavigate={onNavigate}
        onSwitchSubPage={(next) => setSubPage(next)}
        onBack={() => setSubPage(null)}
        isOwner={isOwner}
        managedUsers={managedUsers}
        ownerAgencyWallet={ownerAgencyWallet}
        userMainBalances={userMainBalances}
        agencySendHistory={agencySendHistory}
        onOfficialToggleRole={onOfficialToggleRole}
        onGrantRechargeAgency={onGrantRechargeAgency}
        onAgentSendRecharge={onAgentSendRecharge}
        onOfficialGrantVipSvip={onOfficialGrantVipSvip}
        onOfficialSendRoleItems={onOfficialSendRoleItems}
        onOfficialToggleBanUser={onOfficialToggleBanUser}
        onOfficialUpdateUserName={onOfficialUpdateUserName}
        onOfficialUpdateRoomName={onOfficialUpdateRoomName}
        onOfficialToggleBanRoom={onOfficialToggleBanRoom}
        onOfficialTogglePinRoom={onOfficialTogglePinRoom}
        onOfficialUpdateAccountLinks={onOfficialUpdateAccountLinks}
        homeBanners={homeBanners}
        onAddBanner={onAddBanner}
        onUpdateBannerDays={onUpdateBannerDays}
        onToggleBannerActive={onToggleBannerActive}
        onDeleteBanner={onDeleteBanner}
        onSwitchAccountId={onSwitchAccountId}
        bdState={bdState}
        onBindBdInviteCode={onBindBdInviteCode}
        onBdClaimLevelReward={onBdClaimLevelReward}
        onBdExchangeCashToCoins={onBdExchangeCashToCoins}
        deviceId={deviceId}
        accountCreatedAtMsMap={accountCreatedAtMsMap}
        onSendWelcomePackage={onSendWelcomePackage}
        onAcceptWelcomePackage={onAcceptWelcomePackage}
        inviteState={inviteState}
        onBindInviteCode={onBindInviteCode}
        onClaimInviteRewards={onClaimInviteRewards}
        systemMessagesStore={systemMessagesStore}
        onSendOfficialBroadcast={onSendOfficialBroadcast}
        onUpdateOfficialTemplates={onUpdateOfficialTemplates}
        deviceAccountIds={deviceAccountIds}
        maxDeviceAccounts={maxDeviceAccounts}
        onSendLoginOtp={onSendLoginOtp}
        onLoginWithCredential={onLoginWithCredential}
        agencyOrders={agencyOrders}
        isDeviceBanned={isDeviceBanned}
        onSubmitAgencyOrder={onSubmitAgencyOrder}
        onReviewAgencyOrder={onReviewAgencyOrder}
        onPreviewRoleEntry={onPreviewRoleEntry}
      />
    );
  }

  const activeVipTier = profile.activeVipTier ?? 0;
  const activeSvipTier = svipLevel || profile.activeSvipTier || 0;
  const frameTier = profile.equippedVipFrameTier || activeVipTier;
  const svipFrameTier = profile.equippedSvipFrameTier || activeSvipTier;
  const activeTierCfg = activeVipTier > 0 ? getVipTierConfig(activeVipTier) : null;
  const activeSvipCfg = activeSvipTier > 0 ? getSvipTierConfig(activeSvipTier) : null;
  const svipRoomCardTheme = activeSvipTier > 0 ? getSvipRoomCardTheme(activeSvipTier) : null;

  const equippedCardBg = profile.equippedCardBgId
    ? backpackItems.find((it) => it.id === profile.equippedCardBgId)
    : undefined;
  const isSvipRoomCard = Boolean(
    activeSvipTier > 0 && equippedCardBg?.id === 'svip-pack-bg' && activeSvipCfg && svipRoomCardTheme
  );
  const equippedBackpackFrame = profile.equippedBackpackFrameId
    ? backpackItems.find((it) => it.id === profile.equippedBackpackFrameId)
    : undefined;
  const equippedEventTitle = profile.equippedEventTitleId
    ? backpackItems.find((it) => it.id === profile.equippedEventTitleId)
    : undefined;
  const equippedCar = profile.equippedCarId
    ? backpackItems.find((it) => it.id === profile.equippedCarId)
    : undefined;

  const tenIcons: {
    id: ProfileActionIconId;
    label: string;
  }[] = [
    { id: 'wallet', label: 'Wallet' },
    { id: 'invite', label: 'Invite' },
    { id: 'level', label: 'Level' },
    { id: 'cp', label: 'CP' },
    { id: 'club', label: 'Club' },
    { id: 'store', label: 'Store' },
    { id: 'backpack', label: 'Backpack' },
    { id: 'svip', label: 'SVIP' },
    { id: 'vip', label: 'VIP' },
    { id: 'medal', label: 'Medal' },
  ];

  const menuRows: {
    id: MeSubPageId;
    label: string;
    icon: React.ReactNode;
    value: string;
    onClickOverride?: () => void;
  }[] = [
    ...(isOwner
      ? [
          {
            id: 'official' as const,
            label: 'Official',
            icon: (
              <Shield className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
            ),
            value:
              agencyOrders.filter((o) => o.status === 'PENDING').length > 0
                ? `OWNER · ${agencyOrders.filter((o) => o.status === 'PENDING').length} Pending`
                : 'OWNER',
            onClickOverride: openOfficial,
          },
        ]
      : []),
    ...(isSuperAdmin
      ? [
          {
            id: 'official' as const,
            label: 'Super Admin',
            icon: (
              <Shield className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
            ),
            value: 'SUPER',
            onClickOverride: openOfficial,
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            id: 'official' as const,
            label: 'Admin',
            icon: (
              <Shield className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
            ),
            value: 'MOD',
            onClickOverride: openOfficial,
          },
        ]
      : []),
    ...(isBD
      ? [
          {
            id: 'bd' as const,
            label: 'BD',
            icon: (
              <Building2 className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
            ),
            value: 'Partner',
          },
        ]
      : []),
    {
      id: 'invite' as const,
      label: 'Invite Friends',
      icon: (
        <Gift className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
      ),
      value: 'Get Coins',
    },
    ...(isRechargeAgency
      ? [
          {
            id: 'agency' as const,
            label: 'Recharge Agency',
            icon: (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]"
                aria-hidden="true"
              >
                <path d="M9 3h6l-1.3 3.2h-3.4L9 3Z" />
                <path d="M8.5 7.5h7c2.4 2 3.5 4.4 3.5 7.2 0 3.3-2.4 5.8-7 5.8s-7-2.5-7-5.8c0-2.8 1.1-5.2 3.5-7.2Z" />
                <path d="M12 10.5v7" />
                <path d="M14 12.2c0-.9-.9-1.5-2-1.5s-2 .6-2 1.4c0 .9.9 1.3 2 1.5 1.1.2 2 .6 2 1.5 0 .9-.9 1.4-2 1.4s-2-.6-2-1.4" />
              </svg>
            ),
            value: 'Agent Active',
          },
        ]
      : []),
    {
      id: 'service',
      label: 'Online service',
      icon: (
        <LifeBuoy className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
      ),
      value: '24/7',
    },
    {
      id: 'feedback',
      label: 'Feedback',
      icon: (
        <MessageSquarePlus className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
      ),
      value: 'Write',
    },
    {
      id: 'language',
      label: 'Language',
      icon: (
        <Globe className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
      ),
      value: language === 'ar' ? 'العربية' : language === 'fr' ? 'Français' : 'English',
    },
    {
      id: 'setting',
      label: 'Setting',
      icon: (
        <Settings className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
      ),
      value: 'Account',
    },
    {
      id: 'terms',
      label: 'Terms & Privacy Policy',
      icon: (
        <FileText className="w-5 h-5 text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.6)]" />
      ),
      value: '18+ Rules',
    },
  ];

  const handleIconClick = (id: 'wallet' | 'level' | MeSubPageId) => {
    if (id === 'wallet') {
      onNavigate('wallet');
      return;
    }
    if (id === 'level') {
      onNavigate('grade');
      return;
    }
    setSubPage(id);
  };

  return (
    <motion.div
      key="me-view"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24 }}
      className="space-y-4 pb-28"
    >
      {/* Profile Card with Live SVIP Room Info Card / VIP Skin, Frame, Event Title, Car, 3D Medal & 10 Official Badges */}
      <div
        style={
          isSvipRoomCard && svipRoomCardTheme && activeSvipCfg
            ? {
                background: svipRoomCardTheme.bodyGradient,
                borderColor: activeSvipCfg.accentLight,
                boxShadow: `0 0 32px ${activeSvipCfg.accentGlow}, 0 18px 42px rgba(0,0,0,0.62)`,
              }
            : equippedCardBg
            ? {
                borderColor: equippedCardBg.accentFrom,
                boxShadow: `0 0 28px ${equippedCardBg.glowColor}`,
              }
            : getVipPageSkinStyle(activeVipTier)
        }
        className={`relative rounded-3xl border p-5 sm:p-6 text-center space-y-3.5 transition-all duration-300 ${
          isSvipRoomCard
            ? 'text-slate-900 border-2'
            : 'bg-gradient-to-b from-[#04474B] via-[#092023] to-[#0D1117] border-[#F4CE6A]/70 text-white shadow-[0_18px_42px_rgba(0,0,0,0.62),inset_0_1px_0_rgba(255,243,196,0.45)]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl overflow-hidden gloss-banner"
        >
          {profile.profileBackgroundUrl ? (
            <>
              <img
                src={profile.profileBackgroundUrl}
                alt="Profile Background"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: 'linear-gradient(180deg, rgba(10,14,26,0.45) 0%, rgba(10,14,26,0.55) 55%, rgba(10,14,26,0.82) 100%)',
                }}
              />
            </>
          ) : isSvipRoomCard && activeSvipCfg ? (
            <img
              src={activeSvipCfg.roomCardImage}
              alt={activeSvipCfg.code}
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute top-0 inset-x-0 w-full h-44 object-cover object-top opacity-95"
              style={{
                WebkitMaskImage:
                  'radial-gradient(circle at 50% 34%, transparent 0%, transparent 15%, black 20%), linear-gradient(180deg, black 0%, black 46%, transparent 90%)',
                maskImage:
                  'radial-gradient(circle at 50% 34%, transparent 0%, transparent 15%, black 20%), linear-gradient(180deg, black 0%, black 46%, transparent 90%)',
                WebkitMaskComposite: 'source-in',
                maskComposite: 'intersect',
              }}
            />
          ) : equippedCardBg?.id === 'vip-pack-bg' && activeTierCfg ? (
            <>
              <img
                src={activeTierCfg.profileCardBackground}
                alt={`${activeTierCfg.code} Card Background`}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom opacity-80"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.34) 52%, rgba(0,0,0,0.68) 100%)`,
                }}
              />
            </>
          ) : equippedCardBg?.image ? (
            <>
              <img
                src={equippedCardBg.image}
                alt={equippedCardBg.name}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, rgba(6,16,12,0.55) 0%, ${equippedCardBg.accentTo}DD 52%, rgba(8,14,12,0.92) 100%)`,
                }}
              />
            </>
          ) : (
            activeTierCfg && (
              <>
                <img
                  src={activeTierCfg.profileCardBackground}
                  alt={`${activeTierCfg.code} Card Background`}
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom opacity-72"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.38) 52%, rgba(0,0,0,0.72) 100%)`,
                  }}
                />
              </>
            )
          )}
        </div>

        {/* Top Row: Account Settings + SVIP/VIP Skin + Login Screen triggers */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <button
            onClick={() => setSubPage('login')}
            className="min-h-[38px] px-3.5 rounded-xl bg-black/55 hover:bg-black/75 border border-[#00C2A8]/50 text-[11px] font-bold text-[#34E8CE] flex items-center gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            Login / Switch
          </button>

          {activeSvipCfg ? (
            <button
              onClick={() => setSubPage('svip')}
              className="min-h-[34px] px-3 rounded-full bg-gradient-to-b from-[#3b2c0c]/95 to-black/85 border border-[#F4CE6A]/80 text-[10px] font-extrabold text-[#FFE999] flex items-center gap-1 shadow-[0_4px_14px_rgba(212,175,55,0.35)] transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>👑</span>
              <span>{activeSvipCfg.code} Card</span>
            </button>
          ) : (
            activeTierCfg && (
              <button
                onClick={() => setSubPage('vip')}
                className="min-h-[34px] px-3 rounded-full bg-gradient-to-b from-[#3b2c0c]/90 to-black/75 border border-[#F4CE6A]/60 text-[10px] font-extrabold text-[#FFE999] flex items-center gap-1 shadow-[0_4px_14px_rgba(212,175,55,0.28)] transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>👑</span>
                <span>{activeTierCfg.code} Skin</span>
              </button>
            )
          )}

          <button
            onClick={() => setSubPage('account_settings')}
            className="min-h-[38px] px-3.5 rounded-xl bg-black/55 hover:bg-black/75 border border-[#F4CE6A]/60 text-[11px] font-bold text-[#FFE999] flex items-center gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <UserCog className="w-3.5 h-3.5" />
            Account Settings
          </button>
        </div>

        {/* Avatar: 180x180 Container -> Circle-clipped Avatar <img> (z-index 1) + Chroma-Key <canvas> (z-index 2) + Hidden <video> (display: none) + Camera/Crown (z-index 3) */}
        {(() => {
          const profileAvatarImgSrc =
            profile.avatarType === 'custom' && profile.customAvatarUrl
              ? profile.customAvatarUrl
              : profile.avatarType === 'real_cat'
              ? OFFICIAL_MASCOT_IMAGE
              : profile.avatarType === 'vip_photo'
              ? '/src/assets/images/vip_user_avatar_1796472708211.jpg'
              : null;

          const isOfficialOwnerAccount =
            isOwner || Boolean(currentManagedUser?.isOwner) || activeId === '10000';
          const hasAnyVisualFrame = Boolean(equippedBackpackFrame) || frameTier > 0;

          return (
            <div
              onClick={() => {
                setSelectedPresetAvatar(profileAvatarImgSrc);
                setAvatarPickerOpen(true);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setSelectedPresetAvatar(profileAvatarImgSrc);
                  setAvatarPickerOpen(true);
                }
              }}
              title="Tap to change profile photo"
              style={{
                width: hasAnyVisualFrame ? '180px' : '120px',
                height: hasAnyVisualFrame ? '180px' : '120px',
              }}
              className="relative mx-auto my-4 bg-transparent isolate flex items-center justify-center cursor-pointer"
            >
              {equippedBackpackFrame && equippedBackpackFrame.id === 'svip-pack-frame' ? (
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <AnimatedSvipAvatarFrame tierLevel={svipFrameTier || 1} size={136}>
                    {profileAvatarImgSrc ? (
                      <img
                        src={profileAvatarImgSrc}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <SmixeCat
                        size={64}
                        variant={
                          profile.avatarType === 'cat_happy'
                            ? 'happy'
                            : profile.avatarType === 'cat_love'
                            ? 'love'
                            : 'crown'
                        }
                        showPlatform={false}
                      />
                    )}
                  </AnimatedSvipAvatarFrame>
                </div>
              ) : equippedBackpackFrame && equippedBackpackFrame.id === 'vip-pack-frame' ? (
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <AnimatedVipAvatarFrame tierLevel={frameTier || activeVipTier || 1} size={136}>
                    {profileAvatarImgSrc ? (
                      <img
                        src={profileAvatarImgSrc}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <SmixeCat
                        size={64}
                        variant={
                          profile.avatarType === 'cat_happy'
                            ? 'happy'
                            : profile.avatarType === 'cat_love'
                            ? 'love'
                            : 'crown'
                        }
                        showPlatform={false}
                      />
                    )}
                  </AnimatedVipAvatarFrame>
                </div>
              ) : equippedBackpackFrame ? (
                <SculptedBackpackFrame
                  variant={equippedBackpackFrame.visualVariant}
                  image={equippedBackpackFrame.image}
                  videoUrl={equippedBackpackFrame.videoUrl}
                  videoLoopEnd={equippedBackpackFrame.videoLoopEnd}
                  chromaMode={equippedBackpackFrame.chromaMode}
                  frameLabel={equippedBackpackFrame.frameLabel}
                  frameLabelBottomPct={equippedBackpackFrame.frameLabelBottomPct}
                  size={180}
                >
                  {profileAvatarImgSrc ? (
                    <img
                      src={profileAvatarImgSrc}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <SmixeCat
                      size={64}
                      variant={
                        profile.avatarType === 'cat_happy'
                          ? 'happy'
                          : profile.avatarType === 'cat_love'
                          ? 'love'
                          : 'crown'
                      }
                      showPlatform={false}
                    />
                  )}
                </SculptedBackpackFrame>
              ) : frameTier > 0 ? (
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <AnimatedVipAvatarFrame tierLevel={frameTier} size={136}>
                    {profileAvatarImgSrc ? (
                      <img
                        src={profileAvatarImgSrc}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <SmixeCat
                        size={64}
                        variant={
                          profile.avatarType === 'cat_happy'
                            ? 'happy'
                            : profile.avatarType === 'cat_love'
                            ? 'love'
                            : 'crown'
                        }
                        showPlatform={false}
                      />
                    )}
                  </AnimatedVipAvatarFrame>
                </div>
              ) : (
                <div
                  style={{ position: 'relative', zIndex: 1, borderRadius: '50%' }}
                  className={
                    isOfficialOwnerAccount
                      ? 'w-28 h-28 p-[3px] bg-gradient-to-tr from-[#B7841E] via-[#FFF0B3] to-[#D4AF37] shadow-[0_0_28px_rgba(212,175,55,0.45)] bg-[#00282B] flex items-center justify-center overflow-hidden'
                      : 'w-28 h-28 rounded-full border-2 border-white/25 bg-[#00282B] flex items-center justify-center overflow-hidden shadow-lg'
                  }
                >
                  {profileAvatarImgSrc ? (
                    <img
                      src={profileAvatarImgSrc}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <SmixeCat
                      size={84}
                      variant={
                        profile.avatarType === 'cat_happy'
                          ? 'happy'
                          : profile.avatarType === 'cat_love'
                          ? 'love'
                          : 'crown'
                      }
                      showPlatform={false}
                    />
                  )}
                </div>
              )}
              {(() => {
                if (isOfficialOwnerAccount) return null;
                const createdMs = accountCreatedAtMsMap[activeId];
                if (!createdMs || Date.now() - createdMs >= 7 * 24 * 60 * 60 * 1000) return null;
                return (
                  <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-20 px-2 py-[2px] rounded-[10px] bg-[#ff2d78] text-white text-[10px] font-black tracking-wider text-center leading-none shadow-[0_0_10px_rgba(255,45,120,0.75)]">
                    NEW
                  </div>
                );
              })()}
            </div>
          );
        })()}

        {/* Name + SVIP/VIP Identity + Equipped 3D Honor Medal */}
        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <h1
              className={`font-display text-2xl font-bold ${
                isSvipRoomCard ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isSvipRoomCard && !(isOwner || Boolean(currentManagedUser?.isOwner) || activeId === '10000' || isSuperAdmin || isAdmin) ? (
                <span>{profile.name}</span>
              ) : (
                <VipStyledUserName
                  name={profile.name}
                  vipLevel={activeVipTier}
                  svipLevel={activeSvipTier}
                  isGoldRole={
                    isOwner ||
                    Boolean(currentManagedUser?.isOwner) ||
                    activeId === '10000' ||
                    isSuperAdmin ||
                    isAdmin
                  }
                />
              )}
            </h1>
            {(currentManagedUser?.countryFlag ?? profile.countryFlag) && (
              <span className="text-lg leading-none" aria-label="country-flag">
                {currentManagedUser?.countryFlag ?? profile.countryFlag}
              </span>
            )}
            {activeSvipTier > 0 ? (
              <>
                <SvipNameplateBadge level={activeSvipTier} height={24} />
                <SvipShieldBadge level={activeSvipTier} size={28} />
              </>
            ) : (
              activeVipTier > 0 && <VipTitleBadge tierLevel={activeVipTier} size="sm" />
            )}
          </div>
          {equippedEventTitle && (
            <div className="flex items-center justify-center gap-2 flex-wrap pt-0.5">
              <EventTitleCrest item={equippedEventTitle} compact />
            </div>
          )}
          <div
            dir="ltr"
            className="flex items-center justify-center gap-2 flex-nowrap pt-0.5 whitespace-nowrap"
          >
            <span
              className={`inline-flex items-center gap-1 text-xs sm:text-sm font-mono tabular-nums shrink-0 ${
                isSvipRoomCard ? 'text-slate-700' : 'text-[#E0F7F4]'
              }`}
            >
              <span>
                ID:{' '}
                <strong className={isSvipRoomCard ? 'text-amber-800' : 'text-[#FFD700]'}>
                  {activeId}
                </strong>
              </span>
              <button
                type="button"
                aria-label="Copy ID"
                title="Copy ID"
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard?.writeText(String(activeId)).catch(() => {});
                  onShowToast(`ID ${activeId} copied!`);
                }}
                className={`p-1 rounded-md transition-colors cursor-pointer active:scale-90 ${
                  isSvipRoomCard
                    ? 'text-slate-600 hover:bg-black/10'
                    : 'text-[#E0F7F4]/85 hover:bg-white/10 hover:text-[#FFD700]'
                }`}
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </span>
            <span
              aria-hidden="true"
              className={isSvipRoomCard ? 'text-slate-400 text-xs shrink-0' : 'text-white/45 text-xs shrink-0'}
            >
              |
            </span>
            <div className="inline-flex items-center gap-1.5 shrink-0">
              <GenderCircleBadge gender={userGender} />
              <SupportLevelRocketBadge
                level={supportLevel}
                onClick={() =>
                  onOpenGradeTab ? onOpenGradeTab('wealth') : onNavigate('grade')
                }
              />
              <ReceivingLevelRocketBadge
                level={receivingLevel}
                onClick={() =>
                  onOpenGradeTab ? onOpenGradeTab('charm') : onNavigate('grade')
                }
              />
            </div>
          </div>

          {/* Account Status (Banned / Frozen only — OWNER Pending removed) + Role Badges */}
          <div className="pt-2 space-y-2">
            {(currentManagedUser?.isBanned || currentManagedUser?.walletFrozen) && (
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                {currentManagedUser?.isBanned && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-600/90 border border-rose-300 text-white text-[10px] font-extrabold">
                    ⛔ محظور
                  </span>
                )}
                {currentManagedUser?.walletFrozen && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-400 text-rose-200 text-[10px] font-extrabold">
                    ❄️ WALLET FROZEN
                  </span>
                )}
              </div>
            )}

            <GrantedRolePills
              isOfficial={isOwner || Boolean(currentManagedUser?.isOwner)}
              isSuperAdmin={isSuperAdmin}
              isAdmin={isAdmin}
              isRechargeAgency={isRechargeAgency}
              isBD={isBD}
            />
          </div>

          {/* Official Account Badges — transparent icon-only row (OFFICIAL OWNER ONLY) */}
          {(isOwner || Boolean(currentManagedUser?.isOwner) || activeId === '10000') && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 py-1.5 bg-transparent">
              {OFFICIAL_ACCOUNT_BADGES.map((badge) => (
                <AnimatedOfficialBadge
                  key={badge.id}
                  badge={badge}
                  size={42}
                  onClick={() => setPreviewBadge(badge)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Follow / Fans / Visitor — unified single source of truth shared with FullProfileModal */}
        {(() => {
          const isOfficialOwnerStats =
            activeId === '10000' || isOwner || Boolean(currentManagedUser?.isOwner);
          const unifiedStats = getProfileStats(activeId, isOfficialOwnerStats);
          const followDisplay = unifiedStats.following;
          const fansDisplay = unifiedStats.fans;
          const visitorDisplay = unifiedStats.visitors;
          return (
            <div
              className={`relative z-10 grid grid-cols-3 divide-x rounded-2xl py-3 ${
                isSvipRoomCard
                  ? 'bg-slate-900/90 divide-white/15 border border-[#D4AF37]/50 shadow-md'
                  : 'divide-[#D4AF37]/25 bg-gradient-to-b from-black/45 to-black/65 border border-[#D4AF37]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
              }`}
            >
              <button
                onClick={() =>
                  onShowToast(
                    followDisplay > 0
                      ? `Following ${followDisplay.toLocaleString()} VIP friends`
                      : 'Following 0 users'
                  )
                }
                className="flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
              >
                <strong className="font-mono tabular-nums text-base sm:text-lg font-extrabold text-white">
                  {followDisplay}
                </strong>
                <span className="text-[11px] font-semibold text-[#34E8CE]">Follow</span>
              </button>
              <button
                onClick={() =>
                  onShowToast(
                    fansDisplay > 0
                      ? `${fansDisplay.toLocaleString()} Royal Fans`
                      : '0 Fans yet'
                  )
                }
                className="flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
              >
                <strong className="font-mono tabular-nums text-base sm:text-lg font-extrabold text-white">
                  {fansDisplay}
                </strong>
                <span className="text-[11px] font-semibold text-[#34E8CE]">Fans</span>
              </button>
              <button
                onClick={() =>
                  onShowToast(
                    visitorDisplay > 0
                      ? `${visitorDisplay} new profile visitor today`
                      : '0 profile visitors today'
                  )
                }
                className="flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
              >
                <strong className="font-mono tabular-nums text-base sm:text-lg font-extrabold text-white">
                  {visitorDisplay}
                </strong>
                <span className="text-[11px] font-semibold text-[#34E8CE]">Visitor</span>
              </button>
            </div>
          );
        })()}
      </div>

      {/* Badge Zoom Modal */}
      {previewBadge && (
        <div
          onClick={() => setPreviewBadge(null)}
          className="fixed inset-0 z-[95] bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[300px] rounded-3xl bg-[#0D1418]/95 border p-5 text-center space-y-3"
            style={{ borderColor: previewBadge.accentBorder }}
          >
            <div className="mx-auto w-32 h-32 flex items-center justify-center bg-transparent">
              <img
                src={previewBadge.image}
                alt={previewBadge.label}
                referrerPolicy="no-referrer"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(255,215,0,0.7))',
                }}
                className="w-full h-full object-contain bg-transparent border-0 outline-none shadow-none"
              />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#FFE999]">{previewBadge.label}</h3>
              <p className="text-xs text-[#00C2A8]">{previewBadge.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setPreviewBadge(null)}
              className="btn-gold w-full min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* 10 Feature Icons (2 rows x 5): Wallet, Invite, Level, CP, Club, Store, Backpack, SVIP, VIP, Medal */}
      <div
        className="relative overflow-hidden px-3 py-4 shadow-[0_14px_34px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,243,196,0.22)]"
        style={{
          background: 'linear-gradient(180deg, #0a2e22, #051a14)',
          border: '1px solid #c9a227',
          borderRadius: '24px',
        }}
      >
        <div className="relative z-10 grid grid-cols-5 gap-y-3.5 gap-x-1 text-center">
          {tenIcons.map((item) => (
            <button
              key={item.id}
              onClick={() => handleIconClick(item.id)}
              className="min-h-[68px] py-1 rounded-2xl flex flex-col items-center justify-center gap-1 group hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform">
                <ProfileActionIcon id={item.id} size={44} />
              </div>
              <span
                className="text-[11px] font-bold leading-tight whitespace-nowrap"
                style={{
                  fontWeight: 700,
                  background: 'linear-gradient(180deg, #ffe259 0%, #f4ce6a 55%, #c9a227 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  filter:
                    'drop-shadow(0 1px 2px rgba(0,0,0,0.9)) drop-shadow(0 0 6px rgba(255,215,0,0.38))',
                }}
              >
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Menu List Pro: Official > Super Admin > Admin > BD > Invite Friends > Recharge Agency > Online service > Feedback > Language > Setting */}
      <div
        className="rounded-3xl shadow-[0_14px_34px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,243,196,0.28)] overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #0a2e22, #051a14)',
          border: '1px solid #c9a227',
        }}
      >
        {menuRows.map((row, idx) => (
          <button
            key={`${row.id}-${row.label}`}
            type="button"
            onClick={() => (row.onClickOverride ? row.onClickOverride() : setSubPage(row.id))}
            style={{
              background: 'linear-gradient(180deg, #0a2e22, #051a14)',
              borderBottom:
                idx < menuRows.length - 1
                  ? '1px solid rgba(201,162,39,0.25)'
                  : 'none',
            }}
            className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 hover:brightness-110 active:brightness-125 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br from-[#3b2d09] via-[#1c1606] to-[#0a291f] border border-[#FFD700]/80 shadow-[0_0_14px_rgba(255,215,0,0.3)]">
                {row.icon}
              </div>
              <span className="text-sm font-bold truncate text-gold-metallic drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {row.label}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-extrabold whitespace-nowrap text-[#FFD700] tracking-wider drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                {row.value}
              </span>
              <ChevronRight className="w-4 h-4 text-[#FFD700] drop-shadow-[0_0_4px_rgba(255,215,0,0.45)]" />
            </div>
          </button>
        ))}
      </div>

      {/* In-App Profile Photo Selector Modal (Visible Photos + Camera + Browse) */}
      {typeof document !== 'undefined' &&
        avatarPickerOpen &&
        createPortal(
          <div
            onClick={() => setAvatarPickerOpen(false)}
            className="fixed inset-0 z-[150] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85dvh]"
            >
              {/* Header */}
              <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between bg-white">
                <button
                  type="button"
                  onClick={() => setAvatarPickerOpen(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <h3 className="text-base font-extrabold text-slate-900">
                  {language === 'ar'
                    ? 'اختر صورة الملف الشخصي'
                    : language === 'fr'
                      ? 'Sélectionner une image'
                      : 'Select a Picture'}
                </h3>
                <button
                  type="button"
                  disabled={!selectedPresetAvatar}
                  onClick={() => {
                    if (!selectedPresetAvatar) return;
                    onUpdateProfile({
                      ...profile,
                      avatarType: 'custom',
                      customAvatarUrl: selectedPresetAvatar,
                    });
                    setAvatarPickerOpen(false);
                    onShowToast('Profile photo updated ✓');
                  }}
                  className="px-3 py-1 rounded-full bg-[#00C2A8] disabled:opacity-40 text-[#003B3F] text-xs font-extrabold cursor-pointer"
                >
                  OK
                </button>
              </div>

              {/* Grid: Camera + Browse + Visible Profile Photos */}
              <div className="p-2 overflow-y-auto grid grid-cols-3 gap-1.5 bg-slate-100">
                <label className="aspect-square rounded-xl bg-slate-700 hover:bg-slate-600 text-white flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors">
                  <Camera className="w-7 h-7" />
                  <span className="text-xs font-bold">
                    {language === 'ar' ? 'الكاميرا' : language === 'fr' ? 'Caméra' : 'Camera'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="user"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          onUpdateProfile({
                            ...profile,
                            avatarType: 'custom',
                            customAvatarUrl: reader.result,
                          });
                          setAvatarPickerOpen(false);
                          onShowToast('Profile photo updated ✓');
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>

                <label className="aspect-square rounded-xl bg-slate-700 hover:bg-slate-600 text-white flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors">
                  <ImageIcon className="w-7 h-7" />
                  <span className="text-xs font-bold">
                    {language === 'ar' ? 'تصفح الهاتف' : language === 'fr' ? 'Parcourir' : 'Browse'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          onUpdateProfile({
                            ...profile,
                            avatarType: 'custom',
                            customAvatarUrl: reader.result,
                          });
                          setAvatarPickerOpen(false);
                          onShowToast('Profile photo updated ✓');
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>

                {PRESET_PROFILE_PHOTOS.map((photo) => {
                  const isSelected = selectedPresetAvatar === photo.src;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setSelectedPresetAvatar(photo.src)}
                      className={`relative aspect-square rounded-xl overflow-hidden bg-slate-200 cursor-pointer border-2 transition-all ${
                        isSelected
                          ? 'border-[#00C2A8] ring-2 ring-[#00C2A8]/60 scale-[0.98]'
                          : 'border-transparent hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={photo.src}
                        alt={photo.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#00C2A8] text-[#003B3F] flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </motion.div>
  );
}

interface MessagesViewProps {
  messages?: ChatMessage[];
  profile?: ProfileSettingsData;
  backpackItems?: BackpackItem[];
  systemMessagesStore: SystemMessagesStore;
  isOfficialViewer?: boolean;
  onOpenChannel?: (channelId: SystemChannelId) => void;
  onToggleFollowBack?: (followerId: string) => void;
  onOpenOfficialBroadcast?: () => void;
  onOpenMessage?: (msg: ChatMessage) => void;
  onMarkAllRead: () => void;
}

export function MessagesView({
  systemMessagesStore,
  isOfficialViewer = false,
  onOpenChannel,
  onToggleFollowBack,
  onOpenOfficialBroadcast,
  onMarkAllRead,
}: MessagesViewProps) {
  const [activeChannel, setActiveChannel] = useState<SystemChannelId | null>(null);
  const [rewardFilter, setRewardFilter] = useState<RewardCategoryFilter>('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const openChannelView = (channelId: SystemChannelId) => {
    setActiveChannel(channelId);
    onOpenChannel?.(channelId);
  };

  const sixMonthsCutoff = Date.now() - 183 * 24 * 60 * 60 * 1000;
  const recentRewardRecords = systemMessagesStore.rewardRecords.filter(
    (rec) => rec.createdAtMs >= sixMonthsCutoff
  );
  const filteredRewardRecords =
    rewardFilter === 'All'
      ? recentRewardRecords
      : recentRewardRecords.filter((rec) => rec.unitLabel === rewardFilter);

  const latestNotice = systemMessagesStore.notices[0];
  const latestReward = systemMessagesStore.rewardRecords[0];
  const latestAssistant = systemMessagesStore.officialAssistant[0];
  const latestFollower = systemMessagesStore.followers[0];
  const latestFamilyNotice = systemMessagesStore.familyNotices[0];

  const channels: {
    id: SystemChannelId;
    title: string;
    preview: string;
    time: string;
    unread: number;
    badgeBg: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'notice',
      title: 'Notice',
      preview: latestNotice?.title ?? '📢 إعلان هام بشأن قواعد المنصة',
      time: latestNotice?.timestamp.slice(11, 16) || '08:00',
      unread: systemMessagesStore.unreadCounts.notice ?? 0,
      badgeBg: 'from-[#FDE047] via-[#D4AF37] to-[#065F46]',
      icon: <Bell className="w-6 h-6 text-[#FFFBEB] drop-shadow" />,
    },
    {
      id: 'reward_records',
      title: 'Reward Records',
      preview: latestReward
        ? `Congratulations on getting ${latestReward.unitLabel} ${latestReward.amountDisplay}`
        : 'All automatic wallet rewards appear here',
      time: latestReward?.timestamp.slice(11, 16) || '17:00',
      unread: systemMessagesStore.unreadCounts.reward_records ?? 0,
      badgeBg: 'from-[#FBBF24] via-[#D97706] to-[#047857]',
      icon: <Gift className="w-6 h-6 text-[#FFFBEB] drop-shadow" />,
    },
    {
      id: 'official_assistant',
      title: 'Official Assistant',
      preview: latestAssistant?.text ?? 'Official system announcements',
      time: latestAssistant?.timestamp || '11-23',
      unread: systemMessagesStore.unreadCounts.official_assistant ?? 0,
      badgeBg: 'from-[#A7F3D0] via-[#10B981] to-[#064E3B]',
      icon: <SmixeCat size={32} variant="crown" showPlatform={false} />,
    },
    {
      id: 'new_followers',
      title: 'new followers',
      preview: latestFollower ? `${latestFollower.name} followed you` : 'No new followers yet',
      time: latestFollower?.dateLabel || '11-16',
      unread: systemMessagesStore.unreadCounts.new_followers ?? 0,
      badgeBg: 'from-[#FDE68A] via-[#D4AF37] to-[#065F46]',
      icon: <Users className="w-6 h-6 text-[#FFFBEB] drop-shadow" />,
    },
    {
      id: 'family_notice',
      title: 'family notice',
      preview: latestFamilyNotice?.text ?? 'Family vault & official family updates',
      time: latestFamilyNotice?.timestamp || '11-09',
      unread: systemMessagesStore.unreadCounts.family_notice ?? 0,
      badgeBg: 'from-[#FDE68A] via-[#CA8A04] to-[#065F46]',
      icon: <Home className="w-6 h-6 text-[#FFFBEB] drop-shadow" />,
    },
  ];

  const q = searchQuery.trim().toLowerCase();
  const visibleChannels = q
    ? channels.filter(
        (c) =>
          c.title.toLowerCase().includes(q) || c.preview.toLowerCase().includes(q)
      )
    : channels;

  // ==================== CHANNEL DETAIL VIEWS ====================
  if (activeChannel === 'notice') {
    return (
      <motion.div
        key="channel-notice"
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -18 }}
        className="rounded-3xl bg-[#F4F5F7] text-slate-900 min-h-[75vh] overflow-hidden shadow-xl pb-24"
      >
        <div className="bg-white px-4 py-3.5 border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
          <button
            type="button"
            onClick={() => setActiveChannel(null)}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-base font-extrabold text-slate-900">Notice</h2>
          <div className="w-9" />
        </div>

        <div className="p-4 space-y-5">
          {systemMessagesStore.notices.map((n) => (
            <div key={n.id} className="space-y-2.5">
              <p className="text-center text-xs font-medium text-slate-500">{n.timestamp}</p>
              <div className="flex items-start gap-2.5">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10B981] to-[#047857] border-2 border-[#D4AF37] flex items-center justify-center overflow-hidden shadow">
                    <SmixeCat size={32} variant="crown" showPlatform={false} />
                  </div>
                  <span className="text-[11px] font-bold text-slate-700">{n.senderName}</span>
                </div>

                <div className="flex-1 rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 font-bold text-sm text-slate-900 leading-snug">
                    {n.title}
                  </div>
                  <div className="px-4 py-3.5 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                    {n.body}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  if (activeChannel === 'reward_records') {
    return (
      <motion.div
        key="channel-rewards"
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -18 }}
        className="rounded-3xl bg-white text-slate-900 min-h-[75vh] overflow-hidden shadow-xl pb-24"
      >
        <div className="bg-white px-4 py-3.5 border-b border-slate-100 flex items-center justify-between sticky top-0 z-10">
          <button
            type="button"
            onClick={() => setActiveChannel(null)}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-base font-extrabold text-slate-900">Reward Records</h2>
          <div className="w-9" />
        </div>

        <div className="p-3.5 space-y-3">
          {/* 6-month retention banner */}
          <div className="rounded-xl bg-[#FDF2DA] border border-[#F59E0B]/25 px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#855A18]">
            <span>Only show data for the last 6 months</span>
            <HelpCircle className="w-4 h-4 text-[#C28D38] shrink-0" />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(['All', 'coins', 'Profile photo', 'car'] as RewardCategoryFilter[]).map((cat) => {
              const active = rewardFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setRewardFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FFF5EA] border-[#EA580C]/70 text-[#EA580C]'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Records Feed */}
          <div className="divide-y divide-slate-100">
            {filteredRewardRecords.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                No rewards recorded in this category yet.
              </p>
            ) : (
              filteredRewardRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FB7185] shrink-0" />
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {rec.title}
                      </p>
                    </div>
                    <p className="text-xs text-slate-400 pl-3.5">
                      {rec.timestamp}
                      {rec.source ? ` · ${rec.source}` : ''}
                    </p>
                  </div>

                  <div className="text-right shrink-0 space-y-0.5">
                    <div className="flex items-center justify-end gap-1.5">
                      {rec.unitLabel === 'coins' ? (
                        <Coins className="w-4 h-4 text-[#F59E0B]" />
                      ) : rec.unitLabel === 'car' ? (
                        <Sparkles className="w-4 h-4 text-[#D97706]" />
                      ) : (
                        <Crown className="w-4 h-4 text-[#D97706]" />
                      )}
                      <span className="text-sm font-extrabold text-[#EA580C] tabular-nums">
                        {rec.amountDisplay}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{rec.unitLabel}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  if (activeChannel === 'official_assistant') {
    return (
      <motion.div
        key="channel-assistant"
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -18 }}
        className="rounded-3xl bg-[#F4F5F7] text-slate-900 min-h-[75vh] overflow-hidden shadow-xl pb-24 flex flex-col justify-between"
      >
        <div>
          <div className="bg-white px-4 py-3.5 border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
            <button
              type="button"
              onClick={() => setActiveChannel(null)}
              className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-base font-extrabold text-slate-900">Official Assistant</h2>
            <div className="w-9" />
          </div>

          <div className="p-4 space-y-3">
            {systemMessagesStore.officialAssistant.map((item) => (
              <div key={item.id} className="space-y-1.5">
                <p className="text-center text-[11px] font-medium text-slate-400">
                  {item.timestamp}
                </p>
                <div className="flex items-start gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#10B981] to-[#047857] border-2 border-[#D4AF37] flex items-center justify-center shrink-0">
                    <SmixeCat size={28} variant="crown" showPlatform={false} />
                  </div>
                  <div className="flex-1 rounded-2xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1">
                    {item.title && (
                      <p className="text-xs font-extrabold text-[#047857]">{item.title}</p>
                    )}
                    <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                      {item.text}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 bg-white border-t border-slate-200 space-y-2">
          <p className="text-center text-[11px] font-semibold text-slate-500">
            Official broadcasts & automated system notices · Controlled exclusively by Official
          </p>
          {isOfficialViewer && onOpenOfficialBroadcast && (
            <button
              type="button"
              onClick={onOpenOfficialBroadcast}
              className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B48811] text-[#04241C] font-extrabold text-xs cursor-pointer shadow"
            >
              إدارة الإعلانات والقوالب في لوحة Official ›
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  if (activeChannel === 'new_followers') {
    return (
      <motion.div
        key="channel-followers"
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -18 }}
        className="rounded-3xl bg-white text-slate-900 min-h-[75vh] overflow-hidden shadow-xl pb-24"
      >
        <div className="bg-white px-4 py-3.5 border-b border-slate-100 flex items-center justify-between sticky top-0 z-10">
          <button
            type="button"
            onClick={() => setActiveChannel(null)}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-base font-extrabold text-slate-900">new followers</h2>
          <div className="w-9" />
        </div>

        <div className="divide-y divide-slate-100 px-4">
          {systemMessagesStore.followers.map((f) => (
            <div key={f.id} className="py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={f.avatar}
                  alt={f.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-bold text-slate-900 truncate">{f.name}</p>
                  <p className="text-xs text-slate-400">{f.dateLabel}</p>
                  <p className="text-xs text-slate-700">followed you</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleFollowBack?.(f.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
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
      </motion.div>
    );
  }

  if (activeChannel === 'family_notice') {
    return (
      <motion.div
        key="channel-family"
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -18 }}
        className="rounded-3xl bg-[#F4F5F7] text-slate-900 min-h-[75vh] overflow-hidden shadow-xl pb-24"
      >
        <div className="bg-white px-4 py-3.5 border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
          <button
            type="button"
            onClick={() => setActiveChannel(null)}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-base font-extrabold text-slate-900">family notice</h2>
          <div className="w-9" />
        </div>

        <div className="p-4 space-y-3">
          {systemMessagesStore.familyNotices.map((fn) => (
            <div key={fn.id} className="space-y-1.5">
              <p className="text-center text-[11px] font-medium text-slate-400">
                {fn.timestamp}
              </p>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-start gap-3 shadow-sm">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FDE68A] to-[#B45309] flex items-center justify-center text-white shrink-0">
                  <Home className="w-5 h-5" />
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">{fn.text}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  // ==================== MAIN MESSAGE LIST (ONLY 5 OFFICIAL CHANNELS) ====================
  return (
    <motion.div
      key="messages-view"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24 }}
      className="rounded-3xl bg-[#FAFBF8] text-slate-900 overflow-hidden border border-[#D4AF37]/35 shadow-xl pb-24"
    >
      {/* Clean Header */}
      <div className="bg-gradient-to-r from-[#E6F4EC] via-[#F2F9F4] to-[#E9F5EE] px-4 pt-4 pb-3 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-extrabold text-[#064E3B] relative pb-1">
              Message
              <span className="absolute left-1/2 -translate-x-1/2 bottom-0 w-6 h-1 rounded-full bg-[#10B981]" />
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="px-2.5 py-1 rounded-full bg-white/80 border border-emerald-200 text-[11px] font-bold text-[#047857] cursor-pointer"
            >
              Read all
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search system messages"
              className="w-9 h-9 rounded-full bg-white border border-amber-200 text-[#B45309] flex items-center justify-center shadow-sm cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {searchOpen && (
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search system channels..."
            className="w-full rounded-xl bg-white border border-emerald-200 px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#10B981]"
          />
        )}

        {/* Royal Event Header Banner */}
        <div className="relative h-20 rounded-2xl overflow-hidden border border-[#D4AF37]/50 shadow-sm">
          <img
            src="/src/assets/images/super_rich_banner_1796472707659.jpg"
            alt="Official Royal System"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-transparent to-black/45 flex items-center justify-center">
            <span className="font-display text-base sm:text-lg font-extrabold text-[#FFE999] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              MYAW Official System Center
            </span>
          </div>
        </div>
      </div>

      {/* ONLY THE 5 OFFICIAL SYSTEM CHANNELS (ZERO PERSONAL CHATS) */}
      <div className="divide-y divide-slate-100 bg-white">
        {visibleChannels.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => openChannelView(ch.id)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="relative shrink-0">
                <div
                  className={`w-12 h-12 rounded-full bg-gradient-to-br ${ch.badgeBg} border-2 border-[#FDE68A] flex items-center justify-center shadow-sm overflow-hidden`}
                >
                  {ch.icon}
                </div>
                {ch.unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full bg-[#EF4444] text-white text-[10px] font-black flex items-center justify-center border-2 border-white shadow">
                    {ch.unread > 99 ? '99+' : ch.unread}
                  </span>
                )}
              </div>

              <div className="min-w-0 space-y-0.5">
                <p className="text-[15px] font-extrabold text-slate-900 truncate">
                  {ch.title}
                </p>
                <p className="text-xs text-slate-500 truncate max-w-[220px] sm:max-w-[300px]">
                  {ch.preview}
                </p>
              </div>
            </div>

            <span className="text-xs font-medium text-slate-400 shrink-0">
              {ch.time}
            </span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}

