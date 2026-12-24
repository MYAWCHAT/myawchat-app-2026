import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  Copy,
  Check,
  Shield,
  ShoppingBag,
  Briefcase,
  Gem,
  Medal,
  Building2,
  BadgeDollarSign,
  LifeBuoy,
  MessageSquarePlus,
  Globe,
  Settings,
  UserCog,
  Mail,
  Phone,
  KeyRound,
  Send,
  LogIn,
  Wallet,
  Coins,
  CheckCircle2,
  AlertTriangle,
  X,
  Clock,
  ShieldCheck,
  Upload,
  Ban,
} from 'lucide-react';
import { OFFICIAL_MASCOT_IMAGE, SmixeCat, SmixeRealCat } from './SmixeCatMascot';
import { TermsPolicyContent, TermsPolicyModal } from './TermsPolicyView';
import { VipCenterView, VipTierConfig } from './VipCenterView';
import { SvipClubView, SvipTierConfig } from './SvipClubView';
import { SmixePage } from '../data/smixeData';
import {
  MonthlyRechargeReward,
  UserRechargeRewardLedger,
  WeeklyRechargeReward,
} from '../data/vipRewardsData';
import { BackpackItem, INITIAL_BACKPACK_ITEMS } from '../data/backpackData';
import { BackpackView } from './BackpackView';
import { CpPalaceView } from './CpPalaceView';
import { RelationshipPrivilegesConfig } from './CpPrivilegesView';
import { MedalCenterView } from './MedalCenterView';
import { INITIAL_MEDAL_PROGRESS_STATE, MedalProgressState } from '../data/medalData';
import { INITIAL_WEALTH_EXP, INITIAL_CHARM_EXP } from '../data/gradeData';
import {
  OfficialGrantAgencyResult,
  OfficialPanelView,
} from './OfficialPanelView';
import {
  AgencySendHistoryItem,
  BanDurationKey,
  INITIAL_MANAGED_USERS,
  ManagedUserRecord,
  OfficialRoleKey,
  OWNER_INITIAL_AGENCY_WALLET,
  QUICK_AGENT_SEND_AMOUNTS,
  QUICK_GRANT_AMOUNTS,
  RECHARGE_AGENCY_PACKAGES,
  RECHARGE_AGENCY_RATE_LABEL,
  RECHARGE_AGENCY_USDT_WALLETS,
  RechargeAgencyOrder,
  RechargeAgencyPackageUsd,
  UserGender,
  formatCoinsCompact,
  formatCoinsExact,
  parseAgencyBigInt,
  parseCoinsAmountInput,
} from '../data/officialPanelData';
import {
  BannerLinkTarget,
  HomeBannerRecord,
  PERMANENT_HOME_BANNERS,
  RECHARGE_AGENCY_POSTER_IMAGE,
} from '../data/bannerData';
import { LOGIN_BACKGROUND_VIDEO } from './LoginVideoScreen';
import { BdCenterView } from './BdCenterView';
import {
  BdExchangePack,
  BdLevelConfig,
  BdSystemState,
  createEmptyBdLedger,
} from '../data/bdData';
import { InviteFriendsView } from './InviteFriendsView';
import {
  InviteSystemState,
  createEmptyInviterLedger,
} from '../data/inviteData';
import {
  OfficialMessageTemplates,
  SystemMessagesStore,
} from '../data/systemMessagesData';

export type MeSubPageId =
  | 'official'
  | 'recharge'
  | 'invite'
  | 'cp'
  | 'club'
  | 'store'
  | 'backpack'
  | 'svip'
  | 'vip'
  | 'medal'
  | 'bd'
  | 'agency'
  | 'service'
  | 'feedback'
  | 'language'
  | 'setting'
  | 'account_settings'
  | 'login'
  | 'terms';

export interface ProfileSettingsData {
  name: string;
  bio: string;
  gender?: UserGender;
  countryFlag?: string;
  avatarType: 'cat_crown' | 'cat_happy' | 'cat_love' | 'vip_photo' | 'real_cat' | 'custom';
  customAvatarUrl?: string;
  loggedInMethod: string;
  activeVipTier?: number;
  equippedVipFrameTier?: number;
  activeSvipTier?: number;
  equippedSvipFrameTier?: number;
  equippedMedalId?: string;
  equippedCarId?: string;
  equippedBackpackFrameId?: string;
  equippedRingId?: string;
  equippedCardBgId?: string;
  equippedEntranceId?: string;
  equippedEventTitleId?: string;
  equippedBubbleId?: string;
  svipStealthMode?: boolean;
  cpPrivileges?: RelationshipPrivilegesConfig;
  birthday?: string;
  countryName?: string;
  avatarMode?: 'static' | 'animated';
  photos?: string[];
  profileBackgroundUrl?: string;
}

interface MeInnerPagesProps {
  pageId: MeSubPageId;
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
  onToggleLanguage: (lang: 'en' | 'ar' | 'fr') => void;
  onClaimBonusCoins: (amount: number, label: string) => void;
  onShowToast: (msg: string) => void;
  onNavigate: (page: SmixePage) => void;
  onSwitchSubPage: (sub: MeSubPageId) => void;
  onBack: () => void;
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
  ) => {
    success: boolean;
    error?: string;
    newAgentWallet?: string;
    newTargetBalance?: number;
    grantedAmount?: string;
    targetUserId?: string;
    targetUserName?: string;
    historyItem?: AgencySendHistoryItem;
  };
  onOfficialGrantVipSvip?: (
    userId: string,
    vipType: 'vip' | 'svip',
    tier: number,
    days: number
  ) => void;
  onOfficialSendRoleItems?: (targetId: string) => void;
  onOfficialToggleBanUser?: (userId: string, duration?: BanDurationKey) => void;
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
  accountCreatedAtMsMap?: Record<string, number>;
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
}

