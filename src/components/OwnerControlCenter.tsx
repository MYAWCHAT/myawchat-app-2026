import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X, Lock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { BanDurationKey, ManagedUserRecord } from '../data/officialPanelData';

const STORAGE_KEY = 'smixe_owner_control_v1';

type ControlRole = 'OWNER' | 'MODERATOR' | 'SUPPORT';
type ModalId =
  | 'm-level'
  | 'm-balance'
  | 'm-packages'
  | 'm-game'
  | 'm-cheat'
  | 'm-shop'
  | 'm-rooms'
  | 'm-ban'
  | 'm-audit'
  | 'm-events'
  | 'm-notif'
  | 'm-ops';

interface LevelRow {
  level: string;
  xp: string;
  reward: string;
  pinned: boolean;
}

interface BalanceTx {
  id: string;
  userId: string;
  kind: 'شحن' | 'خصم' | 'هدية';
  amount: string;
  reason: string;
  time: string;
}

interface RechargePkg {
  id: string;
  name: string;
  price: string;
  coins: string;
  bonus: string;
}

interface GameCmsRow {
  id: string;
  name: string;
  enabled: boolean;
  minBet: string;
  maxBet: string;
  houseEdge: string;
}

interface CheatAlert {
  id: string;
  userId: string;
  reason: string;
  status: 'مشبوه' | 'تم الفحص' | 'محظور';
}

interface ShopCmsItem {
  id: string;
  name: string;
  price: string;
  minLevel: string;
  kind: 'هدية' | 'دخولية' | 'إطار';
}

interface LiveRoomRow {
  id: string;
  name: string;
  listeners: number;
  status: 'نشطة' | 'مكتومة' | 'مغلقة';
}

interface ReportRow {
  id: string;
  target: string;
  reason: string;
  status: 'مفتوح' | 'تمت المعالجة';
}

interface BanEntry {
  id: string;
  type: 'حساب ID' | 'جهاز Device ID' | 'IP';
  value: string;
  duration: string;
  reason: string;
  time: string;
}

interface AuditLogEntry {
  id: string;
  actor: ControlRole;
  action: string;
  target: string;
  time: string;
}

interface DailyTaskItem {
  id: string;
  name: string;
  reward: string;
}

interface OfficialGrantItem {
  id: string;
  name: string;
  targetId: string;
  isOwnerPermanent?: boolean;
}

interface OwnerControlState {
  levels: LevelRow[];
  levelDropPolicy: 'FIXED' | 'DECAY';
  transactions: BalanceTx[];
  packages: RechargePkg[];
  games: GameCmsRow[];
  cheatAlerts: CheatAlert[];
  shopItems: ShopCmsItem[];
  officialGrants: OfficialGrantItem[];
  liveRooms: LiveRoomRow[];
  reports: ReportRow[];
  bans: BanEntry[];
  auditLogs: AuditLogEntry[];
  dailyTasks: DailyTaskItem[];
  groupRechargeTarget: string;
  ops: {
    maintenanceMode: boolean;
    minVersion: string;
    gamesEnabled: boolean;
    rechargeEnabled: boolean;
    giftsEnabled: boolean;
  };
}

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const DEFAULT_STATE: OwnerControlState = {
  levels: [
    { level: 'LV 5', xp: '5000', reward: 'إطار ذهبي', pinned: true },
    { level: 'LV 10', xp: '20000', reward: 'دخولية + 500 كوينز', pinned: true },
    { level: 'LV 20', xp: '80000', reward: 'إطار Official', pinned: false },
  ],
  levelDropPolicy: 'FIXED',
  transactions: [
    { id: 'tx-1', userId: '8812', kind: 'شحن', amount: '+5000', reason: 'باقة ذهبية', time: '2026-05-20 14:15' },
    { id: 'tx-2', userId: '9921', kind: 'هدية', amount: '-200', reason: 'هدية وردة', time: '2026-05-20 14:40' },
  ],
  packages: [
    { id: 'pkg-1', name: 'باقة 1', price: '10$', coins: '1000', bonus: '0%' },
    { id: 'pkg-2', name: 'باقة 2', price: '50$', coins: '5500', bonus: '10%' },
    { id: 'pkg-3', name: 'باقة VIP', price: '100$', coins: '12000', bonus: '20%' },
  ],
  games: [
    { id: 'super-lion', name: '🦁 Super Lion', enabled: true, minBet: '100000', maxBet: '50000000', houseEdge: '5' },
    { id: 'super-777', name: '🎰 Super 777 Slot', enabled: true, minBet: '1000000', maxBet: '20000000', houseEdge: '5' },
  ],
  cheatAlerts: [
    { id: 'ch-1', userId: '7712', reason: 'فوز 12 مرة متتالية', status: 'مشبوه' },
    { id: 'ch-2', userId: '8823', reason: 'تحويلات سريعة', status: 'مشبوه' },
  ],
  shopItems: [
    { id: 'sh-dragon', name: '🐉 دخولية التنين', price: '5000000', minLevel: 'LV 10', kind: 'دخولية' },
  ],
  officialGrants: [
    { id: 'off-owner', name: 'إطار Official', targetId: 'OWNER', isOwnerPermanent: true },
  ],
  liveRooms: [
    { id: 'rm-1', name: 'غرفة المغرب 👑', listeners: 124, status: 'نشطة' },
  ],
  reports: [
    { id: 'rp-1', target: 'ID 9911', reason: 'سب', status: 'مفتوح' },
    { id: 'rp-2', target: 'ID 8820', reason: 'إزعاج', status: 'تمت المعالجة' },
  ],
  bans: [],
  auditLogs: [
    { id: 'au-1', actor: 'OWNER', action: 'منح VIP', target: 'ID 1234', time: '2026-05-20 14:30' },
    { id: 'au-2', actor: 'MODERATOR', action: 'حظر', target: 'ID 9911', time: '2026-05-20 15:00' },
    { id: 'au-3', actor: 'OWNER', action: 'إضافة 5000 كوينز', target: 'ID 8812', time: '2026-05-20 15:20' },
  ],
  dailyTasks: [
    { id: 'tk-1', name: 'ادخل غرفة 30 دقيقة', reward: '200 كوينز' },
  ],
  groupRechargeTarget: '100000 كوينز',
  ops: {
    maintenanceMode: false,
    minVersion: '2.5.0',
    gamesEnabled: true,
    rechargeEnabled: true,
    giftsEnabled: true,
  },
};

