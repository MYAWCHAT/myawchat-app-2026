import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, Crown, HelpCircle, Trophy, X } from 'lucide-react';
import {
  MonthlyRechargeReward,
  UserRechargeRewardLedger,
  WeeklyRechargeReward,
  formatShortCoins,
} from '../data/vipRewardsData';

interface RechargeRewardModalProps {
  open: boolean;
  onClose: () => void;
  ledger: UserRechargeRewardLedger;
  userAvatar?: string;
  userName?: string;
  onClaimWeekly?: (reward: WeeklyRechargeReward) => { ok: boolean; message: string };
  onClaimMonthly?: (reward: MonthlyRechargeReward) => { ok: boolean; message: string };
  onRechargeNow: () => void;
  onShowToast: (message: string) => void;
}

interface RewardItemTile {
  label: string;
  kind: 'coins' | 'custom_id' | 'frame' | 'theme' | 'vehicle' | 'custom_frame';
  img: string;
}

interface EventMonthlyTier {
  id: string;
  needLabel: string;
  needCoins: number;
  items: RewardItemTile[];
}

const IMG_COINS = '/assets/aistudio/IMG-20261221-WA0010_916ee5b9.jpg';
const IMG_HERO_BG = '/src/assets/images/money_rain_treasure_hero_1797277397549.jpg';
const IMG_CHEST_HERO = '/src/assets/images/bd_treasure_chest_hero_1797344015233.jpg';
const IMG_CHEST_ALT = '/src/assets/images/invite_treasure_chest_1797449785405.jpg';
const IMG_THEME = '/src/assets/images/palace_room_bg_1796559229360.jpg';
const IMG_FRAME_GOLD = '/assets/frames/frame_golden_lion.png';
const IMG_FRAME_BLUE = '/assets/frames/frame_archangel_sapphire.png';
const IMG_FRAME_RED = '/assets/frames/frame_crimson_ruby.png';
const IMG_FRAME_PURPLE = '/assets/frames/frame_amethyst_wing.png';
const IMG_VEHICLE_DRAGON = '/src/assets/images/backpack_dragon_car_1796642660005.jpg';
const IMG_VEHICLE_LAMBO = '/src/assets/images/backpack_gold_lambo_1796642657648.jpg';
const IMG_VEHICLE_SHIP = '/src/assets/images/backpack_cyber_spaceship_1796642658479.jpg';

const DAILY_JACKPOT_CHESTS = [
  {
    id: 'chest1',
    targetLabel: '500M',
    targetCoins: 500_000_000,
    color: 'from-[#7E22CE] via-[#A855F7] to-[#581C87]',
    border: 'border-purple-400/80',
    glow: 'rgba(168,85,247,0.55)',
    drops: ['Frame * 1 days', 'OR Coins * 150M', 'OR Coins * 56M'],
  },
  {
    id: 'chest2',
    targetLabel: '2.5B',
    targetCoins: 2_500_000_000,
    color: 'from-[#991B1B] via-[#DC2626] to-[#7F1D1D]',
    border: 'border-rose-400/80',
    glow: 'rgba(239,68,68,0.55)',
    drops: ['Frame * 1 days', 'OR Coins * 150M', 'OR Coins * 375M'],
  },
  {
    id: 'chest3',
    targetLabel: '5B',
    targetCoins: 5_000_000_000,
    color: 'from-[#1E1B4B] via-[#312E81] to-[#0F172A]',
    border: 'border-[#FDE047]/90',
    glow: 'rgba(250,204,21,0.6)',
    drops: ['Vehicle * 1 days', 'OR Frame * 1 days', 'OR Coins * 562M', 'OR Coins * 937M'],
  },
];