export function MeInnerPage({
  pageId,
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
  onToggleLanguage,
  onClaimBonusCoins,
  onShowToast,
  onNavigate,
  onSwitchSubPage,
  onBack,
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
  onSwitchAccountId,
  bdState,
  onBindBdInviteCode,
  onBdClaimLevelReward,
  onBdExchangeCashToCoins,
  deviceId = '',
  accountCreatedAtMsMap = {},
  onSendWelcomePackage,
  onAcceptWelcomePackage,
  inviteState,
  onBindInviteCode,
  onClaimInviteRewards,
  systemMessagesStore,
  onSendOfficialBroadcast,
  onUpdateOfficialTemplates,
  deviceAccountIds = [],
  maxDeviceAccounts = 3,
  onSendLoginOtp,
  onLoginWithCredential,
  agencyOrders = [],
  isDeviceBanned = false,
  onSubmitAgencyOrder,
  onReviewAgencyOrder,
  onPreviewRoleEntry,
}: MeInnerPagesProps) {
  // Interactive local states for inner pages
  const [clubCheckedIn, setClubCheckedIn] = useState(false);

  // Agent Send Recharge Popup State (only visible to Recharge Agents)
  const [sendRechargeOpen, setSendRechargeOpen] = useState(false);
  const [sendTargetIdInput, setSendTargetIdInput] = useState('');
  const [sendAmountInput, setSendAmountInput] = useState('10M');
  const [sendFeedback, setSendFeedback] = useState<{
    success: boolean;
    message: string;
    agentNewWallet?: string;
    targetNewBalance?: number;
  } | null>(null);

  // Owner Recharge Agency Grant Page State
  const [grantTargetIdInput, setGrantTargetIdInput] = useState('');
  const [grantAmountInput, setGrantAmountInput] = useState('100M');
  const [grantFeedback, setGrantFeedback] = useState<{
    success: boolean;
    message: string;
    ownerNewWallet?: string;
    userNewWallet?: string;
  } | null>(null);

  // Unified USDT Recharge Agency Form State (First Activation + Re-Recharge)
  const [selectedAgencyPkg, setSelectedAgencyPkg] = useState<RechargeAgencyPackageUsd>(200);
  const [usdtNetwork, setUsdtNetwork] = useState<'TRC20' | 'BEP20'>('TRC20');
  const [agencyTxidInput, setAgencyTxidInput] = useState('');
  const [agencyProofText, setAgencyProofText] = useState('');
  const [agencyWhatsappInput, setAgencyWhatsappInput] = useState('');
  const [agencyProofImage, setAgencyProofImage] = useState<string>('');
  const [agencyOrderFeedback, setAgencyOrderFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [copiedUsdtAddr, setCopiedUsdtAddr] = useState(false);

  // Support chat state
  const [supportMessages, setSupportMessages] = useState<
    { id: string; fromUser: boolean; text: string }[]
  >([
    {
      id: 's-1',
      fromUser: false,
      text: 'مرحباً Adam_Royal! أنا مساعد SMIXE Cat لخدمة العملاء 24/7. كيف يمكنني مساعدتك؟',
    },
  ]);
  const [supportInput, setSupportInput] = useState('');

  // Feedback state
  const [fbCategory, setFbCategory] = useState('Suggestion');
  const [fbText, setFbText] = useState('');

  // Settings toggles
  const [soundFx, setSoundFx] = useState(true);
  const [entryAnim, setEntryAnim] = useState(true);
  const [globalBanner, setGlobalBanner] = useState(true);

  // Account Settings state
  const [draftName, setDraftName] = useState(profile.name);
  const [draftBio, setDraftBio] = useState(profile.bio);
  const [draftGender, setDraftGender] = useState<UserGender>(profile.gender ?? 'male');
  const [draftCountryFlag, setDraftCountryFlag] = useState(profile.countryFlag ?? '🇲🇦');
  const [draftAvatar, setDraftAvatar] = useState(profile.avatarType);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');

  // Login Screen state (Gmail + Phone + OTP, max 3 accounts per phone)
  const [loginMode, setLoginMode] = useState<'gmail' | 'phone'>('gmail');
  const [gmailInput, setGmailInput] = useState('');
  const [loginDisplayName, setLoginDisplayName] = useState('');
  const [loginCountryFlag, setLoginCountryFlag] = useState('🇲🇦');
  const [phoneCode, setPhoneCode] = useState('+212');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [otpPreviewHint, setOtpPreviewHint] = useState('');
  const [acceptedPolicy, setAcceptedPolicy] = useState(true);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  const pageTitles: Record<MeSubPageId, string> = {
    official: 'Official Panel',
    recharge: 'Recharge Agency Grant',
    invite: 'Invite Friends',
    cp: 'CP & Bestie Bond',
    club: 'Super Rich Club',
    store: 'SMIXE Store',
    backpack: 'My Backpack',
    svip: 'SVIP Privileges',
    vip: 'VIP Crown Center',
    medal: 'Honor Medals',
    bd: 'BD Partner Center',
    agency: 'Recharge Agency',
    service: 'Online Service 24/7',
    feedback: 'Feedback',
    language: 'Language / اللغة',
    setting: 'Settings',
    account_settings: 'Account Settings',
    login: 'Login · Gmail & Phone OTP',
    terms: 'Terms & Privacy Policy',
  };

  const renderBackHeader = () => (
    <div className="flex items-center justify-between gap-2 pb-1">
      <button
        onClick={onBack}
        className="min-h-[42px] px-3.5 rounded-xl bg-[#1A2226] hover:bg-[#233036] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Profile
      </button>
      <h2 className="text-sm sm:text-base font-extrabold text-gold-metallic truncate">
        {pageTitles[pageId]}
      </h2>
    </div>
  );

  if (pageId === 'vip') {
    return (
      <VipCenterView
        profile={profile}
        activeVipTier={profile.activeVipTier ?? 0}
        equippedVipFrameTier={profile.equippedVipFrameTier ?? 0}
        isOfficialOwner={isOwner || activeId === '10000'}
        rechargeLedger={rechargeLedger}
        onPurchaseVip={(tier: VipTierConfig) => {
          if (onPurchaseVipTier) {
            onPurchaseVipTier(tier);
            return;
          }
          if (onActivateVipLevel) {
            onActivateVipLevel(tier.level);
          } else {
            onUpdateProfile({
              ...profile,
              activeVipTier: tier.level,
              equippedVipFrameTier: tier.level,
            });
          }
          onClaimBonusCoins(tier.bonusCoins, `${tier.code} (${tier.days}d) Bonus Coins`);
          onShowToast(`👑 ${tier.code} purchased ($${tier.priceUSD}) · +${tier.bonusText} Coins!`);
        }}
        onClaimWeeklyReward={onClaimWeeklyReward}
        onClaimMonthlyReward={onClaimMonthlyReward}
        onEquipVipFrame={(tierLevel: number) => {
          if (onActivateVipLevel) {
            onActivateVipLevel(tierLevel);
          } else {
            onUpdateProfile({
              ...profile,
              activeVipTier: tierLevel,
              equippedVipFrameTier: tierLevel,
            });
          }
        }}
        onOpenBackpack={() => onSwitchSubPage('backpack')}
        onOpenWallet={() => onNavigate('wallet')}
        onShowToast={onShowToast}
        onBack={onBack}
      />
    );
  }

  if (pageId === 'svip') {
    return (
      <SvipClubView
        profile={profile}
        activeSvipLevel={svipLevel || profile.activeSvipTier || 0}
        userCoins={coins}
        onActivateSvip={(tier: SvipTierConfig) => {
          if (onActivateSvipLevel) {
            onActivateSvipLevel(tier.level);
          } else {
            onUpdateProfile({
              ...profile,
              activeSvipTier: tier.level,
              equippedSvipFrameTier: tier.level,
            });
          }
          onShowToast(`👑 ${tier.code} ${tier.guardianName} Active! All perks synced to Backpack!`);
        }}
        onEquipSvipFrame={(level: number) => {
          onUpdateProfile({
            ...profile,
            equippedSvipFrameTier: level,
            equippedBackpackFrameId: 'svip-pack-frame',
          });
        }}
        onOpenBackpack={() => onSwitchSubPage('backpack')}
        onOpenWallet={() => onNavigate('wallet')}
        onShowToast={onShowToast}
        onBack={onBack}
      />
    );
  }

  if (pageId === 'backpack' || pageId === 'store') {
    return (
      <BackpackView
        initialMode={pageId === 'store' ? 'shop' : 'backpack'}
        items={backpackItems}
        coins={coins}
        profile={profile}
        onUpdateProfile={onUpdateProfile}
        onPurchaseItem={(item) =>
          onPurchaseBackpackItem ? onPurchaseBackpackItem(item) : false
        }
        onShowToast={onShowToast}
        onOpenWallet={() => onNavigate('wallet')}
        onEnterRoom={() => onNavigate('room')}
        onBack={onBack}
      />
    );
  }

  if (pageId === 'cp') {
    return (
      <CpPalaceView
        profile={profile}
        activeVipTier={profile.activeVipTier ?? 0}
        svipLevel={svipLevel || profile.activeSvipTier || 0}
        coins={coins}
        onUpdateProfile={onUpdateProfile}
        onShowToast={onShowToast}
        onSwitchSubPage={onSwitchSubPage}
        onBack={onBack}
      />
    );
  }

  if (pageId === 'official') {
    return (
      <OfficialPanelView
        users={managedUsers}
        activeId={activeId}
        isOwner={isOwner}
        ownerAgencyWallet={ownerAgencyWallet}
        onToggleRole={(userId, role, grant) =>
          onOfficialToggleRole ? onOfficialToggleRole(userId, role, grant) : null
        }
        onGrantRechargeAgency={onGrantRechargeAgency}
        onGrantVipSvip={(userId, vipType, tier, days) =>
          onOfficialGrantVipSvip?.(userId, vipType, tier, days)
        }
        onSendRoleItems={onOfficialSendRoleItems}
        onToggleBanUser={(userId, duration) =>
          onOfficialToggleBanUser?.(userId, duration)
        }
        onUpdateUserName={(userId, newName) => onOfficialUpdateUserName?.(userId, newName)}
        onUpdateRoomName={(userId, newRoomName) =>
          onOfficialUpdateRoomName?.(userId, newRoomName)
        }
        onToggleBanRoom={(userId) => onOfficialToggleBanRoom?.(userId)}
        onTogglePinRoom={(userId) => onOfficialTogglePinRoom?.(userId)}
        onUpdateAccountLinks={(userId, field, value) =>
          onOfficialUpdateAccountLinks?.(userId, field, value)
        }
        homeBanners={homeBanners}
        onAddBanner={onAddBanner}
        onUpdateBannerDays={onUpdateBannerDays}
        onToggleBannerActive={onToggleBannerActive}
        onDeleteBanner={onDeleteBanner}
        systemMessagesStore={systemMessagesStore}
        onSendOfficialBroadcast={onSendOfficialBroadcast}
        onUpdateOfficialTemplates={onUpdateOfficialTemplates}
        agencyOrders={agencyOrders}
        onReviewAgencyOrder={onReviewAgencyOrder}
        onPreviewRoleEntry={onPreviewRoleEntry}
        onShowToast={onShowToast}
        onBack={onBack}
      />
    );
  }

  if (pageId === 'medal') {
    return (
      <MedalCenterView
        medalState={medalState}
        wealthLevel={wealthLevel}
        wealthExp={wealthExp}
        charmExp={charmExp}
        onUpdateMedalState={(next) => {
          onUpdateMedalState?.(next);
        }}
        onOpenRoomGift={(giftId) => onOpenRoomGift?.(giftId)}
        onLaunchGame={(gameId) => onLaunchGameById?.(gameId)}
        onOpenGrade={() => onNavigate('grade')}
        onShowToast={onShowToast}
        onBack={onBack}
      />
    );
  }

  if (pageId === 'bd') {
    const bdUser = managedUsers.find((u) => u.id === activeId);
    const ledger =
      bdState?.ledgersByOwner[activeId] ?? createEmptyBdLedger(activeId);
    return (
      <BdCenterView
        activeId={activeId}
        userName={bdUser?.name ?? profile.name}
        ledger={ledger}
        linkedToBdOwnerId={bdState?.friendToOwner[activeId] ?? null}
        onClaimLevelReward={(lvlCfg) =>
          onBdClaimLevelReward
            ? onBdClaimLevelReward(lvlCfg)
            : { ok: false, message: 'BD reward handler unavailable' }
        }
        onExchangeCashToCoins={(pack) =>
          onBdExchangeCashToCoins
            ? onBdExchangeCashToCoins(pack)
            : { ok: false, message: 'Exchange handler unavailable' }
        }
        deviceId={deviceId}
        accountCreatedAtMsMap={accountCreatedAtMsMap}
        onSendWelcomePackage={onSendWelcomePackage}
        onAcceptWelcomePackage={onAcceptWelcomePackage}
        onShowToast={onShowToast}
        onBack={onBack}
      />
    );
  }

  if (pageId === 'invite') {
    const inviterLedger =
      inviteState?.ledgersByInviter[activeId] ?? createEmptyInviterLedger(activeId);
    return (
      <InviteFriendsView
        activeId={activeId}
        ledger={inviterLedger}
        linkedToInviterId={inviteState?.friendToInviter[activeId] ?? null}
        onBindInviteCode={(rawInput) =>
          onBindInviteCode
            ? onBindInviteCode(rawInput)
            : { ok: false, message: 'Invite handler unavailable' }
        }
        onClaimRewards={() =>
          onClaimInviteRewards
            ? onClaimInviteRewards()
            : { ok: false, message: 'Claim handler unavailable' }
        }
        onShowToast={onShowToast}
        onBack={onBack}
      />
    );
  }

  return (
    <motion.div
      key={`me-sub-${pageId}`}
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -18 }}
      transition={{ duration: 0.22 }}
      className="space-y-4 pb-28"
    >
      {renderBackHeader()}

      {/* 2. CP handled above via full luxury CpPalaceView */}

      {/* 3. CLUB */}
      {pageId === 'club' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-gradient-to-br from-[#003B3F] to-[#1A1305] border border-[#D4AF37]/50 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#D4AF37] text-[#003B3F] flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">Super Rich Club · #10000</h3>
                <p className="text-xs text-[#00C2A8]">Club Lv.12 · 148 Elite Members</p>
              </div>
            </div>
            <button
              disabled={clubCheckedIn}
              onClick={() => {
                setClubCheckedIn(true);
                onClaimBonusCoins(15_000, 'Club Daily Check-In');
              }}
              className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFE999] text-[#003B3F] font-extrabold text-sm disabled:opacity-60 cursor-pointer"
            >
              {clubCheckedIn ? 'Checked In Today ✓' : 'Club Daily Check-In (+15,000)'}
            </button>
          </div>
        </div>
      )}



      {/* 6. SVIP handled above via full luxury SvipClubView */}

      {/* 7. VIP handled above via full luxury VipCenterView */}

      {/* 8. MEDAL handled above via full luxury MedalCenterView */}

      {/* 9. BD handled above via full luxury BdCenterView */}

      {/* 11B. RECHARGE AGENCY GRANT PAGE */}
      {pageId === 'recharge' && (() => {
        const cleanGrantId = grantTargetIdInput.trim();
        const grantPreviewUser = cleanGrantId
          ? managedUsers.find(
              (u) => u.id.toLowerCase() === cleanGrantId.toLowerCase()
            )
          : undefined;
        const agencyWallets = managedUsers.filter(
          (u) =>
            !u.isOwner &&
            (u.roles.rechargeAgency || parseAgencyBigInt(u.agencyWalletBalance) > 0n)
        );

        const handleGrantSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (!cleanGrantId) {
            setGrantFeedback({
              success: false,
              message: 'المرجو إدخال رقم الـ ID للمستخدم أولاً',
            });
            return;
          }
          const parsedAmount = parseCoinsAmountInput(grantAmountInput);
          if (!parsedAmount || parsedAmount <= 0n) {
            setGrantFeedback({
              success: false,
              message: 'المرجو إدخال مبلغ عملات صحيح أكبر من 0 (مثال: 10M أو 100M).',
            });
            return;
          }
          const ownerBal = parseAgencyBigInt(ownerAgencyWallet);
          if (parsedAmount > ownerBal) {
            setGrantFeedback({
              success: false,
              message: `المبلغ المطلوب (${formatCoinsCompact(parsedAmount)}) أكبر من رصيد محفظة الوكالة الخاصة بك (${formatCoinsCompact(ownerBal)}).`,
            });
            return;
          }
          if (!onGrantRechargeAgency) return;
          const res = onGrantRechargeAgency(cleanGrantId, parsedAmount.toString());
          if (!res.success || !res.user) {
            setGrantFeedback({
              success: false,
              message: res.error ?? 'تعذر إتمام عملية المنح',
            });
            return;
          }
          setGrantFeedback({
            success: true,
            ownerNewWallet: res.newOwnerBalance,
            userNewWallet: res.newUserBalance,
            message: `تم منح ${formatCoinsCompact(res.grantedAmount ?? parsedAmount)} عملة للمستخدم ${res.user.name} (ID: ${res.user.id}) — رصيد محفظة وكالته الآن: ${formatCoinsCompact(res.newUserBalance ?? '0')}`,
          });
        };

        return (
          <div dir="rtl" className="space-y-4 text-right">
            <div className="rounded-3xl bg-gradient-to-b from-[#083026] via-[#052019] to-[#03120E] border-2 border-[#D4AF37]/80 p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#059669]/25 border border-[#34D399]/70 text-[#34D399] flex items-center justify-center shrink-0">
                    <Wallet className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#FFE999]">
                      منح وكالة شحن · Grant Recharge Agency
                    </h3>
                    <p className="text-[11px] text-[#6EE7B7]">
                      تفعيل وكالة الشحن وتحويل رصيد عملات مباشرة من محفظة المالك
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchSubPage('agency')}
                  className="px-3 py-2 rounded-xl bg-[#003B3F] border border-[#D4AF37]/50 text-[#FFE999] text-xs font-extrabold cursor-pointer shrink-0"
                >
                  Send Recharge ›
                </button>
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-[#0A3D2E] via-[#072B21] to-[#1A1506] border border-[#FFD700]/65 p-3.5 space-y-1 shadow-inner">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#6EE7B7] flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-[#FFD700]" />
                    <span>محفظة الوكالة الخاصة بي (My Agency Wallet):</span>
                  </span>
                  <span className="text-base font-mono font-extrabold text-[#FFD700]">
                    {formatCoinsCompact(ownerAgencyWallet)} 🪙
                  </span>
                </div>
                <p className="text-[11px] font-mono text-white/80">
                  {formatCoinsExact(ownerAgencyWallet)} عملة متاحة
                </p>
              </div>

              <form onSubmit={handleGrantSubmit} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-[#FFE999] block">
                    1. رقم الـ ID للمستخدم (Enter User ID):
                  </label>
                  <input
                    type="text"
                    value={grantTargetIdInput}
                    onChange={(e) => {
                      setGrantTargetIdInput(e.target.value);
                      if (grantFeedback) setGrantFeedback(null);
                    }}
                    placeholder="أدخل رقم الـ ID (مثال: 12345)"
                    className="w-full min-h-[50px] rounded-2xl bg-black/55 border-2 border-[#D4AF37]/55 px-4 text-base font-mono font-bold text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
                  />
                  {cleanGrantId && (
                    <p className="text-[11px] font-mono text-[#6EE7B7] px-1">
                      {grantPreviewUser
                        ? `${grantPreviewUser.name} (#${grantPreviewUser.id}) · رصيد وكالته الحالي: ${formatCoinsCompact(grantPreviewUser.agencyWalletBalance)} 🪙`
                        : `سيتم تفعيل ID: ${cleanGrantId} كوكالة شحن وإيداع المبلغ في محفظته`}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-[#FFE999] block">
                    2. مبلغ العملات للمنح (Enter Coins Amount to Grant):
                  </label>
                  <input
                    type="text"
                    value={grantAmountInput}
                    onChange={(e) => {
                      setGrantAmountInput(e.target.value);
                      if (grantFeedback) setGrantFeedback(null);
                    }}
                    placeholder="مثال: 10M أو 100M أو 10000000"
                    className="w-full min-h-[50px] rounded-2xl bg-black/55 border-2 border-[#00C2A8]/60 px-4 text-base font-mono font-bold text-[#FFD700] placeholder:text-white/40 focus:outline-none focus:border-[#00C2A8]"
                  />

                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {QUICK_GRANT_AMOUNTS.map((qa) => {
                      const active =
                        grantAmountInput.trim().toUpperCase() === qa.label ||
                        grantAmountInput.trim().replace(/,/g, '') === qa.value;
                      return (
                        <button
                          key={qa.label}
                          type="button"
                          onClick={() => {
                            setGrantAmountInput(qa.label);
                            if (grantFeedback) setGrantFeedback(null);
                          }}
                          className={`min-h-[40px] px-1.5 rounded-xl border font-mono font-extrabold text-xs cursor-pointer transition-all active:scale-95 ${
                            active
                              ? 'bg-[#D4AF37] text-[#032219] border-[#FFF3C4] shadow'
                              : 'bg-black/45 text-[#FFE999] border-[#D4AF37]/35 hover:border-[#FFD700]'
                          }`}
                        >
                          {qa.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {grantFeedback && (
                  <div
                    className={`rounded-2xl p-3.5 border space-y-1.5 ${
                      grantFeedback.success
                        ? 'bg-[#064E3B]/80 border-[#34D399] text-emerald-100'
                        : 'bg-rose-950/80 border-rose-400 text-rose-100'
                    }`}
                  >
                    <div className="flex items-start gap-2 font-extrabold text-xs sm:text-sm leading-relaxed">
                      {grantFeedback.success ? (
                        <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                      )}
                      <span>{grantFeedback.message}</span>
                    </div>
                    {grantFeedback.success && grantFeedback.ownerNewWallet && (
                      <p className="text-[11px] font-mono text-[#FFD700] pr-7">
                        رصيد محفظتك المتبقي: {formatCoinsExact(grantFeedback.ownerNewWallet)} 🪙
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="submit"
                    className="min-h-[52px] rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(16,185,129,0.4)] cursor-pointer active:scale-95 transition-transform"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>تأكيد المنح · Grant</span>
                  </button>

                  <button
                    type="button"
                    onClick={onBack}
                    className="min-h-[52px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-extrabold text-sm cursor-pointer active:scale-95 transition-transform"
                  >
                    إلغاء · Back
                  </button>
                </div>
              </form>
            </div>

            {agencyWallets.length > 0 && (
              <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-2.5">
                <p className="text-xs font-extrabold text-[#FFE999]">
                  محافظ الوكالات النشطة ({agencyWallets.length})
                </p>
                {agencyWallets.map((u) => (
                  <div
                    key={u.id}
                    className="rounded-2xl bg-[#0B2922] border border-[#D4AF37]/25 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-white truncate">
                        {u.countryFlag} {u.name}{' '}
                        <span className="font-mono text-xs text-[#6EE7B7]">(#{u.id})</span>
                      </p>
                      <p className="text-xs font-mono text-[#FFD700]">
                        {formatCoinsCompact(u.agencyWalletBalance)} ({formatCoinsExact(u.agencyWalletBalance)} 🪙)
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#7C3AED]/30 border border-[#C084FC]/60 text-[#E9D5FF] text-[10px] font-extrabold shrink-0">
                      {u.roles.rechargeAgency ? 'Recharge Agency' : 'Balance Only'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* 12. RECHARGE AGENCY - FINAL SYSTEM (First Activation & Re-Recharge = Same USDT + Admin Approval Flow) */}
      {pageId === 'agency' && (
        <div className="space-y-4">
          {(() => {
            const currentAgencyUser = managedUsers.find((u) => u.id === activeId);
            const isActiveAgency =
              Boolean(currentAgencyUser?.roles.rechargeAgency) || isOwner;
            const canModerateOrders = isOwner || activeId === '10000';
            const isBlockedBySanction = Boolean(
              currentAgencyUser?.isBanned ||
                currentAgencyUser?.walletFrozen ||
                (isDeviceBanned && !isOwner)
            );
            const agentWallet = isOwner
              ? ownerAgencyWallet
              : (currentAgencyUser?.agencyWalletBalance ?? '0');
            const agentHistory = agencySendHistory.filter((h) => h.agentId === activeId);
            const myAgencyOrders = agencyOrders.filter((o) => o.userId === activeId);
            const cleanTargetId = sendTargetIdInput.trim();
            const targetUserPreview = cleanTargetId
              ? managedUsers.find(
                  (u) => u.id.toLowerCase() === cleanTargetId.toLowerCase()
                )
              : undefined;
            const activeUsdtAddress = RECHARGE_AGENCY_USDT_WALLETS[usdtNetwork];
            const selectedPkgCfg =
              RECHARGE_AGENCY_PACKAGES.find((p) => p.usd === selectedAgencyPkg) ??
              RECHARGE_AGENCY_PACKAGES[0];
            const agentFrameDaysLeft =
              currentAgencyUser?.agentFrameExpiresAtMs &&
              currentAgencyUser.agentFrameExpiresAtMs > Date.now()
                ? Math.max(
                    1,
                    Math.ceil(
                      (currentAgencyUser.agentFrameExpiresAtMs - Date.now()) /
                        (24 * 60 * 60 * 1000)
                    )
                  )
                : null;

            const openAgentSendModal = (prefillTargetId: string = '') => {
              if (!isActiveAgency || isBlockedBySanction) return;
              setSendRechargeOpen(true);
              setSendTargetIdInput(prefillTargetId);
              setSendAmountInput('');
              setSendFeedback(null);
            };

            const handleConfirmAgentSend = (e: React.FormEvent) => {
              e.preventDefault();
              if (!isActiveAgency || isBlockedBySanction || !onAgentSendRecharge) return;
              const cleanId = sendTargetIdInput.trim();
              if (!cleanId) {
                setSendFeedback({
                  success: false,
                  message: 'يجب إدخال رقم الـ ID للحساب الذي سيتم إرسال الشحنة إليه.',
                });
                return;
              }
              const parsed = parseCoinsAmountInput(sendAmountInput);
              if (!parsed || parsed <= 0n) {
                setSendFeedback({
                  success: false,
                  message: 'يجب إدخال كمية الرصيد المراد إرسالها (مثال: 10M أو 1B).',
                });
                return;
              }
              const agentBal = parseAgencyBigInt(agentWallet);
              if (parsed > agentBal) {
                setSendFeedback({
                  success: false,
                  message: `المبلغ المطلوب (${formatCoinsCompact(parsed)}) أكبر من رصيد محفظة وكالتك (${formatCoinsCompact(agentBal)}).`,
                });
                return;
              }

              const res = onAgentSendRecharge(activeId, cleanId, parsed.toString());
              if (!res.success) {
                setSendFeedback({
                  success: false,
                  message: res.error ?? 'تعذر إرسال الشحن، تحقق من البيانات.',
                });
                return;
              }

              setSendFeedback({
                success: true,
                message: `تم إرسال ${formatCoinsCompact(res.grantedAmount)} عملة إلى الحساب ID ${cleanId} بنجاح ✓`,
                agentNewWallet: res.newAgentWallet,
                targetNewBalance: res.newTargetBalance,
              });
            };

            const handleProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (!file.type.startsWith('image/')) {
                setAgencyOrderFeedback({
                  ok: false,
                  message: 'Please select a valid image file (PNG/JPG/WEBP).',
                });
                return;
              }
              if (file.size > 2.5 * 1024 * 1024) {
                setAgencyOrderFeedback({
                  ok: false,
                  message: 'Proof image must be smaller than 2.5MB.',
                });
                return;
              }
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
                  setAgencyProofImage(reader.result);
                  setAgencyOrderFeedback(null);
                }
              };
              reader.readAsDataURL(file);
            };

            const handleSubmitUsdtOrder = (e: React.FormEvent) => {
              e.preventDefault();
              if (!onSubmitAgencyOrder) return;
              const res = onSubmitAgencyOrder({
                packageUsd: selectedAgencyPkg,
                usdtNetwork,
                txid: agencyTxidInput,
                proofText: agencyProofText || undefined,
                proofImageUrl: agencyProofImage || undefined,
                whatsapp: agencyWhatsappInput || undefined,
              });
              setAgencyOrderFeedback({ ok: res.ok, message: res.message });
              if (res.ok) {
                setAgencyTxidInput('');
                setAgencyProofText('');
                setAgencyWhatsappInput('');
                setAgencyProofImage('');
              }
            };

            return (
              <>
                {/* Frozen / Banned Enforcement Banner */}
                {isBlockedBySanction && (
                  <div className="rounded-3xl bg-rose-950/90 border-2 border-rose-500 p-4 space-y-1.5 shadow-xl">
                    <div className="flex items-center gap-2 text-rose-200 font-extrabold text-sm">
                      <Ban className="w-5 h-5 text-rose-400 shrink-0" />
                      <span>ACCOUNT BANNED · WALLET FROZEN · DEVICE BAN</span>
                    </div>
                    <p className="text-xs text-rose-100/90 leading-relaxed">
                      This account or device is restricted due to Fake TXID / security policy violation. All Recharge Agency submissions and transfers are permanently blocked.
                    </p>
                  </div>
                )}

                {/* Top: My Balance */}
                <div
                  dir="rtl"
                  className="rounded-3xl bg-gradient-to-br from-[#073B2E] via-[#04241C] to-[#02120E] border-2 border-[#D4AF37]/70 p-4 space-y-1.5 shadow-xl text-right"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Coins className="w-5 h-5 text-[#FFD700]" />
                      <span className="text-sm font-extrabold text-[#FFE999]">
                        رصيدي الرئيسي · My Balance
                      </span>
                    </div>
                    <span className="text-xs font-mono text-[#6EE7B7]">
                      ID:{' '}
                      <strong dir="ltr" className="inline-block text-[#FFD700]">
                        {activeId}
                      </strong>
                    </span>
                  </div>
                  <p className="text-2xl font-mono tabular-nums font-extrabold text-[#FFD700]">
                    <span dir="ltr" className="inline-block">
                      {formatCoinsCompact(String(coins))}
                    </span>{' '}
                    🪙
                  </p>
                  <p className="text-xs font-mono tabular-nums text-[#6EE7B7]">
                    الرصيد الدقيق:{' '}
                    <span dir="ltr" className="inline-block">
                      {formatCoinsExact(String(coins))}
                    </span>{' '}
                    عملة
                  </p>
                </div>

                {/* AGENT-ONLY: Own Agency Wallet Card (Clickable) + Big Green Send Recharge Button */}
                {isActiveAgency && currentAgencyUser && !isBlockedBySanction && (
                  <>
                    <div
                      dir="rtl"
                      className="rounded-3xl bg-[#071D18] border-2 border-[#D4AF37]/65 p-4 space-y-3 shadow-xl text-right"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-[#FFE999]">
                          محفظة وكالتي · My Agency Wallet
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#059669]/30 border border-[#34D399] text-[#6EE7B7] text-[10px] font-extrabold">
                            وكالة معتمدة · Agent Badge ✓
                          </span>
                          {agentFrameDaysLeft && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#7C3AED]/30 border border-[#C084FC] text-[#E9D5FF] text-[10px] font-extrabold">
                              Agent Frame ({agentFrameDaysLeft}d)
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Clickable Agent Card */}
                      <button
                        type="button"
                        onClick={() => openAgentSendModal('')}
                        className="w-full rounded-2xl bg-gradient-to-r from-[#0B2E25] via-[#07211B] to-[#0A1F18] hover:from-[#103D31] hover:to-[#0E2B22] border-2 border-[#FFD700]/75 px-4 py-3.5 flex items-center justify-between gap-3 text-right cursor-pointer active:scale-[0.99] transition-all shadow-[0_8px_22px_rgba(0,0,0,0.45)]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl shrink-0">
                            {currentAgencyUser.countryFlag}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm sm:text-base font-extrabold text-white truncate">
                              {currentAgencyUser.name}
                            </p>
                            <p className="text-xs font-mono text-[#6EE7B7]">
                              ID:{' '}
                              <strong dir="ltr" className="inline-block text-[#FFD700]">
                                {currentAgencyUser.id}
                              </strong>
                            </p>
                          </div>
                        </div>

                        <div className="text-left shrink-0">
                          <p className="text-lg font-mono tabular-nums font-extrabold text-[#FFD700]">
                            <span dir="ltr" className="inline-block">
                              {formatCoinsCompact(agentWallet)}
                            </span>{' '}
                            🪙
                          </p>
                          <p
                            dir="ltr"
                            className="text-[11px] font-mono tabular-nums text-white/75"
                          >
                            {formatCoinsExact(agentWallet)}
                          </p>
                        </div>
                      </button>

                      {/* Big Green Button: Send Recharge + Owner Grant / Admin Queue */}
                      <div className={canModerateOrders ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' : ''}>
                        <button
                          type="button"
                          onClick={() => openAgentSendModal('')}
                          className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] hover:from-[#047857] hover:to-[#059669] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(16,185,129,0.45)] border border-[#6EE7B7]/40 cursor-pointer active:scale-95 transition-all"
                        >
                          <Send className="w-5 h-5" />
                          <span>إرسال الشحن · Send Recharge</span>
                        </button>
                        {isOwner ? (
                          <button
                            type="button"
                            onClick={() => onSwitchSubPage('recharge')}
                            className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-[#B48811] via-[#FDE68A] to-[#D4AF37] text-[#032219] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(212,175,55,0.4)] border border-[#FFF3C4] cursor-pointer active:scale-95 transition-all"
                          >
                            <Wallet className="w-5 h-5" />
                            <span>منح وكالة شحن · Grant</span>
                          </button>
                        ) : canModerateOrders ? (
                          <button
                            type="button"
                            onClick={() => onSwitchSubPage('official')}
                            className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-[#B48811] via-[#FDE68A] to-[#D4AF37] text-[#032219] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(212,175,55,0.4)] border border-[#FFF3C4] cursor-pointer active:scale-95 transition-all"
                          >
                            <ShieldCheck className="w-5 h-5" />
                            <span>مراجعة طلبات USDT · Admin</span>
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {/* History List: Date / User ID / Amount sent (clickable to resend to that ID) */}
                    <div
                      dir="rtl"
                      className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/35 p-4 space-y-3 text-right shadow-lg"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <h3 className="text-sm font-extrabold text-[#FFE999] flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#00C2A8]" />
                          <span>سجل إرسال الشحن · History</span>
                        </h3>
                        <span className="text-xs font-mono tabular-nums text-[#6EE7B7]">
                          {agentHistory.length} عملية
                        </span>
                      </div>

                      {agentHistory.length === 0 ? (
                        <p className="text-xs text-white/55 py-2 text-center">
                          لا توجد عمليات شحن مرسلة بعد. اضغط على أي وكالة أو زر "إرسال الشحن" للبدء.
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
                          {agentHistory.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => openAgentSendModal(item.targetUserId)}
                              className="w-full rounded-2xl bg-black/45 hover:bg-black/65 border border-[#D4AF37]/25 hover:border-[#FFD700]/60 px-3.5 py-2.5 flex items-center justify-between gap-2 text-right cursor-pointer transition-colors"
                            >
                              <div className="min-w-0 space-y-0.5">
                                <p className="text-xs font-extrabold text-white truncate">
                                  إلى الحساب ID:{' '}
                                  <span dir="ltr" className="inline-block font-mono text-[#FFD700]">
                                    {item.targetUserId}
                                  </span>{' '}
                                  <span className="text-white/70 font-semibold">
                                    ({item.targetUserName})
                                  </span>
                                </p>
                                <p className="text-[11px] font-mono tabular-nums text-[#6EE7B7]">
                                  <span dir="ltr" className="inline-block">
                                    {item.timestampLabel}
                                  </span>{' '}
                                  · من الوكيل ID:{' '}
                                  <span dir="ltr" className="inline-block text-[#FFE999]">
                                    {item.agentId}
                                  </span>
                                </p>
                              </div>
                              <div className="text-left shrink-0">
                                <p className="text-sm font-mono tabular-nums font-extrabold text-[#34D399]">
                                  <span dir="ltr" className="inline-block">
                                    +{formatCoinsCompact(item.amount)}
                                  </span>{' '}
                                  🪙
                                </p>
                                <p
                                  dir="ltr"
                                  className="text-[10px] font-mono tabular-nums text-white/60"
                                >
                                  {formatCoinsExact(item.amount)}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Send Recharge to User Popup (Dark Green & Gold Arabic RTL) */}
                    {typeof document !== 'undefined' &&
                      createPortal(
                        <AnimatePresence>
                          {sendRechargeOpen && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              onClick={() => setSendRechargeOpen(false)}
                              className="fixed inset-0 z-[130] bg-black/84 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
                            >
                              <motion.div
                                dir="rtl"
                                initial={{ scale: 0.92, opacity: 0, y: 16 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                exit={{ scale: 0.92, opacity: 0, y: 16 }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full max-w-md my-auto rounded-3xl bg-gradient-to-b from-[#083026] via-[#052019] to-[#03120E] border-2 border-[#D4AF37]/85 p-5 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.8)] text-right"
                              >
                                {/* Popup Header */}
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-11 h-11 rounded-2xl bg-[#059669]/25 border border-[#34D399]/70 text-[#34D399] flex items-center justify-center shrink-0">
                                      <Send className="w-5 h-5" />
                                    </div>
                                    <div>
                                      <h3 className="text-base sm:text-lg font-extrabold text-[#FFE999]">
                                        إرسال شحن لمستخدم · Send Recharge to User
                                      </h3>
                                      <p className="text-[11px] text-[#6EE7B7]">
                                        أدخل رقم حساب المستلم وكمية الرصيد المراد إرسالها
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setSendRechargeOpen(false)}
                                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
                                    aria-label="إغلاق"
                                  >
                                    <X className="w-5 h-5" />
                                  </button>
                                </div>

                                {/* My Agency Wallet Balance */}
                                <div className="rounded-2xl bg-gradient-to-r from-[#0A3D2E] via-[#072B21] to-[#1A1506] border border-[#FFD700]/65 p-3.5 space-y-1 shadow-inner">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold text-[#6EE7B7] flex items-center gap-1.5">
                                      <Wallet className="w-4 h-4 text-[#FFD700]" />
                                      <span>محفظة الوكالة الخاصة بي (My Agency Wallet):</span>
                                    </span>
                                    <span className="text-base font-mono tabular-nums font-extrabold text-[#FFD700]">
                                      <span dir="ltr" className="inline-block">
                                        {formatCoinsCompact(agentWallet)}
                                      </span>{' '}
                                      🪙
                                    </span>
                                  </div>
                                  <p className="text-[11px] font-mono tabular-nums text-white/80">
                                    <span dir="ltr" className="inline-block">
                                      {formatCoinsExact(agentWallet)}
                                    </span>{' '}
                                    عملة متاحة للإرسال
                                  </p>
                                </div>

                                <form onSubmit={handleConfirmAgentSend} className="space-y-3.5">
                                  {/* Field 1: Enter Account ID to send to */}
                                  <div className="space-y-1.5">
                                    <label className="text-xs font-extrabold text-[#FFE999] block">
                                      1. رقم حساب المستلم (Account ID to send to): *
                                    </label>
                                    <input
                                      type="text"
                                      required
                                      autoFocus
                                      value={sendTargetIdInput}
                                      onChange={(e) => {
                                        setSendTargetIdInput(e.target.value);
                                        if (sendFeedback) setSendFeedback(null);
                                      }}
                                      placeholder="أدخل رقم الـ ID للحساب المستلم (مثال: 20000)"
                                      className="w-full min-h-[50px] rounded-2xl bg-black/55 border-2 border-[#D4AF37]/55 px-4 text-base font-mono font-bold text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
                                    />
                                    {cleanTargetId && (
                                      <p className="text-[11px] font-mono text-[#6EE7B7] px-1">
                                        {targetUserPreview
                                          ? `${targetUserPreview.name} (#${targetUserPreview.id}) · رصيده الرئيسي الحالي: ${formatCoinsExact(String(cleanTargetId === activeId ? coins : userMainBalances[targetUserPreview.id] ?? 0))} 🪙`
                                          : `سيتم إضافة الرصيد مباشرة إلى الحساب ID: ${cleanTargetId}`}
                                      </p>
                                    )}
                                  </div>

                                  {/* Field 2: Enter Credit Amount */}
                                  <div className="space-y-2">
                                    <label className="text-xs font-extrabold text-[#FFE999] block">
                                      2. كمية الرصيد المرسل (Amount of Credit to Send): *
                                    </label>
                                    <input
                                      type="text"
                                      required
                                      value={sendAmountInput}
                                      onChange={(e) => {
                                        setSendAmountInput(e.target.value);
                                        if (sendFeedback) setSendFeedback(null);
                                      }}
                                      placeholder="أدخل كمية الرصيد (مثال: 10M أو 1B أو 10000000)"
                                      className="w-full min-h-[50px] rounded-2xl bg-black/55 border-2 border-[#00C2A8]/60 px-4 text-base font-mono font-bold text-[#FFD700] placeholder:text-white/40 focus:outline-none focus:border-[#00C2A8]"
                                    />

                                    {/* Quick buttons: 1M / 10M / 100M / 1B / 10B / 50B / 100B */}
                                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                                      {QUICK_AGENT_SEND_AMOUNTS.map((qa) => {
                                        const active =
                                          sendAmountInput.trim().toUpperCase() === qa.label ||
                                          sendAmountInput.trim().replace(/,/g, '') === qa.value;
                                        return (
                                          <button
                                            key={qa.label}
                                            type="button"
                                            onClick={() => {
                                              setSendAmountInput(qa.label);
                                              if (sendFeedback) setSendFeedback(null);
                                            }}
                                            className={`min-h-[42px] px-1.5 rounded-xl border font-mono font-extrabold text-xs cursor-pointer transition-all active:scale-95 ${
                                              active
                                                ? 'bg-[#D4AF37] text-[#032219] border-[#FFF3C4] shadow'
                                                : 'bg-black/45 text-[#FFE999] border-[#D4AF37]/35 hover:border-[#FFD700]'
                                            }`}
                                          >
                                            {qa.label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {sendFeedback && (
                                    <div
                                      className={`rounded-2xl p-3.5 border space-y-1.5 ${
                                        sendFeedback.success
                                          ? 'bg-[#064E3B]/80 border-[#34D399] text-emerald-100'
                                          : 'bg-rose-950/80 border-rose-400 text-rose-100'
                                      }`}
                                    >
                                      <div className="flex items-start gap-2 font-extrabold text-xs sm:text-sm leading-relaxed">
                                        {sendFeedback.success ? (
                                          <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
                                        ) : (
                                          <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                                        )}
                                        <span>{sendFeedback.message}</span>
                                      </div>
                                      {sendFeedback.success && sendFeedback.agentNewWallet !== undefined && (
                                        <p className="text-[11px] font-mono tabular-nums text-[#FFD700] pr-7">
                                          رصيد محفظة وكالتك المتبقي:{' '}
                                          <span dir="ltr" className="inline-block">
                                            {formatCoinsCompact(sendFeedback.agentNewWallet)} (
                                            {formatCoinsExact(sendFeedback.agentNewWallet)})
                                          </span>{' '}
                                          🪙
                                        </p>
                                      )}
                                      {sendFeedback.success && sendFeedback.targetNewBalance !== undefined && (
                                        <p className="text-[11px] font-mono tabular-nums text-[#6EE7B7] pr-7">
                                          الرصيد الرئيسي الجديد للحساب المستلم:{' '}
                                          <span dir="ltr" className="inline-block">
                                            {formatCoinsExact(String(sendFeedback.targetNewBalance))}
                                          </span>{' '}
                                          🪙
                                        </p>
                                      )}
                                    </div>
                                  )}

                                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                                    <button
                                      type="submit"
                                      className="min-h-[52px] rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(16,185,129,0.4)] cursor-pointer active:scale-95 transition-transform"
                                    >
                                      <CheckCircle2 className="w-5 h-5" />
                                      <span>تأكيد الإرسال</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => setSendRechargeOpen(false)}
                                      className="min-h-[52px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-extrabold text-sm cursor-pointer active:scale-95 transition-transform"
                                    >
                                      {sendFeedback?.success ? 'إغلاق' : 'إلغاء'}
                                    </button>
                                  </div>
                                </form>
                              </motion.div>
                            </motion.div>
                          )}
                        </AnimatePresence>,
                        document.body
                      )}
                  </>
                )}

                {/* UNIFIED USDT RECHARGE AGENCY ORDER FORM (First Activation & Re-Recharge = SAME SYSTEM) */}
                <form
                  onSubmit={handleSubmitUsdtOrder}
                  className="rounded-3xl bg-gradient-to-b from-[#08261E] via-[#051914] to-[#03100C] border-2 border-[#D4AF37]/65 p-4 space-y-4 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-[#FFE999] flex items-center gap-2">
                        <BadgeDollarSign className="w-5 h-5 text-[#FFD700] shrink-0" />
                        <span>
                          {isActiveAgency
                            ? 'Agency Re-Recharge (USDT Only)'
                            : 'Activate Recharge Agency (USDT Only)'}
                        </span>
                      </h3>
                      <p className="text-[11px] text-[#6EE7B7] font-semibold mt-0.5">
                        First activation &amp; re-recharge use the exact same system ·{' '}
                        <span className="text-[#FFD700] font-bold">
                          {RECHARGE_AGENCY_RATE_LABEL}
                        </span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-extrabold shrink-0">
                      ADMIN APPROVAL
                    </span>
                  </div>

                  {/* Step 1: RECHARGE AGENCY POLICY Poster + Clickable Package Table */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-xs font-extrabold text-[#FFE999] uppercase tracking-wide">
                        RECHARGE AGENCY POLICY
                      </p>
                      <span className="text-[11px] font-bold text-[#6EE7B7]">
                        Tap a row to select package
                      </span>
                    </div>

                    <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/65 bg-black/50">
                      <img
                        src={RECHARGE_AGENCY_POSTER_IMAGE}
                        alt="RECHARGE AGENCY POLICY"
                        className="w-full h-44 sm:h-52 object-cover object-center"
                      />
                    </div>

                    <div className="rounded-2xl overflow-hidden border border-[#D4AF37]">
                      <table className="w-full border-collapse text-center text-xs bg-[#141A15] text-white">
                        <thead>
                          <tr className="bg-[#FFC107] text-black font-extrabold">
                            <th className="py-2 px-1 border border-[#D4AF37]/60">RECHARGE</th>
                            <th className="py-2 px-1 border border-[#D4AF37]/60">COINS</th>
                            <th className="py-2 px-1 border border-[#D4AF37]/60">BONUS</th>
                            <th className="py-2 px-1 border border-[#D4AF37]/60">TOTAL</th>
                            <th className="py-2 px-1 border border-[#D4AF37]/60">AGENT</th>
                          </tr>
                        </thead>
                        <tbody>
                          {RECHARGE_AGENCY_PACKAGES.map((pkg) => {
                            const selected = selectedAgencyPkg === pkg.usd;
                            const bonusCoinsLabel =
                              pkg.usd === 200
                                ? '+10B'
                                : pkg.usd === 300
                                ? '+18B'
                                : pkg.usd === 500
                                ? '+35B'
                                : '+90B';
                            return (
                              <tr
                                key={pkg.usd}
                                onClick={() => {
                                  if (isBlockedBySanction) return;
                                  setSelectedAgencyPkg(pkg.usd);
                                  setAgencyOrderFeedback(null);
                                }}
                                className={`cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-[#FFC107] text-black font-extrabold'
                                    : 'hover:bg-white/10 text-white'
                                }`}
                              >
                                <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-mono">
                                  ${pkg.usd}
                                </td>
                                <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-mono">
                                  {pkg.baseLabel}
                                </td>
                                <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-mono">
                                  {bonusCoinsLabel}
                                </td>
                                <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-mono font-extrabold">
                                  {pkg.totalLabel}
                                </td>
                                <td className="py-2.5 px-1 border border-[#D4AF37]/40 font-extrabold">
                                  YES
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-[11px] font-semibold text-[#FFE999]">
                      * Official Agent Frame + Badge • USDT ONLY • No Refund
                    </p>
                  </div>

                  {/* Step 2: Pay ONLY via USDT */}
                  <div className="rounded-2xl bg-black/45 border border-[#00C2A8]/45 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-[#6EE7B7]">
                        2. Pay ONLY via USDT (${selectedPkgCfg.usd} → {selectedPkgCfg.totalLabel} Coins)
                      </span>
                      <div className="flex items-center gap-1.5">
                        {(['TRC20', 'BEP20'] as const).map((net) => (
                          <button
                            key={net}
                            type="button"
                            onClick={() => setUsdtNetwork(net)}
                            className={`px-3 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer ${
                              usdtNetwork === net
                                ? 'bg-[#00C2A8] text-[#032219] border-[#6EE7B7]'
                                : 'bg-white/5 text-white/75 border-white/15'
                            }`}
                          >
                            USDT {net}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl bg-black/60 border border-[#D4AF37]/35 px-3 py-2.5">
                      <code className="text-[11px] font-mono text-[#FFE999] truncate select-all">
                        {activeUsdtAddress}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(activeUsdtAddress).catch(() => {});
                          setCopiedUsdtAddr(true);
                          onShowToast(`Copied USDT ${usdtNetwork} address!`);
                          window.setTimeout(() => setCopiedUsdtAddr(false), 1800);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#D4AF37] text-[#032219] text-[11px] font-extrabold flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        {copiedUsdtAddr ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedUsdtAddr ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Step 3: Upload TXID / Payment Proof */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-extrabold text-[#FFE999] block">
                      3. Enter USDT TXID &amp; Upload Payment Proof
                    </label>
                    <input
                      type="text"
                      disabled={isBlockedBySanction}
                      value={agencyTxidInput}
                      onChange={(e) => {
                        setAgencyTxidInput(e.target.value);
                        if (agencyOrderFeedback) setAgencyOrderFeedback(null);
                      }}
                      placeholder="Paste USDT Transaction Hash (TXID)..."
                      className="w-full min-h-[48px] rounded-2xl bg-black/55 border-2 border-[#D4AF37]/45 px-3.5 text-sm font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700] disabled:opacity-50"
                    />

                    <input
                      type="text"
                      disabled={isBlockedBySanction}
                      value={agencyProofText}
                      onChange={(e) => {
                        setAgencyProofText(e.target.value);
                        if (agencyOrderFeedback) setAgencyOrderFeedback(null);
                      }}
                      placeholder="Payment Proof Link / Photo Name (optional)"
                      className="w-full min-h-[44px] rounded-2xl bg-black/55 border border-[#D4AF37]/40 px-3.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700] disabled:opacity-50"
                    />

                    <input
                      type="tel"
                      disabled={isBlockedBySanction}
                      value={agencyWhatsappInput}
                      onChange={(e) => {
                        setAgencyWhatsappInput(e.target.value);
                        if (agencyOrderFeedback) setAgencyOrderFeedback(null);
                      }}
                      placeholder="WhatsApp Number (e.g. +212600000000)"
                      className="w-full min-h-[44px] rounded-2xl bg-black/55 border border-[#D4AF37]/40 px-3.5 text-xs font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700] disabled:opacity-50"
                    />

                    <div className="flex items-center gap-2.5 flex-wrap">
                      <label className="min-h-[44px] px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-[#D4AF37]/45 text-xs font-extrabold text-[#FFE999] inline-flex items-center gap-2 cursor-pointer">
                        <Upload className="w-4 h-4 text-[#FFD700]" />
                        <span>{agencyProofImage ? 'Change Proof Screenshot' : 'Upload Payment Proof'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isBlockedBySanction}
                          onChange={handleProofFileChange}
                          className="hidden"
                        />
                      </label>
                      {agencyProofImage && (
                        <div className="flex items-center gap-2 rounded-xl bg-black/50 border border-[#34D399]/50 p-1.5">
                          <img
                            src={agencyProofImage}
                            alt="USDT proof"
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setAgencyProofImage('')}
                            className="text-[11px] font-bold text-rose-300 px-2 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Anti-Cheat Notice */}
                  <div className="rounded-2xl bg-amber-950/40 border border-amber-400/40 px-3 py-2.5 text-[11px] text-amber-100 leading-relaxed space-y-0.5">
                    <p className="font-extrabold text-[#FFD700]">
                      ⚠️ No automatic credit without Admin approval (Status = PENDING).
                    </p>
                    <p className="text-rose-200 font-bold">
                      Fake TXID = Account Ban + Freeze Wallet + Device Ban.
                    </p>
                  </div>

                  {agencyOrderFeedback && (
                    <div
                      className={`rounded-2xl p-3 border text-xs font-bold flex items-start gap-2 ${
                        agencyOrderFeedback.ok
                          ? 'bg-[#064E3B]/75 border-[#34D399] text-emerald-100'
                          : 'bg-rose-950/80 border-rose-400 text-rose-100'
                      }`}
                    >
                      {agencyOrderFeedback.ok ? (
                        <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                      )}
                      <span>{agencyOrderFeedback.message}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isBlockedBySanction}
                    className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#B48811] via-[#FDE68A] to-[#D4AF37] text-[#032219] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(212,175,55,0.4)] border border-[#FFF3C4] cursor-pointer active:scale-95 transition-transform disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <ShieldCheck className="w-5 h-5" />
                    <span>
                      Submit ${selectedPkgCfg.usd} USDT Order ({selectedPkgCfg.totalLabel}) → PENDING
                    </span>
                  </button>
                </form>

                {/* User's USDT Recharge Agency Orders History (PENDING / APPROVED / REJECTED) */}
                <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <h3 className="text-sm font-extrabold text-[#FFE999] flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#FFD700]" />
                      <span>My USDT Recharge Orders</span>
                    </h3>
                    <span className="text-xs font-mono text-[#6EE7B7]">
                      {myAgencyOrders.length} orders
                    </span>
                  </div>

                  {myAgencyOrders.length === 0 ? (
                    <p className="text-xs text-white/55 text-center py-2">
                      No USDT agency orders yet. Choose a package above and upload your TXID / payment proof.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-0.5">
                      {myAgencyOrders.map((ord) => {
                        const statusStyle =
                          ord.status === 'APPROVED'
                            ? 'bg-[#059669]/25 border-[#34D399] text-[#6EE7B7]'
                            : ord.status === 'REJECTED'
                            ? 'bg-rose-950/75 border-rose-400 text-rose-200'
                            : 'bg-amber-900/40 border-amber-400 text-amber-200';
                        return (
                          <div
                            key={ord.id}
                            className="rounded-2xl bg-black/50 border border-[#D4AF37]/25 p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-mono font-extrabold text-[#FFD700]">
                                  ${ord.packageUsd} → {ord.coinsDisplay}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-white/10 text-white/80 text-[10px] font-bold">
                                  {ord.requestKind === 'RE_RECHARGE' ? 'Re-Recharge' : 'First Activation'}
                                </span>
                              </div>
                              <span
                                className={`px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${statusStyle}`}
                              >
                                {ord.status}
                              </span>
                            </div>

                            <p className="text-[11px] font-mono text-[#6EE7B7] break-all">
                              USDT {ord.usdtNetwork} · TXID: {ord.txid}
                            </p>
                            <div className="flex items-center justify-between gap-2 text-[10px] text-white/60">
                              <span>{ord.createdAtLabel}</span>
                              <span>
                                {ord.status === 'APPROVED'
                                  ? '✓ Coins Credited + Agent Frame & Badge'
                                  : ord.status === 'REJECTED'
                                  ? ord.rejectionReason || 'No coins credited'
                                  : 'Awaiting manual Admin USDT verification'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* 13. ONLINE SERVICE */}
      {pageId === 'service' && (
        <div className="space-y-3">
          <div className="rounded-3xl bg-[#151A1D] border border-[#00C2A8]/40 p-4 space-y-3 max-h-72 overflow-y-auto">
            {supportMessages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.fromUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs ${
                    m.fromUser ? 'bg-[#003B3F] text-white' : 'bg-black/45 text-[#E0F7F4]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!supportInput.trim()) return;
              const q = supportInput.trim();
              setSupportMessages((p) => [
                ...p,
                { id: `u-${Date.now()}`, fromUser: true, text: q },
                {
                  id: `a-${Date.now() + 1}`,
                  fromUser: false,
                  text: 'شكراً لتواصلك مع خدمة العملاء (غرفة 10000 المغرب 🇲🇦). تم تسجيل طلبك وسيتم الرد فوراً!',
                },
              ]);
              setSupportInput('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={supportInput}
              onChange={(e) => setSupportInput(e.target.value)}
              placeholder="Write to Online Service..."
              className="flex-1 min-h-[44px] rounded-xl bg-[#1A2226] border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#00C2A8]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#00C2A8] text-[#003B3F] font-extrabold text-xs flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      )}

      {/* 14. FEEDBACK */}
      {pageId === 'feedback' && (
        <div className="rounded-3xl bg-[#151A1D] border border-white/10 p-5 space-y-4">
          <div className="flex gap-2 flex-wrap">
            {['Suggestion', 'Games', 'Rooms', 'Payment'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFbCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  fbCategory === cat ? 'bg-[#00C2A8] text-[#003B3F]' : 'bg-white/10 text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <textarea
            rows={4}
            value={fbText}
            onChange={(e) => setFbText(e.target.value)}
            placeholder="Share your feedback with MYAW CHAT..."
            className="w-full rounded-2xl bg-black/45 border border-white/15 p-3 text-sm text-white focus:outline-none focus:border-[#00C2A8]"
          />
          <button
            onClick={() => {
              if (!fbText.trim()) return;
              onShowToast(`Feedback (${fbCategory}) submitted! Thank you.`);
              setFbText('');
              onBack();
            }}
            className="w-full min-h-[46px] rounded-xl bg-[#D4AF37] text-[#003B3F] font-extrabold text-sm cursor-pointer"
          >
            Submit Feedback
          </button>
        </div>
      )}

      {/* 15. LANGUAGE */}
      {pageId === 'language' && (
        <div className="space-y-3">
          {[
            { id: 'ar' as const, name: 'العربية', sub: 'الواجهة العربية · Arabic' },
            { id: 'en' as const, name: 'English', sub: 'International English mode' },
            { id: 'fr' as const, name: 'Français', sub: 'Mode français · French' },
          ].map((lang) => {
            const active = language === lang.id;
            return (
              <button
                key={lang.id}
                onClick={() => onToggleLanguage(lang.id)}
                className={`w-full rounded-2xl p-4 border flex items-center justify-between text-left cursor-pointer ${
                  active ? 'bg-[#003B3F] border-[#D4AF37]' : 'bg-[#151A1D] border-white/10'
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-white">{lang.name}</p>
                  <p className="text-xs text-[#00C2A8]">{lang.sub}</p>
                </div>
                {active && <Check className="w-5 h-5 text-[#D4AF37]" />}
              </button>
            );
          })}
        </div>
      )}

      {/* 16. SETTING */}
      {pageId === 'setting' && (
        <div className="space-y-3">
          <div className="rounded-3xl bg-[#151A1D] border border-white/10 divide-y divide-white/10">
            {[
              { label: 'Game & Room Sound FX', val: soundFx, set: setSoundFx },
              { label: 'Leopard x50K Entry Animation', val: entryAnim, set: setEntryAnim },
              { label: 'Global Top Gift Banner', val: globalBanner, set: setGlobalBanner },
            ].map((item) => (
              <div key={item.label} className="px-4 py-3.5 flex items-center justify-between">
                <span className="text-sm font-semibold text-white">{item.label}</span>
                <button
                  onClick={() => {
                    item.set(!item.val);
                    onShowToast(`${item.label}: ${!item.val ? 'ON' : 'OFF'}`);
                  }}
                  className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
                    item.val ? 'bg-[#00C2A8]' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      item.val ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={() => onSwitchSubPage('account_settings')}
            className="w-full min-h-[46px] rounded-2xl bg-[#003B3F] border border-[#D4AF37]/50 text-white font-bold text-sm cursor-pointer"
          >
            Account Settings (Edit Profile · Password)
          </button>

          <button
            onClick={() => onSwitchSubPage('login')}
            className="w-full min-h-[46px] rounded-2xl bg-[#D4AF37] text-[#003B3F] font-extrabold text-sm cursor-pointer"
          >
            Login / Switch Account (Gmail · Phone OTP)
          </button>

          <button
            onClick={() => onSwitchSubPage('terms')}
            className="w-full min-h-[46px] rounded-2xl bg-[#151A1D] border border-[#D4AF37]/45 text-[#FFE999] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            Terms & Privacy Policy (18+)
          </button>
        </div>
      )}

      {/* 17. ACCOUNT SETTINGS: Edit Profile, Avatar, Name, Bio, Change Password, Login Screen */}
      {pageId === 'account_settings' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#151A1D] border border-[#D4AF37]/40 p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#FFD700] flex items-center gap-2">
              <UserCog className="w-4 h-4" />
              Edit Profile
            </h3>

            {/* Change Avatar + Upload Photo from Phone */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs text-white/75">Choose Avatar</p>
                <label className="px-3 py-1.5 rounded-xl bg-[#D4AF37] text-[#003B3F] text-[11px] font-extrabold cursor-pointer">
                  📷 بدل تصويرتك من التلفون
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setDraftAvatar('custom');
                          onUpdateProfile({
                            ...profile,
                            avatarType: 'custom',
                            customAvatarUrl: reader.result,
                          });
                          onShowToast('تم تغيير صورة البروفايل من هاتفك ✓');
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>

              {/* Profile Background Picker (replaces default dark header) */}
              <div className="rounded-2xl bg-black/35 border border-white/10 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white">Profile Background</p>
                  <p className="text-[11px] text-white/60 truncate">
                    {profile.profileBackgroundUrl
                      ? 'Custom image active'
                      : 'Default dark theme'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {profile.profileBackgroundUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateProfile({ ...profile, profileBackgroundUrl: undefined });
                        onShowToast('Profile background reset');
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white/80 cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                  <label className="px-3 py-1.5 rounded-xl bg-[#D4AF37] text-[#003B3F] text-[11px] font-extrabold cursor-pointer">
                    Change Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            onUpdateProfile({
                              ...profile,
                              profileBackgroundUrl: reader.result,
                            });
                            onShowToast('✓ Profile background updated');
                          }
                        };
                        reader.readAsDataURL(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {(
                  [
                    { id: 'real_cat' as const, label: 'Real Cat' },
                    { id: 'cat_crown' as const, label: 'Cat Crown' },
                    { id: 'cat_happy' as const, label: 'Cat Happy' },
                    { id: 'cat_love' as const, label: 'Cat Love' },
                    { id: 'vip_photo' as const, label: 'VIP Photo' },
                  ]
                ).map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setDraftAvatar(av.id)}
                    className={`rounded-2xl p-2 border flex flex-col items-center gap-1 cursor-pointer ${
                      draftAvatar === av.id
                        ? 'bg-[#003B3F] border-[#D4AF37]'
                        : 'bg-black/40 border-white/10'
                    }`}
                  >
                    {av.id === 'real_cat' ? (
                      <div className="w-11 h-11 rounded-full overflow-hidden">
                        <img
                          src={OFFICIAL_MASCOT_IMAGE}
                          alt="MYAW Mascot"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center scale-[1.18]"
                        />
                      </div>
                    ) : av.id === 'vip_photo' ? (
                      <img
                        src="/src/assets/images/vip_user_avatar_1796472708211.jpg"
                        alt="VIP Avatar"
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover"
                      />
                    ) : (
                      <SmixeCat
                        size={44}
                        variant={
                          av.id === 'cat_happy'
                            ? 'happy'
                            : av.id === 'cat_love'
                            ? 'love'
                            : 'crown'
                        }
                        showPlatform={false}
                      />
                    )}
                    <span className="text-[10px] text-white/85">{av.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-white/75">Display Name</label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#00C2A8]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-white/75">Bio</label>
              <textarea
                rows={2}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                className="w-full rounded-xl bg-black/45 border border-white/15 p-3 text-sm text-white focus:outline-none focus:border-[#00C2A8]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-white/75">Gender · الجنس</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDraftGender('male')}
                  className={`min-h-[42px] rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    draftGender === 'male'
                      ? 'bg-blue-600/30 border-blue-400 text-blue-200'
                      : 'bg-black/40 border-white/15 text-white/70'
                  }`}
                >
                  <span className="text-sm">♂</span>
                  <span>Male · ذكر</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDraftGender('female')}
                  className={`min-h-[42px] rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    draftGender === 'female'
                      ? 'bg-pink-600/30 border-pink-400 text-pink-200'
                      : 'bg-black/40 border-white/15 text-white/70'
                  }`}
                >
                  <span className="text-sm">♀</span>
                  <span>Female · أنثى</span>
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-white/75">Country / Flag</label>
              <select
                value={draftCountryFlag}
                onChange={(e) => setDraftCountryFlag(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#00C2A8]"
              >
                <option value="🇲🇦">🇲🇦 Morocco</option>
                <option value="🇸🇦">🇸🇦 Saudi Arabia</option>
                <option value="🇪🇬">🇪🇬 Egypt</option>
                <option value="🇦🇪">🇦🇪 UAE</option>
                <option value="🇩🇿">🇩🇿 Algeria</option>
                <option value="🇹🇳">🇹🇳 Tunisia</option>
                <option value="🇯🇴">🇯🇴 Jordan</option>
                <option value="🇰🇼">🇰🇼 Kuwait</option>
                <option value="🇶🇦">🇶🇦 Qatar</option>
                <option value="🇫🇷">🇫🇷 France</option>
                <option value="🇺🇸">🇺🇸 USA</option>
              </select>
            </div>

            <button
              onClick={() => {
                onUpdateProfile({
                  ...profile,
                  name: draftName.trim() || 'Adam_Royal',
                  bio: draftBio.trim(),
                  gender: draftGender,
                  countryFlag: draftCountryFlag,
                  avatarType: draftAvatar,
                });
                onShowToast('Profile updated ✓');
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#00C2A8] text-[#003B3F] font-extrabold text-sm cursor-pointer"
            >
              Save Profile Changes
            </button>
          </div>

          {/* Change Password */}
          <div className="rounded-3xl bg-[#151A1D] border border-white/10 p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#D4AF37]" />
              Change Password
            </h3>
            <input
              type="password"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
              placeholder="Current Password"
              className="w-full min-h-[42px] rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#00C2A8]"
            />
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="New Password (min 6 chars)"
              className="w-full min-h-[42px] rounded-xl bg-black/45 border border-white/15 px-3 text-sm text-white focus:outline-none focus:border-[#00C2A8]"
            />
            <button
              onClick={() => {
                if (newPass.length < 6) {
                  onShowToast('Password must be at least 6 characters');
                  return;
                }
                setOldPass('');
                setNewPass('');
                onShowToast('Password updated successfully ✓');
              }}
              className="w-full min-h-[42px] rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer"
            >
              Update Password
            </button>
          </div>

          <button
            onClick={() => onSwitchSubPage('login')}
            className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#FFE999] text-[#003B3F] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Open Login Screen (Gmail + Phone OTP)
          </button>
        </div>
      )}

      {/* 18. LOGIN SCREEN: Animated Video Background + Gmail + Phone Number + OTP Code (Max 3 Accounts per Phone) */}
      {pageId === 'login' && (
        <div className="relative rounded-3xl overflow-hidden border border-[#D4AF37]/60 p-5 space-y-5 bg-[#041412]">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-65"
          >
            <source src={LOGIN_BACKGROUND_VIDEO} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px] pointer-events-none" />
          <div className="relative z-10 space-y-5">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <SmixeRealCat size={88} />
            </div>
            <h3 className="font-display text-xl font-extrabold text-gold-metallic">
              MYAW CHAT Account Login
            </h3>
            <p className="text-xs text-[#00C2A8]">
              Connected: {profile.loggedInMethod} · ID {activeId}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/45 border border-[#D4AF37]/40 text-[11px] font-bold">
              <span className="text-white/80">Accounts on this phone:</span>
              <span
                className={
                  deviceAccountIds.length >= maxDeviceAccounts
                    ? 'text-amber-300 font-extrabold'
                    : 'text-[#00C2A8] font-extrabold'
                }
              >
                {deviceAccountIds.length} / {maxDeviceAccounts}
              </span>
            </div>
          </div>

          {loginError && (
            <div className="rounded-2xl bg-rose-950/75 border border-rose-400/50 px-3.5 py-2.5 text-xs font-semibold text-rose-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-black/45 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setLoginMode('gmail');
                setLoginError('');
              }}
              className={`min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                loginMode === 'gmail' ? 'bg-[#D4AF37] text-[#003B3F]' : 'text-white/75'
              }`}
            >
              <Mail className="w-4 h-4" />
              Gmail
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('phone');
                setLoginError('');
              }}
              className={`min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                loginMode === 'phone' ? 'bg-[#00C2A8] text-[#003B3F]' : 'text-white/75'
              }`}
            >
              <Phone className="w-4 h-4" />
              Phone + OTP
            </button>
          </div>

          {loginMode === 'gmail' ? (
            <div className="space-y-3">
              <input
                type="email"
                value={gmailInput}
                onChange={(e) => {
                  setGmailInput(e.target.value);
                  setLoginError('');
                }}
                placeholder="Enter your Gmail (example@gmail.com)"
                className="w-full min-h-[44px] rounded-xl bg-black/45 border border-white/15 px-3.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={loginDisplayName}
                  onChange={(e) => setLoginDisplayName(e.target.value)}
                  placeholder="Display Name (optional)"
                  maxLength={24}
                  className="min-h-[42px] rounded-xl bg-black/45 border border-white/15 px-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
                <select
                  value={loginCountryFlag}
                  onChange={(e) => setLoginCountryFlag(e.target.value)}
                  className="min-h-[42px] rounded-xl bg-black/45 border border-white/15 px-2.5 text-xs text-white"
                >
                  <option value="🇲🇦">🇲🇦 Morocco</option>
                  <option value="🇸🇦">🇸🇦 Saudi Arabia</option>
                  <option value="🇪🇬">🇪🇬 Egypt</option>
                  <option value="🇦🇪">🇦🇪 UAE</option>
                  <option value="🇩🇿">🇩🇿 Algeria</option>
                  <option value="🇹🇳">🇹🇳 Tunisia</option>
                  <option value="🇫🇷">🇫🇷 France</option>
                  <option value="🇺🇸">🇺🇸 USA</option>
                </select>
              </div>
              <button
                type="button"
                disabled={loginLoading}
                onClick={async () => {
                  if (!acceptedPolicy) {
                    setLoginError('You must be 18+ and agree to the Terms & Privacy Policy.');
                    return;
                  }
                  const cleanEmail = gmailInput.trim().toLowerCase();
                  if (!/^[a-z0-9._%+-]+@(gmail|googlemail)\.com$/i.test(cleanEmail)) {
                    setLoginError('Please enter a valid @gmail.com email address.');
                    return;
                  }
                  if (!onLoginWithCredential) {
                    onUpdateProfile({ ...profile, loggedInMethod: `Gmail (${cleanEmail})` });
                    onShowToast(`Signed in with Gmail: ${cleanEmail} ✓`);
                    onBack();
                    return;
                  }
                  setLoginLoading(true);
                  setLoginError('');
                  const result = await onLoginWithCredential({
                    method: 'gmail',
                    identifier: cleanEmail,
                    countryFlag: loginCountryFlag,
                    displayName: loginDisplayName.trim() || undefined,
                  });
                  setLoginLoading(false);
                  if (!result.ok) {
                    setLoginError(result.error || 'Could not sign in with Gmail.');
                    return;
                  }
                  setGmailInput('');
                  setLoginDisplayName('');
                  onBack();
                }}
                className="w-full min-h-[48px] rounded-2xl bg-white hover:bg-white/95 disabled:opacity-60 text-black font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4 text-red-500" />
                {loginLoading ? 'Signing in...' : 'Continue with Gmail'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-2">
                <select
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value)}
                  className="min-h-[44px] rounded-xl bg-black/45 border border-white/15 px-2.5 text-xs font-mono text-white"
                >
                  <option value="+212">🇲🇦 +212</option>
                  <option value="+966">🇸🇦 +966</option>
                  <option value="+20">🇪🇬 +20</option>
                  <option value="+971">🇦🇪 +971</option>
                  <option value="+213">🇩🇿 +213</option>
                  <option value="+216">🇹🇳 +216</option>
                  <option value="+33">🇫🇷 +33</option>
                  <option value="+1">🇺🇸 +1</option>
                </select>
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    setLoginError('');
                  }}
                  placeholder="612345678"
                  className="flex-1 min-h-[44px] rounded-xl bg-black/45 border border-white/15 px-3 text-sm font-mono text-white focus:outline-none focus:border-[#00C2A8]"
                />
              </div>

              <input
                type="text"
                value={loginDisplayName}
                onChange={(e) => setLoginDisplayName(e.target.value)}
                placeholder="Display Name for new account (optional)"
                maxLength={24}
                className="w-full min-h-[42px] rounded-xl bg-black/45 border border-white/15 px-3 text-xs text-white focus:outline-none focus:border-[#00C2A8]"
              />

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => {
                    setOtpInput(e.target.value);
                    setLoginError('');
                  }}
                  placeholder="4-digit OTP Code"
                  className="flex-1 min-h-[44px] rounded-xl bg-black/45 border border-white/15 px-3 text-sm font-mono text-white focus:outline-none focus:border-[#00C2A8]"
                />
                <button
                  type="button"
                  disabled={otpSending}
                  onClick={async () => {
                    const digitsOnly = phoneInput.replace(/\D/g, '');
                    if (digitsOnly.length < 6) {
                      setLoginError('Please enter a valid phone number first.');
                      return;
                    }
                    const fullPhone = `${phoneCode}${digitsOnly}`;
                    if (!onSendLoginOtp) {
                      setOtpSent(true);
                      return;
                    }
                    setOtpSending(true);
                    setLoginError('');
                    const res = await onSendLoginOtp(fullPhone);
                    setOtpSending(false);
                    if (!res.ok) {
                      setLoginError(res.error || 'Could not send OTP.');
                      return;
                    }
                    setOtpSent(true);
                    if (res.previewCode) {
                      setOtpPreviewHint(res.previewCode);
                      onShowToast(`Verification code sent to ${fullPhone}: ${res.previewCode}`);
                    } else {
                      onShowToast(`Verification code sent to ${fullPhone}`);
                    }
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-50 text-[#00C2A8] text-xs font-extrabold cursor-pointer shrink-0"
                >
                  {otpSending ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              </div>

              {otpPreviewHint && (
                <p className="text-[11px] text-[#00C2A8] font-mono">
                  Verification code sent: <strong className="text-[#FFE999]">{otpPreviewHint}</strong>
                </p>
              )}

              <button
                type="button"
                disabled={loginLoading}
                onClick={async () => {
                  if (!acceptedPolicy) {
                    setLoginError('You must be 18+ and agree to the Terms & Privacy Policy.');
                    return;
                  }
                  const digitsOnly = phoneInput.replace(/\D/g, '');
                  if (digitsOnly.length < 6) {
                    setLoginError('Please enter a valid phone number.');
                    return;
                  }
                  if (otpInput.trim().length < 4) {
                    setLoginError('Enter the 4-digit OTP code.');
                    return;
                  }
                  const fullPhone = `${phoneCode}${digitsOnly}`;
                  const flagMap: Record<string, string> = {
                    '+212': '🇲🇦',
                    '+966': '🇸🇦',
                    '+20': '🇪🇬',
                    '+971': '🇦🇪',
                    '+213': '🇩🇿',
                    '+216': '🇹🇳',
                    '+33': '🇫🇷',
                    '+1': '🇺🇸',
                  };
                  if (!onLoginWithCredential) {
                    onUpdateProfile({
                      ...profile,
                      loggedInMethod: `Phone (${fullPhone})`,
                    });
                    onShowToast('Phone verified & signed in ✓');
                    onBack();
                    return;
                  }
                  setLoginLoading(true);
                  setLoginError('');
                  const result = await onLoginWithCredential({
                    method: 'phone',
                    identifier: fullPhone,
                    otp: otpInput.trim(),
                    countryFlag: flagMap[phoneCode] || '🇲🇦',
                    displayName: loginDisplayName.trim() || undefined,
                  });
                  setLoginLoading(false);
                  if (!result.ok) {
                    setLoginError(result.error || 'Verification failed.');
                    return;
                  }
                  setPhoneInput('');
                  setOtpInput('');
                  setOtpPreviewHint('');
                  setOtpSent(false);
                  setLoginDisplayName('');
                  onBack();
                }}
                className="w-full min-h-[48px] rounded-2xl bg-[#00C2A8] hover:bg-[#00C2A8]/90 disabled:opacity-60 text-[#003B3F] font-extrabold text-sm cursor-pointer"
              >
                {loginLoading ? 'Verifying...' : 'Verify OTP & Sign In'}
              </button>
            </div>
          )}

          <div className="rounded-2xl bg-black/40 border border-white/10 p-3 flex items-start gap-2.5">
            <input
              id="login-policy-check"
              type="checkbox"
              checked={acceptedPolicy}
              onChange={(e) => {
                setAcceptedPolicy(e.target.checked);
                if (e.target.checked) setLoginError('');
              }}
              className="mt-0.5 w-4 h-4 accent-[#00C2A8] cursor-pointer shrink-0"
            />
            <label htmlFor="login-policy-check" className="text-[11px] text-white/80 leading-relaxed cursor-pointer">
              I confirm I am <strong className="text-[#FFE999]">18+</strong> and agree to the{' '}
              <button
                type="button"
                onClick={() => setTermsModalOpen(true)}
                className="text-[#00C2A8] underline font-bold hover:text-[#34E8CE] cursor-pointer"
              >
                Terms & Privacy Policy
              </button>
              .
            </label>
          </div>

          {onSwitchAccountId && (
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[#FFE999]">
                  Accounts Signed In on This Phone ({deviceAccountIds.length} / {maxDeviceAccounts})
                </p>
              </div>
              <p className="text-[11px] text-white/65 leading-relaxed">
                New accounts must sign in using Gmail or phone number above. Maximum {maxDeviceAccounts} accounts per phone.
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                {managedUsers
                  .filter((u) => deviceAccountIds.length === 0 ? u.id === activeId : deviceAccountIds.includes(u.id))
                  .map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        onSwitchAccountId(u.id);
                        onBack();
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        activeId === u.id
                          ? 'bg-[#D4AF37] text-[#003B3F] border-[#FFF3C4]'
                          : 'bg-black/45 text-white/85 border-white/15 hover:border-[#D4AF37]/50'
                      }`}
                    >
                      <span>{u.countryFlag}</span>
                      <span>{u.name}</span>
                      <span className="font-mono opacity-80">#{u.id}</span>
                    </button>
                  ))}
              </div>
            </div>
          )}
          </div>
        </div>
      )}

      {/* 19. TERMS & PRIVACY POLICY */}
      {pageId === 'terms' && <TermsPolicyContent />}

      <TermsPolicyModal
        open={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
      />
    </motion.div>
  );
}