function loadInitialState(): OwnerControlState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<OwnerControlState>;
    const legacyIds = new Set(['g-dice', 'g-wheel', 'g-cards']);
    const savedGames = Array.isArray(parsed.games) ? parsed.games : null;
    const isOnlyLegacyGames =
      savedGames !== null &&
      savedGames.length > 0 &&
      savedGames.every((g) => legacyIds.has(g.id));
    const savedShop = Array.isArray(parsed.shopItems)
      ? parsed.shopItems.filter((it) => it.id !== 'sh-1' && !it.name.includes('إطار Official'))
      : null;
    const savedOfficialGrants = Array.isArray(parsed.officialGrants)
      ? parsed.officialGrants
      : null;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      games: !savedGames || isOnlyLegacyGames ? DEFAULT_STATE.games : savedGames,
      shopItems: savedShop ?? DEFAULT_STATE.shopItems,
      officialGrants:
        savedOfficialGrants && savedOfficialGrants.length > 0
          ? savedOfficialGrants
          : DEFAULT_STATE.officialGrants,
      ops: { ...DEFAULT_STATE.ops, ...(parsed.ops ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface OwnerControlCenterProps {
  users: ManagedUserRecord[];
  pendingAgencyOrdersCount: number;
  onOpenExistingTab: (tab: 'agency_wallet' | 'agency_orders') => void;
  onToggleBanUser?: (userId: string, duration?: BanDurationKey) => void;
  onSendOfficialBroadcast?: (input: {
    target: 'official_assistant' | 'notice' | 'family_notice';
    title: string;
    body: string;
  }) => void;
  onShowToast: (msg: string) => void;
}

function GoldToggle({
  on,
  onToggle,
}: {
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
        on ? 'bg-[#FFD700]' : 'bg-[#444]'
      }`}
    >
      <span
        className={`absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white transition-all ${
          on ? 'right-[23px]' : 'right-[3px]'
        }`}
      />
    </button>
  );
}

export function OwnerControlCenter({
  users,
  pendingAgencyOrdersCount,
  onOpenExistingTab,
  onToggleBanUser,
  onSendOfficialBroadcast,
  onShowToast,
}: OwnerControlCenterProps) {
  const [state, setState] = useState<OwnerControlState>(loadInitialState);
  const [currentRole, setCurrentRole] = useState<ControlRole>('OWNER');
  const [openModal, setOpenModal] = useState<ModalId | null>(null);

  // Balance form state
  const [balUserId, setBalUserId] = useState('');
  const [balAmount, setBalAmount] = useState('');
  const [balType, setBalType] = useState<'ADD' | 'SUB'>('ADD');
  const [balReason, setBalReason] = useState('');

  // Shop form state
  const [shopName, setShopName] = useState('');
  const [shopPrice, setShopPrice] = useState('');
  const [shopMinLevel, setShopMinLevel] = useState('الكل');
  const [shopKind, setShopKind] = useState<'هدية' | 'دخولية' | 'إطار'>('هدية');
  const [officialFrameName, setOfficialFrameName] = useState('');
  const [officialTargetId, setOfficialTargetId] = useState('');

  // Ban form state
  const [banType, setBanType] = useState<'حساب ID' | 'جهاز Device ID' | 'IP'>('حساب ID');
  const [banValue, setBanValue] = useState('');
  const [banDuration, setBanDuration] = useState('24 ساعة');
  const [banReason, setBanReason] = useState('');

  // Events form state
  const [taskName, setTaskName] = useState('');
  const [taskReward, setTaskReward] = useState('');

  // Targeted notification form state
  const [notifSegment, setNotifSegment] = useState('الكل');
  const [notifBody, setNotifBody] = useState('');

  // Game CMS add form state
  const [showAddGameForm, setShowAddGameForm] = useState(false);
  const [newGameName, setNewGameName] = useState('');
  const [newGameMinBet, setNewGameMinBet] = useState('100000');
  const [newGameMaxBet, setNewGameMaxBet] = useState('10000000');
  const [newGameEdge, setNewGameEdge] = useState('5');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const appendAudit = (action: string, target: string) => {
    const entry: AuditLogEntry = {
      id: `au-${Date.now()}`,
      actor: currentRole,
      action,
      target,
      time: nowStamp(),
    };
    setState((prev) => ({
      ...prev,
      auditLogs: [entry, ...prev.auditLogs].slice(0, 120),
    }));
  };

  const openM = (id: ModalId) => {
    if (
      currentRole === 'SUPPORT' &&
      ['m-balance', 'm-ban', 'm-ops', 'm-packages'].includes(id)
    ) {
      onShowToast('صلاحية Support: عرض فقط، ما عندكش الحق تعدل هاد القسم');
      return;
    }
    if (
      currentRole === 'MODERATOR' &&
      ['m-balance', 'm-packages', 'm-ops'].includes(id)
    ) {
      onShowToast('صلاحية Moderator: ما عندكش الحق فهاد القسم، غير OWNER');
      return;
    }
    setOpenModal(id);
  };

  const closeM = () => setOpenModal(null);

  const handleChangeRole = (role: ControlRole) => {
    setCurrentRole(role);
    onShowToast(`الصلاحية دابا: ${role}`);
  };

  const handleSaveLevels = () => {
    appendAudit('تحديث إعدادات الليفل', `Level Config (${state.levelDropPolicy === 'FIXED' ? 'ثابت' : 'ينزل'})`);
    onShowToast('تم الحفظ ✅ - تم التسجيل في Audit Logs');
    closeM();
  };

  const handleConfirmBalance = () => {
    const uid = balUserId.trim();
    const amt = balAmount.trim();
    const reason = balReason.trim();
    if (!uid || !amt || !reason) {
      onShowToast('يرجى إدخال ID المستخدم والمبلغ والسبب الإجباري');
      return;
    }
    const signed = `${balType === 'ADD' ? '+' : '-'}${amt.replace(/^[+-]/, '')}`;
    const tx: BalanceTx = {
      id: `tx-${Date.now()}`,
      userId: uid,
      kind: balType === 'ADD' ? 'شحن' : 'خصم',
      amount: signed,
      reason,
      time: nowStamp(),
    };
    setState((prev) => ({
      ...prev,
      transactions: [tx, ...prev.transactions],
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: `${balType === 'ADD' ? 'إضافة' : 'خصم'} ${amt} كوينز (${reason})`,
          target: `ID ${uid}`,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    setBalUserId('');
    setBalAmount('');
    setBalReason('');
    onShowToast('تم تعديل الرصيد ✅ - تم التسجيل في Audit Logs');
    closeM();
  };

  const handleSavePackages = () => {
    appendAudit('تعديل الباقات والبونص', `${state.packages.length} باقات`);
    onShowToast('تم حفظ الباقات ✅ - تم التسجيل في Audit Logs');
    closeM();
  };

  const handleSaveGames = () => {
    appendAudit('تحديث Game CMS', `${state.games.filter((g) => g.enabled).length} ألعاب مفعلة`);
    onShowToast('تم حفظ إعدادات الألعاب ✅ - تم التسجيل في Audit Logs');
    closeM();
  };

  const handleAddGame = () => {
    const name = newGameName.trim();
    if (!name) {
      onShowToast('أدخل اسم اللعبة أولاً');
      return;
    }
    const newRow: GameCmsRow = {
      id: `game-${Date.now()}`,
      name: name.includes(' ') || /\p{Extended_Pictographic}/u.test(name) ? name : `🎮 ${name}`,
      enabled: true,
      minBet: newGameMinBet.trim() || '100000',
      maxBet: newGameMaxBet.trim() || '10000000',
      houseEdge: newGameEdge.replace('%', '').trim() || '5',
    };
    setState((prev) => ({
      ...prev,
      games: [...prev.games, newRow],
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: 'إضافة لعبة في Game CMS',
          target: newRow.name,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    setNewGameName('');
    setNewGameMinBet('100000');
    setNewGameMaxBet('10000000');
    setNewGameEdge('5');
    setShowAddGameForm(false);
    onShowToast(`تمت إضافة "${newRow.name}" ✅`);
  };

  const handleDeleteGame = (gameId: string, gameName: string) => {
    setState((prev) => ({
      ...prev,
      games: prev.games.filter((g) => g.id !== gameId),
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: 'حذف لعبة من Game CMS',
          target: gameName,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    onShowToast(`تم حذف "${gameName}"`);
  };

  const handleCheatAction = (alertId: string, userId: string, action: 'CHECK' | 'BAN') => {
    setState((prev) => ({
      ...prev,
      cheatAlerts: prev.cheatAlerts.map((a) =>
        a.id === alertId ? { ...a, status: action === 'BAN' ? 'محظور' : 'تم الفحص' } : a
      ),
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: action === 'BAN' ? 'حظر بسبب تنبيه غش' : 'فحص تنبيه غش',
          target: `ID ${userId}`,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    if (action === 'BAN' && onToggleBanUser && users.some((u) => u.id === userId)) {
      onToggleBanUser(userId, 'permanent');
    }
    onShowToast(action === 'BAN' ? `تم حظر ID ${userId}` : `تم فحص ID ${userId}`);
  };

  const handleAddShopItem = () => {
    const name = shopName.trim();
    const price = shopPrice.trim();
    if (!name || !price) {
      onShowToast('عمر السمية و السعر');
      return;
    }
    const item: ShopCmsItem = {
      id: `sh-${Date.now()}`,
      name,
      price,
      minLevel: shopMinLevel,
      kind: shopKind,
    };
    setState((prev) => ({
      ...prev,
      shopItems: [item, ...prev.shopItems],
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: `إضافة للمتجر (${shopKind})`,
          target: `${name} - ${price} كوينز`,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    setShopName('');
    setShopPrice('');
    onShowToast('تزادت للمتجر ✅ - تم التسجيل في Audit Logs');
  };

  const handleDeleteShopItem = (itemId: string, itemName: string) => {
    setState((prev) => ({
      ...prev,
      shopItems: prev.shopItems.filter((it) => it.id !== itemId),
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: 'حذف عنصر من المتجر',
          target: itemName,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    onShowToast(`تم حذف "${itemName}" من المتجر`);
  };

  const handleGiveOfficial = () => {
    const name = officialFrameName.trim();
    const targetId = officialTargetId.trim();
    if (!name || !targetId) {
      onShowToast('عمر سميت الإطار و ID الأوفيسيال');
      return;
    }
    const grant: OfficialGrantItem = {
      id: `off-${Date.now()}`,
      name,
      targetId,
    };
    setState((prev) => ({
      ...prev,
      officialGrants: [...prev.officialGrants, grant],
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: 'منح أوفيسيال (ماشي للبيع)',
          target: `${name} → ID: ${targetId}`,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    setOfficialFrameName('');
    setOfficialTargetId('');
    onShowToast('تعطى الإطار للأوفيسيال ✅ - تم التسجيل في Audit Logs');
  };

  const handleRevokeOfficial = (grantId: string, name: string, targetId: string) => {
    setState((prev) => ({
      ...prev,
      officialGrants: prev.officialGrants.filter((g) => g.id !== grantId),
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: 'سحب إطار/دخولية أوفيسيال',
          target: `${name} ← ID: ${targetId}`,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    onShowToast(`تم سحب "${name}" من ID: ${targetId}`);
  };

  const handleRoomAction = (roomId: string, roomName: string, status: LiveRoomRow['status'], label: string) => {
    setState((prev) => ({
      ...prev,
      liveRooms: prev.liveRooms.map((r) => (r.id === roomId ? { ...r, status } : r)),
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: label,
          target: roomName,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    onShowToast(`${label}: ${roomName}`);
  };

  const handleResolveReport = (reportId: string, target: string) => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId ? { ...r, status: 'تمت المعالجة' } : r
      ),
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: 'معالجة بلاغ',
          target,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    onShowToast(`تمت معالجة البلاغ على ${target}`);
  };

  const handleConfirmBan = () => {
    const val = banValue.trim();
    const reason = banReason.trim() || 'مخالفة السياسات';
    if (!val) {
      onShowToast('أدخل قيمة الحظر (ID / Device / IP)');
      return;
    }
    const entry: BanEntry = {
      id: `bn-${Date.now()}`,
      type: banType,
      value: val,
      duration: banDuration,
      reason,
      time: nowStamp(),
    };
    setState((prev) => ({
      ...prev,
      bans: [entry, ...prev.bans],
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: `حظر ${banType} (${banDuration})`,
          target: val,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    if (banType === 'حساب ID' && onToggleBanUser && users.some((u) => u.id === val)) {
      const dur: BanDurationKey =
        banDuration === '1 ساعة'
          ? '1h'
          : banDuration === '24 ساعة'
            ? '1d'
            : banDuration === '7 أيام'
              ? '7d'
              : 'permanent';
      onToggleBanUser(val, dur);
    }
    setBanValue('');
    setBanReason('');
    onShowToast('تم تأكيد الحظر ✅ - تم التسجيل في Audit Logs');
    closeM();
  };

  const handleRemoveBan = (banId: string, target: string) => {
    setState((prev) => ({
      ...prev,
      bans: prev.bans.filter((b) => b.id !== banId),
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: 'فك الحظر',
          target,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    onShowToast(`تم فك الحظر عن ${target}`);
  };

  const handleSaveTask = () => {
    const name = taskName.trim();
    const reward = taskReward.trim();
    if (!name && !state.groupRechargeTarget.trim()) {
      onShowToast('أدخل اسم المهمة اليومية والمكافأة');
      return;
    }
    setState((prev) => ({
      ...prev,
      dailyTasks:
        name && reward
          ? [{ id: `tk-${Date.now()}`, name, reward }, ...prev.dailyTasks]
          : prev.dailyTasks,
      auditLogs: [
        {
          id: `au-${Date.now()}`,
          actor: currentRole,
          action: 'حفظ مهمة وفعالية',
          target: name || `هدف الشحن الجماعي ${prev.groupRechargeTarget}`,
          time: nowStamp(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }));
    setTaskName('');
    setTaskReward('');
    onShowToast('تم حفظ المهمة ✅ - تم التسجيل في Audit Logs');
    closeM();
  };

  const handleSendNotif = () => {
    const body = notifBody.trim();
    if (!body) {
      onShowToast('اكتب نص الإشعار المستهدف أولاً');
      return;
    }
    onSendOfficialBroadcast?.({
      target: 'notice',
      title: `إشعار مستهدف (${notifSegment})`,
      body,
    });
    appendAudit(`إرسال إشعار مستهدف (${notifSegment})`, body.slice(0, 36));
    setNotifBody('');
    onShowToast('تم إرسال الإشعار ✅ - تم التسجيل في Audit Logs');
    closeM();
  };

  const handleSaveOps = () => {
    appendAudit(
      'تحديث إعدادات الطوارئ والصيانة',
      `صيانة: ${state.ops.maintenanceMode ? 'مفعّل' : 'مغلق'} · نسخة: ${state.ops.minVersion}`
    );
    onShowToast('تم حفظ إعدادات الطوارئ ✅ - تم التسجيل في Audit Logs');
    closeM();
  };

  const cardBase =
    'rounded-2xl border p-3.5 text-center cursor-pointer active:scale-[0.97] transition-all flex flex-col items-center justify-center';
  const normalCard = `${cardBase} bg-[#0D2A1D] border-[#2A4A36] hover:border-[#C9A227]/70`;
  const goldCard = `${cardBase} bg-[#1A2B1A] border-[#C9A227] shadow-[0_0_16px_rgba(201,162,39,0.2)]`;

  const inputCls =
    'w-full bg-[#06110D] border border-[#2A4A36] focus:border-[#C9A227] outline-none text-white px-2.5 py-2 rounded-xl text-xs sm:text-sm';
  const labelCls = 'text-[11px] text-[#9DB8A6] block mt-2.5 mb-1 font-bold';
  const primaryBtnCls =
    'w-full bg-gradient-to-l from-[#FFD700] to-[#C9A227] text-black font-black py-3 rounded-xl mt-3.5 cursor-pointer active:scale-[0.98] transition-transform';
  const closeBtnCls =
    'w-full bg-[#2B3330] hover:bg-[#38433E] text-white font-bold py-2.5 rounded-xl mt-2.5 cursor-pointer';

  const modalTitleMap: Record<ModalId, string> = {
    'm-level': '📈 إعدادات الليفل',
    'm-balance': '💳 تعديل الرصيد وسجل المعاملات',
    'm-packages': '🎁 الباقات والبونص',
    'm-game': '🎲 تحكم الألعاب Game CMS',
    'm-cheat': '🛡️ مراقبة الغش',
    'm-shop': '🛍️ المتجر - هدايا / دخوليات / إطارات',
    'm-rooms': '🏠 الغرف الحية والبلاغات',
    'm-ban': '🚫 الحظر المتقدم',
    'm-audit': '📋 سجل التدقيق - غير قابل للتعديل',
    'm-events': '🎯 المهام والفعاليات',
    'm-notif': '📣 إشعارات مستهدفة',
    'm-ops': '⚙️ الصيانة و Force Update',
  };

  return (
    <div dir="rtl" className="space-y-4 text-white text-right">
      {/* Top OWNER ONLY Bar */}
      <div className="flex items-center justify-between gap-3 bg-[#0A1F16] border border-[#C9A227] rounded-2xl p-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-black text-[#FFD700] leading-tight">
            👑 لوحة تحكم OWNER ONLY
          </h2>
          <p className="text-[11px] sm:text-xs text-[#9DB8A6] mt-1">
            مرحباً بك، المملكة المغربية - صلاحية:{' '}
            <b className="text-[#FFD700]">{currentRole}</b>
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <select
            value={currentRole}
            onChange={(e) => handleChangeRole(e.target.value as ControlRole)}
            className="bg-[#122A1E] text-white border border-[#C9A227] px-2.5 py-1.5 rounded-xl text-xs font-bold outline-none cursor-pointer"
          >
            <option value="OWNER">OWNER</option>
            <option value="MODERATOR">Moderator</option>
            <option value="SUPPORT">Support</option>
          </select>
          <span className="inline-flex items-center gap-1 text-[10px] bg-[#C9A227] text-black px-2.5 py-0.5 rounded-full font-black">
            <Lock className="w-2.5 h-2.5" />
            <span>آمن</span>
          </span>
        </div>
      </div>

      {/* Section 1: الاقتصاد والليفل */}
      <section className="space-y-2.5">
        <h3 className="text-sm sm:text-base font-black text-[#FFD700] flex items-center gap-1.5">
          <span>💰</span>
          <span>1. الاقتصاد والليفل</span>
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => openM('m-level')} className={normalCard}>
            <span className="text-2xl">📈</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">إعدادات الليفل Level Config</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              XP لكل مستوى + مكافآت الصعود + تثبيت الليفل
            </small>
          </button>
          <button type="button" onClick={() => openM('m-balance')} className={normalCard}>
            <span className="text-2xl">💳</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">تعديل الرصيد + سجل المعاملات</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              إضافة / خصم كوينز بالسبب + سجل الشحن والهدايا
            </small>
          </button>
          <button type="button" onClick={() => openM('m-packages')} className={normalCard}>
            <span className="text-2xl">🎁</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">الباقات والبونص</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              أسعار الباقات + الكوينز + نسبة البونص
            </small>
          </button>
          <button
            type="button"
            onClick={() => onOpenExistingTab('agency_wallet')}
            className={goldCard}
          >
            <span className="text-2xl">🏦</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-[#FFE999]">محفظة الوكالة</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              كما هي - بدون تغيير
            </small>
          </button>
          <button
            type="button"
            onClick={() => onOpenExistingTab('agency_orders')}
            className={`${goldCard} relative col-span-2 sm:col-span-1`}
          >
            {pendingAgencyOrdersCount > 0 && (
              <span className="absolute top-2 left-2 min-w-[20px] h-5 px-1.5 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">
                {pendingAgencyOrdersCount}
              </span>
            )}
            <span className="text-2xl">💵</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-[#FFE999]">طلبات الوكالة USDT</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              تفعيل وكالة الشحن - كما هي
            </small>
          </button>
        </div>
      </section>

      {/* Section 2: الألعاب */}
      <section className="space-y-2.5">
        <h3 className="text-sm sm:text-base font-black text-[#FFD700] flex items-center gap-1.5">
          <span>🎮</span>
          <span>2. الألعاب</span>
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => openM('m-game')} className={normalCard}>
            <span className="text-2xl">🎲</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">تحكم الألعاب Game CMS</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              تفعيل / إيقاف + الرهان + House Edge
            </small>
          </button>
          <button type="button" onClick={() => openM('m-cheat')} className={normalCard}>
            <span className="text-2xl">🛡️</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">مراقبة الغش</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              فوز متكرر + تحويلات سريعة + حظر
            </small>
          </button>
          <button
            type="button"
            onClick={() => openM('m-shop')}
            className={`${normalCard} col-span-2 sm:col-span-1`}
          >
            <span className="text-2xl">🛍️</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">المتجر - هدايا / دخوليات / إطارات</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              الاسم + السعر + ربط بمستوى
            </small>
          </button>
        </div>
      </section>

      {/* Section 3: الحماية */}
      <section className="space-y-2.5">
        <h3 className="text-sm sm:text-base font-black text-[#FFD700] flex items-center gap-1.5">
          <span>🔐</span>
          <span>3. الحماية</span>
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => openM('m-rooms')} className={normalCard}>
            <span className="text-2xl">🏠</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">الغرف الحية والبلاغات</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              إغلاق غرفة + كتم / طرد + البلاغات
            </small>
          </button>
          <button type="button" onClick={() => openM('m-ban')} className={normalCard}>
            <span className="text-2xl">🚫</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">الحظر المتقدم</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              ID / جهاز / IP - مؤقت / دائم
            </small>
          </button>
          <button
            type="button"
            onClick={() => openM('m-audit')}
            className={`${normalCard} col-span-2 sm:col-span-1`}
          >
            <span className="text-2xl">📋</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">سجل التدقيق Audit Logs</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              من قام + الإجراء + المستهدف + الوقت
            </small>
          </button>
        </div>
      </section>

      {/* Section 4: التفاعل */}
      <section className="space-y-2.5">
        <h3 className="text-sm sm:text-base font-black text-[#FFD700] flex items-center gap-1.5">
          <span>🔔</span>
          <span>4. التفاعل</span>
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => openM('m-events')} className={normalCard}>
            <span className="text-2xl">🎯</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">المهام والفعاليات</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              مهام يومية + شحن جماعي + المتصدرين
            </small>
          </button>
          <button type="button" onClick={() => openM('m-notif')} className={normalCard}>
            <span className="text-2xl">📣</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">إشعارات مستهدفة</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              حسب الليفل أو النشاط - ماشي للجميع
            </small>
          </button>
          <button
            type="button"
            onClick={() => openM('m-ops')}
            className={`${normalCard} col-span-2 sm:col-span-1`}
          >
            <span className="text-2xl">⚙️</span>
            <b className="mt-1.5 mb-0.5 text-xs sm:text-sm text-white">الصيانة و Force Update</b>
            <small className="text-[10px] text-[#9DB8A6] leading-snug">
              وضع الصيانة + أقل نسخة + Feature Flags
            </small>
          </button>
        </div>
      </section>

      {/* Bottom Sheet Modals Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {openModal && (
              <motion.div
                key="owner-ctrl-backdrop"
                dir="rtl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeM}
                className="fixed inset-0 z-[260] bg-black/80 backdrop-blur-xs flex items-end justify-center"
              >
                <motion.div
                  key={openModal}
                  initial={{ y: 80, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 80, opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-t-[24px] bg-[#0A1F16] border-t-2 border-x border-[#C9A227] p-4 sm:p-5 text-white text-right shadow-2xl"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1E3A2A]">
                    <h3 className="text-base font-black text-[#FFD700]">
                      {modalTitleMap[openModal]}
                    </h3>
                    <button
                      type="button"
                      onClick={closeM}
                      aria-label="إغلاق"
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* m-level */}
                  {openModal === 'm-level' && (
                    <div className="mt-3">
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="text-[#FFD700] border-b border-[#1E3A2A]">
                            <th className="py-2 text-right">ليفل</th>
                            <th className="py-2 text-right">XP مطلوب</th>
                            <th className="py-2 text-right">مكافأة</th>
                            <th className="py-2 text-right">تثبيت</th>
                          </tr>
                        </thead>
                        <tbody>
                          {state.levels.map((row, idx) => (
                            <tr key={row.level} className="border-b border-[#1E3A2A]">
                              <td className="py-2 font-black">{row.level}</td>
                              <td className="py-2 pl-2">
                                <input
                                  value={row.xp}
                                  onChange={(e) =>
                                    setState((prev) => ({
                                      ...prev,
                                      levels: prev.levels.map((l, i) =>
                                        i === idx ? { ...l, xp: e.target.value } : l
                                      ),
                                    }))
                                  }
                                  className={`${inputCls} max-w-[90px]`}
                                />
                              </td>
                              <td className="py-2 text-[#D1FAE5]">{row.reward}</td>
                              <td className="py-2">
                                <GoldToggle
                                  on={row.pinned}
                                  onToggle={() =>
                                    setState((prev) => ({
                                      ...prev,
                                      levels: prev.levels.map((l, i) =>
                                        i === idx ? { ...l, pinned: !l.pinned } : l
                                      ),
                                    }))
                                  }
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <label className={labelCls}>هل ينزل الليفل؟</label>
                      <select
                        value={state.levelDropPolicy}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            levelDropPolicy: e.target.value as 'FIXED' | 'DECAY',
                          }))
                        }
                        className={inputCls}
                      >
                        <option value="FIXED">لا - يبقى ثابت</option>
                        <option value="DECAY">نعم - ينزل إلا ما تفاعلش</option>
                      </select>

                      <button type="button" onClick={handleSaveLevels} className={primaryBtnCls}>
                        حفظ Level Config
                      </button>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-balance */}
                  {openModal === 'm-balance' && (
                    <div className="mt-2">
                      <label className={labelCls}>ID المستخدم</label>
                      <input
                        value={balUserId}
                        onChange={(e) => setBalUserId(e.target.value)}
                        placeholder="مثال: 123456"
                        className={inputCls}
                      />
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className={labelCls}>المبلغ</label>
                          <input
                            value={balAmount}
                            onChange={(e) => setBalAmount(e.target.value)}
                            placeholder="1000"
                            className={inputCls}
                          />
                        </div>
                        <div className="flex-1">
                          <label className={labelCls}>النوع</label>
                          <select
                            value={balType}
                            onChange={(e) => setBalType(e.target.value as 'ADD' | 'SUB')}
                            className={inputCls}
                          >
                            <option value="ADD">إضافة +</option>
                            <option value="SUB">خصم -</option>
                          </select>
                        </div>
                      </div>
                      <label className={labelCls}>السبب * إجباري</label>
                      <input
                        value={balReason}
                        onChange={(e) => setBalReason(e.target.value)}
                        placeholder="مثال: تعويض شحن / خطأ تقني"
                        className={inputCls}
                      />
                      <button type="button" onClick={handleConfirmBalance} className={primaryBtnCls}>
                        تأكيد التعديل
                      </button>

                      <h4 className="text-sm font-black text-[#FFD700] mt-5 mb-2">سجل المعاملات</h4>
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="text-[#FFD700] border-b border-[#1E3A2A]">
                            <th className="py-2 text-right">ID</th>
                            <th className="py-2 text-right">النوع</th>
                            <th className="py-2 text-right">المبلغ</th>
                            <th className="py-2 text-right">السبب</th>
                          </tr>
                        </thead>
                        <tbody>
                          {state.transactions.map((tx) => (
                            <tr key={tx.id} className="border-b border-[#1E3A2A]">
                              <td className="py-2 font-mono">{tx.userId}</td>
                              <td className="py-2">{tx.kind}</td>
                              <td
                                className={`py-2 font-black ${
                                  tx.amount.startsWith('+') ? 'text-[#2ECC71]' : 'text-rose-400'
                                }`}
                              >
                                {tx.amount}
                              </td>
                              <td className="py-2 text-[#9DB8A6]">{tx.reason}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-packages */}
                  {openModal === 'm-packages' && (
                    <div className="mt-3">
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="text-[#FFD700] border-b border-[#1E3A2A]">
                            <th className="py-2 text-right">الباقة</th>
                            <th className="py-2 text-right">السعر</th>
                            <th className="py-2 text-right">كوينز</th>
                            <th className="py-2 text-right">بونص %</th>
                          </tr>
                        </thead>
                        <tbody>
                          {state.packages.map((pkg, idx) => (
                            <tr key={pkg.id} className="border-b border-[#1E3A2A]">
                              <td className="py-2 font-bold whitespace-nowrap">{pkg.name}</td>
                              <td className="py-2 pl-1">
                                <input
                                  value={pkg.price}
                                  onChange={(e) =>
                                    setState((prev) => ({
                                      ...prev,
                                      packages: prev.packages.map((p, i) =>
                                        i === idx ? { ...p, price: e.target.value } : p
                                      ),
                                    }))
                                  }
                                  className={inputCls}
                                />
                              </td>
                              <td className="py-2 pl-1">
                                <input
                                  value={pkg.coins}
                                  onChange={(e) =>
                                    setState((prev) => ({
                                      ...prev,
                                      packages: prev.packages.map((p, i) =>
                                        i === idx ? { ...p, coins: e.target.value } : p
                                      ),
                                    }))
                                  }
                                  className={inputCls}
                                />
                              </td>
                              <td className="py-2">
                                <input
                                  value={pkg.bonus}
                                  onChange={(e) =>
                                    setState((prev) => ({
                                      ...prev,
                                      packages: prev.packages.map((p, i) =>
                                        i === idx ? { ...p, bonus: e.target.value } : p
                                      ),
                                    }))
                                  }
                                  className={inputCls}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <button type="button" onClick={handleSavePackages} className={primaryBtnCls}>
                        حفظ الباقات
                      </button>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-game */}
                  {openModal === 'm-game' && (
                    <div className="mt-3 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#9DB8A6]">
                          إجمالي الألعاب: <b className="text-[#FFD700]">{state.games.length}</b>
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAddGameForm((v) => !v)}
                          className="bg-[#FFD700] hover:bg-[#FDE047] text-black text-xs font-black px-3.5 py-2 rounded-xl cursor-pointer active:scale-95 transition-transform"
                        >
                          {showAddGameForm ? 'إلغاء' : '+ إضافة لعبة'}
                        </button>
                      </div>

                      {showAddGameForm && (
                        <div className="rounded-2xl bg-[#06110D] border border-[#C9A227]/70 p-3 space-y-2.5">
                          <div>
                            <label className="text-[11px] text-[#FFD700] font-bold block mb-1">
                              اسم اللعبة
                            </label>
                            <input
                              value={newGameName}
                              onChange={(e) => setNewGameName(e.target.value)}
                              placeholder="مثال: 🎲 Lucky Dice"
                              className={inputCls}
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="text-[10px] text-[#9DB8A6] font-bold block mb-1">
                                أدنى رهان
                              </label>
                              <input
                                type="number"
                                value={newGameMinBet}
                                onChange={(e) => setNewGameMinBet(e.target.value)}
                                className={`${inputCls} text-center`}
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-[#9DB8A6] font-bold block mb-1">
                                أقصى رهان
                              </label>
                              <input
                                type="number"
                                value={newGameMaxBet}
                                onChange={(e) => setNewGameMaxBet(e.target.value)}
                                className={`${inputCls} text-center`}
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-[#9DB8A6] font-bold block mb-1">
                                House Edge %
                              </label>
                              <input
                                type="number"
                                value={newGameEdge}
                                onChange={(e) => setNewGameEdge(e.target.value)}
                                className={`${inputCls} text-center`}
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleAddGame}
                            className="w-full bg-[#2ECC71] hover:bg-emerald-400 text-black text-xs font-black py-2.5 rounded-xl cursor-pointer"
                          >
                            تأكيد إضافة اللعبة
                          </button>
                        </div>
                      )}

                      {state.games.length === 0 ? (
                        <div className="rounded-2xl bg-[#06110D] border border-[#2A4A36] p-5 text-center text-xs text-[#9DB8A6]">
                          لا توجد ألعاب حالياً — اضغط «+ إضافة لعبة» لإضافة لعبة جديدة.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {state.games.map((g, idx) => (
                            <div
                              key={g.id}
                              className={`rounded-2xl bg-[#06110D] border p-3 space-y-2.5 transition-colors ${
                                g.enabled ? 'border-[#C9A227]/60' : 'border-[#2A4A36] opacity-75'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-black text-white truncate">
                                  {g.name}
                                </span>
                                <div className="flex items-center gap-2 shrink-0">
                                  <GoldToggle
                                    on={g.enabled}
                                    onToggle={() =>
                                      setState((prev) => ({
                                        ...prev,
                                        games: prev.games.map((row, i) =>
                                          i === idx ? { ...row, enabled: !row.enabled } : row
                                        ),
                                      }))
                                    }
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteGame(g.id, g.name)}
                                    className="bg-[#FF4444] hover:bg-red-500 text-white text-[11px] font-black px-2.5 py-1 rounded-lg cursor-pointer"
                                  >
                                    حذف
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <label className="text-[10px] text-[#9DB8A6] font-bold block mb-1 text-center">
                                    أدنى رهان
                                  </label>
                                  <input
                                    type="number"
                                    value={g.minBet}
                                    onChange={(e) =>
                                      setState((prev) => ({
                                        ...prev,
                                        games: prev.games.map((row, i) =>
                                          i === idx ? { ...row, minBet: e.target.value } : row
                                        ),
                                      }))
                                    }
                                    className={`${inputCls} text-center font-mono px-1.5`}
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] text-[#9DB8A6] font-bold block mb-1 text-center">
                                    أقصى رهان
                                  </label>
                                  <input
                                    type="number"
                                    value={g.maxBet}
                                    onChange={(e) =>
                                      setState((prev) => ({
                                        ...prev,
                                        games: prev.games.map((row, i) =>
                                          i === idx ? { ...row, maxBet: e.target.value } : row
                                        ),
                                      }))
                                    }
                                    className={`${inputCls} text-center font-mono px-1.5`}
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] text-[#9DB8A6] font-bold block mb-1 text-center">
                                    House Edge %
                                  </label>
                                  <input
                                    type="number"
                                    value={g.houseEdge.replace('%', '')}
                                    onChange={(e) =>
                                      setState((prev) => ({
                                        ...prev,
                                        games: prev.games.map((row, i) =>
                                          i === idx ? { ...row, houseEdge: e.target.value } : row
                                        ),
                                      }))
                                    }
                                    className={`${inputCls} text-center font-mono px-1.5`}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <button type="button" onClick={handleSaveGames} className={primaryBtnCls}>
                        حفظ الألعاب
                      </button>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-cheat */}
                  {openModal === 'm-cheat' && (
                    <div className="mt-3">
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="text-[#FFD700] border-b border-[#1E3A2A]">
                            <th className="py-2 text-right">ID</th>
                            <th className="py-2 text-right">التنبيه</th>
                            <th className="py-2 text-right">الحالة</th>
                            <th className="py-2 text-right">إجراء</th>
                          </tr>
                        </thead>
                        <tbody>
                          {state.cheatAlerts.map((al) => (
                            <tr key={al.id} className="border-b border-[#1E3A2A]">
                              <td className="py-2 font-mono">{al.userId}</td>
                              <td className="py-2">{al.reason}</td>
                              <td className="py-2">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    al.status === 'مشبوه'
                                      ? 'bg-[#FF4444] text-white'
                                      : al.status === 'محظور'
                                        ? 'bg-rose-900 text-rose-200'
                                        : 'bg-[#2ECC71] text-black'
                                  }`}
                                >
                                  {al.status}
                                </span>
                              </td>
                              <td className="py-2 flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleCheatAction(al.id, al.userId, 'CHECK')}
                                  className="px-2 py-1 rounded-lg bg-[#1A3A28] border border-[#C9A227]/60 text-[10px] font-bold cursor-pointer"
                                >
                                  فحص
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCheatAction(al.id, al.userId, 'BAN')}
                                  className="px-2 py-1 rounded-lg bg-[#FF4444] text-white text-[10px] font-bold cursor-pointer"
                                >
                                  حظر
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-shop */}
                  {openModal === 'm-shop' && (
                    <div className="mt-3 space-y-5">
                      {/* 1. المتجر - للبيع بالكوينزات */}
                      <section className="rounded-2xl bg-[#06110D] border border-[#2A4A36] p-3.5 space-y-3">
                        <h4 className="text-sm font-black text-[#FFD700]">
                          🛍️ المتجر - للبيع بالكوينزات
                        </h4>

                        <div className="space-y-2">
                          <input
                            value={shopName}
                            onChange={(e) => setShopName(e.target.value)}
                            placeholder="اسم الهدية / الدخولية / الإطار"
                            className={inputCls}
                          />
                          <div className="grid grid-cols-3 gap-2">
                            <input
                              type="number"
                              value={shopPrice}
                              onChange={(e) => setShopPrice(e.target.value)}
                              placeholder="السعر بالكوينز"
                              className={inputCls}
                            />
                            <select
                              value={shopKind}
                              onChange={(e) =>
                                setShopKind(e.target.value as 'هدية' | 'دخولية' | 'إطار')
                              }
                              className={inputCls}
                            >
                              <option value="هدية">هدية 🎁</option>
                              <option value="دخولية">دخولية 🚪</option>
                              <option value="إطار">إطار 🖼️</option>
                            </select>
                            <select
                              value={shopMinLevel}
                              onChange={(e) => setShopMinLevel(e.target.value)}
                              className={inputCls}
                            >
                              <option value="الكل">الكل</option>
                              <option value="LV 10">LV 10</option>
                              <option value="LV 20">LV 20</option>
                            </select>
                          </div>
                          <button
                            type="button"
                            onClick={handleAddShopItem}
                            className="w-full bg-[#FFD700] hover:bg-[#FDE047] text-black font-black py-2.5 rounded-xl text-xs sm:text-sm cursor-pointer active:scale-[0.98] transition-transform"
                          >
                            + إضافة للمتجر
                          </button>
                        </div>

                        <div className="space-y-2">
                          {state.shopItems.length === 0 ? (
                            <p className="text-xs text-[#9DB8A6] text-center py-2">
                              لا توجد عناصر للبيع حالياً
                            </p>
                          ) : (
                            state.shopItems.map((it) => {
                              const numPrice = Number(it.price.replace(/,/g, ''));
                              const priceLabel = Number.isFinite(numPrice) && numPrice > 0
                                ? numPrice.toLocaleString('en-US')
                                : it.price;
                              return (
                                <div
                                  key={it.id}
                                  className="flex items-center justify-between gap-2 bg-[#1A1A1A] border border-white/10 rounded-xl px-3 py-2.5 text-xs"
                                >
                                  <span className="text-white font-bold leading-relaxed">
                                    {it.name} -{' '}
                                    <span className="text-[#FFD700] font-mono">{priceLabel}</span> كوينز -{' '}
                                    <span className="text-[#9DB8A6]">{it.minLevel}</span> -{' '}
                                    <span className="text-emerald-300">{it.kind}</span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteShopItem(it.id, it.name)}
                                    className="bg-[#FF4444] hover:bg-red-500 text-white text-[11px] font-black px-2.5 py-1 rounded-lg shrink-0 cursor-pointer"
                                  >
                                    حذف
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </section>

                      {/* 2. إطارات ودخوليات الأوفيسيال - ماشي للبيع */}
                      <section className="rounded-2xl bg-[#06110D] border border-[#C9A227]/70 p-3.5 space-y-3">
                        <div>
                          <h4 className="text-sm font-black text-[#FFD700]">
                            👑 إطارات و دخوليات الأوفيسيال - ماشي للبيع
                          </h4>
                          <p className="text-[11px] text-[#9DB8A6] mt-1">
                            هادو غير كتعطيهم نتا بيدك لـ ID ديال الأوفيسيال، ما كيتباعوش
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              value={officialFrameName}
                              onChange={(e) => setOfficialFrameName(e.target.value)}
                              placeholder="اسم الإطار - مثلا: إطار Official"
                              className={inputCls}
                            />
                            <input
                              value={officialTargetId}
                              onChange={(e) => setOfficialTargetId(e.target.value)}
                              placeholder="ID ديال الأوفيسيال"
                              className={inputCls}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleGiveOfficial}
                            className="w-full bg-[#FFD700] hover:bg-[#FDE047] text-black font-black py-2.5 rounded-xl text-xs sm:text-sm cursor-pointer active:scale-[0.98] transition-transform"
                          >
                            + إعطاء أوفيسيال
                          </button>
                        </div>

                        <div className="space-y-2">
                          {state.officialGrants.map((g) => (
                            <div
                              key={g.id}
                              className="flex items-center justify-between gap-2 bg-[#1A1A1A] border border-[#C9A227]/40 rounded-xl px-3 py-2.5 text-xs"
                            >
                              <span className="text-white font-bold leading-relaxed">
                                👑 {g.name} - معطي لـ ID:{' '}
                                <span className="font-mono text-[#FFD700]">{g.targetId}</span>
                              </span>
                              {g.isOwnerPermanent ? (
                                <span className="text-[#FFD700] font-black text-[11px] shrink-0">
                                  أنت المالك
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRevokeOfficial(g.id, g.name, g.targetId)}
                                  className="bg-[#FF4444] hover:bg-red-500 text-white text-[11px] font-black px-2.5 py-1 rounded-lg shrink-0 cursor-pointer"
                                >
                                  حيد
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>

                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-rooms */}
                  {openModal === 'm-rooms' && (
                    <div className="mt-3">
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="text-[#FFD700] border-b border-[#1E3A2A]">
                            <th className="py-2 text-right">الغرفة</th>
                            <th className="py-2 text-right">مستمعين</th>
                            <th className="py-2 text-right">إجراء</th>
                          </tr>
                        </thead>
                        <tbody>
                          {state.liveRooms.map((r) => (
                            <tr key={r.id} className="border-b border-[#1E3A2A]">
                              <td className="py-2 font-bold">
                                {r.name}
                                <span className="block text-[10px] text-[#9DB8A6]">{r.status}</span>
                              </td>
                              <td className="py-2">{r.listeners}</td>
                              <td className="py-2 flex flex-wrap gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleRoomAction(r.id, r.name, 'مكتومة', 'كتم غرفة')}
                                  className="px-2 py-1 rounded-lg bg-[#1A3A28] border border-[#C9A227]/60 text-[10px] font-bold cursor-pointer"
                                >
                                  كتم
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRoomAction(r.id, r.name, 'نشطة', 'طرد مخالف')}
                                  className="px-2 py-1 rounded-lg bg-amber-600 text-black text-[10px] font-bold cursor-pointer"
                                >
                                  طرد
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRoomAction(r.id, r.name, 'مغلقة', 'إغلاق غرفة')}
                                  className="px-2 py-1 rounded-lg bg-[#FF4444] text-white text-[10px] font-bold cursor-pointer"
                                >
                                  إغلاق
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <h4 className="text-sm font-black text-[#FFD700] mt-4 mb-2">البلاغات</h4>
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="text-[#FFD700] border-b border-[#1E3A2A]">
                            <th className="py-2 text-right">المبلغ عنه</th>
                            <th className="py-2 text-right">السبب</th>
                            <th className="py-2 text-right">الحالة</th>
                          </tr>
                        </thead>
                        <tbody>
                          {state.reports.map((rp) => (
                            <tr key={rp.id} className="border-b border-[#1E3A2A]">
                              <td className="py-2 font-mono">{rp.target}</td>
                              <td className="py-2">{rp.reason}</td>
                              <td className="py-2">
                                {rp.status === 'مفتوح' ? (
                                  <button
                                    type="button"
                                    onClick={() => handleResolveReport(rp.id, rp.target)}
                                    className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFD700] text-black cursor-pointer"
                                  >
                                    مفتوح · إنهاء
                                  </button>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2ECC71] text-black">
                                    تمت المعالجة
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-ban */}
                  {openModal === 'm-ban' && (
                    <div className="mt-2">
                      <label className={labelCls}>نوع الحظر</label>
                      <select
                        value={banType}
                        onChange={(e) =>
                          setBanType(e.target.value as 'حساب ID' | 'جهاز Device ID' | 'IP')
                        }
                        className={inputCls}
                      >
                        <option value="حساب ID">حساب ID</option>
                        <option value="جهاز Device ID">جهاز Device ID</option>
                        <option value="IP">IP</option>
                      </select>
                      <label className={labelCls}>القيمة (ID / Device / IP)</label>
                      <input
                        value={banValue}
                        onChange={(e) => setBanValue(e.target.value)}
                        placeholder="اكتب القيمة هنا"
                        className={inputCls}
                      />
                      <label className={labelCls}>المدة</label>
                      <select
                        value={banDuration}
                        onChange={(e) => setBanDuration(e.target.value)}
                        className={inputCls}
                      >
                        <option value="1 ساعة">1 ساعة</option>
                        <option value="24 ساعة">24 ساعة</option>
                        <option value="7 أيام">7 أيام</option>
                        <option value="دائم">دائم</option>
                      </select>
                      <label className={labelCls}>السبب</label>
                      <input
                        value={banReason}
                        onChange={(e) => setBanReason(e.target.value)}
                        placeholder="السبب"
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={handleConfirmBan}
                        className="w-full bg-[#FF4444] hover:bg-red-500 text-white font-black py-3 rounded-xl mt-3.5 cursor-pointer"
                      >
                        تأكيد الحظر
                      </button>

                      {state.bans.length > 0 && (
                        <div className="mt-4 space-y-1.5">
                          <h4 className="text-xs font-black text-[#FFD700]">الحظر النشط</h4>
                          {state.bans.map((b) => (
                            <div
                              key={b.id}
                              className="flex items-center justify-between gap-2 bg-[#06110D] border border-rose-500/40 rounded-xl px-3 py-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-bold truncate">
                                  {b.type}: <span className="font-mono text-rose-300">{b.value}</span>
                                </p>
                                <p className="text-[10px] text-[#9DB8A6]">
                                  {b.duration} · {b.reason}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveBan(b.id, b.value)}
                                className="px-2.5 py-1 rounded-lg bg-[#2ECC71] text-black text-[10px] font-black shrink-0 cursor-pointer"
                              >
                                فك الحظر
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-audit */}
                  {openModal === 'm-audit' && (
                    <div className="mt-3">
                      <table className="w-full border-collapse text-[11px]">
                        <thead>
                          <tr className="text-[#FFD700] border-b border-[#1E3A2A]">
                            <th className="py-2 text-right">من قام</th>
                            <th className="py-2 text-right">الإجراء</th>
                            <th className="py-2 text-right">المستهدف</th>
                            <th className="py-2 text-right">الوقت</th>
                          </tr>
                        </thead>
                        <tbody>
                          {state.auditLogs.map((log) => (
                            <tr key={log.id} className="border-b border-[#1E3A2A]">
                              <td className="py-2 font-black text-[#FFD700]">{log.actor}</td>
                              <td className="py-2">{log.action}</td>
                              <td className="py-2 text-[#D1FAE5]">{log.target}</td>
                              <td className="py-2 font-mono text-[10px] text-[#9DB8A6] whitespace-nowrap">
                                {log.time}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-events */}
                  {openModal === 'm-events' && (
                    <div className="mt-2">
                      <label className={labelCls}>اسم المهمة اليومية</label>
                      <input
                        value={taskName}
                        onChange={(e) => setTaskName(e.target.value)}
                        placeholder="مثال: ادخل غرفة 30 دقيقة"
                        className={inputCls}
                      />
                      <label className={labelCls}>المكافأة</label>
                      <input
                        value={taskReward}
                        onChange={(e) => setTaskReward(e.target.value)}
                        placeholder="200 كوينز"
                        className={inputCls}
                      />
                      <label className={labelCls}>شحن جماعي - الهدف</label>
                      <input
                        value={state.groupRechargeTarget}
                        onChange={(e) =>
                          setState((prev) => ({ ...prev, groupRechargeTarget: e.target.value }))
                        }
                        className={inputCls}
                      />
                      <button type="button" onClick={handleSaveTask} className={primaryBtnCls}>
                        حفظ المهمة
                      </button>

                      {state.dailyTasks.length > 0 && (
                        <div className="mt-3 space-y-1.5">
                          <h4 className="text-xs font-black text-[#FFD700]">المهام الحالية</h4>
                          {state.dailyTasks.map((t) => (
                            <div
                              key={t.id}
                              className="flex items-center justify-between bg-[#06110D] border border-[#2A4A36] rounded-xl px-3 py-2 text-xs"
                            >
                              <span>{t.name}</span>
                              <span className="text-[#FFD700] font-bold">{t.reward}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <h4 className="text-sm font-black text-[#FFD700] mt-4 mb-2">المتصدرين</h4>
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="text-[#FFD700] border-b border-[#1E3A2A]">
                            <th className="py-2 text-right">المركز</th>
                            <th className="py-2 text-right">ID</th>
                            <th className="py-2 text-right">النقاط</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-[#1E3A2A]">
                            <td className="py-2 font-black text-[#FFD700]">1</td>
                            <td className="py-2">المملكة المغربية</td>
                            <td className="py-2 font-mono">12500</td>
                          </tr>
                          <tr className="border-b border-[#1E3A2A]">
                            <td className="py-2 font-black">2</td>
                            <td className="py-2 font-mono">ID 8821</td>
                            <td className="py-2 font-mono">9800</td>
                          </tr>
                        </tbody>
                      </table>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-notif */}
                  {openModal === 'm-notif' && (
                    <div className="mt-2">
                      <label className={labelCls}>المستهدف</label>
                      <select
                        value={notifSegment}
                        onChange={(e) => setNotifSegment(e.target.value)}
                        className={inputCls}
                      >
                        <option value="الكل">الكل</option>
                        <option value="LV 10+ فقط">LV 10+ فقط</option>
                        <option value="LV 20+ فقط">LV 20+ فقط</option>
                        <option value="النشيطين آخر 7 أيام">النشيطين آخر 7 أيام</option>
                        <option value="الغير نشيطين">الغير نشيطين</option>
                      </select>
                      <label className={labelCls}>نص الإشعار</label>
                      <textarea
                        rows={4}
                        value={notifBody}
                        onChange={(e) => setNotifBody(e.target.value)}
                        placeholder="كتب الإشعار هنا..."
                        className={inputCls}
                      />
                      <button type="button" onClick={handleSendNotif} className={primaryBtnCls}>
                        إرسال الإشعار
                      </button>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}

                  {/* m-ops */}
                  {openModal === 'm-ops' && (
                    <div className="mt-3 space-y-3">
                      <div className="flex items-center justify-between gap-2 bg-[#06110D] border border-[#2A4A36] rounded-xl px-3 py-2.5">
                        <span className="text-xs font-bold flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          وضع الصيانة
                        </span>
                        <GoldToggle
                          on={state.ops.maintenanceMode}
                          onToggle={() =>
                            setState((prev) => ({
                              ...prev,
                              ops: { ...prev.ops, maintenanceMode: !prev.ops.maintenanceMode },
                            }))
                          }
                        />
                      </div>

                      <div>
                        <label className={labelCls}>أقل نسخة مسموح بها (Force Update)</label>
                        <input
                          value={state.ops.minVersion}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              ops: { ...prev.ops, minVersion: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 bg-[#06110D] border border-[#2A4A36] rounded-xl px-3 py-2.5">
                        <span className="text-xs font-bold">تفعيل الألعاب</span>
                        <GoldToggle
                          on={state.ops.gamesEnabled}
                          onToggle={() =>
                            setState((prev) => ({
                              ...prev,
                              ops: { ...prev.ops, gamesEnabled: !prev.ops.gamesEnabled },
                            }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 bg-[#06110D] border border-[#2A4A36] rounded-xl px-3 py-2.5">
                        <span className="text-xs font-bold">تفعيل الشحن</span>
                        <GoldToggle
                          on={state.ops.rechargeEnabled}
                          onToggle={() =>
                            setState((prev) => ({
                              ...prev,
                              ops: { ...prev.ops, rechargeEnabled: !prev.ops.rechargeEnabled },
                            }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 bg-[#06110D] border border-[#2A4A36] rounded-xl px-3 py-2.5">
                        <span className="text-xs font-bold">تفعيل الهدايا</span>
                        <GoldToggle
                          on={state.ops.giftsEnabled}
                          onToggle={() =>
                            setState((prev) => ({
                              ...prev,
                              ops: { ...prev.ops, giftsEnabled: !prev.ops.giftsEnabled },
                            }))
                          }
                        />
                      </div>

                      <button type="button" onClick={handleSaveOps} className={primaryBtnCls}>
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>حفظ إعدادات الطوارئ</span>
                        </span>
                      </button>
                      <button type="button" onClick={closeM} className={closeBtnCls}>
                        إغلاق
                      </button>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