// Exact 11 Monthly Benefit Tiers from user specification (NO Badge items)
const MONTHLY_EVENT_TIERS: EventMonthlyTier[] = [
  {
    id: '5B',
    needLabel: '5B',
    needCoins: 5_000_000_000,
    items: [{ label: 'Coins * 281M', kind: 'coins', img: IMG_COINS }],
  },
  {
    id: '10B',
    needLabel: '10B',
    needCoins: 10_000_000_000,
    items: [{ label: 'Coins * 750M', kind: 'coins', img: IMG_COINS }],
  },
  {
    id: '33B',
    needLabel: '33B',
    needCoins: 33_000_000_000,
    items: [
      { label: 'Coins * 1.875B', kind: 'coins', img: IMG_COINS },
      { label: 'Frame * 15 days', kind: 'frame', img: IMG_FRAME_BLUE },
      { label: 'Theme * 15 days', kind: 'theme', img: IMG_THEME },
    ],
  },
  {
    id: '65B',
    needLabel: '65B',
    needCoins: 65_000_000_000,
    items: [
      { label: 'Coins * 4.68B', kind: 'coins', img: IMG_COINS },
      { label: 'Frame * 15 days', kind: 'frame', img: IMG_FRAME_GOLD },
      { label: 'Theme * 15 days', kind: 'theme', img: IMG_THEME },
    ],
  },
  {
    id: '94B',
    needLabel: '94B',
    needCoins: 94_000_000_000,
    items: [
      { label: 'Coins * 5B', kind: 'coins', img: IMG_COINS },
      { label: 'Frame * 15 days', kind: 'frame', img: IMG_FRAME_PURPLE },
      { label: 'Theme * 15 days', kind: 'theme', img: IMG_THEME },
      { label: 'Vehicle * 15 days', kind: 'vehicle', img: IMG_VEHICLE_LAMBO },
    ],
  },
  {
    id: '158B',
    needLabel: '158B',
    needCoins: 158_000_000_000,
    items: [
      { label: 'Coins * 9.37B', kind: 'coins', img: IMG_COINS },
      { label: 'Custom_ID * 30 days', kind: 'custom_id', img: '' },
      { label: 'Frame * 15 days', kind: 'frame', img: IMG_FRAME_GOLD },
      { label: 'Theme * 15 days', kind: 'theme', img: IMG_THEME },
      { label: 'Vehicle * 15 days', kind: 'vehicle', img: IMG_VEHICLE_LAMBO },
    ],
  },
  {
    id: '250B',
    needLabel: '250B',
    needCoins: 250_000_000_000,
    items: [
      { label: 'Coins * 14.06B', kind: 'coins', img: IMG_COINS },
      { label: 'Custom_ID * 30 days', kind: 'custom_id', img: '' },
      { label: 'Frame * 15 days', kind: 'frame', img: IMG_FRAME_BLUE },
      { label: 'Theme * 15 days', kind: 'theme', img: IMG_THEME },
      { label: 'Vehicle * 15 days', kind: 'vehicle', img: IMG_VEHICLE_SHIP },
    ],
  },
  {
    id: '500B',
    needLabel: '500B',
    needCoins: 500_000_000_000,
    items: [
      { label: 'Coins * 28.12B', kind: 'coins', img: IMG_COINS },
      { label: 'Custom_ID * 30 days', kind: 'custom_id', img: '' },
      { label: 'Frame * 15 days', kind: 'frame', img: IMG_FRAME_PURPLE },
      { label: 'Theme * 15 days', kind: 'theme', img: IMG_THEME },
      { label: 'Vehicle * 15 days', kind: 'vehicle', img: IMG_VEHICLE_DRAGON },
    ],
  },
  {
    id: '1T',
    needLabel: '1T',
    needCoins: 1_000_000_000_000,
    items: [
      { label: 'Coins * 56.25B', kind: 'coins', img: IMG_COINS },
      { label: 'Custom_ID * 30 days', kind: 'custom_id', img: '' },
      { label: 'Frame * 15 days', kind: 'frame', img: IMG_FRAME_RED },
      { label: 'Theme * 15 days', kind: 'theme', img: IMG_THEME },
      { label: 'Vehicle * 15 days', kind: 'vehicle', img: IMG_VEHICLE_DRAGON },
    ],
  },
  {
    id: '1.5T',
    needLabel: '1.5T',
    needCoins: 1_500_000_000_000,
    items: [
      { label: 'Coins * 67.5B', kind: 'coins', img: IMG_COINS },
      { label: 'Custom_ID * 30 days', kind: 'custom_id', img: '' },
      { label: 'Frame * 15 days', kind: 'frame', img: IMG_FRAME_GOLD },
      { label: 'Theme * 15 days', kind: 'theme', img: IMG_THEME },
      { label: 'Vehicle * 15 days', kind: 'vehicle', img: IMG_VEHICLE_DRAGON },
      { label: 'Customized Frame * 30 days', kind: 'custom_frame', img: IMG_FRAME_GOLD },
    ],
  },
  {
    id: '2.5T',
    needLabel: '2.5T',
    needCoins: 2_500_000_000_000,
    items: [
      { label: 'Coins * 140.6B', kind: 'coins', img: IMG_COINS },
      { label: 'Custom_ID * 30 days', kind: 'custom_id', img: '' },
      { label: 'Frame * 15 days', kind: 'frame', img: IMG_FRAME_RED },
      { label: 'Theme * 15 days', kind: 'theme', img: IMG_THEME },
      { label: 'Vehicle * 15 days', kind: 'vehicle', img: IMG_VEHICLE_DRAGON },
      { label: 'Customized Frame * 30 days', kind: 'custom_frame', img: IMG_FRAME_GOLD },
    ],
  },
];

