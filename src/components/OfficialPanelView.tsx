import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Crown,
  ShieldCheck,
  Search,
  ChevronRight,
  Ban,
  CheckCircle2,
  Edit3,
  Home,
  Sparkles,
  UserCheck,
  AlertTriangle,
  Calendar,
  KeyRound,
  Lock,
  Unlock,
  X,
  UserPlus,
  UserMinus,
  Users,
  Wallet,
  Coins,
  Mail,
  Phone,
  Link2,
  Unlink,
  ImagePlus,
  Clock,
  Trash2,
  Power,
  ExternalLink,
  Plus,
  Send,
  Bell,
  Pin,
  Copy,
  Check,
  BadgeDollarSign,
} from 'lucide-react';
import {
  BanDurationKey,
  ManagedUserRecord,
  OfficialRoleKey,
  OWNER_ACCOUNT_ID,
  OWNER_INITIAL_AGENCY_WALLET,
  QUICK_GRANT_AMOUNTS,
  ROLE_FRAME_CONFIGS,
  RechargeAgencyOrder,
  RoleEntryKey,
  RoleFrameKey,
  formatCoinsCompact,
  formatCoinsExact,
  parseAgencyBigInt,
  parseCoinsAmountInput,
} from '../data/officialPanelData';
import { SculptedBackpackFrame } from './BackpackArtwork';
import { OfficialFramesSystemCard } from './OfficialFramesSystemCard';
import { OwnerControlCenter } from './OwnerControlCenter';
import { RewardsPolicySection } from './RoleEntryOverlay';
import {
  BANNER_DURATION_DAYS_OPTIONS,
  BANNER_LINK_OPTIONS,
  BannerLinkTarget,
  HomeBannerRecord,
  PERMANENT_HOME_BANNERS,
  getBannerLinkLabel,
  getBannerRemainingInfo,
  isBannerActiveNow,
} from '../data/bannerData';
import {
  DEFAULT_OFFICIAL_TEMPLATES,
  OfficialMessageTemplates,
  SystemMessagesStore,
} from '../data/systemMessagesData';

export interface OfficialGrantAgencyResult {
  success: boolean;
  error?: string;
  user?: ManagedUserRecord;
  grantedAmount?: string;
  newUserBalance?: string;
  newOwnerBalance?: string;
}

export interface OfficialPanelViewProps {
  users: ManagedUserRecord[];
  activeId?: string;
  isOwner?: boolean;
  ownerAgencyWallet?: string;
  onToggleRole: (
    userId: string,
    role: OfficialRoleKey,
    grant: boolean
  ) => ManagedUserRecord | null;
  onGrantRechargeAgency?: (
    userId: string,
    coinsAmount: string
  ) => OfficialGrantAgencyResult;
  onGrantVipSvip: (
    userId: string,
    vipType: 'vip' | 'svip',
    tier: number,
    days: number
  ) => void;
  onSendRoleItems?: (targetId: string) => void;
  onToggleBanUser: (userId: string, duration?: BanDurationKey) => void;
  onUpdateUserName: (userId: string, newName: string) => void;
  onUpdateRoomName: (userId: string, newRoomName: string) => void;
  onToggleBanRoom: (userId: string) => void;
  onTogglePinRoom?: (userId: string) => void;
  onUpdateAccountLinks?: (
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
  systemMessagesStore?: SystemMessagesStore;
  onSendOfficialBroadcast?: (input: {
    target: 'official_assistant' | 'notice' | 'family_notice';
    title: string;
    body: string;
  }) => void;
  onUpdateOfficialTemplates?: (templates: OfficialMessageTemplates) => void;
  agencyOrders?: RechargeAgencyOrder[];
  onReviewAgencyOrder?: (
    orderId: string,
    decision: 'APPROVE' | 'REJECT' | 'FAKE_TXID',
    reason?: string
  ) => { ok: boolean; message: string };
  onPreviewRoleEntry?: (entryRole: RoleEntryKey) => void;
  onShowToast: (msg: string) => void;
  onBack: () => void;
}

type OfficialTab =
  | 'owner_control'
  | 'permissions'
  | 'frames_system'
  | 'agency_wallet'
  | 'agency_orders'
  | 'vip'
  | 'ban_edit'
  | 'link_account'
  | 'banners'
  | 'system_messages';

const ROLE_CONFIGS: {
  key: OfficialRoleKey;
  labelAr: string;
  labelEn: string;
  grantTitle: string;
  removeTitle: string;
  badgeClass: string;
}[] = [
  {
    key: 'bd',
    labelAr: 'شريك BD',
    labelEn: 'BD',
    grantTitle: 'منح BD · Grant BD',
    removeTitle: 'إزالة BD · Remove BD',
    badgeClass: 'bg-[#059669]/25 text-[#34D399] border-[#10B981]/50',
  },
  {
    key: 'admin',
    labelAr: 'مشرف Admin',
    labelEn: 'Admin',
    grantTitle: 'منح Admin · Grant Admin',
    removeTitle: 'إزالة Admin · Remove Admin',
    badgeClass: 'bg-[#2563EB]/25 text-[#93C5FD] border-[#3B82F6]/50',
  },
  {
    key: 'superAdmin',
    labelAr: 'سوبر أدمن Super Admin',
    labelEn: 'Super Admin',
    grantTitle: 'منح Super Admin · Grant Super Admin',
    removeTitle: 'إزالة Super Admin · Remove Super Admin',
    badgeClass: 'bg-[#D97706]/25 text-[#FDE68A] border-[#F59E0B]/50',
  },
  {
    key: 'rechargeAgency',
    labelAr: 'وكالة شحن Recharge Agency',
    labelEn: 'Recharge Agency',
    grantTitle: 'منح Recharge Agency · Grant Recharge Agency',
    removeTitle: 'إزالة Recharge Agency · Remove Recharge Agency',
    badgeClass: 'bg-[#7C3AED]/25 text-[#D8B4FE] border-[#9333EA]/50',
  },
];

const VIP_DAY_OPTIONS = [
  { days: 1, label: 'يوم واحد', sub: '1 Day' },
  { days: 7, label: '7 أيام', sub: '7 Days' },
  { days: 30, label: '30 يوماً', sub: '30 Days' },
  { days: 90, label: '90 يوماً', sub: '90 Days' },
  { days: 365, label: '365 يوماً', sub: '365 Days' },
];

interface RoleActionModalState {
  roleKey: OfficialRoleKey;
  mode: 'grant' | 'remove';
  roleLabelEn: string;
  title: string;
}

export function OfficialPanelView({
  users,
  activeId = '',
  isOwner = false,
  ownerAgencyWallet = OWNER_INITIAL_AGENCY_WALLET,
  onToggleRole,
  onGrantRechargeAgency,
  onGrantVipSvip,
  onSendRoleItems,
  onToggleBanUser,
  onUpdateUserName,
  onUpdateRoomName,
  onToggleBanRoom,
  onTogglePinRoom,
  onUpdateAccountLinks,
  homeBanners = PERMANENT_HOME_BANNERS,
  onAddBanner,
  onUpdateBannerDays,
  onToggleBannerActive,
  onDeleteBanner,
  systemMessagesStore,
  onSendOfficialBroadcast,
  onUpdateOfficialTemplates,
  agencyOrders = [],
  onReviewAgencyOrder,
  onPreviewRoleEntry,
  onShowToast,
  onBack,
}: OfficialPanelViewProps) {
  const callerUser = useMemo(
    () => users.find((u) => u.id === activeId),
    [users, activeId]
  );
  const isOfficialOwner =
    activeId === OWNER_ACCOUNT_ID || isOwner || Boolean(callerUser?.isOwner);
  const isCallerSuperAdmin = !isOfficialOwner && Boolean(callerUser?.roles.superAdmin);
  const isCallerAdminOnly =
    !isOfficialOwner && !isCallerSuperAdmin && Boolean(callerUser?.roles.admin);

  const [activeTab, setActiveTab] = useState<OfficialTab>(() =>
    isOfficialOwner ? 'owner_control' : isCallerSuperAdmin ? 'permissions' : 'ban_edit'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id ?? '10000');
  const [selectedBanDuration, setSelectedBanDuration] = useState<BanDurationKey>('7d');
  const [agencyOrderFilter, setAgencyOrderFilter] = useState<
    'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'
  >('PENDING');
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);
  const [copiedOrderTxid, setCopiedOrderTxid] = useState<string | null>(null);

  const pendingAgencyOrdersCount = useMemo(
    () => agencyOrders.filter((o) => o.status === 'PENDING').length,
    [agencyOrders]
  );

  useEffect(() => {
    if (!isOfficialOwner && !isCallerSuperAdmin && activeTab !== 'ban_edit') {
      setActiveTab('ban_edit');
    } else if (
      !isOfficialOwner &&
      isCallerSuperAdmin &&
      activeTab !== 'permissions' &&
      activeTab !== 'ban_edit'
    ) {
      setActiveTab('ban_edit');
    }
  }, [isOfficialOwner, isCallerSuperAdmin, activeTab]);

