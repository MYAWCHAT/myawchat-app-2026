import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  Gamepad2,
  Gift,
  HelpCircle,
  Home,
  Mic,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';

export const COIN_RAIN_TASK_REWARD = 1_792_800; // 10,800 x 166

export type CoinRainTaskId =
  | 'p_share_room'
  | 'p_online_6'
  | 'p_mic_10'
  | 'p_send_gift'
  | 'p_recharge'
  | 'o_online_6'
  | 'o_mic_10'
  | 'o_receive_gift'
  | 'o_game_consume'
  | 'o_gift_value_10k';

export type CoinRainTaskTab = 'personal' | 'owner';

export interface CoinRainTaskDef {
  id: CoinRainTaskId;
  tab: CoinRainTaskTab;
  title: string;
  target: number;
  reward: number;
  icon: 'share' | 'home' | 'mic' | 'gift' | 'coin' | 'game';
}

export const COIN_RAIN_TASKS: CoinRainTaskDef[] = [
  // Personal tasks (Daily personal tasks)
  {
    id: 'p_share_room',
    tab: 'personal',
    title: 'Share room once',
    target: 1,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'share',
  },
  {
    id: 'p_online_6',
    tab: 'personal',
    title: 'online simultaneous in the room',
    target: 6,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'home',
  },
  {
    id: 'p_mic_10',
    tab: 'personal',
    title: "Use mic for 10 minutes in other people's room",
    target: 10,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'mic',
  },
  {
    id: 'p_send_gift',
    tab: 'personal',
    title: "Send a gift in other people's room",
    target: 1,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'gift',
  },
  {
    id: 'p_recharge',
    tab: 'personal',
    title: 'Recharge coins',
    target: 1,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'coin',
  },
  // Roomowner tasks (Daily Roomowner Tasks)
  {
    id: 'o_online_6',
    tab: 'owner',
    title: 'online simultaneous in the room',
    target: 6,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'home',
  },
  {
    id: 'o_mic_10',
    tab: 'owner',
    title: 'Use mic for 10 minutes in your room',
    target: 10,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'mic',
  },
  {
    id: 'o_receive_gift',
    tab: 'owner',
    title: 'Receive a gift in your room',
    target: 1,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'gift',
  },
  {
    id: 'o_game_consume',
    tab: 'owner',
    title: 'Game consumption in your room',
    target: 1,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'game',
  },
  {
    id: 'o_gift_value_10k',
    tab: 'owner',
    title: 'Your room receives a gift value of 10000 coins',
    target: 10_000,
    reward: COIN_RAIN_TASK_REWARD,
    icon: 'gift',
  },
];

export interface CoinRainDailyState {
  dayKey: string;
  poolCoins: number;
  poolClaimed: boolean;
  progress: Record<CoinRainTaskId, number>;
  claimed: Record<CoinRainTaskId, boolean>;
}

export function getCoinRainUtc3Info(nowMs: number = Date.now()) {
  const utc3 = new Date(nowMs + 3 * 3600 * 1000);
  const dayKey = `${utc3.getUTCFullYear()}-${String(utc3.getUTCMonth() + 1).padStart(
    2,
    '0'
  )}-${String(utc3.getUTCDate()).padStart(2, '0')}`;
  const hours = 23 - utc3.getUTCHours();
  const minutes = 59 - utc3.getUTCMinutes();
  const seconds = 59 - utc3.getUTCSeconds();
  return { dayKey, days: 0, hours, minutes, seconds };
}

export function createEmptyCoinRainState(dayKey: string): CoinRainDailyState {
  return {
    dayKey,
    poolCoins: 0,
    poolClaimed: false,
    progress: {
      p_share_room: 0,
      p_online_6: 0,
      p_mic_10: 0,
      p_send_gift: 0,
      p_recharge: 0,
      o_online_6: 0,
      o_mic_10: 0,
      o_receive_gift: 0,
      o_game_consume: 0,
      o_gift_value_10k: 0,
    },
    claimed: {
      p_share_room: false,
      p_online_6: false,
      p_mic_10: false,
      p_send_gift: false,
      p_recharge: false,
      o_online_6: false,
      o_mic_10: false,
      o_receive_gift: false,
      o_game_consume: false,
      o_gift_value_10k: false,
    },
  };
}