const WEEKLY_RANKING_REWARDS = [
  {
    rank: 'TOP1',
    accent: 'from-[#991B1B] via-[#DC2626] to-[#7F1D1D]',
    border: 'border-[#FDE047]',
    frameImg: IMG_FRAME_RED,
    coinsText: 'Coins * 18.75B',
    frameText: 'Frame * 7 days',
  },
  {
    rank: 'TOP2',
    accent: 'from-[#1E3A8A] via-[#2563EB] to-[#1E40AF]',
    border: 'border-sky-300',
    frameImg: IMG_FRAME_BLUE,
    coinsText: 'Coins * 15B',
    frameText: 'Frame * 7 days',
  },
  {
    rank: 'TOP3',
    accent: 'from-[#065F46] via-[#059669] to-[#064E3B]',
    border: 'border-emerald-300',
    frameImg: IMG_FRAME_PURPLE,
    coinsText: 'Coins * 11.25B',
    frameText: 'Frame * 7 days',
  },
  {
    rank: 'TOP4-10',
    accent: 'from-[#92400E] via-[#D97706] to-[#78350F]',
    border: 'border-amber-300',
    frameImg: IMG_FRAME_GOLD,
    coinsText: 'Coins * 6.25B',
    frameText: 'Frame * 7 days',
  },
];

const CLAIMED_STORAGE_KEY = 'smixe_recharge_event_claimed_v1';

function GoldCoinsIcon() {
  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12 drop-shadow-[0_4px_10px_rgba(245,158,11,0.5)]">
      <defs>
        <linearGradient id="re-cg-face" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7B0" />
          <stop offset="50%" stopColor="#FFD21E" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="re-cg-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      <ellipse cx="26" cy="46" rx="14" ry="5.5" fill="url(#re-cg-rim)" />
      <ellipse cx="26" cy="42" rx="14" ry="5.5" fill="url(#re-cg-face)" stroke="#FEF08A" strokeWidth="1" />
      <ellipse cx="26" cy="37" rx="14" ry="5.5" fill="url(#re-cg-rim)" />
      <ellipse cx="26" cy="33" rx="14" ry="5.5" fill="url(#re-cg-face)" stroke="#FEF08A" strokeWidth="1" />
      <circle cx="42" cy="39" r="12" fill="url(#re-cg-rim)" />
      <circle cx="40.5" cy="38" r="12" fill="url(#re-cg-face)" stroke="#FFFBEB" strokeWidth="1.5" />
      <text x="40.5" y="43" textAnchor="middle" fill="#92400E" fontSize="14" fontWeight="900">C</text>
    </svg>
  );
}

function CustomIdBadgeIcon() {
  return (
    <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#FDE047] via-[#DC2626] to-[#7F1D1D] border-2 border-[#FFF3B0] shadow-[0_0_12px_rgba(245,158,11,0.5)] flex flex-col items-center justify-center">
      <span className="text-[11px] font-black text-white leading-none">ID</span>
      <span className="text-[9px] font-black text-[#FFE999] leading-none mt-0.5">VIP</span>
    </div>
  );
}