  // Banner Manager form state (Official ID: 1063 only)
  const [bannerTitleInput, setBannerTitleInput] = useState<string>('');
  const [bannerImageUrl, setBannerImageUrl] = useState<string>('');
  const [bannerLinkTarget, setBannerLinkTarget] = useState<BannerLinkTarget>('room_support');
  const [bannerDurationDays, setBannerDurationDays] = useState<number>(3);
  const [editingDaysBannerId, setEditingDaysBannerId] = useState<string | null>(null);
  const [bannerNowMs, setBannerNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (activeTab !== 'banners') return;
    setBannerNowMs(Date.now());
    const timer = window.setInterval(() => setBannerNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, [activeTab]);

  // Official System Messages & Templates state (Official ID: 1063 only)
  const [broadcastTarget, setBroadcastTarget] = useState<'official_assistant' | 'notice' | 'family_notice'>('official_assistant');
  const [broadcastTitle, setBroadcastTitle] = useState<string>('');
  const [broadcastBody, setBroadcastBody] = useState<string>('');
  const [templateDraft, setTemplateDraft] = useState<OfficialMessageTemplates>(
    () => systemMessagesStore?.templates ?? DEFAULT_OFFICIAL_TEMPLATES
  );

  useEffect(() => {
    if (systemMessagesStore?.templates) {
      setTemplateDraft(systemMessagesStore.templates);
    }
  }, [systemMessagesStore?.templates]);

  // Link / Unlink Gmail & Phone controls (Official ID: 1063 only)
  const [linkingField, setLinkingField] = useState<'gmail' | 'phone' | null>(null);
  const [linkInput, setLinkInput] = useState<string>('');

  // Dedicated Grant / Remove popup state asking for User ID first
  const [roleModal, setRoleModal] = useState<RoleActionModalState | null>(null);
  const [targetIdInput, setTargetIdInput] = useState<string>('');
  const [actionResult, setActionResult] = useState<{
    success: boolean;
    message: string;
    userName: string;
    userId: string;
  } | null>(null);

  // Dedicated Grant Recharge Agency 2-field popup state
  const [grantAgencyOpen, setGrantAgencyOpen] = useState<boolean>(false);
  const [agencyTargetIdInput, setAgencyTargetIdInput] = useState<string>('');
  const [agencyAmountInput, setAgencyAmountInput] = useState<string>('100M');
  const [agencyGrantFeedback, setAgencyGrantFeedback] = useState<{
    success: boolean;
    message: string;
    userName?: string;
    userId?: string;
    userNewWallet?: string;
    ownerNewWallet?: string;
  } | null>(null);

  // Grant VIP / SVIP controls
  const [selectedVipType, setSelectedVipType] = useState<'vip' | 'svip'>('vip');
  const [selectedVipTier, setSelectedVipTier] = useState<number>(1);
  const [selectedDays, setSelectedDays] = useState<number>(30);

  // Ban & Edit Name controls
  const [draftUserName, setDraftUserName] = useState<string>('');
  const [draftRoomName, setDraftRoomName] = useState<string>('');

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selectedUserId) ?? users[0],
    [users, selectedUserId]
  );

  useEffect(() => {
    if (!selectedUser) return;
    setDraftUserName(selectedUser.name);
    setDraftRoomName(selectedUser.roomName);
    setLinkingField(null);
    setLinkInput('');
  }, [selectedUser?.id, selectedUser?.name, selectedUser?.roomName]);

  const matchingUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.id.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const cleanTypedId = targetIdInput.trim();
  const previewMatchedUser = useMemo(
    () =>
      cleanTypedId
        ? users.find((u) => u.id.toLowerCase() === cleanTypedId.toLowerCase())
        : undefined,
    [users, cleanTypedId]
  );

  const agencyPreviewUser = useMemo(() => {
    const q = agencyTargetIdInput.trim().toLowerCase();
    return q ? users.find((u) => u.id.toLowerCase() === q) : undefined;
  }, [users, agencyTargetIdInput]);

  const agencyUsersList = useMemo(
    () =>
      users.filter(
        (u) =>
          !u.isOwner &&
          (u.roles.rechargeAgency || parseAgencyBigInt(u.agencyWalletBalance) > 0n)
      ),
    [users]
  );

  const openGrantAgencyModal = (prefillId: string = '') => {
    setGrantAgencyOpen(true);
    setAgencyTargetIdInput(prefillId);
    setAgencyAmountInput('100M');
    setAgencyGrantFeedback(null);
  };

  const handleConfirmGrantAgency = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = agencyTargetIdInput.trim();
    if (!cleanId) {
      onShowToast('المرجو إدخال رقم الـ ID للمستخدم أولاً');
      return;
    }

    const parsedAmount = parseCoinsAmountInput(agencyAmountInput);
    if (!parsedAmount || parsedAmount <= 0n) {
      setAgencyGrantFeedback({
        success: false,
        message: 'المرجو إدخال مبلغ عملات صحيح أكبر من 0 (مثال: 10M أو 100M).',
      });
      return;
    }

    const ownerBal = parseAgencyBigInt(ownerAgencyWallet);
    if (parsedAmount > ownerBal) {
      setAgencyGrantFeedback({
        success: false,
        message: `المبلغ المطلوب (${formatCoinsCompact(parsedAmount)}) أكبر من رصيد محفظة الوكالة الخاصة بك (${formatCoinsCompact(ownerBal)}).`,
      });
      return;
    }

    if (onGrantRechargeAgency) {
      const res = onGrantRechargeAgency(cleanId, parsedAmount.toString());
      if (!res.success || !res.user) {
        setAgencyGrantFeedback({
          success: false,
          message: res.error ?? 'تعذر إتمام عملية المنح',
        });
        return;
      }

      const grantedCompact = formatCoinsCompact(res.grantedAmount ?? parsedAmount);
      const userBalCompact = formatCoinsCompact(res.newUserBalance ?? '0');
      const ownerBalCompact = formatCoinsCompact(res.newOwnerBalance ?? ownerAgencyWallet);

      setAgencyGrantFeedback({
        success: true,
        userName: res.user.name,
        userId: res.user.id,
        userNewWallet: res.newUserBalance,
        ownerNewWallet: res.newOwnerBalance,
        message: `تم منح ${grantedCompact} عملة للمستخدم ${res.user.name} (ID: ${res.user.id}) — رصيد محفظة وكالته الآن: ${userBalCompact} | رصيد محفظتي الجديد: ${ownerBalCompact}`,
      });
    }
  };

  const openRoleModal = (
    roleKey: OfficialRoleKey,
    mode: 'grant' | 'remove',
    prefillId: string = ''
  ) => {
    if (roleKey === 'rechargeAgency' && mode === 'grant') {
      openGrantAgencyModal(prefillId);
      return;
    }
    const cfg = ROLE_CONFIGS.find((r) => r.key === roleKey) ?? ROLE_CONFIGS[0];
    setRoleModal({
      roleKey,
      mode,
      roleLabelEn: cfg.labelEn,
      title: mode === 'grant' ? cfg.grantTitle : cfg.removeTitle,
    });
    setTargetIdInput(prefillId);
    setActionResult(null);
  };

  const handleConfirmRoleModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleModal) return;
    const cleanId = targetIdInput.trim();
    if (!cleanId) {
      onShowToast('المرجو إدخال رقم الـ ID أولاً');
      return;
    }

    const isGrant = roleModal.mode === 'grant';
    if (!isGrant) {
      const existing = users.find((u) => u.id === cleanId);
      if (existing && !existing.roles[roleModal.roleKey]) {
        setActionResult({
          success: false,
          userName: existing.name,
          userId: existing.id,
          message: `المستخدم ${existing.name} (ID: ${existing.id}) لا يملك صلاحية ${roleModal.roleLabelEn} حالياً.`,
        });
        return;
      }
      if (!existing) {
        setActionResult({
          success: false,
          userName: `User_${cleanId}`,
          userId: cleanId,
          message: `لا يوجد مستخدم مسجل برقم ID: ${cleanId} يملك هذه الصلاحية.`,
        });
        return;
      }
    }

    const updatedUser = onToggleRole(cleanId, roleModal.roleKey, isGrant);
    const resolvedName = updatedUser?.name ?? previewMatchedUser?.name ?? `User_${cleanId}`;
    const resolvedId = updatedUser?.id ?? cleanId;

    setActionResult({
      success: true,
      userName: resolvedName,
      userId: resolvedId,
      message: isGrant
        ? `تم منح صلاحية ${roleModal.roleLabelEn} بنجاح!`
        : roleModal.roleKey === 'rechargeAgency'
        ? `تم إزالة صلاحية Recharge Agency من المستخدم فقط مع بقاء رصيد محفظته دون تغيير!`
        : `تم إزالة صلاحية ${roleModal.roleLabelEn} من المستخدم فقط بنجاح!`,
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      onShowToast('أدخل رقم الـ ID أو الاسم للبحث');
      return;
    }
    const exactId = users.find((u) => u.id.toLowerCase() === q);
    if (exactId) {
      setSelectedUserId(exactId.id);
      onShowToast(`تم العثور على ${exactId.name} (ID: ${exactId.id})`);
      return;
    }
    if (matchingUsers.length > 0) {
      setSelectedUserId(matchingUsers[0].id);
      onShowToast(`تم العثور على ${matchingUsers[0].name} (ID: ${matchingUsers[0].id})`);
    } else {
      onShowToast('لم يتم العثور على مستخدم بهذا الـ ID أو الاسم');
    }
  };

  return (
    <motion.div
      key="official-panel-view"
      dir="rtl"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22 }}
      className="space-y-4 pb-28 text-right"
    >
      {/* Top Dark Green & Gold Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#073B2E] via-[#04241C] to-[#02120E] border-2 border-[#D4AF37]/70 p-4 shadow-[0_14px_34px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,243,196,0.3)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3.5 rounded-2xl bg-black/50 hover:bg-black/70 border border-[#D4AF37]/45 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <ChevronRight className="w-4 h-4 text-[#FFD700]" />
            <span>العودة للبروفايل</span>
          </button>

          <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#FFE999] text-[#04241C] text-[11px] font-extrabold tracking-wider flex items-center gap-1 shadow">
            <Crown className="w-3.5 h-3.5" />
            <span>
              {isOfficialOwner
                ? 'OWNER ONLY'
                : isCallerSuperAdmin
                  ? 'SUPER ADMIN'
                  : 'ADMIN'}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FDE68A] via-[#D4AF37] to-[#8C6512] text-[#04241C] flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.45)] shrink-0">
            <Crown className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-[#FFE999] leading-tight">
              {isOfficialOwner
                ? 'لوحة التحكم الرسمية · Official'
                : isCallerSuperAdmin
                  ? 'لوحة السوبر أدمن · Super Admin'
                  : 'لوحة المشرف · Admin'}
            </h1>
            <p className="text-xs text-[#6EE7B7]">
              {isOfficialOwner
                ? 'صلاحيات المالك الحصرية لإدارة الصلاحيات و الـ VIP والحظر والغرف'
                : isCallerSuperAdmin
                  ? 'حظر مؤقت (≤ أسبوع) + منح BD + وضع الخفاء ودخول الغرف المقفلة بدون رمز'
                  : 'حظر وفك حظر المستخدمين بمدة أقصاها أسبوع واحد فقط'}
            </p>
          </div>
        </div>
      </div>

      {/* Mobile-Friendly Feature Navigation Buttons */}
      <div
        className={`grid grid-cols-2 gap-2 ${
          isOfficialOwner
            ? 'sm:grid-cols-4'
            : isCallerSuperAdmin
            ? 'sm:grid-cols-3'
            : 'sm:grid-cols-2'
        }`}
      >
        {[
          ...(isOfficialOwner
            ? [
                {
                  id: 'owner_control' as const,
                  title: 'مركز تحكم OWNER ONLY',
                  icon: <Crown className="w-4 h-4" />,
                  spanFullOnMobile: true,
                  badgeCount: 0,
                },
              ]
            : []),
          ...(isOfficialOwner || isCallerSuperAdmin
            ? [
                {
                  id: 'permissions' as const,
                  title: isOfficialOwner ? 'إدارة الصلاحيات' : 'منح / إزالة BD',
                  icon: <KeyRound className="w-4 h-4" />,
                  spanFullOnMobile: false,
                  badgeCount: 0,
                },
              ]
            : []),
          ...(isOfficialOwner
            ? [
                {
                  id: 'frames_system' as const,
                  title: 'إطارات + دخولية + آيدي',
                  icon: <Sparkles className="w-4 h-4" />,
                  spanFullOnMobile: false,
                  badgeCount: 0,
                },
                {
                  id: 'agency_orders' as const,
                  title: 'طلبات الوكالة USDT',
                  icon: <BadgeDollarSign className="w-4 h-4" />,
                  spanFullOnMobile: false,
                  badgeCount: pendingAgencyOrdersCount,
                },
                {
                  id: 'agency_wallet' as const,
                  title: 'محفظة الوكالة',
                  icon: <Wallet className="w-4 h-4" />,
                  spanFullOnMobile: false,
                  badgeCount: 0,
                },
                {
                  id: 'vip' as const,
                  title: 'منح VIP / SVIP',
                  icon: <Crown className="w-4 h-4" />,
                  spanFullOnMobile: false,
                  badgeCount: 0,
                },
              ]
            : []),
          {
            id: 'ban_edit' as const,
            title: isOfficialOwner ? 'الحظر وتعديل الاسم' : 'حظر / فك حظر (≤ أسبوع)',
            icon: <ShieldCheck className="w-4 h-4" />,
            spanFullOnMobile: false,
            badgeCount: 0,
          },
          ...(isOfficialOwner
            ? [
                {
                  id: 'link_account' as const,
                  title: 'ربط Gmail / الهاتف',
                  icon: <Link2 className="w-4 h-4" />,
                  spanFullOnMobile: false,
                  badgeCount: 0,
                },
                {
                  id: 'banners' as const,
                  title: 'البانرات · Banners',
                  icon: <ImagePlus className="w-4 h-4" />,
                  spanFullOnMobile: false,
                  badgeCount: 0,
                },
                {
                  id: 'system_messages' as const,
                  title: 'الرسائل والقوالب',
                  icon: <Bell className="w-4 h-4" />,
                  spanFullOnMobile: true,
                  badgeCount: 0,
                },
              ]
            : []),
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative min-h-[54px] px-2 py-2.5 rounded-2xl border font-extrabold text-xs sm:text-sm flex flex-col items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 ${
                tab.spanFullOnMobile ? 'col-span-2 sm:col-span-1' : ''
              } ${
                active
                  ? 'bg-gradient-to-b from-[#D4AF37] to-[#B48811] text-[#032219] border-[#FFF3C4] shadow-[0_6px_18px_rgba(212,175,55,0.4)]'
                  : 'bg-[#08241E] text-white/85 border-[#D4AF37]/30 hover:border-[#D4AF37]/60'
              }`}
            >
              {tab.badgeCount > 0 && (
                <span className="absolute top-1.5 left-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-mono font-extrabold flex items-center justify-center shadow">
                  {tab.badgeCount}
                </span>
              )}
              {tab.icon}
              <span className="leading-tight text-center">{tab.title}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB: OWNER ONLY CONTROL CENTER ==================== */}
      {activeTab === 'owner_control' && isOfficialOwner && (
        <OwnerControlCenter
          users={users}
          pendingAgencyOrdersCount={pendingAgencyOrdersCount}
          onOpenExistingTab={(tab) => setActiveTab(tab)}
          onToggleBanUser={onToggleBanUser}
          onSendOfficialBroadcast={onSendOfficialBroadcast}
          onShowToast={onShowToast}
        />
      )}

      {/* ==================== TAB: FRAMES + ENTRY + SPECIAL ID SYSTEM ==================== */}
      {activeTab === 'frames_system' && isOfficialOwner && (
        <OfficialFramesSystemCard
          users={users}
          onToggleRole={onToggleRole}
          onPreviewRoleEntry={onPreviewRoleEntry}
          onShowToast={onShowToast}
        />
      )}

      {/* ==================== TAB 1: PERMISSIONS MANAGEMENT ==================== */}
      {activeTab === 'permissions' && (isOfficialOwner || isCallerSuperAdmin) && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-3 shadow-md">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#FFD700]" />
              <h2 className="text-sm sm:text-base font-extrabold text-[#FFE999]">
                {isOfficialOwner ? 'إدارة الصلاحيات حسب رقم الـ ID' : 'منح وإدارة شريك BD حسب رقم الـ ID'}
              </h2>
            </div>
            <p className="text-xs text-[#6EE7B7] leading-relaxed">
              {isOfficialOwner
                ? 'اضغط على أي زر منح أو إزالة وسيتم فتح نافذة لإدخال رقم الـ ID الخاص بالمستخدم المطلوب دون المساس بحساب المالك. يتم منح الإطار الملكي المتحرك تلقائياً مع كل صلاحية.'
                : 'بصفتك Super Admin يمكنك منح وإزالة صلاحية BD للمستخدمين برقم الـ ID.'}
            </p>

            {/* Showcase of the 3 Official Animated Role Frames */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {(['bd', 'admin', 'superAdmin'] as RoleFrameKey[])
                .filter((k) => isOfficialOwner || k === 'bd')
                .map((k) => {
                  const cfg = ROLE_FRAME_CONFIGS[k];
                  return (
                    <div
                      key={cfg.backpackId}
                      onClick={() => onPreviewRoleEntry?.(cfg.frameLabel)}
                      className="rounded-2xl bg-black/45 border border-[#D4AF37]/40 p-2 flex flex-col items-center justify-center text-center gap-1 cursor-pointer hover:border-[#FFD700]"
                    >
                      <SculptedBackpackFrame
                        variant={cfg.visualVariant}
                        videoUrl={cfg.videoUrl}
                        chromaMode={cfg.chromaMode}
                        frameLabel={cfg.frameLabel}
                        frameLabelBottomPct={cfg.labelBottomPct}
                        size={90}
                      >
                        <img
                          src={callerUser?.avatar || '/src/assets/images/vip_user_avatar_1796472708211.jpg'}
                          alt={cfg.frameLabel}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </SculptedBackpackFrame>
                      <span className="text-[10px] font-extrabold text-[#FFE999] tracking-wide">
                        {cfg.frameLabel}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>

          <RewardsPolicySection
            avatarUrl={callerUser?.avatar || '/src/assets/images/vip_user_avatar_1796472708211.jpg'}
            onPreviewEntry={onPreviewRoleEntry}
          />

          {/* 4 Permission Action Cards (Official) or BD Only (Super Admin) */}
          <div className="space-y-3">
            {ROLE_CONFIGS.filter((r) => isOfficialOwner || r.key === 'bd').map((role) => {
              const count = users.filter((u) => u.roles[role.key]).length;
              const roleFrameCfg =
                role.key === 'bd' || role.key === 'admin' || role.key === 'superAdmin'
                  ? ROLE_FRAME_CONFIGS[role.key]
                  : null;
              return (
                <div
                  key={role.key}
                  className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/35 p-4 space-y-3 shadow-lg"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      {roleFrameCfg && (
                        <SculptedBackpackFrame
                          variant={roleFrameCfg.visualVariant}
                          videoUrl={roleFrameCfg.videoUrl}
                          chromaMode={roleFrameCfg.chromaMode}
                          frameLabel={roleFrameCfg.frameLabel}
                          frameLabelBottomPct={roleFrameCfg.labelBottomPct}
                          disableVideoCanvas
                          size={64}
                        />
                      )}
                      <div>
                        <p className="text-base font-extrabold text-white">{role.labelAr}</p>
                        <p className="text-[11px] text-[#6EE7B7]">
                          عدد الحاملين للصلاحية حالياً: <strong className="text-[#FFD700]">{count}</strong>
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full border text-xs font-extrabold shrink-0 ${role.badgeClass}`}
                    >
                      {role.labelEn}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Big Green Grant Button */}
                    <button
                      type="button"
                      onClick={() => openRoleModal(role.key, 'grant')}
                      className="min-h-[52px] px-3 rounded-2xl border border-[#34D399]/70 bg-gradient-to-r from-[#059669] to-[#10B981] hover:from-[#047857] hover:to-[#059669] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(16,185,129,0.32)] transition-all cursor-pointer active:scale-95"
                    >
                      <UserPlus className="w-4 h-4 shrink-0" />
                      <span>منح {role.labelEn}</span>
                    </button>

                    {/* Big Red/Orange Remove Button (Super Admin CANNOT remove BD) */}
                    <button
                      type="button"
                      disabled={!isOfficialOwner && role.key === 'bd'}
                      onClick={() => openRoleModal(role.key, 'remove')}
                      className={`min-h-[52px] px-3 rounded-2xl border font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all ${
                        !isOfficialOwner && role.key === 'bd'
                          ? 'border-white/15 bg-slate-800/70 text-white/45 cursor-not-allowed'
                          : 'border-[#FDBA74]/60 bg-gradient-to-r from-[#DC2626] to-[#EA580C] hover:from-[#B91C1C] hover:to-[#C2410C] text-white shadow-[0_6px_18px_rgba(234,88,12,0.32)] cursor-pointer active:scale-95'
                      }`}
                    >
                      <UserMinus className="w-4 h-4 shrink-0" />
                      <span>
                        {!isOfficialOwner && role.key === 'bd'
                          ? 'OFFICIAL فقط'
                          : `إزالة ${role.labelEn}`}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* List Below: Users who have BD / Admin / Super Admin / Recharge Agency with ID + Remove Button */}
          <div className="rounded-3xl bg-[#071D18] border-2 border-[#D4AF37]/45 p-4 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
              <Users className="w-5 h-5 text-[#FFD700]" />
              <h3 className="text-sm sm:text-base font-extrabold text-[#FFE999]">
                قائمة أصحاب الصلاحيات الحاليين
              </h3>
            </div>

            <div className="space-y-4">
              {ROLE_CONFIGS.filter((r) => isOfficialOwner || r.key === 'bd').map((role) => {
                const holders = users.filter((u) => u.roles[role.key]);
                return (
                  <div
                    key={role.key}
                    className="rounded-2xl bg-black/35 border border-white/10 p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${role.badgeClass}`}
                      >
                        {role.labelEn}
                      </span>
                      <span className="text-[11px] font-mono text-white/65">
                        {holders.length} مستخدم
                      </span>
                    </div>

                    {holders.length === 0 ? (
                      <p className="text-xs text-white/45 py-1">
                        لا يوجد مستخدمون بصلاحية {role.labelEn} حالياً
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {holders.map((holder) => (
                          <div
                            key={`${role.key}-${holder.id}`}
                            className="rounded-xl bg-[#0B2922] border border-[#D4AF37]/25 px-3 py-2 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {role.key === 'bd' || role.key === 'admin' || role.key === 'superAdmin' ? (
                                <SculptedBackpackFrame
                                  variant={ROLE_FRAME_CONFIGS[role.key].visualVariant}
                                  videoUrl={ROLE_FRAME_CONFIGS[role.key].videoUrl}
                                  chromaMode={ROLE_FRAME_CONFIGS[role.key].chromaMode}
                                  frameLabel={ROLE_FRAME_CONFIGS[role.key].frameLabel}
                                  frameLabelBottomPct={ROLE_FRAME_CONFIGS[role.key].labelBottomPct}
                                  size={52}
                                >
                                  <img
                                    src={holder.avatar}
                                    alt={holder.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                </SculptedBackpackFrame>
                              ) : (
                                <img
                                  src={holder.avatar}
                                  alt={holder.name}
                                  referrerPolicy="no-referrer"
                                  className="w-9 h-9 rounded-xl object-cover border border-[#D4AF37]/60 shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-extrabold text-white truncate">
                                    {holder.name}
                                  </span>
                                  <span className="text-xs">{holder.countryFlag}</span>
                                  {holder.isOwner && (
                                    <span className="px-1.5 py-0.5 rounded bg-[#D4AF37] text-[#032219] text-[9px] font-extrabold">
                                      OWNER
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-mono text-[#6EE7B7]">
                                  ID: <strong className="text-[#FFD700]">{holder.id}</strong>
                                  {role.key === 'rechargeAgency' && (
                                    <>
                                      {' '}
                                      · المحفظة:{' '}
                                      <strong className="text-[#FFE999]">
                                        {formatCoinsCompact(holder.agencyWalletBalance)} 🪙
                                      </strong>
                                    </>
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {isOfficialOwner &&
                                onSendRoleItems &&
                                (role.key === 'superAdmin' ||
                                  role.key === 'admin' ||
                                  role.key === 'bd') && (
                                  <button
                                    type="button"
                                    onClick={() => onSendRoleItems(holder.id)}
                                    className="min-h-[42px] px-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] text-[#032219] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform shadow"
                                    title="Send Role Frame & Entrance to Backpack"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">إطار + دخولية</span>
                                  </button>
                                )}

                              {isOfficialOwner || role.key !== 'bd' ? (
                                <button
                                  type="button"
                                  onClick={() => openRoleModal(role.key, 'remove', holder.id)}
                                  className="min-h-[42px] px-3.5 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#EA580C] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform shadow"
                                >
                                  <UserMinus className="w-3.5 h-3.5" />
                                  <span>إزالة</span>
                                </button>
                              ) : (
                                <span className="min-h-[38px] px-2.5 rounded-xl bg-white/5 border border-white/10 text-white/45 text-[10px] font-bold flex items-center gap-1">
                                  <Lock className="w-3 h-3" />
                                  <span>Owner فقط</span>
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 1B: AGENCY WALLET FOR EACH USER ==================== */}
      {activeTab === 'agency_wallet' && (
        <div className="space-y-4">
          {/* Owner Agency Wallet Header Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#0B3B2E] via-[#06241C] to-[#03120E] border-2 border-[#D4AF37]/70 p-4 space-y-2 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-[#FFD700]" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#FFE999]">
                  محفظة الوكالة الخاصة بي (My Agency Wallet)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openGrantAgencyModal()}
                className="min-h-[40px] px-3.5 rounded-xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform shadow"
              >
                <Coins className="w-4 h-4" />
                <span>منح رصيد وكالة</span>
              </button>
            </div>
            <p className="text-2xl font-mono font-extrabold text-[#FFD700]">
              {formatCoinsCompact(ownerAgencyWallet)} 🪙
            </p>
            <p className="text-xs font-mono text-[#6EE7B7]">
              الرصيد الدقيق: {formatCoinsExact(ownerAgencyWallet)} عملة
            </p>
          </div>

          {/* Agency Wallets List: User ID / Name / Agency Wallet Balance / Remove button */}
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <h3 className="text-sm sm:text-base font-extrabold text-[#FFE999] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#00C2A8]" />
                <span>محافظ الوكالات للمستخدمين (Agency Wallet List)</span>
              </h3>
              <span className="text-xs font-mono text-[#6EE7B7]">
                {agencyUsersList.length} مستخدم
              </span>
            </div>

            {agencyUsersList.length === 0 ? (
              <p className="text-xs text-white/55 py-4 text-center">
                لا يوجد مستخدمون برصيد محفظة وكالة حتى الآن. اضغط على "منح Recharge Agency" لمنح أول وكالة.
              </p>
            ) : (
              <div className="space-y-2.5">
                {agencyUsersList.map((u) => (
                  <div
                    key={`aw-${u.id}`}
                    className="rounded-2xl bg-[#0B2922] border border-[#D4AF37]/30 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={u.avatar}
                        alt={u.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-xl object-cover border border-[#D4AF37]/60 shrink-0"
                      />
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-extrabold text-white truncate">
                            {u.name}
                          </span>
                          <span>{u.countryFlag}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                              u.roles.rechargeAgency
                                ? 'bg-[#7C3AED]/30 border-[#C084FC]/60 text-[#E9D5FF]'
                                : 'bg-white/10 border-white/20 text-white/60'
                            }`}
                          >
                            {u.roles.rechargeAgency ? 'Recharge Agency' : 'تمت إزالة الصلاحية'}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-[#6EE7B7]">
                          User ID: <strong className="text-[#FFD700]">{u.id}</strong>
                        </p>
                        <p className="text-xs font-mono font-extrabold text-[#FFE999]">
                          رصيد المحفظة: {formatCoinsCompact(u.agencyWalletBalance)} ({formatCoinsExact(u.agencyWalletBalance)} 🪙)
                        </p>
                      </div>
                    </div>

                    {u.roles.rechargeAgency && (
                      <button
                        type="button"
                        onClick={() => openRoleModal('rechargeAgency', 'remove', u.id)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#EA580C] text-white text-xs font-extrabold flex items-center gap-1 shrink-0 cursor-pointer active:scale-95 transition-transform shadow"
                      >
                        <UserMinus className="w-4 h-4" />
                        <span>إزالة</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== SEARCH + USER SUMMARY FOR VIP / BAN TABS ==================== */}
      {activeTab !== 'permissions' && activeTab !== 'agency_wallet' && (
        <>
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-3 shadow-lg">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#D4AF37] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث برقم الـ ID أو الاسم (مثال: 10000, 2048, Youssef_MA)..."
                  className="w-full min-h-[48px] rounded-2xl bg-black/50 border border-[#D4AF37]/40 pr-10 pl-3 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#FFD700]"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] px-5 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#F4CE6A] text-[#032219] font-extrabold text-sm cursor-pointer shrink-0 active:scale-95 transition-transform"
              >
                بحث
              </button>
            </form>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {matchingUsers.length === 0 ? (
                <p className="text-xs text-rose-300 font-bold py-1">
                  لا توجد نتائج مطابقة للبحث "{searchQuery}"
                </p>
              ) : (
                matchingUsers.map((u) => {
                  const isSelected = selectedUser?.id === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setSelectedUserId(u.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 transition-all ${
                        isSelected
                          ? 'bg-[#0B4F3E] border-[#FFD700] text-[#FFE999] shadow-[0_0_12px_rgba(255,215,0,0.3)]'
                          : 'bg-black/40 border-white/15 text-white/80 hover:border-[#D4AF37]/50'
                      }`}
                    >
                      <span>{u.countryFlag}</span>
                      <span>{u.name}</span>
                      <span className="font-mono text-[11px] opacity-80">#{u.id}</span>
                      {u.isBanned && <span className="text-rose-400">⛔</span>}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {selectedUser && (
            <div className="rounded-3xl bg-gradient-to-br from-[#0A2E25] via-[#061D17] to-[#04110E] border-2 border-[#D4AF37]/55 p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={selectedUser.avatar}
                    alt={selectedUser.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-[#D4AF37] shrink-0"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-base font-extrabold text-white truncate">
                        {selectedUser.name}
                      </span>
                      <span>{selectedUser.countryFlag}</span>
                      {selectedUser.isOwner && (
                        <span className="px-2 py-0.5 rounded-full bg-[#D4AF37] text-[#04241C] text-[10px] font-extrabold">
                          OWNER
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-[#6EE7B7]">
                      ID: <strong className="text-[#FFD700]">{selectedUser.id}</strong> · الغرفة:{' '}
                      <span className="text-white/90">{selectedUser.roomName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  {selectedUser.isBanned ? (
                    <span className="px-2.5 py-1 rounded-full bg-rose-600/30 border border-rose-400 text-rose-200 text-[11px] font-extrabold">
                      ⛔ محظور
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-600/25 border border-emerald-400/60 text-emerald-200 text-[11px] font-extrabold">
                      ✓ نشط
                    </span>
                  )}
                  {selectedUser.vipType !== 'none' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/25 border border-[#FFD700]/60 text-[#FFE999] text-[10px] font-extrabold">
                      {selectedUser.vipType.toUpperCase()} {selectedUser.vipTier} ({selectedUser.vipDays} يوم)
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ==================== TAB 2: GRANT VIP / SVIP ==================== */}
      {activeTab === 'vip' && selectedUser && (
        <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 sm:p-5 space-y-5 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#FFE999] flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#FFD700]" />
              <span>منح VIP / SVIP للعضو #{selectedUser.id}</span>
            </h2>
            {selectedUser.vipExpiresAt && selectedUser.vipType !== 'none' && (
              <span className="text-[11px] font-mono text-[#6EE7B7]">
                ينتهي: {selectedUser.vipExpiresAt}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#6EE7B7]">1. اختر النوع (VIP أو SVIP):</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedVipType('vip');
                  if (selectedVipTier > 7) setSelectedVipTier(7);
                }}
                className={`min-h-[60px] rounded-2xl border-2 p-3 flex items-center justify-center gap-2 font-extrabold text-base transition-all cursor-pointer active:scale-95 ${
                  selectedVipType === 'vip'
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#FDE68A] text-[#032219] border-white shadow-[0_8px_22px_rgba(212,175,55,0.45)]'
                    : 'bg-black/40 border-[#D4AF37]/30 text-white/80'
                }`}
              >
                <span className="text-xl">👑</span>
                <span>VIP</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedVipType('svip')}
                className={`min-h-[60px] rounded-2xl border-2 p-3 flex items-center justify-center gap-2 font-extrabold text-base transition-all cursor-pointer active:scale-95 ${
                  selectedVipType === 'svip'
                    ? 'bg-gradient-to-r from-[#047857] via-[#059669] to-[#D4AF37] text-white border-[#FDE68A] shadow-[0_8px_22px_rgba(16,185,129,0.45)]'
                    : 'bg-black/40 border-[#D4AF37]/30 text-white/80'
                }`}
              >
                <span className="text-xl">🦁</span>
                <span>SVIP</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#6EE7B7]">
              المستوى ({selectedVipType.toUpperCase()} Level):
            </p>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {Array.from(
                { length: selectedVipType === 'svip' ? 9 : 7 },
                (_, idx) => idx + 1
              ).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedVipTier(lvl)}
                  className={`min-h-[42px] min-w-[58px] px-3 rounded-xl border font-mono font-extrabold text-xs cursor-pointer shrink-0 transition-all ${
                    selectedVipTier === lvl
                      ? 'bg-[#D4AF37] text-[#032219] border-[#FFF3C4]'
                      : 'bg-black/45 text-white/80 border-white/15'
                  }`}
                >
                  {selectedVipType.toUpperCase()} {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#6EE7B7] flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>2. اختر عدد الأيام:</span>
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {VIP_DAY_OPTIONS.map((opt) => {
                const active = selectedDays === opt.days;
                return (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => setSelectedDays(opt.days)}
                    className={`min-h-[52px] px-3 py-2 rounded-2xl border font-extrabold flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 ${
                      active
                        ? 'bg-[#0D5C48] text-[#FFE999] border-[#FFD700] shadow-[0_0_14px_rgba(255,215,0,0.3)]'
                        : 'bg-black/40 text-white/85 border-white/15 hover:border-[#D4AF37]/45'
                    }`}
                  >
                    <span className="text-sm">{opt.label}</span>
                    <span className="text-[10px] font-mono opacity-75">{opt.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onGrantVipSvip(
                selectedUser.id,
                selectedVipType,
                selectedVipTier,
                selectedDays
              )
            }
            className="w-full min-h-[56px] rounded-2xl bg-gradient-to-r from-[#B48811] via-[#FDE68A] to-[#D4AF37] text-[#032219] font-extrabold text-base flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(212,175,55,0.45)] cursor-pointer active:scale-[0.98] transition-transform"
          >
            <Sparkles className="w-5 h-5" />
            <span>
              منح الآن ({selectedVipType.toUpperCase()} {selectedVipTier} · {selectedDays} يوم)
            </span>
          </button>
        </div>
      )}

      {/* ==================== TAB 3: BAN AND EDIT NAME ==================== */}
      {activeTab === 'ban_edit' && selectedUser && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-sm font-extrabold text-[#FFE999] flex items-center gap-2">
                <Ban className="w-4 h-4 text-rose-400" />
                <span>حظر المستخدم — #{selectedUser.id}</span>
              </h2>
              {selectedUser.isBanned && (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-600/25 border border-rose-400 text-rose-200 text-[10px] font-extrabold">
                  {selectedUser.banType === 'permanent'
                    ? '🔒 حظر دائم (Official فقط)'
                    : `⏱️ ${selectedUser.banDurationLabel ?? 'حظر مؤقت'}`}
                </span>
              )}
            </div>

            {!selectedUser.isBanned && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#6EE7B7]">
                  {isOfficialOwner
                    ? 'اختر مدة الحظر (مؤقت ≤ أسبوع أو دائم):'
                    : 'اختر مدة الحظر (الحد الأقصى أسبوع واحد فقط):'}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  {(
                    [
                      { id: '1h' as const, label: '1 ساعة' },
                      { id: '1d' as const, label: '1 يوم' },
                      { id: '3d' as const, label: '3 أيام' },
                      { id: '7d' as const, label: '7 أيام (أسبوع)' },
                      ...(isOfficialOwner
                        ? [{ id: 'permanent' as const, label: '🔒 حظر دائم' }]
                        : []),
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedBanDuration(opt.id)}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-extrabold cursor-pointer transition-all ${
                        selectedBanDuration === opt.id
                          ? 'bg-[#D4AF37] text-[#032219] border-[#FFF3C4]'
                          : 'bg-black/45 text-white/80 border-white/15 hover:border-[#D4AF37]/55'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!isOfficialOwner &&
              callerUser?.countryFlag &&
              selectedUser.countryFlag &&
              selectedUser.countryFlag !== callerUser.countryFlag && (
                <div className="rounded-2xl bg-amber-500/15 border border-amber-400/50 px-3 py-2 text-xs font-extrabold text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    غير من نفس البلد ديالك ({callerUser.countryFlag} ≠ {selectedUser.countryFlag}) — الحظر وفك الحظر متاحين لـ OFFICIAL OWNER فقط.
                  </span>
                </div>
              )}

            <div className={`grid grid-cols-1 ${isOfficialOwner ? 'sm:grid-cols-2' : ''} gap-3`}>
              {(() => {
                const diffCountry =
                  !isOfficialOwner &&
                  Boolean(callerUser?.countryFlag) &&
                  Boolean(selectedUser.countryFlag) &&
                  selectedUser.countryFlag !== callerUser?.countryFlag;
                const lockedPermanent =
                  selectedUser.isBanned &&
                  selectedUser.banType === 'permanent' &&
                  !isOfficialOwner;
                const isBlocked = diffCountry || lockedPermanent;
                return (
                  <button
                    type="button"
                    onClick={() =>
                      onToggleBanUser(
                        selectedUser.id,
                        selectedUser.isBanned ? undefined : selectedBanDuration
                      )
                    }
                    disabled={isBlocked}
                    className={`min-h-[52px] px-4 rounded-2xl border font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                      isBlocked
                        ? 'bg-slate-800/70 text-white/50 border-white/10 cursor-not-allowed'
                        : selectedUser.isBanned
                          ? 'bg-gradient-to-r from-[#059669] to-[#10B981] text-white border-[#6EE7B7]/60 shadow-[0_6px_18px_rgba(16,185,129,0.35)] cursor-pointer active:scale-95'
                          : 'bg-gradient-to-r from-[#B91C1C] to-[#EF4444] text-white border-[#FCA5A5]/60 shadow-[0_6px_18px_rgba(239,68,68,0.35)] cursor-pointer active:scale-95'
                    }`}
                  >
                    {selectedUser.isBanned ? (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        <span>
                          {lockedPermanent
                            ? 'حظر دائم — Official فقط'
                            : diffCountry
                              ? 'غير من نفس البلد ديالك'
                              : 'إلغاء حظر المستخدم (Unban user)'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Ban className="w-5 h-5" />
                        <span>
                          {diffCountry
                            ? 'غير من نفس البلد ديالك'
                            : 'حظر المستخدم (Ban user)'}
                        </span>
                      </>
                    )}
                  </button>
                );
              })()}

              {isOfficialOwner && (
                <button
                  type="button"
                  onClick={() => onToggleBanRoom(selectedUser.id)}
                  className={`min-h-[52px] px-4 rounded-2xl border font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
                    selectedUser.isRoomBanned
                      ? 'bg-gradient-to-r from-[#0D9488] to-[#14B8A6] text-white border-[#5EEAD4]/60 shadow-[0_6px_18px_rgba(20,184,166,0.35)]'
                      : 'bg-gradient-to-r from-[#C2410C] to-[#F97316] text-white border-[#FDBA74]/60 shadow-[0_6px_18px_rgba(249,115,22,0.35)]'
                  }`}
                >
                  {selectedUser.isRoomBanned ? (
                    <>
                      <Unlock className="w-5 h-5" />
                      <span>إلغاء حظر الغرفة (Unban room)</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      <span>حظر الغرفة (Ban room)</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {isOfficialOwner && onTogglePinRoom && (
              <button
                type="button"
                onClick={() => onTogglePinRoom(selectedUser.id)}
                className={`w-full min-h-[50px] px-4 rounded-2xl border font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
                  selectedUser.isRoomPinned
                    ? 'bg-gradient-to-r from-[#047857] to-[#10B981] text-white border-[#6EE7B7]/60 shadow-[0_6px_18px_rgba(16,185,129,0.35)]'
                    : 'bg-gradient-to-r from-[#B45309] to-[#D4AF37] text-[#032219] border-[#FFF3C4]/70 shadow-[0_6px_18px_rgba(212,175,55,0.35)]'
                }`}
              >
                <Pin className="w-4 h-4 shrink-0" />
                <span>
                  {selectedUser.isRoomPinned
                    ? `إلغاء تثبيت الغرفة #${selectedUser.roomId} (Unpin Room)`
                    : `تثبيت الغرفة #${selectedUser.roomId} في الأعلى (Pin Room)`}
                </span>
              </button>
            )}
          </div>

          {isOfficialOwner && (
            <>
              <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-3 shadow-lg">
                <label className="text-sm font-extrabold text-[#FFE999] flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-[#FFD700]" />
                  <span>تعديل اسم البروفايل (Edit profile name)</span>
                </label>
                <input
                  type="text"
                  value={draftUserName}
                  onChange={(e) => setDraftUserName(e.target.value)}
                  placeholder="أدخل الاسم الجديد..."
                  className="w-full min-h-[48px] rounded-2xl bg-black/50 border border-[#D4AF37]/40 px-4 text-sm font-bold text-white focus:outline-none focus:border-[#FFD700]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = draftUserName.trim();
                    if (!clean) {
                      onShowToast('المرجو إدخال اسم بروفايل صحيح');
                      return;
                    }
                    onUpdateUserName(selectedUser.id, clean);
                  }}
                  className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#F4CE6A] text-[#032219] font-extrabold text-sm cursor-pointer active:scale-95 transition-transform"
                >
                  حفظ اسم البروفايل
                </button>
              </div>

              <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-3 shadow-lg">
                <label className="text-sm font-extrabold text-[#6EE7B7] flex items-center gap-2">
                  <Home className="w-4 h-4 text-[#00C2A8]" />
                  <span>تعديل اسم الغرفة #{selectedUser.roomId} (Edit his room name)</span>
                </label>
                <input
                  type="text"
                  value={draftRoomName}
                  onChange={(e) => setDraftRoomName(e.target.value)}
                  placeholder="أدخل اسم الغرفة الجديد..."
                  className="w-full min-h-[48px] rounded-2xl bg-black/50 border border-[#00C2A8]/45 px-4 text-sm font-bold text-white focus:outline-none focus:border-[#00C2A8]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = draftRoomName.trim();
                    if (!clean) {
                      onShowToast('المرجو إدخال اسم غرفة صحيح');
                      return;
                    }
                    onUpdateRoomName(selectedUser.id, clean);
                  }}
                  className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-sm cursor-pointer active:scale-95 transition-transform"
                >
                  حفظ اسم الغرفة
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== TAB 4: LINK / UNLINK GMAIL & PHONE (OFFICIAL ID:1063 ONLY) ==================== */}
      {activeTab === 'link_account' && isOfficialOwner && selectedUser && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-1.5 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[#FFD700]" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#FFE999]">
                  ربط وإلغاء ربط الحساب (Gmail / Phone)
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#FFD700]/50 text-[#FFE999] text-[10px] font-extrabold">
                Official ID:10000 Only
              </span>
            </div>
            <p className="text-xs text-[#6EE7B7] leading-relaxed">
              تحكم بربط أو إلغاء ربط حساب المستخدم #{selectedUser.id} ({selectedUser.name}) ببريد Gmail أو رقم الهاتف.
            </p>
          </div>

          {/* Gmail Link Card */}
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/45 p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-300 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Gmail</h3>
                  <p className="text-[11px] font-mono text-[#6EE7B7]" dir="ltr">
                    {selectedUser.linkedGmail ? selectedUser.linkedGmail : 'Not linked'}
                  </p>
                </div>
              </div>

              {selectedUser.linkedGmail ? (
                <span className="px-3 py-1 rounded-full bg-emerald-600/25 border border-emerald-400/60 text-emerald-200 text-xs font-extrabold shrink-0">
                  ✓ مربوط · Linked
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/75 text-xs font-extrabold shrink-0">
                  غير مربوط · Not Linked
                </span>
              )}
            </div>

            {linkingField === 'gmail' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanEmail = linkInput.trim();
                  if (!cleanEmail || !cleanEmail.includes('@')) {
                    onShowToast('المرجو إدخال بريد Gmail صحيح');
                    return;
                  }
                  onUpdateAccountLinks?.(selectedUser.id, 'gmail', cleanEmail);
                  setLinkingField(null);
                  setLinkInput('');
                }}
                className="space-y-2.5 pt-1"
              >
                <input
                  type="email"
                  dir="ltr"
                  autoFocus
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                  placeholder="user@gmail.com"
                  className="w-full min-h-[48px] rounded-2xl bg-black/55 border-2 border-[#D4AF37]/55 px-4 text-sm font-mono font-bold text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="submit"
                    className="min-h-[46px] rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-xs sm:text-sm cursor-pointer active:scale-95 transition-transform"
                  >
                    تأكيد ربط Gmail
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLinkingField(null);
                      setLinkInput('');
                    }}
                    className="min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-extrabold text-xs sm:text-sm cursor-pointer active:scale-95 transition-transform"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setLinkingField('gmail');
                    setLinkInput(selectedUser.linkedGmail ?? '');
                  }}
                  className="min-h-[48px] px-3 rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(16,185,129,0.3)] cursor-pointer active:scale-95 transition-transform"
                >
                  <Link2 className="w-4 h-4" />
                  <span>Link Gmail</span>
                </button>
                <button
                  type="button"
                  disabled={!selectedUser.linkedGmail}
                  onClick={() => {
                    onUpdateAccountLinks?.(selectedUser.id, 'gmail', null);
                  }}
                  className={`min-h-[48px] px-3 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all ${
                    selectedUser.linkedGmail
                      ? 'bg-gradient-to-r from-[#DC2626] to-[#EA580C] text-white shadow-[0_6px_16px_rgba(220,38,38,0.3)] cursor-pointer active:scale-95'
                      : 'bg-white/5 border border-white/10 text-white/35 cursor-not-allowed'
                  }`}
                >
                  <Unlink className="w-4 h-4" />
                  <span>Unlink Gmail</span>
                </button>
              </div>
            )}
          </div>

          {/* Phone Link Card */}
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/45 p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-300 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Phone</h3>
                  <p className="text-[11px] font-mono text-[#6EE7B7]" dir="ltr">
                    {selectedUser.linkedPhone ? selectedUser.linkedPhone : 'Not linked'}
                  </p>
                </div>
              </div>

              {selectedUser.linkedPhone ? (
                <span className="px-3 py-1 rounded-full bg-emerald-600/25 border border-emerald-400/60 text-emerald-200 text-xs font-extrabold shrink-0">
                  ✓ مربوط · Linked
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/75 text-xs font-extrabold shrink-0">
                  غير مربوط · Not Linked
                </span>
              )}
            </div>

            {linkingField === 'phone' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanPhone = linkInput.trim();
                  const digitCount = cleanPhone.replace(/\D/g, '').length;
                  if (!cleanPhone || digitCount < 6) {
                    onShowToast('المرجو إدخال رقم هاتف صحيح');
                    return;
                  }
                  onUpdateAccountLinks?.(selectedUser.id, 'phone', cleanPhone);
                  setLinkingField(null);
                  setLinkInput('');
                }}
                className="space-y-2.5 pt-1"
              >
                <input
                  type="tel"
                  dir="ltr"
                  autoFocus
                  value={linkInput}
                  onChange={(e) => setLinkInput(e.target.value)}
                  placeholder="+212 612345678"
                  className="w-full min-h-[48px] rounded-2xl bg-black/55 border-2 border-[#00C2A8]/60 px-4 text-sm font-mono font-bold text-white placeholder:text-white/40 focus:outline-none focus:border-[#00C2A8]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="submit"
                    className="min-h-[46px] rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-xs sm:text-sm cursor-pointer active:scale-95 transition-transform"
                  >
                    تأكيد ربط الهاتف
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLinkingField(null);
                      setLinkInput('');
                    }}
                    className="min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-extrabold text-xs sm:text-sm cursor-pointer active:scale-95 transition-transform"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setLinkingField('phone');
                    setLinkInput(selectedUser.linkedPhone ?? '');
                  }}
                  className="min-h-[48px] px-3 rounded-2xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(14,165,233,0.3)] cursor-pointer active:scale-95 transition-transform"
                >
                  <Link2 className="w-4 h-4" />
                  <span>Link Phone</span>
                </button>
                <button
                  type="button"
                  disabled={!selectedUser.linkedPhone}
                  onClick={() => {
                    onUpdateAccountLinks?.(selectedUser.id, 'phone', null);
                  }}
                  className={`min-h-[48px] px-3 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all ${
                    selectedUser.linkedPhone
                      ? 'bg-gradient-to-r from-[#DC2626] to-[#EA580C] text-white shadow-[0_6px_16px_rgba(220,38,38,0.3)] cursor-pointer active:scale-95'
                      : 'bg-white/5 border border-white/10 text-white/35 cursor-not-allowed'
                  }`}
                >
                  <Unlink className="w-4 h-4" />
                  <span>Unlink Phone</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 5: HOME BANNERS MANAGER (OFFICIAL ID:1063 ONLY) ==================== */}
      {activeTab === 'banners' && isOfficialOwner && (
        <div dir="ltr" className="space-y-4 text-left">
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/45 p-4 space-y-1.5 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImagePlus className="w-4 h-4 text-[#FFD700]" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#FFE999]">
                  Home Carousel Banner Manager
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#FFD700]/50 text-[#FFE999] text-[10px] font-extrabold">
                Official ID:10000 Only
              </span>
            </div>
            <p className="text-xs text-[#6EE7B7] leading-relaxed">
              Manage Home Carousel banners. Permanent banners stay forever and cannot expire or be deleted. Temporary announcements auto-expire after the chosen days.
            </p>
          </div>

          {/* 1. PERMANENT BANNERS (FOREVER) */}
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/50 p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#FFE999] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#FFD700]" />
                <span>1. Permanent Banners (Forever)</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-300/60 text-amber-200 text-[10px] font-extrabold">
                Never Expire
              </span>
            </div>

            <div className="space-y-2.5">
              {homeBanners
                .filter((b) => b.type === 'permanent')
                .map((banner) => (
                  <div
                    key={banner.id}
                    className="rounded-2xl bg-black/45 border border-[#D4AF37]/35 p-3 flex items-center gap-3"
                  >
                    <img
                      src={banner.imageUrl}
                      alt={banner.title}
                      className="w-24 h-14 rounded-xl object-cover border border-[#D4AF37]/45 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-extrabold text-white truncate">
                          {banner.title}
                        </p>
                        <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/25 border border-[#FFD700]/60 text-[#FFD700] text-[10px] font-extrabold">
                          PERMANENT · Forever
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6EE7B7] font-semibold flex items-center gap-1">
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span>Link: {getBannerLinkLabel(banner.linkTarget)}</span>
                      </p>
                      <p className="text-[10px] text-white/55">
                        Locked in carousel · Cannot set days or delete
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* 2. ADD TEMPORARY ANNOUNCEMENT BANNER */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const cleanTitle = bannerTitleInput.trim();
              if (!bannerImageUrl) {
                onShowToast('Please upload a banner image first');
                return;
              }
              if (!cleanTitle) {
                onShowToast('Please enter a banner title (e.g. Party, Activity)');
                return;
              }
              onAddBanner?.({
                title: cleanTitle,
                imageUrl: bannerImageUrl,
                linkTarget: bannerLinkTarget,
                durationDays: bannerDurationDays,
              });
              setBannerTitleInput('');
              setBannerImageUrl('');
              setBannerLinkTarget('room_support');
              setBannerDurationDays(3);
            }}
            className="rounded-3xl bg-[#071D18] border border-[#00C2A8]/45 p-4 space-y-3.5 shadow-lg"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#FFE999] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#00C2A8]" />
                <span>2. Add Temporary Announcement Banner</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#00C2A8]/20 border border-[#00C2A8]/50 text-[#6EE7B7] text-[10px] font-extrabold">
                By Days
              </span>
            </div>

            {/* Upload Image */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-white/90 block">
                Upload Banner Image:
              </label>
              <label className="block rounded-2xl border-2 border-dashed border-[#D4AF37]/50 hover:border-[#FFD700] bg-black/40 p-3 cursor-pointer transition-colors">
                {bannerImageUrl ? (
                  <div className="space-y-2">
                    <img
                      src={bannerImageUrl}
                      alt="Banner preview"
                      className="w-full h-36 rounded-xl object-cover border border-[#D4AF37]/50"
                    />
                    <p className="text-[11px] text-center font-bold text-[#6EE7B7]">
                      Tap to change image
                    </p>
                  </div>
                ) : (
                  <div className="py-5 flex flex-col items-center justify-center gap-1.5 text-center">
                    <ImagePlus className="w-7 h-7 text-[#FFD700]" />
                    <span className="text-xs font-extrabold text-[#FFE999]">
                      Upload Announcement Image
                    </span>
                    <span className="text-[11px] text-white/55">
                      Full-width banner (auto-fitted to 180px carousel)
                    </span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const rawResult = typeof reader.result === 'string' ? reader.result : '';
                      if (!rawResult) return;
                      const img = new Image();
                      img.onload = () => {
                        try {
                          const maxW = 1200;
                          const scale = img.width > maxW ? maxW / img.width : 1;
                          const targetW = Math.max(1, Math.round(img.width * scale));
                          const targetH = Math.max(1, Math.round(img.height * scale));
                          const canvas = document.createElement('canvas');
                          canvas.width = targetW;
                          canvas.height = targetH;
                          const ctx = canvas.getContext('2d');
                          if (ctx) {
                            ctx.drawImage(img, 0, 0, targetW, targetH);
                            const compressed = canvas.toDataURL('image/jpeg', 0.86);
                            setBannerImageUrl(compressed);
                            return;
                          }
                        } catch {
                          // fallback to rawResult below
                        }
                        setBannerImageUrl(rawResult);
                      };
                      img.onerror = () => setBannerImageUrl(rawResult);
                      img.src = rawResult;
                    };
                    reader.readAsDataURL(file);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-white/90 block">
                Title (e.g. Party, Activity):
              </label>
              <input
                type="text"
                value={bannerTitleInput}
                onChange={(e) => setBannerTitleInput(e.target.value)}
                placeholder="e.g. Party, Activity, Mega Event..."
                className="w-full min-h-[46px] rounded-2xl bg-black/55 border border-[#D4AF37]/45 px-3.5 text-sm font-bold text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
              />
            </div>

            {/* Link Page */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-white/90 block">
                Link (Choose Page):
              </label>
              <select
                value={bannerLinkTarget}
                onChange={(e) => setBannerLinkTarget(e.target.value as BannerLinkTarget)}
                className="w-full min-h-[46px] rounded-2xl bg-black/70 border border-[#D4AF37]/45 px-3.5 text-sm font-bold text-white focus:outline-none focus:border-[#FFD700]"
              >
                {BANNER_LINK_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#071D18] text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Duration in DAYS */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-white/90 block">
                Duration in DAYS (disappears automatically after):
              </label>
              <div className="grid grid-cols-4 gap-2">
                {BANNER_DURATION_DAYS_OPTIONS.map((days) => {
                  const active = bannerDurationDays === days;
                  return (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setBannerDurationDays(days)}
                      className={`min-h-[42px] rounded-xl border font-extrabold text-xs cursor-pointer transition-all active:scale-95 ${
                        active
                          ? 'bg-[#D4AF37] text-[#032219] border-[#FFF3C4] shadow'
                          : 'bg-black/45 text-white/85 border-[#D4AF37]/35 hover:border-[#FFD700]'
                      }`}
                    >
                      {days} {days === 1 ? 'day' : 'days'}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(16,185,129,0.35)] cursor-pointer active:scale-95 transition-transform"
            >
              <Plus className="w-4 h-4" />
              <span>Add Banner to Home Carousel ({bannerDurationDays} {bannerDurationDays === 1 ? 'day' : 'days'})</span>
            </button>
          </form>

          {/* 3. TEMPORARY ANNOUNCEMENT BANNERS LIST */}
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/45 p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#FFE999] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FFD700]" />
                <span>3. Temporary Announcement Banners</span>
              </h3>
              <span className="text-xs font-mono font-bold text-[#6EE7B7]">
                {homeBanners.filter((b) => b.type === 'temporary').length} added
              </span>
            </div>

            {homeBanners.filter((b) => b.type === 'temporary').length === 0 ? (
              <div className="rounded-2xl bg-black/35 border border-white/10 p-4 text-center text-xs text-white/60">
                No temporary announcement banners yet. Add one above (e.g. Party for 3 days).
              </div>
            ) : (
              <div className="space-y-3">
                {homeBanners
                  .filter((b) => b.type === 'temporary')
                  .map((banner) => {
                    const rem = getBannerRemainingInfo(banner, bannerNowMs);
                    const liveNow = isBannerActiveNow(banner, bannerNowMs);
                    const isEditingDays = editingDaysBannerId === banner.id;

                    return (
                      <div
                        key={banner.id}
                        className="rounded-2xl bg-black/45 border border-white/15 p-3 space-y-2.5"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={banner.imageUrl}
                            alt={banner.title}
                            className="w-24 h-14 rounded-xl object-cover border border-[#D4AF37]/45 shrink-0"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <p className="text-sm font-extrabold text-white truncate">
                                {banner.title}
                              </p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                  rem.expired
                                    ? 'bg-rose-500/20 border-rose-400/60 text-rose-200'
                                    : liveNow
                                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                                    : 'bg-slate-600/30 border-white/20 text-white/70'
                                }`}
                              >
                                {rem.expired ? 'Expired' : liveNow ? 'Active' : 'Inactive'}
                              </span>
                            </div>

                            <p className="text-[11px] text-[#6EE7B7] font-semibold">
                              Link: {getBannerLinkLabel(banner.linkTarget)}
                            </p>

                            <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono">
                              <span className="text-[#FFD700] font-bold">
                                Remaining: {rem.remainingLabel}
                              </span>
                              {banner.durationDays && (
                                <span className="text-white/55">
                                  (Set: {banner.durationDays}d)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {isEditingDays && (
                          <div className="rounded-xl bg-[#041812] border border-[#D4AF37]/40 p-2.5 space-y-2">
                            <p className="text-[11px] font-bold text-[#FFE999]">
                              Set new remaining duration (from now):
                            </p>
                            <div className="grid grid-cols-4 gap-1.5">
                              {BANNER_DURATION_DAYS_OPTIONS.map((days) => (
                                <button
                                  key={days}
                                  type="button"
                                  onClick={() => {
                                    onUpdateBannerDays?.(banner.id, days);
                                    setEditingDaysBannerId(null);
                                  }}
                                  className="min-h-[34px] rounded-lg bg-[#D4AF37]/20 hover:bg-[#D4AF37] hover:text-[#032219] border border-[#D4AF37]/50 text-[#FFE999] text-xs font-extrabold cursor-pointer transition-colors"
                                >
                                  {days} {days === 1 ? 'day' : 'days'}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingDaysBannerId(isEditingDays ? null : banner.id)
                            }
                            className="min-h-[38px] rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Days</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleBannerActive?.(banner.id)}
                            className={`min-h-[38px] rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer ${
                              banner.isActive && !rem.expired
                                ? 'bg-slate-600/30 hover:bg-slate-600/45 border-white/25 text-white'
                                : 'bg-emerald-600/25 hover:bg-emerald-600/40 border-emerald-400/55 text-emerald-200'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{banner.isActive && !rem.expired ? 'Deactivate' : 'Activate'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteBanner?.(banner.id)}
                            className="min-h-[38px] rounded-xl bg-rose-600/25 hover:bg-rose-600/40 border border-rose-400/55 text-rose-200 text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 6: OFFICIAL MESSAGES & TEMPLATES (OFFICIAL ID:1063 ONLY) ==================== */}
      {activeTab === 'system_messages' && isOfficialOwner && (
        <div className="space-y-4">
          {/* Broadcast Private Official Assistant / Notice / Family Notice to ALL Users */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const cleanBody = broadcastBody.trim();
              if (!cleanBody) {
                onShowToast('أدخل نص الإعلان الرسمي أولاً');
                return;
              }
              onSendOfficialBroadcast?.({
                target: broadcastTarget,
                title: broadcastTitle.trim() || templateDraft.officialAssistantPrefix,
                body: cleanBody,
              });
              setBroadcastTitle('');
              setBroadcastBody('');
            }}
            className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/50 p-4 space-y-3.5 shadow-lg"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-[#FFD700]" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#FFE999]">
                  إرسال رسالة رسمية لجميع المستخدمين (Private to ALL Users)
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#FFD700]/50 text-[#FFE999] text-[10px] font-extrabold">
                Official Only
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'official_assistant', label: 'Official Assistant' },
                  { id: 'notice', label: 'Notice' },
                  { id: 'family_notice', label: 'family notice' },
                ] as const
              ).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setBroadcastTarget(ch.id)}
                  className={`min-h-[42px] px-2 rounded-xl border text-xs font-extrabold cursor-pointer transition-all ${
                    broadcastTarget === ch.id
                      ? 'bg-[#D4AF37] text-[#032219] border-[#FFF3C4]'
                      : 'bg-black/40 text-white/80 border-white/15'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#6EE7B7] block">
                عنوان الرسالة (Title):
              </label>
              <input
                type="text"
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                placeholder="مثال: إعلان رسمي هام لجميع الأعضاء"
                className="w-full min-h-[44px] rounded-xl bg-black/50 border border-[#D4AF37]/40 px-3.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#6EE7B7] block">
                نص الرسالة الرسمية (يصل لجميع المستخدمين في الخاص):
              </label>
              <textarea
                rows={4}
                value={broadcastBody}
                onChange={(e) => setBroadcastBody(e.target.value)}
                placeholder="اكتب الإعلان الرسمي أو التوجيه الذي سيصل في Official Assistant أو Notice..."
                className="w-full rounded-xl bg-black/50 border border-[#D4AF37]/40 p-3.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(16,185,129,0.35)] cursor-pointer active:scale-95 transition-transform"
            >
              <Send className="w-4 h-4" />
              <span>إرسال الإعلان لجميع المستخدمين الآن</span>
            </button>
          </form>

          {/* Official Templates Controls */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateOfficialTemplates?.(templateDraft);
            }}
            className="rounded-3xl bg-[#071D18] border border-[#00C2A8]/45 p-4 space-y-3 shadow-lg"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-[#FFE999] flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#00C2A8]" />
                <span>قوالب المكافآت والرسائل التلقائية (Official Templates)</span>
              </h3>
            </div>
            <p className="text-[11px] text-[#6EE7B7] leading-relaxed">
              تتحكم هذه القوالب برسائل سجل المكافآت التلقائي (Reward Records) وإشعارات Official Assistant.
            </p>

            <div className="space-y-2.5 text-left" dir="ltr">
              <div>
                <label className="text-[11px] font-bold text-white/80 block mb-1">
                  Reward Coins Title
                </label>
                <input
                  type="text"
                  value={templateDraft.rewardCoinsTitle}
                  onChange={(e) =>
                    setTemplateDraft((prev) => ({ ...prev, rewardCoinsTitle: e.target.value }))
                  }
                  className="w-full min-h-[40px] rounded-xl bg-black/50 border border-white/15 px-3 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-white/80 block mb-1">
                  Reward Coins Format ({'{amount}'}, {'{source}'})
                </label>
                <input
                  type="text"
                  value={templateDraft.rewardCoinsFormat}
                  onChange={(e) =>
                    setTemplateDraft((prev) => ({ ...prev, rewardCoinsFormat: e.target.value }))
                  }
                  className="w-full min-h-[40px] rounded-xl bg-black/50 border border-white/15 px-3 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-white/80 block mb-1">
                  Reward Item Format ({'{item}'}, {'{duration}'}, {'{source}'})
                </label>
                <input
                  type="text"
                  value={templateDraft.rewardItemFormat}
                  onChange={(e) =>
                    setTemplateDraft((prev) => ({ ...prev, rewardItemFormat: e.target.value }))
                  }
                  className="w-full min-h-[40px] rounded-xl bg-black/50 border border-white/15 px-3 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-white/80 block mb-1">
                  Official Assistant Default Prefix
                </label>
                <input
                  type="text"
                  value={templateDraft.officialAssistantPrefix}
                  onChange={(e) =>
                    setTemplateDraft((prev) => ({
                      ...prev,
                      officialAssistantPrefix: e.target.value,
                    }))
                  }
                  className="w-full min-h-[40px] rounded-xl bg-black/50 border border-white/15 px-3 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-white/80 block mb-1">
                  Notice Sender Display Name
                </label>
                <input
                  type="text"
                  value={templateDraft.noticeSenderName}
                  onChange={(e) =>
                    setTemplateDraft((prev) => ({ ...prev, noticeSenderName: e.target.value }))
                  }
                  className="w-full min-h-[40px] rounded-xl bg-black/50 border border-white/15 px-3 text-xs text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#B48811] text-[#032219] font-extrabold text-xs sm:text-sm cursor-pointer active:scale-95 transition-transform shadow"
            >
              حفظ القوالب الرسمية (Save Templates)
            </button>
          </form>
        </div>
      )}

      {/* ==================== TAB: USDT RECHARGE AGENCY MANUAL APPROVAL QUEUE (OWNER 10000 ONLY) ==================== */}
      {activeTab === 'agency_orders' && isOfficialOwner && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/50 p-4 space-y-2 shadow-lg">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <BadgeDollarSign className="w-5 h-5 text-[#FFD700]" />
                <h2 className="text-sm sm:text-base font-extrabold text-[#FFE999]">
                  مراجعة طلبات وكالة الشحن USDT · Admin Approval Queue
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-extrabold">
                1$ = 500M Coins
              </span>
            </div>
            <p className="text-xs text-[#6EE7B7] leading-relaxed">
              تفعيل الوكالة وإعادة الشحن يخضعان لنفس النظام: تحقق من تحويل USDT يدوياً قبل الموافقة. عند <strong className="text-[#FFD700]">Approve</strong> تُضاف الكوينز تلقائياً + <strong className="text-[#FFD700]">Agent Frame + Badge</strong>. وعند <strong className="text-rose-300">Fake TXID</strong> يتم حظر الحساب + تجميد المحفظة + حظر الجهاز فوراً.
            </p>
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {(
                [
                  { id: 'PENDING', label: `Pending (${agencyOrders.filter((o) => o.status === 'PENDING').length})` },
                  { id: 'APPROVED', label: `Approved (${agencyOrders.filter((o) => o.status === 'APPROVED').length})` },
                  { id: 'REJECTED', label: `Rejected (${agencyOrders.filter((o) => o.status === 'REJECTED').length})` },
                  { id: 'ALL', label: `All (${agencyOrders.length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAgencyOrderFilter(f.id)}
                  className={`min-h-[38px] px-2 rounded-xl border text-[11px] font-extrabold cursor-pointer transition-all ${
                    agencyOrderFilter === f.id
                      ? 'bg-[#D4AF37] text-[#032219] border-[#FFF3C4]'
                      : 'bg-black/40 text-white/80 border-white/15'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {(() => {
            const visibleOrders =
              agencyOrderFilter === 'ALL'
                ? agencyOrders
                : agencyOrders.filter((o) => o.status === agencyOrderFilter);

            if (visibleOrders.length === 0) {
              return (
                <div className="rounded-3xl bg-[#071D18] border border-white/10 p-6 text-center text-xs text-white/60">
                  لا توجد طلبات USDT في هذا التصنيف حالياً.
                </div>
              );
            }

            return (
              <div className="space-y-3">
                {visibleOrders.map((ord) => {
                  const statusChip =
                    ord.status === 'APPROVED'
                      ? 'bg-[#059669]/25 border-[#34D399] text-[#6EE7B7]'
                      : ord.status === 'REJECTED'
                      ? 'bg-rose-950/80 border-rose-400 text-rose-200'
                      : 'bg-amber-900/45 border-amber-400 text-amber-200';
                  return (
                    <div
                      key={ord.id}
                      className="rounded-3xl bg-[#071D18] border-2 border-[#D4AF37]/40 p-4 space-y-3 shadow-lg"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={ord.userAvatar}
                            alt={ord.userName}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-2xl object-cover border border-[#D4AF37]/60 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-white truncate">
                              {ord.userName} {ord.countryFlag}
                            </p>
                            <p className="text-[11px] font-mono text-[#6EE7B7]">
                              ID: <strong className="text-[#FFD700]">{ord.userId}</strong> ·{' '}
                              <span className="text-white/75">
                                {ord.requestKind === 'RE_RECHARGE' ? 'Re-Recharge' : 'First Activation'}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${statusChip}`}
                          >
                            {ord.status}
                          </span>
                          {ord.flaggedFakeTxid && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-extrabold">
                              FAKE TXID · BANNED
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-black/50 border border-[#D4AF37]/25 p-3 space-y-1.5 text-left" dir="ltr">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-sm font-mono font-extrabold text-[#FFD700]">
                            ${ord.packageUsd} → {ord.coinsDisplay} Coins (+{ord.bonusPercent}%)
                          </span>
                          <span className="text-[10px] font-extrabold text-purple-200 bg-purple-900/40 border border-purple-400/40 px-2 py-0.5 rounded-full">
                            + Agent Frame &amp; Badge
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-mono text-[#6EE7B7] break-all">
                            USDT {ord.usdtNetwork} · TXID: {ord.txid}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(ord.txid).catch(() => {});
                              setCopiedOrderTxid(ord.id);
                              onShowToast('TXID copied!');
                              window.setTimeout(() => setCopiedOrderTxid(null), 1500);
                            }}
                            className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            {copiedOrderTxid === ord.id ? (
                              <Check className="w-3 h-3 text-[#34D399]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>Copy</span>
                          </button>
                        </div>
                        {(ord.whatsapp || ord.proofText) && (
                          <p className="text-[11px] font-mono text-amber-200 break-all">
                            {ord.whatsapp ? `WhatsApp: ${ord.whatsapp}` : ''}
                            {ord.whatsapp && ord.proofText ? ' · ' : ''}
                            {ord.proofText ? `Proof: ${ord.proofText}` : ''}
                          </p>
                        )}
                        <p className="text-[10px] font-mono text-white/55">
                          Order: {ord.id} · {ord.createdAtLabel} · Device: {ord.deviceId}
                        </p>
                      </div>

                      {ord.proofImageUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewProofUrl(ord.proofImageUrl!)}
                          className="w-full rounded-2xl bg-black/45 border border-[#00C2A8]/45 p-2 flex items-center gap-3 hover:border-[#FFD700] cursor-pointer text-right"
                        >
                          <img
                            src={ord.proofImageUrl}
                            alt="USDT proof"
                            className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/20"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#FFE999]">
                              إيصال / إثبات الدفع (Payment Proof)
                            </p>
                            <p className="text-[11px] text-[#6EE7B7]">
                              اضغط لتكبير صورة التحويل والتحقق منها
                            </p>
                          </div>
                        </button>
                      )}

                      {ord.status === 'PENDING' ? (
                        <div className="space-y-2 pt-1">
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => onReviewAgencyOrder?.(ord.id, 'APPROVE')}
                              className="min-h-[46px] px-3 rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow cursor-pointer active:scale-95 transition-transform"
                            >
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span>موافقة · Approve ({ord.coinsDisplay})</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onReviewAgencyOrder?.(ord.id, 'REJECT')}
                              className="min-h-[46px] px-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                            >
                              <X className="w-4 h-4 shrink-0 text-rose-300" />
                              <span>رفض · Reject (No Coins)</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onReviewAgencyOrder?.(ord.id, 'FAKE_TXID')}
                            className="w-full min-h-[44px] px-3 rounded-2xl bg-gradient-to-r from-[#991B1B] to-[#DC2626] border border-rose-400/60 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow cursor-pointer active:scale-95 transition-transform"
                          >
                            <Ban className="w-4 h-4 shrink-0" />
                            <span>TXID مزور · Fake TXID (Ban + Freeze Wallet + Device Ban)</span>
                          </button>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-black/35 border border-white/10 px-3 py-2 text-[11px] text-white/75 flex items-center justify-between gap-2 flex-wrap">
                          <span>
                            تمت المراجعة بواسطة ID: <strong className="text-[#FFD700]">{ord.reviewedBy || 'Admin'}</strong>
                            {ord.reviewedAtLabel ? ` (${ord.reviewedAtLabel})` : ''}
                          </span>
                          {ord.rejectionReason && (
                            <span className="text-rose-300 font-bold">{ord.rejectionReason}</span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {previewProofUrl &&
            typeof document !== 'undefined' &&
            createPortal(
              <div
                onClick={() => setPreviewProofUrl(null)}
                className="fixed inset-0 z-[140] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="max-w-md w-full rounded-3xl bg-[#071D18] border-2 border-[#D4AF37] p-3 space-y-3"
                >
                  <img
                    src={previewProofUrl}
                    alt="USDT Proof Zoom"
                    className="w-full max-h-[70vh] object-contain rounded-2xl bg-black"
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewProofUrl(null)}
                    className="w-full min-h-[44px] rounded-2xl bg-[#D4AF37] text-[#032219] font-extrabold text-sm cursor-pointer"
                  >
                    إغلاق
                  </button>
                </div>
              </div>,
              document.body
            )}
        </div>
      )}

      {/* ==================== DEDICATED USER-ID POPUP FOR EVERY GRANT / REMOVE BUTTON ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {roleModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setRoleModal(null)}
                className="fixed inset-0 z-[130] bg-black/82 backdrop-blur-sm flex items-center justify-center p-4 pb-24 sm:pb-6 overflow-y-auto"
              >
            <motion.div
              dir="rtl"
              initial={{ scale: 0.92, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#083026] via-[#052019] to-[#03120E] border-2 border-[#D4AF37]/80 p-5 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.75)] text-right"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                      roleModal.mode === 'grant'
                        ? 'bg-[#059669]/25 border-[#34D399]/70 text-[#34D399]'
                        : 'bg-rose-600/25 border-orange-400/70 text-orange-300'
                    }`}
                  >
                    {roleModal.mode === 'grant' ? (
                      <UserCheck className="w-6 h-6" />
                    ) : (
                      <AlertTriangle className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#FFE999]">
                      {roleModal.title}
                    </h3>
                    <p className="text-[11px] text-[#6EE7B7]">
                      {roleModal.mode === 'grant'
                        ? 'أدخل رقم ID المستخدم لمنحه هذه الصلاحية'
                        : 'أدخل رقم ID المستخدم لإزالة هذه الصلاحية منه فقط'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setRoleModal(null)}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="إغلاق"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {roleModal.mode === 'remove' && (
                <div className="rounded-2xl bg-gradient-to-r from-[#7C2D12]/60 to-[#7F1D1D]/60 border border-orange-400/60 p-3 flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-orange-300 shrink-0 mt-0.5" />
                  <p className="text-xs text-orange-100 leading-relaxed font-bold">
                    {roleModal.roleKey === 'rechargeAgency' ? (
                      <>
                        تحذير: سيتم إزالة صلاحية <span className="text-[#FFD700]">Recharge Agency</span> من هذا المستخدم فقط، ولن يتم سحب أو حذف العملات الموجودة في محفظة الوكالة الخاصة به.
                      </>
                    ) : (
                      <>
                        تحذير: سيتم إزالة صلاحية <span className="text-[#FFD700]">{roleModal.roleLabelEn}</span> من المستخدم صاحب هذا الـ ID فقط، ولن تتغير حالة حساب المالك.
                      </>
                    )}
                  </p>
                </div>
              )}

              <form onSubmit={handleConfirmRoleModal} className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-[#FFE999] block">
                    رقم الـ ID للمستخدم (Enter User ID):
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={targetIdInput}
                    onChange={(e) => {
                      setTargetIdInput(e.target.value);
                      if (actionResult) setActionResult(null);
                    }}
                    placeholder="أدخل رقم الـ ID (مثال: 12345 أو 2048)"
                    className="w-full min-h-[52px] rounded-2xl bg-black/55 border-2 border-[#D4AF37]/50 px-4 text-base font-mono font-bold text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
                  />
                </div>

                {cleanTypedId && (
                  <div className="rounded-2xl bg-black/40 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
                    {previewMatchedUser ? (
                      <>
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={previewMatchedUser.avatar}
                            alt={previewMatchedUser.name}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-lg object-cover border border-[#D4AF37]/60 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-white truncate">
                              {previewMatchedUser.name} {previewMatchedUser.countryFlag}
                            </p>
                            <p className="text-[11px] font-mono text-[#6EE7B7]">
                              ID: {previewMatchedUser.id}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-[#FFE999] shrink-0">
                          {previewMatchedUser.roles[roleModal.roleKey] ? 'يملك الصلاحية' : 'بدون الصلاحية'}
                        </span>
                      </>
                    ) : (
                      <p className="text-xs text-[#6EE7B7] font-bold">
                        {roleModal.mode === 'grant'
                          ? `سيتم تسجيل المستخدم ID: ${cleanTypedId} ومنحه صلاحية ${roleModal.roleLabelEn} فوراً في التطبيق.`
                          : `تحقق من الـ ID: ${cleanTypedId} غير مسجل حالياً بهذه الصلاحية.`}
                      </p>
                    )}
                  </div>
                )}

                {actionResult && (
                  <div
                    className={`rounded-2xl p-3.5 border space-y-1 ${
                      actionResult.success
                        ? 'bg-[#064E3B]/75 border-[#34D399] text-emerald-100'
                        : 'bg-rose-950/75 border-rose-400 text-rose-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-extrabold text-sm">
                      {actionResult.success ? (
                        <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0" />
                      )}
                      <span>{actionResult.message}</span>
                    </div>
                    <p className="text-xs font-mono text-white/90 pr-7">
                      الاسم: <strong>{actionResult.userName}</strong> · ID:{' '}
                      <strong className="text-[#FFD700]">{actionResult.userId}</strong>
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {roleModal.mode === 'grant' ? (
                    <button
                      type="submit"
                      className="min-h-[52px] rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(16,185,129,0.4)] cursor-pointer active:scale-95 transition-transform"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>تأكيد المنح</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="min-h-[52px] rounded-2xl bg-gradient-to-r from-[#DC2626] to-[#EA580C] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(220,38,38,0.4)] cursor-pointer active:scale-95 transition-transform"
                    >
                      <AlertTriangle className="w-5 h-5" />
                      <span>تأكيد الإزالة</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setRoleModal(null)}
                    className="min-h-[52px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-extrabold text-sm cursor-pointer active:scale-95 transition-transform"
                  >
                    {actionResult?.success ? 'إغلاق' : 'إلغاء'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ==================== 2-FIELD POPUP FOR GRANT RECHARGE AGENCY ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {grantAgencyOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setGrantAgencyOpen(false)}
                className="fixed inset-0 z-[130] bg-black/84 backdrop-blur-sm flex items-center justify-center p-4 pb-24 sm:pb-6 overflow-y-auto"
              >
            <motion.div
              dir="rtl"
              initial={{ scale: 0.92, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md my-auto rounded-3xl bg-gradient-to-b from-[#083026] via-[#052019] to-[#03120E] border-2 border-[#D4AF37]/85 p-5 space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.8)] text-right"
            >
              {/* Header */}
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
                  onClick={() => setGrantAgencyOpen(false)}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="إغلاق"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Top in popup: Owner My Agency Wallet Balance */}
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

              <form onSubmit={handleConfirmGrantAgency} className="space-y-3.5">
                {/* Field 1: Enter User ID */}
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-[#FFE999] block">
                    1. رقم الـ ID للمستخدم (Enter User ID):
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={agencyTargetIdInput}
                    onChange={(e) => {
                      setAgencyTargetIdInput(e.target.value);
                      if (agencyGrantFeedback) setAgencyGrantFeedback(null);
                    }}
                    placeholder="أدخل رقم الـ ID (مثال: 12345)"
                    className="w-full min-h-[50px] rounded-2xl bg-black/55 border-2 border-[#D4AF37]/55 px-4 text-base font-mono font-bold text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]"
                  />
                  {agencyTargetIdInput.trim() && (
                    <p className="text-[11px] font-mono text-[#6EE7B7] px-1">
                      {agencyPreviewUser
                        ? `${agencyPreviewUser.name} (#${agencyPreviewUser.id}) · رصيد وكالته الحالي: ${formatCoinsCompact(agencyPreviewUser.agencyWalletBalance)} 🪙`
                        : `سيتم تفعيل ID: ${agencyTargetIdInput.trim()} كوكالة شحن وإيداع المبلغ في محفظته`}
                    </p>
                  )}
                </div>

                {/* Field 2: Enter Coins Amount to Grant */}
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-[#FFE999] block">
                    2. مبلغ العملات للمنح (Enter Coins Amount to Grant):
                  </label>
                  <input
                    type="text"
                    value={agencyAmountInput}
                    onChange={(e) => {
                      setAgencyAmountInput(e.target.value);
                      if (agencyGrantFeedback) setAgencyGrantFeedback(null);
                    }}
                    placeholder="مثال: 10M أو 100M أو 10000000"
                    className="w-full min-h-[50px] rounded-2xl bg-black/55 border-2 border-[#00C2A8]/60 px-4 text-base font-mono font-bold text-[#FFD700] placeholder:text-white/40 focus:outline-none focus:border-[#00C2A8]"
                  />

                  {/* Quick amount buttons: 1M / 10M / 100M / 1B / 10B / 100B / 1Q */}
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {QUICK_GRANT_AMOUNTS.map((qa) => {
                      const active =
                        agencyAmountInput.trim().toUpperCase() === qa.label ||
                        agencyAmountInput.trim().replace(/,/g, '') === qa.value;
                      return (
                        <button
                          key={qa.label}
                          type="button"
                          onClick={() => {
                            setAgencyAmountInput(qa.label);
                            if (agencyGrantFeedback) setAgencyGrantFeedback(null);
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

                {agencyGrantFeedback && (
                  <div
                    className={`rounded-2xl p-3.5 border space-y-1.5 ${
                      agencyGrantFeedback.success
                        ? 'bg-[#064E3B]/80 border-[#34D399] text-emerald-100'
                        : 'bg-rose-950/80 border-rose-400 text-rose-100'
                    }`}
                  >
                    <div className="flex items-start gap-2 font-extrabold text-xs sm:text-sm leading-relaxed">
                      {agencyGrantFeedback.success ? (
                        <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                      )}
                      <span>{agencyGrantFeedback.message}</span>
                    </div>
                    {agencyGrantFeedback.success && agencyGrantFeedback.ownerNewWallet && (
                      <p className="text-[11px] font-mono text-[#FFD700] pr-7">
                        رصيد محفظتك المتبقي: {formatCoinsExact(agencyGrantFeedback.ownerNewWallet)} 🪙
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
                    <span>تأكيد المنح</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGrantAgencyOpen(false)}
                    className="min-h-[52px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-extrabold text-sm cursor-pointer active:scale-95 transition-transform"
                  >
                    {agencyGrantFeedback?.success ? 'إغلاق' : 'إلغاء'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
}
