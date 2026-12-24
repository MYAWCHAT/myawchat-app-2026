import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coins, Sparkles, Volume2, VolumeX, Crown, Trophy, Gem } from 'lucide-react';
import { playSpinSound, playWinSound } from '../utils/soundFx';

interface GameItem {
  id: string;
  name: string;
  display: React.ReactNode;
  multiplier: number;
  emoji: string;
}

const ITEMS: GameItem[] = [
  {
    id: 'chicken',
    name: 'دجاجة محمرة',
    display: (
      <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-yellow-300 shadow bg-amber-50 flex items-center justify-center">
        <img
          src="/src/assets/images/roasted_whole_chicken_1796779559194.jpg"
          alt="دجاجة محمرة"
          className="w-full h-full object-cover scale-110"
          referrerPolicy="no-referrer"
        />
      </div>
    ),
    multiplier: 45,
    emoji: '🍗',
  },
  {
    id: 'fish',
    name: 'حوتة',
    display: <span className="text-4xl filter drop-shadow">🐟</span>,
    multiplier: 25,
    emoji: '🐟',
  },
  {
    id: 'drumstick',
    name: 'فخد',
    display: <span className="text-4xl filter drop-shadow">🍗</span>,
    multiplier: 15,
    emoji: '🍗',
  },
  {
    id: 'hotdog',
    name: 'هوت دوغ',
    display: <span className="text-4xl filter drop-shadow">🌭</span>,
    multiplier: 10,
    emoji: '🌭',
  },
  {
    id: 'corn',
    name: 'ذرة',
    display: <span className="text-4xl filter drop-shadow">🌽</span>,
    multiplier: 5,
    emoji: '🌽',
  },
  {
    id: 'strawberry',
    name: 'فريزة',
    display: <span className="text-4xl filter drop-shadow">🍓</span>,
    multiplier: 5,
    emoji: '🍓',
  },
  {
    id: 'eggplant',
    name: 'بادنجان',
    display: <span className="text-4xl filter drop-shadow">🍆</span>,
    multiplier: 5,
    emoji: '🍆',
  },
  {
    id: 'broccoli',
    name: 'بروكلي',
    display: <span className="text-4xl filter drop-shadow">🥦</span>,
    multiplier: 5,
    emoji: '🥦',
  },
];

const CHESTS = [
  { label: '5M', icon: '🎁', color: 'from-amber-700 to-amber-500' },
  { label: '50M', icon: '💰', color: 'from-emerald-700 to-teal-600' },
  { label: '500M', icon: '🏆', color: 'from-red-600 to-amber-600' },
  { label: '250M', icon: '⭐', color: 'from-blue-600 to-cyan-600' },
  { label: '2B', icon: '💎', color: 'from-purple-600 to-indigo-600' },
  { label: '5B', icon: '👑', color: 'from-amber-600 to-yellow-500' },
];

interface JackpotWheelGameProps {
  coins: number;
  onSpinResult: (bet: number, win: number, label: string, isJackpot?: boolean) => void;
  onOpenWallet: () => void;
}