function RewardTileVisual({ item }: { item: RewardItemTile }) {
  if (item.kind === 'coins') return <GoldCoinsIcon />;
  if (item.kind === 'custom_id') return <CustomIdBadgeIcon />;
  if (item.kind === 'frame' || item.kind === 'custom_frame') {
    return (
      <div className="relative w-12 h-12 flex items-center justify-center">
        <img src={item.img} alt={item.label} className="w-full h-full object-contain drop-shadow" />
        {item.kind === 'custom_frame' && (
          <span className="absolute bottom-0 px-1 rounded bg-black/80 text-[7px] font-black text-[#FDE047]">
            your name
          </span>
        )}
      </div>
    );
  }
  return (
    <img
      src={item.img}
      alt={item.label}
      className="w-12 h-12 rounded-xl object-cover border border-[#FFD700]/55 shadow"
    />
  );
}

function GoldRibbonHeader({ title }: { title: string }) {
  return (
    <div className="relative mx-auto w-fit px-7 py-1.5 rounded-full bg-gradient-to-b from-[#FFE680] via-[#F5B014] to-[#B4690E] border-2 border-[#FFF8C4] shadow-[0_6px_18px_rgba(0,0,0,0.45)] -mb-3.5 z-10">
      <span className="text-xs sm:text-sm font-black tracking-wide text-[#2A1500] drop-shadow-[0_1px_0_rgba(255,255,255,0.5)]">
        {title}
      </span>
    </div>
  );
}

function useCountdownLabel(daysOffset: number) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const totalSec = Math.max(0, Math.floor((daysOffset * 86400 * 1000 - (nowMs % (daysOffset * 86400 * 1000))) / 1000));
  const d = String(Math.floor(totalSec / 86400)).padStart(2, '0');
  const h = String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return { d, h, m, s };
}