/* ==================== METALLIC SVG GOLD COIN ==================== */
function GoldCoinSvg({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className="shrink-0 drop-shadow-[0_2px_6px_rgba(250,204,21,0.75)]"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="14.5" fill="url(#crCoinOuter)" stroke="#FFF7C2" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="10.5" fill="url(#crCoinInner)" stroke="#B45309" strokeWidth="1" />
      <path
        d="M16 9.5L17.9 13.4L22.2 14L19.1 17L19.8 21.3L16 19.3L12.2 21.3L12.9 17L9.8 14L14.1 13.4L16 9.5Z"
        fill="#FFF7C2"
      />
      <defs>
        <linearGradient id="crCoinOuter" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF7B2" />
          <stop offset="0.45" stopColor="#FACC15" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="crCoinInner" x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDE047" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ==================== TOP-LEFT ROOM ENTRY BUTTON (SHINY ANIMATED GOLD PILE) ==================== */
interface CoinRainEntryButtonProps {
  poolAmount: number;
  claimableCount: number;
  onClick: () => void;
}

export const CoinRainEntryButton: React.FC<CoinRainEntryButtonProps> = ({
  poolAmount,
  claimableCount,
  onClick,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      animate={{ y: [0, -2.5, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      aria-label="Open Coin Rain"
      title="Coin Rain"
      className="relative flex flex-col items-center cursor-pointer select-none group shrink-0 min-w-[54px]"
    >
      {/* Pulsing Golden Halo Behind Orb */}
      <motion.span
        aria-hidden="true"
        animate={{ scale: [0.95, 1.18, 0.95], opacity: [0.55, 0.95, 0.55] }}
        transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-1 w-12 h-12 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(255,224,102,0.75) 0%, rgba(245,158,11,0.28) 55%, transparent 75%)',
        }}
      />

      {/* Rising Mini Floating Gold Coins (Appear when gifts are sent in room) */}
      {poolAmount > 0 && (
        <>
          <motion.span
            aria-hidden="true"
            animate={{ y: [4, -10], opacity: [0, 1, 0], scale: [0.7, 1, 0.8] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: 0.2 }}
            className="absolute -top-1 left-1 w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#FFF8BA] to-[#D97706] border border-[#FFF7CC] shadow-[0_0_6px_#FACC15] pointer-events-none z-20"
          />
          <motion.span
            aria-hidden="true"
            animate={{ y: [6, -12], opacity: [0, 1, 0], scale: [0.65, 1, 0.75] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: 'easeOut', delay: 1.0 }}
            className="absolute -top-1 right-1 w-2 h-2 rounded-full bg-gradient-to-br from-[#FFF8BA] to-[#F59E0B] border border-[#FFF7CC] shadow-[0_0_6px_#FACC15] pointer-events-none z-20"
          />
        </>
      )}

      {/* Glowing Crystal Dome with Gold Pile */}
      <motion.div
        key={poolAmount > 0 ? `active-${poolAmount}` : 'empty'}
        initial={poolAmount > 0 ? { scale: 1.16 } : false}
        animate={{ scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-[#FFE680] shadow-[0_0_18px_rgba(255,215,0,0.85),inset_0_2px_6px_rgba(255,255,255,0.65)] bg-[#14260E]"
      >
        <img
          src="/src/assets/images/coin_rain_dome_badge_1797277398545.jpg"
          alt="Gold Coin Ball"
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-cover scale-125 group-hover:scale-135 transition-transform duration-300"
        />

        {/* Rotating Shimmer Rim Glow */}
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border border-dashed border-[#FFF3B0]/70 pointer-events-none"
        />

        {/* Specular Light Sweep */}
        <span
          aria-hidden="true"
          className="animate-shimmer absolute inset-y-0 w-6 bg-gradient-to-r from-transparent via-white/75 to-transparent pointer-events-none"
        />

        {/* Twinkling Corner Sparkle */}
        <motion.span
          aria-hidden="true"
          animate={{ scale: [0.6, 1.35, 0.6], opacity: [0.4, 1, 0.4], rotate: [0, 45, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1 right-1.5 text-[10px] leading-none text-[#FFFDE7] drop-shadow-[0_0_5px_#FFD700] pointer-events-none"
        >
          ✦
        </motion.span>
      </motion.div>

      {/* Claimable Ready Badge */}
      {claimableCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 z-30 min-w-[16px] h-4 px-1 rounded-full bg-gradient-to-b from-[#FF4D6D] to-[#BE123C] border border-[#FFE4E6] text-[9px] font-black text-white flex items-center justify-center shadow animate-bounce">
          {claimableCount}
        </span>
      )}

      {/* Gold Pill Plate Overlapping Bottom of Ball: ONLY Number (No text) */}
      <div className="relative -mt-2.5 z-10 overflow-hidden rounded-full bg-gradient-to-b from-[#FFF3A1] via-[#FACC15] to-[#B45309] border border-[#FFF8CC] px-2.5 py-[2px] shadow-[0_3px_10px_rgba(0,0,0,0.75)] flex items-center justify-center leading-none min-w-[34px]">
        <span
          aria-hidden="true"
          className="animate-shimmer absolute inset-y-0 w-5 bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none"
        />
        <span className="relative text-[10px] font-mono font-black text-[#1A0D00] tabular-nums">
          {poolAmount.toLocaleString()}
        </span>
      </div>
    </motion.button>
  );
};

/* ==================== MAIN COIN RAIN / MONEY RAIN FULL PAGE ==================== */
interface CoinRainModalProps {
  open: boolean;
  onClose: () => void;
  dailyState: CoinRainDailyState;
  vipLevel: number;
  isRoomOwner: boolean;
  roomVisitorsCount: number;
  onClaimPool: () => void;
  onClaimTask: (task: CoinRainTaskDef) => void;
  onGoToTaskAction: (task: CoinRainTaskDef) => void;
  onOpenVip: () => void;
}

const FALLING_COINS = [
  { id: 1, left: '6%', size: 22, delay: 0, duration: 3.1, drift: 14 },
  { id: 2, left: '14%', size: 16, delay: 1.1, duration: 2.7, drift: -10 },
  { id: 3, left: '24%', size: 20, delay: 0.4, duration: 3.4, drift: 12 },
  { id: 4, left: '33%', size: 14, delay: 2.0, duration: 2.8, drift: -14 },
  { id: 5, left: '44%', size: 24, delay: 0.9, duration: 3.6, drift: 10 },
  { id: 6, left: '56%', size: 17, delay: 1.7, duration: 2.9, drift: -12 },
  { id: 7, left: '67%', size: 21, delay: 0.2, duration: 3.2, drift: 16 },
  { id: 8, left: '77%', size: 15, delay: 1.4, duration: 2.6, drift: -11 },
  { id: 9, left: '86%', size: 22, delay: 0.7, duration: 3.3, drift: 9 },
  { id: 10, left: '93%', size: 16, delay: 2.2, duration: 2.8, drift: -13 },
  { id: 11, left: '19%', size: 18, delay: 2.5, duration: 3.0, drift: 8 },
  { id: 12, left: '62%', size: 19, delay: 2.8, duration: 3.5, drift: -9 },
];

const HERO_SPARKLES = [
  { id: 's1', top: '22%', left: '20%', size: 14, delay: 0 },
  { id: 's2', top: '34%', left: '76%', size: 16, delay: 0.5 },
  { id: 's3', top: '48%', left: '48%', size: 18, delay: 1.0 },
  { id: 's4', top: '62%', left: '28%', size: 13, delay: 1.4 },
  { id: 's5', top: '58%', left: '68%', size: 15, delay: 0.8 },
  { id: 's6', top: '28%', left: '54%', size: 12, delay: 1.7 },
];

export const CoinRainModal: React.FC<CoinRainModalProps> = ({
  open,
  onClose,
  dailyState,
  vipLevel,
  isRoomOwner,
  roomVisitorsCount,
  onClaimPool,
  onClaimTask,
  onGoToTaskAction,
  onOpenVip,
}) => {
  const [activeTab, setActiveTab] = useState<CoinRainTaskTab>(
    isRoomOwner ? 'owner' : 'personal'
  );
  const [rulesOpen, setRulesOpen] = useState(false);
  const [countdown, setCountdown] = useState(() => getCoinRainUtc3Info());
  const [ballBurst, setBallBurst] = useState<{ id: number; amount: number } | null>(null);
  const ballBurstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (ballBurstTimerRef.current) {
        window.clearTimeout(ballBurstTimerRef.current);
      }
    };
  }, []);

  const triggerGoldBallBurst = (amount: number) => {
    if (amount <= 0) return;
    if (ballBurstTimerRef.current) {
      window.clearTimeout(ballBurstTimerRef.current);
    }
    setBallBurst({ id: Date.now(), amount });
    ballBurstTimerRef.current = window.setTimeout(() => {
      setBallBurst(null);
      ballBurstTimerRef.current = null;
    }, 1850);
  };

  useEffect(() => {
    if (!open) return;
    setCountdown(getCoinRainUtc3Info());
    const timer = window.setInterval(() => {
      setCountdown(getCoinRainUtc3Info());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open]);

  const visibleTasks = useMemo(
    () => COIN_RAIN_TASKS.filter((t) => t.tab === activeTab),
    [activeTab]
  );

  const renderTaskIcon = (kind: CoinRainTaskDef['icon']) => {
    switch (kind) {
      case 'share':
        return <Share2 className="w-5 h-5 text-[#FFE57F]" />;
      case 'home':
        return <Home className="w-5 h-5 text-[#FFE57F]" />;
      case 'mic':
        return <Mic className="w-5 h-5 text-[#FFE57F]" />;
      case 'gift':
        return <Gift className="w-5 h-5 text-[#FFE57F]" />;
      case 'game':
        return <Gamepad2 className="w-5 h-5 text-[#FFE57F]" />;
      case 'coin':
      default:
        return <GoldCoinSvg size={22} />;
    }
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[105] bg-black/90 flex justify-center overflow-hidden"
      >
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-md h-[100dvh] flex flex-col bg-[#04140A] text-white overflow-hidden shadow-[0_0_60px_rgba(250,204,21,0.25)]"
        >
          {/* Top Navigation Bar */}
          <div className="relative z-30 flex items-center justify-between px-3 py-2.5 bg-gradient-to-b from-[#030D06] to-[#04140A]/90 border-b border-[#D4AF37]/25 shrink-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Room"
              className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h2 className="text-base font-extrabold tracking-wide text-white">Coin Rain</h2>
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              aria-label="Coin Rain Rules"
              className="w-10 h-10 rounded-full flex items-center justify-center text-white/90 hover:bg-white/10 cursor-pointer"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Money Rain Content */}
          <div className="relative flex-1 overflow-y-auto overflow-x-hidden pb-28">
            {/* Hero Section: Falling Coins Rain + Money Rain Ribbon + Gold Pile */}
            <div className="relative overflow-hidden bg-gradient-to-b from-[#062010] via-[#0B2C16] to-[#04140A] pt-2 pb-3">
              {/* Hero Background Gold Pile Artwork */}
              <div className="relative mx-auto w-full h-[220px] overflow-hidden">
                <img
                  src="/src/assets/images/money_rain_treasure_hero_1797277397549.jpg"
                  alt="Money Rain Treasure Pile"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-cover object-center scale-[1.03]"
                />
                {/* Top & Bottom Atmospheric Gradients */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#04140A]/75 via-transparent to-[#04140A] pointer-events-none" />

                {/* Pulsing Golden Sunbeam Aura Over Treasure Pile */}
                <motion.div
                  aria-hidden="true"
                  animate={{ opacity: [0.35, 0.78, 0.35], scale: [0.95, 1.08, 0.95] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-x-10 bottom-2 top-8 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,228,116,0.48) 0%, rgba(245,158,11,0.18) 52%, transparent 74%)',
                  }}
                />

                {/* Continuous Falling Gold Coins Animation */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                >
                  {FALLING_COINS.map((coin) => (
                    <motion.div
                      key={coin.id}
                      initial={{ y: -32, x: 0, opacity: 0, rotateY: 0 }}
                      animate={{
                        y: [ -30, 230 ],
                        x: [ 0, coin.drift, -coin.drift * 0.5 ],
                        opacity: [ 0, 1, 1, 0 ],
                        rotateY: [ 0, 360, 720 ],
                      }}
                      transition={{
                        duration: coin.duration,
                        delay: coin.delay,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      style={{ left: coin.left }}
                      className="absolute top-0"
                    >
                      <GoldCoinSvg size={coin.size} />
                    </motion.div>
                  ))}
                </div>

                {/* Twinkling Diamond Sparkles Moving Over Pile */}
                {HERO_SPARKLES.map((sp) => (
                  <motion.span
                    key={sp.id}
                    aria-hidden="true"
                    animate={{
                      scale: [0.5, 1.4, 0.5],
                      opacity: [0.25, 1, 0.25],
                      rotate: [0, 90, 180],
                    }}
                    transition={{
                      duration: 2.0,
                      delay: sp.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{ top: sp.top, left: sp.left, fontSize: sp.size }}
                    className="absolute text-[#FFFBEB] drop-shadow-[0_0_10px_#FACC15] pointer-events-none select-none"
                  >
                    ✦
                  </motion.span>
                ))}

                {/* Ornate "Money Rain" Emerald-Gold Top Ribbon */}
                <div className="absolute top-1.5 inset-x-4 z-20 flex justify-center">
                  <div className="relative overflow-hidden w-full max-w-[320px] rounded-2xl border-2 border-[#FFE680] bg-gradient-to-b from-[#176838] via-[#0B4623] to-[#062B14] px-6 py-2 shadow-[0_6px_26px_rgba(0,0,0,0.75),0_0_24px_rgba(250,204,21,0.45)] flex items-center justify-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="animate-shimmer absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/45 to-transparent pointer-events-none"
                    />
                    <span className="text-[#FFE680] text-sm animate-pulse">✦</span>
                    <h1 className="font-display text-2xl font-black tracking-wide text-gold-metallic drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)]">
                      Money Rain
                    </h1>
                    <span className="text-[#FFE680] text-sm animate-pulse">✦</span>
                  </div>
                </div>
              </div>

              {/* Gold Pool Bar + Shiny Receive Button (like 2 775 [receive]) */}
              <div className="relative z-20 -mt-5 px-4">
                <div className="relative rounded-full border-2 border-[#FFD966] bg-gradient-to-b from-[#0F4D27] to-[#062812] p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.75),0_0_18px_rgba(250,204,21,0.3)] flex items-center gap-2">
                  {/* Cream-Gold Value Capsule */}
                  <div className="relative flex-1 overflow-hidden rounded-full bg-gradient-to-b from-[#FFF9D6] via-[#FDE68A] to-[#F59E0B] border border-[#FFFBE6] py-2 px-4 flex items-center justify-center gap-2 shadow-inner">
                    <span
                      aria-hidden="true"
                      className="animate-shimmer absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/75 to-transparent pointer-events-none"
                    />
                    <GoldCoinSvg size={22} />
                    <span className="relative text-lg font-black font-mono tabular-nums text-[#2A1700] tracking-tight">
                      {dailyState.poolCoins.toLocaleString()}
                    </span>
                  </div>

                  {/* Receive CTA */}
                  <motion.button
                    type="button"
                    whileTap={dailyState.poolCoins > 0 ? { scale: 0.94 } : undefined}
                    onClick={() => {
                      if (dailyState.poolCoins <= 0) return;
                      const award =
                        vipLevel > 0 ? dailyState.poolCoins * 2 : dailyState.poolCoins;
                      onClaimPool();
                      triggerGoldBallBurst(award);
                    }}
                    disabled={dailyState.poolCoins <= 0}
                    className={`relative overflow-hidden rounded-full px-5 py-2.5 text-sm font-black tracking-tight shrink-0 transition-all ${
                      dailyState.poolCoins <= 0
                        ? 'bg-emerald-950/90 border border-[#D4AF37]/35 text-[#FFE58F]/45 cursor-default'
                        : 'bg-gradient-to-b from-[#FFF3A8] via-[#FACC15] to-[#B45309] border border-[#FFFBE6] text-[#241300] shadow-[0_0_16px_rgba(250,204,21,0.7)] cursor-pointer'
                    }`}
                  >
                    {dailyState.poolCoins > 0 && (
                      <span
                        aria-hidden="true"
                        className="animate-shimmer absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none"
                      />
                    )}
                    <span className="relative">receive</span>
                  </motion.button>
                </div>

                <p className="mt-2.5 text-center text-[11px] font-semibold text-white/90 leading-snug px-2">
                  *If anyone sends gifts in the room, the room owner can get 5%coins worth the gift value.
                </p>
              </div>
            </div>

            {/* Winged Tab Switcher: Personal tasks | Roomowner tasks */}
            <div className="px-4 mt-2">
              <div className="grid grid-cols-2 gap-1.5 rounded-full border-2 border-[#D4AF37] bg-gradient-to-b from-[#0E4A24] to-[#062611] p-1 shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
                {(
                  [
                    { id: 'personal' as const, label: 'Personal tasks' },
                    { id: 'owner' as const, label: 'Roomowner tasks' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative overflow-hidden min-h-[42px] rounded-full text-xs sm:text-[13px] font-black transition-all cursor-pointer whitespace-nowrap px-2 ${
                        active
                          ? 'bg-gradient-to-b from-[#FFF5C8] via-[#FDE047] to-[#D97706] text-[#2B1700] border border-[#FFFDE7] shadow-[0_0_16px_rgba(250,204,21,0.55)]'
                          : 'text-[#FDE68A] hover:text-white'
                      }`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="animate-shimmer absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/75 to-transparent pointer-events-none"
                        />
                      )}
                      <span className="relative">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ornate Framed Tasks Container */}
            <div className="px-3.5 mt-4">
              {/* Top Ornate Emerald Ribbon Banner */}
              <div className="relative z-10 mx-auto max-w-[275px] -mb-3">
                <div className="relative overflow-hidden rounded-full border-2 border-[#FFE680] bg-gradient-to-r from-[#0A4A24] via-[#157B3E] to-[#0A4A24] py-1.5 px-5 text-center shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
                  <span
                    aria-hidden="true"
                    className="animate-shimmer absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none"
                  />
                  <span className="relative text-sm font-black tracking-wide text-[#FFF7CC] drop-shadow">
                    {activeTab === 'personal'
                      ? 'Daily personal tasks'
                      : 'Daily Roomowner Tasks'}
                  </span>
                </div>
              </div>

              {/* Golden-Pillared Dark Emerald Panel */}
              <div className="rounded-2xl border-2 border-[#D4AF37] bg-gradient-to-b from-[#072B15] via-[#062210] to-[#04180B] pt-6 pb-4 px-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.7),inset_0_0_24px_rgba(16,185,129,0.12)] space-y-3">
                {/* Live UTC+3 Countdown Row */}
                <div className="flex items-center justify-center gap-1.5 flex-wrap text-[11px] font-bold text-white/90 pb-1">
                  <span className="text-white/85">Countdown</span>
                  <span className="min-w-[24px] px-1.5 py-0.5 rounded-full border border-[#D4AF37]/80 bg-[#04180B] text-center font-mono tabular-nums text-[#FFE58F]">
                    {countdown.days}
                  </span>
                  <span className="text-white/80">Day</span>
                  <span className="min-w-[24px] px-1.5 py-0.5 rounded-full border border-[#D4AF37]/80 bg-[#04180B] text-center font-mono tabular-nums text-[#FFE58F]">
                    {countdown.hours}
                  </span>
                  <span className="text-white/80">Hour</span>
                  <span className="min-w-[26px] px-1.5 py-0.5 rounded-full border border-[#D4AF37]/80 bg-[#04180B] text-center font-mono tabular-nums text-[#FFE58F]">
                    {countdown.minutes}
                  </span>
                  <span className="text-white/80">Minute</span>
                  <span className="min-w-[26px] px-1.5 py-0.5 rounded-full border border-[#D4AF37]/80 bg-[#04180B] text-center font-mono tabular-nums text-[#FFE58F]">
                    {countdown.seconds}
                  </span>
                  <span className="text-white/80">Second</span>
                </div>

                {/* Task Rows */}
                <div className="space-y-2.5">
                  {visibleTasks.map((task) => {
                    const liveProgress =
                      task.id === 'p_online_6' || task.id === 'o_online_6'
                        ? Math.max(dailyState.progress[task.id] ?? 0, roomVisitorsCount)
                        : dailyState.progress[task.id] ?? 0;
                    const clampedProgress = Math.min(task.target, liveProgress);
                    const isReadyToClaim = clampedProgress >= task.target;
                    const isClaimed = Boolean(dailyState.claimed[task.id]);
                    const progressPct = Math.min(
                      100,
                      Math.round((clampedProgress / Math.max(1, task.target)) * 100)
                    );

                    return (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-xl border border-[#2F6A40] bg-gradient-to-r from-[#0B391C]/95 via-[#0E4322]/90 to-[#093218]/95 px-3 py-3 flex items-center gap-3 shadow-[inset_0_1px_0_rgba(255,236,153,0.14)]"
                      >
                        {/* Left Gold-Rimmed Circular Icon */}
                        <div className="relative w-11 h-11 rounded-full bg-gradient-to-b from-[#6B4F12] via-[#3B2B07] to-[#1D1503] border border-[#FFE074]/75 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(250,204,21,0.28)]">
                          {renderTaskIcon(task.icon)}
                        </div>

                        {/* Middle Title + Gold Progress Track + +1,792,800 Reward */}
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <p className="text-[13px] font-extrabold text-white leading-snug">
                            {task.title}
                          </p>

                          {/* Milestone Rail */}
                          <div className="relative flex items-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                clampedProgress > 0 ? 'bg-[#FACC15]' : 'bg-[#FFE082]/45'
                              }`}
                            />
                            <div className="relative flex-1 h-1.5 rounded-full bg-black/55 border border-[#D4AF37]/30 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#FDE047] via-[#FACC15] to-[#F59E0B] transition-all duration-300"
                                style={{ width: `${progressPct}%` }}
                              />
                            </div>
                            <GoldCoinSvg size={15} />
                          </div>

                          {/* Exact Reward: +1,792,800 */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-mono font-black text-[#FFE066] tabular-nums drop-shadow">
                              +{task.reward.toLocaleString()}
                            </span>
                            {vipLevel > 0 && (
                              <span className="text-[10px] font-extrabold text-[#6EE7B7]">
                                · VIP ×2 ({(task.reward * 2).toLocaleString()})
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right Action Button + (progress/target) */}
                        <div className="flex flex-col items-center gap-1 shrink-0 min-w-[92px]">
                          {isClaimed ? (
                            <span className="w-full min-h-[32px] px-2.5 rounded-full border border-[#D4AF37]/35 bg-black/35 text-[#FDE68A]/75 text-[11px] font-bold flex items-center justify-center">
                              Auto Credited ✓
                            </span>
                          ) : isReadyToClaim ? (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.93 }}
                              animate={{ scale: [1, 1.04, 1] }}
                              transition={{ duration: 1.4, repeat: Infinity }}
                              onClick={() => {
                                const award = vipLevel > 0 ? task.reward * 2 : task.reward;
                                onClaimTask(task);
                                triggerGoldBallBurst(award);
                              }}
                              className="relative overflow-hidden w-full min-h-[32px] px-3 rounded-full bg-gradient-to-b from-[#FFF3A1] via-[#FACC15] to-[#B45309] border border-[#FFFBE6] text-[#241300] text-[11px] font-black shadow-[0_0_16px_rgba(250,204,21,0.75)] cursor-pointer flex items-center justify-center"
                            >
                              <span
                                aria-hidden="true"
                                className="animate-shimmer absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/85 to-transparent pointer-events-none"
                              />
                              <span className="relative">CLAIM</span>
                            </motion.button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onGoToTaskAction(task)}
                              className="relative overflow-hidden w-full min-h-[32px] px-2.5 rounded-full border border-[#FFE074]/85 bg-gradient-to-b from-[#134D29] to-[#082B15] hover:border-[#FFE89E] text-[#FFF4C2] text-[11px] font-bold cursor-pointer flex items-center justify-center shadow-[0_0_10px_rgba(250,204,21,0.18)] active:scale-95 transition-transform"
                            >
                              <span
                                aria-hidden="true"
                                className="animate-shimmer absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
                              />
                              <span className="relative whitespace-nowrap">Go to complete</span>
                            </button>
                          )}

                          <span className="text-[11px] font-mono font-bold text-white/85 tabular-nums">
                            ({clampedProgress}/{task.target})
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Pinned Bottom VIP Double Rewards Banner */}
          <div className="relative z-30 shrink-0 border-t border-[#D4AF37]/60 bg-gradient-to-r from-[#051F10] via-[#0B3B1E] to-[#051F10] px-4 py-2.5 shadow-[0_-10px_30px_rgba(0,0,0,0.85)] overflow-hidden">
            {/* Subtle Moving Sparkle Overlay */}
            <span
              aria-hidden="true"
              className="animate-shimmer absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#FACC15]/15 to-transparent pointer-events-none"
            />
            <div className="relative flex items-center justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-[15px] font-black italic text-gold-metallic tracking-tight drop-shadow">
                    Become VIP
                  </p>
                  <GoldCoinSvg size={16} />
                </div>
                <p className="text-[13px] font-black italic text-[#FFE999] leading-tight">
                  Receive Double Rewards
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={onOpenVip}
                  className="relative overflow-hidden mt-1 inline-flex items-center justify-center gap-1 min-w-[116px] h-[30px] px-5 rounded-full bg-gradient-to-b from-[#FFF3A1] via-[#FACC15] to-[#D97706] border border-[#FFFDE7] text-[#2B1700] text-xs font-black shadow-[0_0_16px_rgba(250,204,21,0.65)] cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="animate-shimmer absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/85 to-transparent pointer-events-none"
                  />
                  <span className="relative">GO ▶</span>
                </motion.button>
              </div>

              {/* Animated Floating Emerald-Gold VIP Crown Artwork */}
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-20 h-20 rounded-2xl overflow-hidden border border-[#FFD700]/65 shadow-[0_0_20px_rgba(250,204,21,0.45)] shrink-0 bg-[#04140A]"
              >
                <img
                  src="/src/assets/images/money_rain_vip_crown_1797277399023.jpg"
                  alt="VIP Double Rewards Crown"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-cover scale-110"
                />
                <motion.span
                  aria-hidden="true"
                  animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className="absolute top-1 right-1.5 text-xs text-[#FFFDE7] drop-shadow-[0_0_6px_#FFD700]"
                >
                  ✦
                </motion.span>
              </motion.div>
            </div>
          </div>

          {/* ==================== RULES POPUP (EXACT SCREENSHOT STYLE) ==================== */}
          <AnimatePresence>
            {rulesOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setRulesOpen(false)}
                className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-5"
              >
                <motion.div
                  initial={{ scale: 0.9, y: 12 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-[355px]"
                >
                  {/* Top Ornate Gold Wings + "Rules" Header */}
                  <div className="relative z-20 -mb-5 flex justify-center">
                    <div className="relative flex items-center justify-center px-10 py-2 rounded-full border-2 border-[#FFE680] bg-gradient-to-r from-[#0C4E26] via-[#1B7D42] to-[#0C4E26] shadow-[0_6px_22px_rgba(0,0,0,0.75),0_0_18px_rgba(250,204,21,0.45)]">
                      <Sparkles className="w-4 h-4 text-[#FFE680] mr-1.5" />
                      <span className="font-display text-lg font-black text-[#FFE999] tracking-wide">
                        Rules
                      </span>
                      <Sparkles className="w-4 h-4 text-[#FFE680] ml-1.5" />
                    </div>
                  </div>

                  {/* Gold-Bordered Deep Emerald Rules Card */}
                  <div className="relative rounded-2xl border-2 border-[#E6B84C] bg-gradient-to-b from-[#0A381C] via-[#072914] to-[#051E0E] pt-8 pb-6 px-5 shadow-[0_20px_50px_rgba(0,0,0,0.85),inset_0_0_30px_rgba(250,204,21,0.12)]">
                    {/* Inner Hairline Gold Border */}
                    <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-[#FFE58F]/35" />

                    <div className="relative z-10 space-y-3.5 text-[13px] leading-relaxed text-[#FFFDF5] font-medium max-h-[60vh] overflow-y-auto pr-1">
                      <p>
                        1. Newcomer tasks and new roomowner tasks can only be completed once by each user.
                      </p>
                      <p>
                        2. Daily personal tasks and daily roomowner tasks can be completed once per user per day. The tasks are reset at UTC+3 00:00:00
                      </p>
                      <p>
                        3. Newcomer tasks and daily personal tasks can only be completed in other people&apos;s rooms, while new roomowner tasks and daily roomowner tasks can only be completed in your own room.
                      </p>
                      <p>
                        4. The gift-giving task only counts room gifts, not private message gifts.
                      </p>
                      <p>
                        5. If a gift is received in a personal room, the roomowner will receive 5% of the value of the gift in coins as a reward.
                      </p>
                      <p>
                        6. Use the same device or the same SIM card to create multiple accounts in any way. You can only receive rewards once for all tasks.
                      </p>
                    </div>
                  </div>

                  {/* Circular X Close Button Below Card */}
                  <div className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setRulesOpen(false)}
                      aria-label="Close Rules"
                      className="w-10 h-10 rounded-full border-2 border-white/75 bg-black/55 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer shadow-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          {/* ==================== EXPLODING GOLD COIN BALL (ONLY COINS NUMBER, NO TEXT) ==================== */}
          <AnimatePresence>
            {ballBurst && (
              <motion.div
                key={ballBurst.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[140] pointer-events-none flex items-center justify-center overflow-hidden"
              >
                {/* Radial Flash */}
                <motion.div
                  initial={{ scale: 0.2, opacity: 0 }}
                  animate={{ scale: [0.2, 2.6, 3.2], opacity: [0, 0.85, 0] }}
                  transition={{ duration: 0.95, delay: 0.42, ease: 'easeOut' }}
                  className="absolute w-44 h-44 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,248,186,0.95) 0%, rgba(250,204,21,0.65) 45%, transparent 75%)',
                  }}
                />

                {/* Expanding Golden Shockwave Ring */}
                <motion.div
                  initial={{ scale: 0.35, opacity: 0 }}
                  animate={{ scale: [0.35, 3.1], opacity: [0, 1, 0] }}
                  transition={{ duration: 0.85, delay: 0.44, ease: 'easeOut' }}
                  className="absolute w-28 h-28 rounded-full border-4 border-[#FFF3A1] shadow-[0_0_40px_rgba(250,204,21,0.95)]"
                />

                {/* Rising Shiny Gold Ball -> Explodes */}
                <motion.div
                  initial={{ y: 150, scale: 0.65, opacity: 1 }}
                  animate={{
                    y: [150, -14, -22],
                    scale: [0.65, 1.3, 1.85],
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 0.62, times: [0, 0.72, 1], ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#FFE680] shadow-[0_0_32px_rgba(255,215,0,0.95),inset_0_2px_8px_rgba(255,255,255,0.75)] bg-[#14260E]"
                >
                  <img
                    src="/src/assets/images/coin_rain_dome_badge_1797277398545.jpg"
                    alt=""
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-cover scale-125"
                  />
                  <span
                    aria-hidden="true"
                    className="animate-shimmer absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                  />
                </motion.div>

                {/* Radial Exploding Coins + Sparkles */}
                {Array.from({ length: 12 }, (_, idx) => {
                  const angle = (idx * 30 * Math.PI) / 180;
                  const radius = idx % 2 === 0 ? 115 : 85;
                  return (
                    <motion.div
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 0.3, opacity: 0, rotate: 0 }}
                      animate={{
                        x: Math.cos(angle) * radius,
                        y: Math.sin(angle) * radius,
                        scale: [0.4, 1.15, 0.7],
                        opacity: [0, 1, 1, 0],
                        rotate: idx % 2 === 0 ? 220 : -220,
                      }}
                      transition={{ duration: 0.95, delay: 0.44, ease: 'easeOut' }}
                      className="absolute flex items-center justify-center"
                    >
                      <GoldCoinSvg size={idx % 2 === 0 ? 26 : 20} />
                    </motion.div>
                  );
                })}

                {/* ONLY Coins Number Exploding From Ball — NO Writing */}
                <motion.div
                  initial={{ scale: 0.35, y: 12, opacity: 0 }}
                  animate={{
                    scale: [0.4, 1.22, 1.05, 1.05],
                    y: [10, -18, -28, -44],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{ duration: 1.35, delay: 0.44, times: [0, 0.25, 0.75, 1], ease: 'easeOut' }}
                  className="absolute flex items-center justify-center gap-2"
                >
                  <GoldCoinSvg size={32} />
                  <span
                    className="text-4xl font-mono font-black tabular-nums tracking-tight text-[#FFF7B2]"
                    style={{
                      textShadow:
                        '0 2px 10px rgba(0,0,0,0.95), 0 0 24px rgba(250,204,21,0.95), 0 0 42px rgba(245,158,11,0.85)',
                    }}
                  >
                    {ballBurst.amount.toLocaleString()}
                  </span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};