export function JackpotWheelGame({ coins, onSpinResult, onOpenWallet }: JackpotWheelGameProps) {
  const [bet, setBet] = useState<number>(100_000);
  const [auto, setAuto] = useState<boolean>(false);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [jackpotPool, setJackpotPool] = useState<number>(1_094_264_316);
  const [round, setRound] = useState<number>(2351);
  const [resultMsg, setResultMsg] = useState<string>('اختار الرهان واضغط SPIN');
  const [winPopup, setWinPopup] = useState<{ name: string; mult: number; gain: number } | null>(null);
  const [recentHistory, setRecentHistory] = useState<string[]>(['🍗', '🌭', '🥦', '🥦', '🌽', '🍆', '🍗', '🍆']);

  // Live jackpot ticker
  useEffect(() => {
    const t = window.setInterval(() => {
      setJackpotPool((p) => p + Math.floor(Math.random() * 920 + 200));
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  // Auto spin handler
  useEffect(() => {
    if (!auto || spinning) return;
    const at = window.setTimeout(() => {
      spin();
    }, 5000);
    return () => window.clearTimeout(at);
  }, [auto, spinning, bet]);

  const spin = () => {
    if (spinning || coins < bet) {
      if (coins < bet) onOpenWallet();
      return;
    }

    setSpinning(true);
    setWinPopup(null);
    playSpinSound(muted);
    onSpinResult(bet, 0, '');
    setResultMsg('الدوارة تدور... 🦁');

    const winIdx = Math.floor(Math.random() * ITEMS.length);
    const segmentAngle = 360 / ITEMS.length;
    const targetAngle = wheelRotation + 360 * 5 + (360 - winIdx * segmentAngle - wheelRotation % 360);

    setWheelRotation(targetAngle);

    window.setTimeout(() => {
      setActiveIndex(winIdx);
      const item = ITEMS[winIdx];
      const gain = bet * item.multiplier;
      playWinSound(muted, item.multiplier >= 25);
      setSpinning(false);
      setRound((r) => r + 1);
      setResultMsg(`Round: ${round + 1} - خرجات ${item.name} x${item.multiplier} | ربحتي ${gain.toLocaleString()}`);
      setWinPopup({ name: item.name, mult: item.multiplier, gain });
      setRecentHistory((prev) => [item.emoji || '⭐', ...prev.slice(0, 7)]);

      onSpinResult(0, gain, `ربحت +${gain.toLocaleString()} (${item.name} x${item.multiplier})`, item.multiplier >= 25);
    }, 4200);
  };

  const formatBetTxt = (v: number) => (v >= 1_000_000 ? v / 1_000_000 + 'M' : v / 1_000 + 'K');

  return (
    <div dir="rtl" className="max-w-md mx-auto font-sans text-right bg-gradient-to-b from-[#fbe3b5] via-[#f2c782] to-[#deaa56] p-3 sm:p-4 rounded-3xl shadow-2xl border-4 border-[#7c2d12]/50 text-[#1a1204] relative overflow-hidden">
      {/* TOP GREEN GEMS HEADER BAR */}
      <div className="bg-[#0a3d1a] text-white p-3 rounded-2xl flex items-center justify-between text-xs sm:text-sm font-bold shadow-inner border border-emerald-600 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-base">💎</span>
          <span className="font-mono text-emerald-300 font-black text-sm sm:text-base">33,057,605</span>
        </div>
        <div className="flex items-center gap-2 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/40">
          <span className="text-[11px] text-emerald-300">Play 250 🪙 → 1 💎</span>
          <button
            type="button"
            onClick={onOpenWallet}
            className="w-6 h-6 rounded-full bg-emerald-500 text-black font-black flex items-center justify-center hover:scale-105 cursor-pointer text-xs"
          >
            +
          </button>
        </div>
      </div>

      {/* TREASURE CHESTS ROW */}
      <div className="grid grid-cols-6 gap-1 mb-3">
        {CHESTS.map((chest, i) => (
          <div
            key={i}
            className={`bg-gradient-to-b ${chest.color} rounded-xl p-1 text-center text-white border border-yellow-200/50 shadow flex flex-col items-center justify-center`}
          >
            <span className="text-sm sm:text-base">{chest.icon}</span>
            <span className="text-[9px] font-black tracking-tighter text-yellow-100">{chest.label}</span>
          </div>
        ))}
      </div>

      {/* JACKPOT BANNER & SLOT REELS */}
      <div className="text-center mb-3 relative z-10">
        <div className="inline-flex items-center gap-2 text-[#ffd700] font-black text-lg sm:text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase">
          <Crown className="w-5 h-5 text-yellow-400 fill-yellow-400 animate-bounce" />
          <span>JACKPOT</span>
          <Crown className="w-5 h-5 text-yellow-400 fill-yellow-400 animate-bounce" />
        </div>
        <div className="font-mono font-black text-2xl sm:text-3xl text-red-600 drop-shadow-[0_2px_8px_rgba(220,38,38,0.5)] tabular-nums mt-0.5">
          {jackpotPool.toLocaleString('en-US')}
        </div>
        {/* Slot Reels Row (JJ JJ JJ) */}
        <div className="flex justify-center gap-2 my-2">
          {['JJ', 'JJ', 'JJ'].map((slot, i) => (
            <div key={i} className="w-16 h-8 rounded-lg bg-gradient-to-b from-amber-900 to-amber-950 border-2 border-yellow-500/80 flex items-center justify-center text-yellow-300 font-mono font-black text-sm shadow-inner">
              {slot}
            </div>
          ))}
        </div>
      </div>

      {/* WHEEL & TOWER ARENA */}
      <div className="relative w-[300px] h-[300px] sm:w-[330px] sm:h-[330px] mx-auto my-3 flex items-center justify-center bg-gradient-to-br from-[#78350f] via-[#451a03] to-[#291102] rounded-full p-3 shadow-2xl border-4 border-yellow-500/70">
        {/* Golden Pointer Top */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-40 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px] border-t-yellow-300 drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)]" />

        {/* Rotating Wheel Container */}
        <motion.div
          className="w-full h-full rounded-full relative overflow-hidden flex items-center justify-center"
          style={{ rotate: wheelRotation }}
          transition={{ duration: 4.2, ease: [0.15, 0.85, 0.15, 1] }}
        >
          {ITEMS.map((item, idx) => {
            const angle = (idx * 360) / ITEMS.length;
            const isSelected = activeIndex === idx;
            return (
              <div
                key={item.id}
                className={`absolute top-0 left-1/2 w-1/2 h-full origin-left flex items-center justify-end pr-6 transition-opacity ${
                  isSelected ? 'opacity-100 scale-105' : 'opacity-90'
                }`}
                style={{ transform: `rotate(${angle}deg)` }}
              >
                <div
                  className="flex flex-col items-center justify-center text-center drop-shadow-md"
                  style={{ transform: 'rotate(90deg)' }}
                >
                  <div className="bg-amber-100/90 p-2 rounded-2xl shadow-md border border-amber-300 flex items-center justify-center">
                    {item.display}
                  </div>
                  <span className="bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs px-2.5 py-0.5 rounded-full shadow mt-1 tabular-nums border border-white/50">
                    ×{item.multiplier}
                  </span>
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Center Cute Lion in Hat */}
        <div className="absolute z-30 w-24 h-24 rounded-full bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 border-4 border-yellow-300 shadow-[0_0_20px_rgba(0,0,0,0.9)] flex flex-col items-center justify-center text-center overflow-hidden">
          <span className="text-4xl animate-bounce">🦁</span>
          <span className="text-[10px] font-mono text-yellow-200 font-extrabold bg-black/60 px-2 py-0.5 rounded-full">
            -20s-
          </span>
        </div>
      </div>

      {/* WIN POPUP OVERLAY */}
      <AnimatePresence>
        {winPopup && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-x-6 top-1/2 -translate-y-1/2 z-50 bg-slate-950/90 border-2 border-yellow-400 p-4 rounded-2xl text-center shadow-2xl backdrop-blur-md"
          >
            <p className="text-yellow-400 font-bold text-xs">مبروك الفوز الكبير! 🎉</p>
            <p className="text-xl font-black text-white font-mono my-1 tabular-nums">
              +{winPopup.gain.toLocaleString('en-US')} 🪙
            </p>
            <p className="text-xs text-slate-300">({winPopup.name} x{winPopup.mult})</p>
            <button
              type="button"
              onClick={() => setWinPopup(null)}
              className="mt-3 bg-yellow-500 text-black font-black text-xs px-4 py-1.5 rounded-full shadow cursor-pointer hover:bg-yellow-400"
            >
              استمرار
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RESULT HISTORY STRIP */}
      <div className="bg-[#451a03] p-2 rounded-xl flex items-center justify-between gap-1 overflow-x-auto no-scrollbar border border-amber-600/50 mb-2">
        <span className="text-[11px] font-black text-amber-400 shrink-0 px-1">RESULT</span>
        <div className="flex items-center gap-1.5">
          {recentHistory.map((icon, idx) => (
            <span key={idx} className="w-6 h-6 rounded-lg bg-amber-950/80 flex items-center justify-center text-xs shadow">
              {icon}
            </span>
          ))}
        </div>
      </div>

      {/* ROUND RESULT WHITE PILL */}
      <div className="bg-white/95 text-slate-900 px-3.5 py-2 rounded-2xl font-bold text-xs shadow-md border border-amber-300 mb-3 text-center truncate">
        {resultMsg}
      </div>

      {/* BET BUTTONS (10K / 100K / 1M / 10M) */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {[10_000, 100_000, 1_000_000, 10_000_000].map((v) => {
          const isSelected = bet === v;
          return (
            <button
              key={v}
              type="button"
              disabled={spinning}
              onClick={() => setBet(v)}
              className={`py-3 rounded-2xl text-white font-black text-xs sm:text-sm shadow transition-transform active:scale-95 cursor-pointer border border-white/30 ${
                isSelected
                  ? 'bg-gradient-to-br from-purple-700 via-purple-600 to-indigo-800 ring-2 ring-yellow-400 scale-105 shadow-purple-900/50'
                  : 'bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-800 hover:brightness-110'
              }`}
            >
              {formatBetTxt(v)}
            </button>
          );
        })}
      </div>

      {/* USER STATS FOOTER BAR */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-[#5c2807] text-white px-3 py-2 rounded-xl border border-amber-600/50 flex items-center justify-between text-xs">
          <span className="text-amber-300 font-bold">U.S.M 🇺🇸</span>
          <span className="font-mono font-black text-yellow-300">{coins.toLocaleString('en-US')}</span>
        </div>
        <div className="bg-[#5c2807] text-white px-3 py-2 rounded-xl border border-amber-600/50 flex items-center justify-between text-xs">
          <span className="text-amber-300 font-bold">Today's Prize</span>
          <span className="font-mono font-black text-yellow-300">3,310,177</span>
        </div>
      </div>

      {/* SPIN & AUTO BUTTONS */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={spinning}
          onClick={spin}
          className="flex-1 py-3.5 bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 text-white rounded-2xl text-base font-black shadow-[0_6px_22px_rgba(234,88,12,0.6)] hover:brightness-110 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          <span>{spinning ? 'كتدور...' : `SPIN (${formatBetTxt(bet)})`}</span>
        </button>

        <button
          type="button"
          onClick={() => setAuto(!auto)}
          className={`py-3.5 px-6 rounded-2xl font-black text-sm text-white shadow cursor-pointer transition-colors ${
            auto
              ? 'bg-red-600 animate-pulse shadow-red-700/60'
              : 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:brightness-110 shadow-emerald-800/50'
          }`}
        >
          {auto ? 'AUTO ON' : 'AUTO'}
        </button>
      </div>
    </div>
  );
}