export const RechargeRewardModal: React.FC<RechargeRewardModalProps> = ({
  open,
  onClose,
  ledger,
  userAvatar,
  userName,
  onRechargeNow,
  onShowToast,
}) => {
  const [mainTab, setMainTab] = useState<'monthly' | 'weekly'>('monthly');
  const [weeklySubTab, setWeeklySubTab] = useState<'ranking' | 'reward'>('reward');
  const [rulesOpen, setRulesOpen] = useState(false);
  const [rewardPreview, setRewardPreview] = useState<(typeof DAILY_JACKPOT_CHESTS)[number] | null>(null);
  const [claimedIds, setClaimedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(CLAIMED_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const monthlyCountdown = useCountdownLabel(12);
  const weeklyCountdown = useCountdownLabel(5);

  const monthlyCoins = ledger.monthlyRechargeCoins ?? 0;
  const weeklyCoins = ledger.weeklyRechargeCoins ?? 0;
  const maxTierCoins = MONTHLY_EVENT_TIERS[MONTHLY_EVENT_TIERS.length - 1].needCoins;
  const progressPct = Math.min(100, Math.max(2, (monthlyCoins / maxTierCoins) * 100));

  const handleClaimTier = (tier: EventMonthlyTier) => {
    if (claimedIds.includes(tier.id)) return;
    if (monthlyCoins < tier.needCoins) {
      onShowToast(`Reach ${tier.needLabel} monthly recharge to unlock!`);
      return;
    }
    const next = [...claimedIds, tier.id];
    setClaimedIds(next);
    try {
      window.localStorage.setItem(CLAIMED_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    onShowToast(`✓ Claimed ${tier.needLabel} Rewards!`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[230] flex flex-col bg-[#1A0F02] text-white overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #2D1A04 0%, #5E3A08 38%, #8B570B 72%, #3D2405 100%)',
          }}
        >
          {/* Sticky Top Gold Switcher Header */}
          <div className="shrink-0 flex items-center justify-between gap-2 px-3 pt-3 pb-2.5 bg-black/35 backdrop-blur-md border-b border-[#FFD700]/35 z-20">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-9 h-9 rounded-full bg-black/45 border border-[#FFD700]/45 flex items-center justify-center text-[#FFE999] cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex-1 grid grid-cols-2 gap-2 max-w-[290px]">
              <button
                type="button"
                onClick={() => setMainTab('monthly')}
                className={`py-2 px-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  mainTab === 'monthly'
                    ? 'bg-gradient-to-b from-[#FFF3A1] via-[#FFD700] to-[#B4690E] text-[#261400] border-[#FFF8C4] shadow-[0_0_16px_rgba(255,215,0,0.45)]'
                    : 'bg-[#2E1A04]/85 text-[#FFE999]/80 border-[#D4AF37]/40'
                }`}
              >
                Monthly Benefit
              </button>
              <button
                type="button"
                onClick={() => setMainTab('weekly')}
                className={`py-2 px-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  mainTab === 'weekly'
                    ? 'bg-gradient-to-b from-[#FFF3A1] via-[#FFD700] to-[#B4690E] text-[#261400] border-[#FFF8C4] shadow-[0_0_16px_rgba(255,215,0,0.45)]'
                    : 'bg-[#2E1A04]/85 text-[#FFE999]/80 border-[#D4AF37]/40'
                }`}
              >
                Weekly Ranking
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              aria-label="Rules"
              className="w-9 h-9 rounded-full bg-black/45 border border-[#FFD700]/45 flex items-center justify-center text-[#FFE999] cursor-pointer active:scale-95"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto pb-24">
            {mainTab === 'monthly' ? (
              <div className="max-w-lg mx-auto">
                {/* Luxury Ballroom Hero Banner + Daily Jackpot Chests */}
                <div className="relative overflow-hidden border-b-2 border-[#FFD700]/50">
                  <img
                    src={IMG_HERO_BG}
                    alt="Recharge Event"
                    className="w-full h-56 object-cover object-center opacity-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/25 to-[#2D1A04]" />
                  <div className="absolute inset-x-0 top-5 text-center px-4">
                    <h1
                      className="text-3xl font-black tracking-wide bg-gradient-to-b from-[#FFF8C4] via-[#FFD700] to-[#B4690E] bg-clip-text text-transparent"
                      style={{ filter: 'drop-shadow(0 3px 10px rgba(0,0,0,0.85))' }}
                    >
                      Recharge Event
                    </h1>
                    <p className="text-[11px] font-bold text-[#FFE999] mt-1 drop-shadow">
                      Daily Jackpot · Event Time: 01/12 00:00 ~ 04/01 00:00:00
                    </p>
                  </div>

                  {/* Daily Jackpot Ribbon + 3 Chests */}
                  <div className="relative z-10 -mt-20 px-3 pb-4">
                    <GoldRibbonHeader title="Daily Jackpot" />
                    <div className="rounded-2xl bg-[#2A1704]/92 border-2 border-[#FFD700]/70 pt-6 pb-3.5 px-2.5 shadow-2xl">
                      <p className="text-[11px] text-center font-bold text-[#FFE999]/90 mb-3">
                        Open the treasure chest to get rewards
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {DAILY_JACKPOT_CHESTS.map((chest, idx) => (
                          <div
                            key={chest.id}
                            className={`rounded-2xl bg-gradient-to-b ${chest.color} border ${chest.border} p-2 flex flex-col items-center text-center shadow-lg`}
                            style={{ boxShadow: `0 4px 16px ${chest.glow}` }}
                          >
                            <img
                              src={idx === 1 ? IMG_CHEST_ALT : IMG_CHEST_HERO}
                              alt={chest.targetLabel}
                              className="w-14 h-12 object-contain drop-shadow"
                            />
                            <span className="text-[10px] font-mono font-black text-[#FFF3A1] mt-1">
                              0 / {chest.targetLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRewardPreview(chest)}
                              className="mt-1.5 w-full py-1 rounded-full bg-gradient-to-b from-[#FFF7C2] to-[#D4AF37] text-[#2A1500] text-[10px] font-black shadow cursor-pointer active:scale-95"
                            >
                              Reward
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Countdown + User Podium */}
                <div className="px-3.5 pt-4 space-y-4">
                  <div className="flex items-center justify-center gap-2 text-xs font-black text-[#FFF3A1]">
                    <span>CountDown</span>
                    <span className="px-2 py-1 rounded-lg bg-[#2A1704] border border-[#FFD700]/50 font-mono">
                      {monthlyCountdown.d}
                    </span>
                    <span>Days</span>
                    <span className="px-2 py-1 rounded-lg bg-[#2A1704] border border-[#FFD700]/50 font-mono">
                      {monthlyCountdown.h}
                    </span>
                    :
                    <span className="px-2 py-1 rounded-lg bg-[#2A1704] border border-[#FFD700]/50 font-mono">
                      {monthlyCountdown.m}
                    </span>
                    :
                    <span className="px-2 py-1 rounded-lg bg-[#2A1704] border border-[#FFD700]/50 font-mono">
                      {monthlyCountdown.s}
                    </span>
                  </div>

                  {/* Podium Card */}
                  <div className="rounded-3xl bg-gradient-to-b from-[#4B2D05]/95 to-[#2D1A04]/95 border-2 border-[#FFD700]/65 p-4 text-center space-y-2.5 shadow-2xl">
                    <p className="text-xs font-extrabold text-[#FFE999]">Recharge Coins</p>
                    <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                      <img
                        src={IMG_FRAME_RED}
                        alt="Frame"
                        className="absolute inset-0 w-full h-full object-contain scale-125 pointer-events-none z-10"
                      />
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-[#9E2A06] flex items-center justify-center font-black text-xl text-white">
                        {userAvatar ? (
                          <img src={userAvatar} alt={userName || 'User'} className="w-full h-full object-cover" />
                        ) : (
                          (userName || 'U').charAt(0).toUpperCase()
                        )}
                      </div>
                    </div>
                    <p className="text-sm font-black text-white">{userName || 'VIP User'}</p>
                    <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-black/50 border border-[#FFD700]/60 font-mono font-black text-sm text-[#FFD700]">
                      <span>🪙</span>
                      <span>{formatShortCoins(monthlyCoins)} / 2.5T</span>
                    </div>

                    {/* Horizontal 11-Tier Progress Track */}
                    <div className="pt-2 space-y-1.5">
                      <div className="h-3 rounded-full bg-black/55 border border-[#FFD700]/45 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${progressPct}%`,
                            background: 'linear-gradient(90deg, #F59E0B, #FFD700, #FFEA8A)',
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 text-[9px] font-mono font-bold text-[#FFE999]/90">
                        {MONTHLY_EVENT_TIERS.map((t) => (
                          <span key={t.id} className="shrink-0 px-1">
                            {t.needLabel}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* All 11 Monthly Benefit Tier Cards (NO Badge items!) */}
                  <div className="space-y-5 pt-2">
                    {MONTHLY_EVENT_TIERS.map((tier) => {
                      const reached = monthlyCoins >= tier.needCoins;
                      const claimed = claimedIds.includes(tier.id);
                      return (
                        <div key={tier.id} className="flex flex-col">
                          <GoldRibbonHeader title={`${tier.needLabel} Rewards`} />
                          <div className="rounded-3xl bg-gradient-to-b from-[#6B4106]/95 to-[#3D2303]/95 border-2 border-[#FFD700]/70 pt-7 pb-4 px-3 shadow-xl space-y-3.5">
                            <div
                              className={`grid gap-2.5 justify-items-center ${
                                tier.items.length === 1
                                  ? 'grid-cols-1'
                                  : tier.items.length === 2
                                    ? 'grid-cols-2'
                                    : 'grid-cols-3'
                              }`}
                            >
                              {tier.items.map((item, i) => (
                                <div key={`${tier.id}-${i}`} className="flex flex-col items-center text-center gap-1.5">
                                  <div className="w-[74px] h-[74px] rounded-2xl bg-[#2A1704]/90 border border-[#FFD700]/45 flex items-center justify-center shadow-inner">
                                    <RewardTileVisual item={item} />
                                  </div>
                                  <span className="text-[10px] font-extrabold text-[#FFF3C4] leading-tight">
                                    {item.label}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="flex justify-center">
                              <button
                                type="button"
                                disabled={!reached || claimed}
                                onClick={() => handleClaimTier(tier)}
                                className={`min-w-[148px] py-2 px-6 rounded-full text-xs font-black border transition-all ${
                                  claimed
                                    ? 'bg-gradient-to-b from-[#34D399] to-[#059669] text-white border-emerald-200 cursor-default'
                                    : reached
                                      ? 'bg-gradient-to-b from-[#FFF3A1] via-[#FFD700] to-[#B4690E] text-[#261400] border-[#FFF8C4] shadow-[0_0_16px_rgba(255,215,0,0.5)] cursor-pointer active:scale-95'
                                      : 'bg-gradient-to-b from-[#D6D3D1] to-[#A8A29E] text-[#292524] border-white/60 cursor-not-allowed opacity-90'
                                }`}
                              >
                                {claimed ? 'Received' : reached ? 'Receive' : 'Not reach'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-center text-[#FFE999]/75 leading-relaxed pt-2">
                    This activity has nothing to do with Google or Apple Inc. All rights reserved by this APP.
                  </p>
                </div>
              </div>
            ) : (
              /* WEEKLY RANKING VIEW */
              <div className="max-w-lg mx-auto px-3.5 pt-4 space-y-4">
                <div className="flex items-center justify-center gap-2 text-xs font-black text-[#FFF3A1]">
                  <span>CountDown</span>
                  <span className="px-2 py-1 rounded-lg bg-[#2A1704] border border-[#FFD700]/50 font-mono">
                    {weeklyCountdown.d}
                  </span>
                  <span>Days</span>
                  <span className="px-2 py-1 rounded-lg bg-[#2A1704] border border-[#FFD700]/50 font-mono">
                    {weeklyCountdown.h}
                  </span>
                  :
                  <span className="px-2 py-1 rounded-lg bg-[#2A1704] border border-[#FFD700]/50 font-mono">
                    {weeklyCountdown.m}
                  </span>
                  :
                  <span className="px-2 py-1 rounded-lg bg-[#2A1704] border border-[#FFD700]/50 font-mono">
                    {weeklyCountdown.s}
                  </span>
                </div>

                {/* Ranking / Reward Sub-tabs */}
                <div className="grid grid-cols-2 gap-2 max-w-[260px] mx-auto">
                  <button
                    type="button"
                    onClick={() => setWeeklySubTab('ranking')}
                    className={`py-2 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                      weeklySubTab === 'ranking'
                        ? 'bg-gradient-to-b from-[#FFF3A1] to-[#D4AF37] text-[#261400] border-[#FFF8C4]'
                        : 'bg-[#2E1A04]/85 text-[#FFE999]/80 border-[#D4AF37]/40'
                    }`}
                  >
                    Ranking
                  </button>
                  <button
                    type="button"
                    onClick={() => setWeeklySubTab('reward')}
                    className={`py-2 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                      weeklySubTab === 'reward'
                        ? 'bg-gradient-to-b from-[#FFF3A1] to-[#D4AF37] text-[#261400] border-[#FFF8C4]'
                        : 'bg-[#2E1A04]/85 text-[#FFE999]/80 border-[#D4AF37]/40'
                    }`}
                  >
                    Reward
                  </button>
                </div>

                <p className="text-[11px] text-center font-bold text-[#FFF3C4]/90">
                  Only users who recharge reach 16.6B coins can receive the reward.
                </p>

                {weeklySubTab === 'reward' ? (
                  <div className="space-y-5 pt-1">
                    {WEEKLY_RANKING_REWARDS.map((r) => (
                      <div key={r.rank} className="flex flex-col">
                        <GoldRibbonHeader title={r.rank} />
                        <div
                          className={`rounded-3xl bg-gradient-to-b ${r.accent} border-2 ${r.border} pt-7 pb-4 px-4 shadow-xl`}
                        >
                          <div className="grid grid-cols-2 gap-3 justify-items-center">
                            <div className="flex flex-col items-center gap-1.5">
                              <div className="w-[76px] h-[76px] rounded-2xl bg-black/40 border border-[#FFD700]/55 flex items-center justify-center">
                                <img src={r.frameImg} alt={r.rank} className="w-14 h-14 object-contain" />
                              </div>
                              <span className="text-xs font-extrabold text-[#FFF3C4]">{r.frameText}</span>
                            </div>
                            <div className="flex flex-col items-center gap-1.5">
                              <div className="w-[76px] h-[76px] rounded-2xl bg-black/40 border border-[#FFD700]/55 flex items-center justify-center">
                                <GoldCoinsIcon />
                              </div>
                              <span className="text-xs font-extrabold text-[#FFF3C4]">{r.coinsText}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl bg-[#2A1704]/90 border-2 border-[#FFD700]/55 p-4 space-y-3 text-center">
                    <Trophy className="w-10 h-10 text-[#FFD700] mx-auto" />
                    <div className="rounded-2xl bg-black/40 border border-[#FFD700]/40 p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-[#FFD700] text-[#261400] font-black text-xs flex items-center justify-center shrink-0">
                          1
                        </span>
                        <span className="text-sm font-black text-white truncate">
                          {userName || 'You'}
                        </span>
                      </div>
                      <span className="font-mono font-black text-xs text-[#FFD700]">
                        {formatShortCoins(weeklyCoins)} Coins
                      </span>
                    </div>
                    <p className="text-[11px] text-[#FFE999]/75">
                      {weeklyCoins >= 16_600_000_000
                        ? 'Eligible for weekly ranking reward!'
                        : `Recharge ${formatShortCoins(16_600_000_000 - weeklyCoins)} more coins to qualify.`}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sticky Bottom Gold Recharge Button */}
          <div className="shrink-0 px-4 py-3 bg-[#1A0F02]/95 border-t border-[#FFD700]/40 backdrop-blur-md">
            <button
              type="button"
              onClick={onRechargeNow}
              className="w-full max-w-lg mx-auto block py-3 rounded-2xl bg-gradient-to-b from-[#FFF3A1] via-[#FFD700] to-[#B4690E] text-[#261400] font-black text-base tracking-wide shadow-[0_6px_22px_rgba(255,215,0,0.45)] cursor-pointer active:scale-[0.98] transition-transform"
            >
              Recharge
            </button>
          </div>

          {/* Rules Modal */}
          <AnimatePresence>
            {rulesOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setRulesOpen(false)}
                className="fixed inset-0 z-[260] bg-black/80 flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.92 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.92 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#7C4D06] to-[#3B2303] border-2 border-[#FFD700] p-5 text-white shadow-2xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black text-[#FFF3A1] flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-[#FFD700]" />
                      <span>Rules</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setRulesOpen(false)}
                      className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div dir="rtl" className="text-xs leading-relaxed space-y-2 text-[#FFF8DC] font-semibold text-right">
                    <p>Event Time: 01/12 00:00 ~ 04/01 00:00:00 (UTC+05:30)</p>
                    <p>1. Recharge 500M coins daily باش تكمل المهمة اليومية.</p>
                    <p>2. ملي تكمل المهمة اليومية، غادي تربح عشوائيا 1 من 4 جوائز. خاصك تستلمها فصفحة الحدث.</p>
                    <p>3. ملي توصل للهدف، استلم الجائزة ديالو فصفحة الحدث.</p>
                    <p>4. التقدم ديال الشحن فهاد الحدث صالح غير لهاد الشهر. ملي يبدا شهر جديد، التقدم ديال الشهر اللي فات كيمشي كامل.</p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Daily Jackpot Chest Reward Preview Modal */}
          <AnimatePresence>
            {rewardPreview && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setRewardPreview(null)}
                className="fixed inset-0 z-[260] bg-black/80 flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.92 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.92 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-xs rounded-3xl bg-[#1A1205] border-2 border-[#FFD700] p-5 text-white shadow-2xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black text-[#FFD700]">
                      Reward · {rewardPreview.targetLabel}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setRewardPreview(null)}
                      className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#FFE999]/90 font-semibold">
                    You will get one of following rewards:
                  </p>
                  <div className="rounded-2xl bg-[#2A1D08] border border-[#FFD700]/35 p-3 space-y-1.5 text-xs font-extrabold text-white">
                    {rewardPreview.drops.map((d) => (
                      <p key={d}>{d}</p>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
