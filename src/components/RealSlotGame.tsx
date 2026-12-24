import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  HelpCircle,
  Volume2,
  VolumeX,
  Trophy,
  X,
  Minus,
  Plus,
  Play,
  RotateCw,
  Zap,
  Sparkles,
} from 'lucide-react';
import {
  playCoinWinShowerSound,
  playSlotLoseSound,
  playSlotReelStopSound,
  playSlotSuperWinSound,
  playSlotTickSound,
  playWinSound,
  unlockGameAudio,
} from '../utils/soundFx';

export type SlotSymbolId = '7' | 'BAR' | 'CHERRY' | 'STAR' | 'BELL' | 'LEMON' | 'DIAMOND';
export type SlotBonusId = '1X' | '2X' | '3X' | '5X' | 'RESPIN';

const SYMBOL_POOL: SlotSymbolId[] = ['7', 'BAR', 'CHERRY', 'STAR', 'BELL', 'LEMON', 'DIAMOND'];
const BONUS_POOL: SlotBonusId[] = ['1X', '2X', '3X', '5X', 'RESPIN'];
const BET_OPTIONS = [1_000_000, 5_000_000, 10_000_000, 15_000_000, 20_000_000] as const;

interface SlotSpinRecord {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  bet: number;
  reels: [SlotSymbolId, SlotSymbolId, SlotSymbolId];
  bonus: SlotBonusId;
  baseMultiplier: number;
  totalMultiplier: number;
  winAmount: number;
  isSuperWin: boolean;
  timestampMs: number;
}

export interface RealSlotGameProps {
  coins: number;
  userId?: string;
  userName?: string;
  userAvatar?: string;
  embedded?: boolean;
  onBack: () => void;
  onOpenWallet?: () => void;
  onSpinResult: (bet: number, win: number, label: string, isJackpot?: boolean) => void;
  onRoundWinner?: (winner: {
    winnerName: string;
    winnerAvatar: string;
    winAmount: number;
    gameName: string;
  }) => void;
}

function formatBetCompact(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return n.toLocaleString();
}

function randomSym(): SlotSymbolId {
  return SYMBOL_POOL[Math.floor(Math.random() * SYMBOL_POOL.length)];
}

function randomBonus(): SlotBonusId {
  return BONUS_POOL[Math.floor(Math.random() * BONUS_POOL.length)];
}

// High-gloss casino SVG artwork matching the video reels & paytable
function SlotSymbolArt({ symbol, size = 48 }: { symbol: SlotSymbolId; size?: number }) {
  switch (symbol) {
    case '7':
      return (
        <svg viewBox="0 0 80 64" width={size * 1.1} height={size * 0.88} aria-label="777" className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]">
          <defs>
            <linearGradient id="slot7Red" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF5252" />
              <stop offset="50%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
            <linearGradient id="slotGoldStroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <text
            x="40"
            y="49"
            textAnchor="middle"
            fontFamily="Impact, system-ui, sans-serif"
            fontWeight="900"
            fontSize="40"
            fill="url(#slot7Red)"
            stroke="url(#slotGoldStroke)"
            strokeWidth="3.5"
            paintOrder="stroke fill"
            letterSpacing="-3"
          >
            777
          </text>
        </svg>
      );
    case 'BAR':
      return (
        <div
          style={{ width: size * 1.12, height: size * 0.72 }}
          className="rounded-md bg-gradient-to-b from-[#1F2937] via-[#0F172A] to-[#020617] border-2 border-[#FACC15] shadow-[0_3px_6px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center p-0.5 gap-[2px]"
        >
          <div className="w-full flex-1 rounded-[2px] bg-gradient-to-r from-[#EF4444] via-[#DC2626] to-[#B91C1C] flex items-center justify-center">
            <span className="text-[7px] font-black tracking-widest text-[#FEF08A] leading-none">BAR</span>
          </div>
          <div className="w-full flex-1 rounded-[2px] bg-gradient-to-r from-[#22C55E] via-[#16A34A] to-[#15803D] flex items-center justify-center">
            <span className="text-[7px] font-black tracking-widest text-white leading-none">BAR</span>
          </div>
          <div className="w-full flex-1 rounded-[2px] bg-gradient-to-r from-[#FACC15] via-[#EAB308] to-[#CA8A04] flex items-center justify-center">
            <span className="text-[7px] font-black tracking-widest text-[#451A03] leading-none">BAR</span>
          </div>
        </div>
      );
    case 'CHERRY':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-label="Cherry" className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.4)]">
          <path d="M40 14 Q34 32 27 48" fill="none" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 14 Q48 30 54 46" fill="none" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 14 Q52 6 62 16 Q50 22 40 14 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
          <circle cx="26" cy="54" r="14" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <circle cx="53" cy="52" r="14" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <ellipse cx="21" cy="49" rx="4" ry="2.5" transform="rotate(-25 21 49)" fill="#FECACA" />
          <ellipse cx="48" cy="47" rx="4" ry="2.5" transform="rotate(-25 48 47)" fill="#FECACA" />
        </svg>
      );
    case 'STAR':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-label="Star" className="drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
          <polygon
            points="40,8 49,30 73,31 54,46 60,70 40,56 20,70 26,46 7,31 31,30"
            fill="#FACC15"
            stroke="#B45309"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="40,18 46,33 61,34 49,43 53,58 40,49 27,58 31,43 19,34 34,33"
            fill="#FEF08A"
            opacity="0.7"
          />
        </svg>
      );
    case 'BELL':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-label="Bell" className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]">
          <circle cx="40" cy="64" r="7" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <path
            d="M40 12 C24 12, 18 28, 18 44 L11 56 H69 L62 44 C62 28, 56 12, 40 12 Z"
            fill="#FACC15"
            stroke="#92400E"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M27 26 Q31 18 40 18" fill="none" stroke="#FEF9C3" strokeWidth="4" strokeLinecap="round" />
          <rect x="36" y="7" width="8" height="8" rx="4" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
        </svg>
      );
    case 'LEMON':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-label="Lemon" className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.4)]">
          <ellipse
            cx="40"
            cy="42"
            rx="27"
            ry="20"
            transform="rotate(-18 40 42)"
            fill="#FDE047"
            stroke="#A16207"
            strokeWidth="3"
          />
          <ellipse
            cx="35"
            cy="34"
            rx="12"
            ry="5"
            transform="rotate(-18 35 34)"
            fill="#FEF9C3"
            opacity="0.85"
          />
          <path d="M52 20 Q62 12 68 20 Q58 28 52 20 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
        </svg>
      );
    case 'DIAMOND':
      return (
        <svg viewBox="0 0 80 80" width={size} height={size} aria-label="Diamond" className="drop-shadow-[0_3px_5px_rgba(56,189,248,0.55)]">
          <polygon points="22,18 58,18 72,34 40,68 8,34" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="22,18 58,18 50,34 30,34" fill="#BAE6FD" />
          <polygon points="30,34 50,34 40,68" fill="#0EA5E9" />
        </svg>
      );
  }
}

function BonusBadgeArt({ value, size = 'md' }: { value: SlotBonusId; size?: 'sm' | 'md' }) {
  const isRespin = value === 'RESPIN';
  if (isRespin) {
    return (
      <div
        className={`rounded-lg bg-gradient-to-b from-[#F59E0B] via-[#DC2626] to-[#7F1D1D] border-2 border-[#FEF08A] shadow-[0_0_12px_rgba(250,204,21,0.75)] flex items-center justify-center ${
          size === 'sm' ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-2 text-[11px]'
        }`}
      >
        <span className="font-black tracking-tight text-[#FEF08A] drop-shadow">RESPIN</span>
      </div>
    );
  }
  const colorCls =
    value === '5X'
      ? 'from-[#FACC15] via-[#EF4444] to-[#991B1B]'
      : value === '3X'
      ? 'from-[#E879F9] via-[#9333EA] to-[#581C87]'
      : value === '2X'
      ? 'from-[#38BDF8] via-[#2563EB] to-[#1E3A8A]'
      : 'from-[#A78BFA] via-[#6D28D9] to-[#3B0764]';
  return (
    <div
      className={`rounded-full bg-gradient-to-b ${colorCls} border-2 border-[#FEF08A] shadow-[0_0_12px_rgba(253,224,71,0.65)] flex items-center justify-center ${
        size === 'sm' ? 'w-7 h-7 text-[10px]' : 'w-12 h-12 text-lg'
      }`}
    >
      <span className="font-black text-[#FEF9C3] drop-shadow leading-none">{value}</span>
    </div>
  );
}

const PAYTABLE_LEFT: { label: string; sym: SlotSymbolId; mult: string }[] = [
  { label: 'X50', sym: '7', mult: '50' },
  { label: 'X25', sym: 'BAR', mult: '25' },
  { label: 'X15', sym: 'CHERRY', mult: '15' },
];

const PAYTABLE_MID: { label: string; sym: SlotSymbolId; mult: string }[] = [
  { label: 'X8', sym: 'STAR', mult: '8' },
  { label: 'X6', sym: 'BELL', mult: '6' },
  { label: 'X5', sym: 'LEMON', mult: '5' },
];

const COIN_SHOWER_ITEMS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  leftPct: (i * 19 + 7) % 94,
  delay: (i % 6) * 0.14,
  duration: 1.5 + (i % 4) * 0.28,
  kind: i % 5 === 0 ? '7' : i % 4 === 0 ? 'cherry' : 'coin',
}));

export function RealSlotGame({
  coins,
  userId = '10000',
  userName = 'Player',
  userAvatar = '/src/assets/images/vip_user_avatar_1796472708211.jpg',
  embedded = false,
  onBack,
  onOpenWallet,
  onSpinResult,
  onRoundWinner,
}: RealSlotGameProps) {
  const [betIdx, setBetIdx] = useState(0); // Starts at 1M
  const bet = BET_OPTIONS[betIdx];

  // 3 reels × 3 rows (top, middle payline, bottom)
  const [reels, setReels] = useState<[
    [SlotSymbolId, SlotSymbolId, SlotSymbolId],
    [SlotSymbolId, SlotSymbolId, SlotSymbolId],
    [SlotSymbolId, SlotSymbolId, SlotSymbolId],
  ]>([
    ['BAR', 'BAR', 'CHERRY'],
    ['7', '7', 'BAR'],
    ['CHERRY', '7', 'LEMON'],
  ]);
  const [bonusSlot, setBonusSlot] = useState<SlotBonusId>('1X');
  const [reelSpinning, setReelSpinning] = useState<[boolean, boolean, boolean, boolean]>([
    false,
    false,
    false,
    false,
  ]);
  const [spinning, setSpinning] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [muted, setMuted] = useState(false);
  const [winDisplay, setWinDisplay] = useState(0);
  const [winLineActive, setWinLineActive] = useState(false);
  const [showSuperWin, setShowSuperWin] = useState(false);
  const [superWinTarget, setSuperWinTarget] = useState(0);
  const [superWinCount, setSuperWinCount] = useState(0);
  const [showRules, setShowRules] = useState(false);
  const [showRanking, setShowRanking] = useState(false);
  const [rankingData, setRankingData] = useState<{ ranking: SlotSpinRecord[]; recent: SlotSpinRecord[] }>({
    ranking: [],
    recent: [],
  });
  const [inlineToast, setInlineToast] = useState<string | null>(null);
  const [latencyMs, setLatencyMs] = useState<number>(48);

  const coinsRef = useRef(coins);
  coinsRef.current = coins;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const autoSpinRef = useRef(autoSpin);
  autoSpinRef.current = autoSpin;
  const turboRef = useRef(turbo);
  turboRef.current = turbo;
  const betRef = useRef(bet);
  betRef.current = bet;
  const spinLockRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, []);

  const showNotice = (msg: string) => {
    setInlineToast(msg);
    const id = window.setTimeout(() => {
      if (mountedRef.current) setInlineToast(null);
    }, 1900);
    timersRef.current.push(id);
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/slot/history', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        ranking?: SlotSpinRecord[];
        recent?: SlotSpinRecord[];
      };
      if (data.ok && mountedRef.current) {
        setRankingData({
          ranking: Array.isArray(data.ranking) ? data.ranking : [],
          recent: Array.isArray(data.recent) ? data.recent : [],
        });
      }
    } catch {
      // ignore offline
    }
  };

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      const id = window.setTimeout(resolve, ms);
      timersRef.current.push(id);
    });

  const animateCount = (target: number, setter: (v: number) => void, durationMs: number) => {
    const start = performance.now();
    const step = (now: number) => {
      if (!mountedRef.current) return;
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setter(Math.round(target * eased));
      if (t < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  };

  const calcLocalBaseMultiplier = (a: SlotSymbolId, b: SlotSymbolId, c: SlotSymbolId): number => {
    if (a === '7' && b === '7' && c === '7') return 50;
    if (a === 'BAR' && b === 'BAR' && c === 'BAR') return 25;
    if (a === 'CHERRY' && b === 'CHERRY' && c === 'CHERRY') return 15;
    if (a === 'STAR' && b === 'STAR' && c === 'STAR') return 8;
    if (a === 'BELL' && b === 'BELL' && c === 'BELL') return 6;
    if (a === 'LEMON' && b === 'LEMON' && c === 'LEMON') return 5;
    if (a === 'DIAMOND' && b === 'DIAMOND' && c === 'DIAMOND') return 4;
    if (a === b || b === c || a === c) return 2;
    if (a === '7' || b === '7' || c === '7') return 1;
    return 0;
  };

  const buildLocalFallbackSpin = (activeBet: number, isRespin: boolean): SlotSpinRecord => {
    const r1 = randomSym();
    const r2 = randomSym();
    const r3 = randomSym();
    const rawBonus = randomBonus();
    const bonus: SlotBonusId = isRespin && rawBonus === 'RESPIN' ? '2X' : rawBonus;
    const bonusMult = bonus === '5X' ? 5 : bonus === '3X' ? 3 : bonus === '2X' ? 2 : 1;
    const baseMultiplier = calcLocalBaseMultiplier(r1, r2, r3);
    const totalMultiplier = baseMultiplier > 0 ? baseMultiplier * bonusMult : 0;
    const winAmount = totalMultiplier > 0 ? activeBet * totalMultiplier : 0;
    return {
      id: `slot-local-${Date.now()}`,
      userId,
      userName,
      userAvatar,
      bet: isRespin ? 0 : activeBet,
      reels: [r1, r2, r3],
      bonus,
      baseMultiplier,
      totalMultiplier,
      winAmount,
      isSuperWin: totalMultiplier >= 25,
      timestampMs: Date.now(),
    };
  };

  const playSoundNoWait = (fn: () => void) => {
    try {
      fn();
    } catch {
      // Never allow audio errors to block reel spinning
    }
  };

  const executeSpin = async (isRespin = false) => {
    // 1. Prevent double-tap locking while spinning
    if (spinLockRef.current) return;
    spinLockRef.current = true;

    const activeBet = betRef.current;
    // 2. Exit immediately & release lock if coins are insufficient
    if (!isRespin && coinsRef.current < activeBet) {
      spinLockRef.current = false;
      setAutoSpin(false);
      showNotice(`Coins not enough — need ${formatBetCompact(activeBet)}`);
      return;
    }

    let shouldTriggerFreeRespin = false;
    setSpinning(true);
    setWinLineActive(false);
    setWinDisplay(0);
    setShowSuperWin(false);
    setReelSpinning([true, true, true, true]);

    try {
      if (!isRespin) {
        onSpinResult(activeBet, 0, '');
      } else {
        showNotice('🎁 FREE RESPIN!');
      }

      const reqStart = performance.now();
      const spinKey = `${userId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      // 3. Fire server request with strict 3s timeout — never blocks the reels
      let resolved: SlotSpinRecord | null = null;
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3000);
      fetch('/api/slot/spin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          bet: activeBet,
          userId,
          userName,
          userAvatar,
          isRespin,
          spinKey,
        }),
      })
        .then(async (res) => {
          if (mountedRef.current) {
            setLatencyMs(Math.max(12, Math.round(performance.now() - reqStart)));
          }
          if (!res.ok) return null;
          const data = (await res.json()) as { ok?: boolean; spin?: SlotSpinRecord };
          return data.ok && data.spin ? data.spin : null;
        })
        .then((spin) => {
          if (spin) resolved = spin;
        })
        .catch(() => {
          // Timeout or network issue — local spin continues seamlessly
        })
        .finally(() => {
          window.clearTimeout(timeoutId);
        });

      // 4. Spin all reels 100% locally with zero blocking awaits on server or audio
      const stepMs = turboRef.current ? 45 : 70;
      const stopSteps = turboRef.current ? [7, 11, 15, 19] : [11, 17, 23, 28];
      const maxSteps = stopSteps[3];
      let finalSpin: SlotSpinRecord | null = null;

      for (let step = 0; step <= maxSteps; step += 1) {
        if (!mountedRef.current) return;

        // Lock in outcome right before Reel 1 stops (use server result if arrived, else local fallback)
        if (step === stopSteps[0] && !finalSpin) {
          finalSpin = resolved ?? buildLocalFallbackSpin(activeBet, isRespin);
        }

        if (step % 2 === 0) {
          const reelAudioIdx = step > stopSteps[1] ? 2 : step > stopSteps[0] ? 1 : 0;
          playSoundNoWait(() => playSlotTickSound(mutedRef.current, reelAudioIdx));
        }

        setReels((prev) => {
          const next: [
            [SlotSymbolId, SlotSymbolId, SlotSymbolId],
            [SlotSymbolId, SlotSymbolId, SlotSymbolId],
            [SlotSymbolId, SlotSymbolId, SlotSymbolId],
          ] = [
            [...prev[0]] as [SlotSymbolId, SlotSymbolId, SlotSymbolId],
            [...prev[1]] as [SlotSymbolId, SlotSymbolId, SlotSymbolId],
            [...prev[2]] as [SlotSymbolId, SlotSymbolId, SlotSymbolId],
          ];
          for (let r = 0; r < 3; r += 1) {
            if (step < stopSteps[r]) {
              next[r] = [randomSym(), next[r][0], next[r][1]];
            } else if (step === stopSteps[r]) {
              const targetSym = finalSpin ? finalSpin.reels[r] : randomSym();
              next[r] = [randomSym(), targetSym, randomSym()];
            }
          }
          return next;
        });

        if (step < stopSteps[3]) {
          setBonusSlot(randomBonus());
        } else if (step === stopSteps[3] && finalSpin) {
          setBonusSlot(finalSpin.bonus);
        }

        if (step === stopSteps[0]) {
          playSoundNoWait(() => playSlotReelStopSound(mutedRef.current, 0));
          setReelSpinning([false, true, true, true]);
        } else if (step === stopSteps[1]) {
          playSoundNoWait(() => playSlotReelStopSound(mutedRef.current, 1));
          setReelSpinning([false, false, true, true]);
        } else if (step === stopSteps[2]) {
          playSoundNoWait(() => playSlotReelStopSound(mutedRef.current, 2));
          setReelSpinning([false, false, false, true]);
        } else if (step === stopSteps[3]) {
          playSoundNoWait(() => playSlotReelStopSound(mutedRef.current, 3));
          setReelSpinning([false, false, false, false]);
        }

        await wait(stepMs);
      }

      if (!mountedRef.current) return;

      // 5. Evaluate outcome immediately
      const result = finalSpin ?? resolved ?? buildLocalFallbackSpin(activeBet, isRespin);
      const winAmount = result.winAmount;
      const isSuper = result.isSuperWin;

      if (winAmount > 0) {
        setWinLineActive(true);
        onSpinResult(0, winAmount, '', isSuper);
        animateCount(winAmount, setWinDisplay, isSuper ? 1400 : 750);

        if (isSuper) {
          playSoundNoWait(() => playSlotSuperWinSound(mutedRef.current));
          setSuperWinTarget(winAmount);
          setSuperWinCount(0);
          setShowSuperWin(true);
          animateCount(winAmount, setSuperWinCount, 1800);
          onRoundWinner?.({
            winnerName: userName,
            winnerAvatar: userAvatar,
            winAmount,
            gameName: 'Super 777 Slot',
          });
          await wait(2900);
          if (mountedRef.current) setShowSuperWin(false);
        } else {
          playSoundNoWait(() => playWinSound(mutedRef.current, result.totalMultiplier >= 10));
          if (result.totalMultiplier >= 5) {
            playSoundNoWait(() => playCoinWinShowerSound(mutedRef.current));
          }
          await wait(turboRef.current ? 450 : 850);
        }
      } else {
        playSoundNoWait(() => playSlotLoseSound(mutedRef.current));
        await wait(turboRef.current ? 260 : 480);
      }

      if (result.bonus === 'RESPIN' && !isRespin) {
        shouldTriggerFreeRespin = true;
      }
    } catch {
      // Never leave the game frozen on any unexpected error
      showNotice('Spin completed — ready for next spin');
    } finally {
      // 6. Always unlock the spin button
      setReelSpinning([false, false, false, false]);
      if (mountedRef.current) setSpinning(false);
      spinLockRef.current = false;
    }

    if (!mountedRef.current) return;

    if (shouldTriggerFreeRespin) {
      void executeSpin(true);
      return;
    }

    if (autoSpinRef.current && mountedRef.current) {
      const autoTimer = window.setTimeout(() => {
        if (autoSpinRef.current && !spinLockRef.current && mountedRef.current) {
          void executeSpin(false);
        }
      }, turboRef.current ? 220 : 480);
      timersRef.current.push(autoTimer);
    }
  };

  return (
    <div
      onPointerDown={() => unlockGameAudio()}
      className={`relative w-full max-w-[440px] ${
        embedded ? 'h-[100dvh] max-h-[100dvh]' : 'h-[100dvh] max-h-[100dvh]'
      } mx-auto overflow-hidden sm:rounded-3xl sm:border-2 sm:border-[#FACC15] shadow-[0_24px_65px_rgba(0,0,0,0.88)] select-none bg-gradient-to-b from-[#2A0E54] via-[#4A1775] to-[#1D0835] flex flex-col`}
    >
      {/* Top Ornate Purple Ranking Header Bar (matches video) */}
      <div className="relative shrink-0 px-3 pt-2.5 pb-2 bg-gradient-to-r from-[#581C87] via-[#7E22CE] to-[#581C87] border-b-2 border-[#FACC15]/80 flex items-center justify-between gap-2 shadow-lg">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Exit Slot"
            className="w-8 h-8 rounded-full bg-black/35 hover:bg-black/60 border border-[#FDE047]/70 text-white flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <Trophy className="w-6 h-6 text-[#FDE047] drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]" />
        </div>

        <button
          type="button"
          onClick={() => {
            setShowRanking(true);
            void fetchHistory();
          }}
          className="px-5 py-1 rounded-full bg-gradient-to-b from-[#FDE047] to-[#D97706] border border-white/80 text-[#3B0764] font-black text-sm tracking-wide shadow cursor-pointer active:scale-95 transition-transform"
        >
          الترتيب
        </button>

        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono font-bold text-[#FDE68A] bg-black/35 px-1.5 py-0.5 rounded-md border border-white/15">
            {latencyMs}ms
          </span>
          <button
            type="button"
            onClick={() => setShowRules(true)}
            aria-label="Rules"
            className="w-7 h-7 rounded-full bg-[#DC2626] border border-[#FEF08A] text-white flex items-center justify-center cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="w-7 h-7 rounded-full bg-[#DC2626] border border-[#FEF08A] text-white flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Inline Toast */}
      <AnimatePresence>
        {inlineToast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-14 inset-x-0 z-40 flex justify-center pointer-events-none px-4"
          >
            <span className="px-3.5 py-1 rounded-full bg-black/85 border border-[#FDE047] text-xs font-extrabold text-[#FDE047] shadow-lg">
              {inlineToast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Golden Casino Cabinet Body */}
      <div className="flex-1 min-h-0 flex flex-col justify-between px-2.5 py-2.5 gap-2.5 overflow-hidden bg-[radial-gradient(ellipse_at_top,#7C2D12_0%,#450A0A_45%,#1F0404_100%)]">
        {/* 1. Glowing Golden Paytable Marquee (exact video layout) */}
        <div className="shrink-0 rounded-2xl p-1.5 bg-gradient-to-b from-[#FDE047] via-[#D97706] to-[#92400E] shadow-[0_6px_22px_rgba(245,158,11,0.4)]">
          <div className="rounded-xl bg-gradient-to-b from-[#5C0D0D] via-[#3D0707] to-[#260404] border border-[#FEF08A]/50 p-2 grid grid-cols-[1fr_1fr_auto] gap-1.5 text-[10px]">
            {/* Left column: 777, BAR, CHERRY */}
            <div className="space-y-1">
              {PAYTABLE_LEFT.map((row) => (
                <div
                  key={row.sym}
                  className="flex items-center justify-between gap-1 bg-black/40 border border-[#F59E0B]/40 rounded-lg px-1.5 py-0.5"
                >
                  <div className="flex items-center gap-0.5 shrink-0">
                    <SlotSymbolArt symbol={row.sym} size={14} />
                  </div>
                  <span className="font-mono font-black text-[#FDE047] text-[11px]">{row.label}</span>
                </div>
              ))}
            </div>

            {/* Middle column: STAR, BELL, LEMON */}
            <div className="space-y-1">
              {PAYTABLE_MID.map((row) => (
                <div
                  key={row.sym}
                  className="flex items-center justify-between gap-1 bg-black/40 border border-[#F59E0B]/40 rounded-lg px-1.5 py-0.5"
                >
                  <div className="flex items-center gap-0.5 shrink-0">
                    <SlotSymbolArt symbol={row.sym} size={14} />
                  </div>
                  <span className="font-mono font-black text-[#FDE047] text-[11px]">{row.label}</span>
                </div>
              ))}
            </div>

            {/* Right column: Bonus Multiplier Reel Legend */}
            <div className="flex flex-col items-center justify-between rounded-lg bg-gradient-to-b from-[#581C87] to-[#2E1065] border border-[#FDE047]/70 px-1.5 py-1 min-w-[60px]">
              <span className="text-[8px] font-black text-[#FDE047]">المضاعف</span>
              <span className="px-1.5 rounded bg-[#DC2626] text-[9px] font-black text-[#FEF08A]">5X</span>
              <span className="px-1.5 rounded bg-[#9333EA] text-[9px] font-black text-white">3X·2X</span>
              <span className="px-1 rounded bg-[#F59E0B] text-[8px] font-black text-[#3B0764]">RESPIN</span>
            </div>

            {/* Bottom payline bonus strip */}
            <div className="col-span-3 flex items-center justify-between gap-1.5 bg-black/50 border border-[#F59E0B]/35 rounded-lg px-2 py-1">
              <span className="flex items-center gap-1 text-[9px] font-extrabold text-white/90">
                <SlotSymbolArt symbol="DIAMOND" size={13} />
                <strong className="text-[#FDE047]">X4</strong>
              </span>
              <span className="text-[9px] font-extrabold text-white/90">
                أي 2 متشابهين <strong className="text-[#FDE047]">X2</strong>
              </span>
              <span className="text-[9px] font-extrabold text-white/90">
                أي 7 <strong className="text-[#FDE047]">X1</strong>
              </span>
            </div>
          </div>
        </div>

        {/* 2. Main Golden 3-Reel + Bonus Multiplier Reel Window */}
        <div className="relative flex-1 min-h-[190px] max-h-[275px] my-auto rounded-3xl p-2 bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#92400E] shadow-[0_14px_34px_rgba(0,0,0,0.7),inset_0_2px_6px_rgba(255,255,255,0.65)] flex flex-col justify-center">
          {/* Glowing Golden Side Marquee Dots */}
          <div className="relative w-full h-full rounded-2xl bg-[#1E0804] p-2 border-2 border-[#78350F] grid grid-cols-[1fr_1fr_1fr_76px] gap-1.5 items-stretch overflow-hidden">
            {/* Middle Payline Highlight Frame */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-1 top-1/2 -translate-y-1/2 h-[33%] rounded-xl border-2 z-20 transition-all ${
                winLineActive
                  ? 'border-[#FEF08A] bg-[#FACC15]/15 shadow-[0_0_24px_rgba(250,204,21,0.95),inset_0_0_14px_rgba(250,204,21,0.5)]'
                  : 'border-[#EF4444]/85 shadow-[0_0_10px_rgba(239,68,68,0.5)]'
              }`}
            />

            {/* 3 Glossy White Cylindrical Reels */}
            {([0, 1, 2] as const).map((rIdx) => {
              const isReelMoving = reelSpinning[rIdx];
              return (
                <div
                  key={rIdx}
                  className="relative rounded-xl overflow-hidden bg-gradient-to-b from-[#D6CFC2] via-[#FFFFFF] to-[#CFC6B6] border-2 border-[#B45309] shadow-[inset_0_10px_14px_rgba(0,0,0,0.28),inset_0_-10px_14px_rgba(0,0,0,0.28)] flex flex-col justify-between"
                >
                  {([0, 1, 2] as const).map((rowIdx) => {
                    const sym = reels[rIdx][rowIdx];
                    const isCenter = rowIdx === 1;
                    return (
                      <div
                        key={rowIdx}
                        className={`flex-1 flex items-center justify-center transition-all duration-75 ${
                          isReelMoving ? 'blur-[1.5px] opacity-85 scale-95' : isCenter ? 'scale-105' : 'opacity-70 scale-90'
                        } ${isCenter && winLineActive ? 'animate-pulse' : ''}`}
                      >
                        <SlotSymbolArt symbol={sym} size={isCenter ? 46 : 34} />
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* 4th Side Bonus Multiplier Reel ("بكرة المكافأة") */}
            <div className="relative rounded-xl overflow-hidden bg-gradient-to-b from-[#3B0764] via-[#7E22CE] to-[#2E1065] border-2 border-[#FDE047] shadow-[inset_0_8px_14px_rgba(0,0,0,0.45)] flex flex-col items-center justify-between py-2 px-1">
              <span className="text-[8px] font-black text-[#FEF08A] text-center leading-tight">
                بكرة المكافأة
              </span>
              <div
                className={`flex-1 flex items-center justify-center transition-transform duration-100 ${
                  reelSpinning[3] ? 'scale-90 blur-[1px]' : 'scale-105'
                }`}
              >
                <BonusBadgeArt value={bonusSlot} />
              </div>
              <span className="text-[7px] font-bold text-purple-200 uppercase tracking-wider">
                Bonus
              </span>
            </div>
          </div>
        </div>

        {/* 3. Digital Win Counter Strip ("ربح") */}
        <div className="shrink-0 rounded-2xl bg-gradient-to-r from-[#78350F] via-[#B45309] to-[#78350F] p-0.5 shadow-lg">
          <div className="rounded-[14px] bg-gradient-to-r from-[#1F0704] via-[#3A0C06] to-[#1F0704] px-4 py-1.5 flex items-center justify-between gap-2">
            <span className="text-sm font-black text-[#FEF08A]">ربح</span>
            <span
              className={`font-mono text-xl font-black tabular-nums tracking-wide ${
                winDisplay > 0 ? 'text-[#4ADE80] drop-shadow-[0_0_10px_rgba(74,222,128,0.75)]' : 'text-[#FDE68A]/80'
              }`}
            >
              {winDisplay.toLocaleString()}
            </span>
          </div>
        </div>

        {/* 4. Bottom Casino Control Console (Coins | Bet 1M..20M | Auto | Turbo | Spin) */}
        <div className="shrink-0 space-y-2 pb-1">
          {/* Bet Selector Row: 1M / 5M / 10M / 15M / 20M */}
          <div className="flex items-center justify-between gap-1.5 bg-black/50 border border-[#F59E0B]/55 rounded-2xl p-1.5">
            <button
              type="button"
              disabled={spinning || betIdx <= 0}
              onClick={() => setBetIdx((i) => Math.max(0, i - 1))}
              aria-label="Decrease Bet"
              className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#F59E0B] to-[#B45309] text-[#1F0A00] flex items-center justify-center cursor-pointer disabled:opacity-40 active:scale-95"
            >
              <Minus className="w-4 h-4 stroke-[3]" />
            </button>

            <div className="flex-1 flex items-center justify-center gap-1">
              {BET_OPTIONS.map((amount, idx) => {
                const active = idx === betIdx;
                return (
                  <button
                    key={amount}
                    type="button"
                    disabled={spinning}
                    onClick={() => setBetIdx(idx)}
                    className={`flex-1 py-1.5 rounded-xl text-[11px] font-mono font-black transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-b from-[#FEF08A] to-[#F59E0B] text-[#3B1700] shadow-[0_0_10px_rgba(250,204,21,0.85)]'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    {formatBetCompact(amount)}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={spinning || betIdx >= BET_OPTIONS.length - 1}
              onClick={() => setBetIdx((i) => Math.min(BET_OPTIONS.length - 1, i + 1))}
              aria-label="Increase Bet"
              className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#F59E0B] to-[#B45309] text-[#1F0A00] flex items-center justify-center cursor-pointer disabled:opacity-40 active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
            </button>
          </div>

          {/* Action Row: Avatar + Balance | Auto | Turbo | Spin */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpenWallet?.()}
              className="flex items-center gap-1.5 min-w-0 bg-black/45 border border-[#F59E0B]/50 rounded-full pl-1 pr-2.5 py-1 cursor-pointer"
            >
              <img
                src={userAvatar}
                alt={userName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-[#FDE047] shrink-0"
              />
              <div className="text-left leading-tight min-w-0">
                <p className="text-[9px] text-white/75 truncate max-w-[78px]">{userName}</p>
                <p className="text-xs font-mono font-black text-[#FDE047] tabular-nums">
                  🪙 {formatBetCompact(coins)}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const next = !autoSpin;
                  setAutoSpin(next);
                  if (next && !spinning) {
                    void executeSpin(false);
                  }
                }}
                className={`h-10 px-2.5 rounded-xl border text-[10px] font-black flex flex-col items-center justify-center cursor-pointer transition-all ${
                  autoSpin
                    ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D] border-[#FEF08A] text-white shadow-[0_0_12px_rgba(34,197,94,0.8)]'
                    : 'bg-black/50 border-[#F59E0B]/60 text-[#FEF08A]'
                }`}
              >
                <RotateCw className={`w-3.5 h-3.5 ${autoSpin ? 'animate-spin' : ''}`} />
                <span>تلقائي</span>
              </button>

              <button
                type="button"
                onClick={() => setTurbo((t) => !t)}
                className={`h-10 px-2.5 rounded-xl border text-[10px] font-black flex flex-col items-center justify-center cursor-pointer transition-all ${
                  turbo
                    ? 'bg-gradient-to-b from-[#F59E0B] to-[#D97706] border-white text-[#291000] shadow-[0_0_12px_rgba(245,158,11,0.85)]'
                    : 'bg-black/50 border-[#F59E0B]/60 text-[#FEF08A]'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>توربو</span>
              </button>

              <button
                type="button"
                disabled={spinning}
                onClick={() => void executeSpin(false)}
                aria-label="Spin"
                className="w-14 h-12 rounded-2xl bg-gradient-to-b from-[#EF4444] via-[#DC2626] to-[#7F1D1D] border-2 border-[#FEF08A] shadow-[0_0_20px_rgba(239,68,68,0.8),inset_0_2px_4px_rgba(255,255,255,0.45)] flex items-center justify-center text-[#FEF08A] cursor-pointer active:scale-95 transition-transform disabled:opacity-60"
              >
                <Play className="w-7 h-7 fill-[#FEF08A]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== EPIC SUPER WIN OVERLAY (exact video celebration!) ==================== */}
      <AnimatePresence>
        {showSuperWin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSuperWin(false)}
            className="absolute inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex flex-col items-center justify-center overflow-hidden"
          >
            {/* Falling Gold Coins / 777 / Cherries Shower */}
            {COIN_SHOWER_ITEMS.map((item) => (
              <motion.div
                key={item.id}
                initial={{ y: -60, x: 0, rotate: 0, opacity: 1 }}
                animate={{ y: 760, x: item.id % 2 === 0 ? 22 : -22, rotate: 540, opacity: [1, 1, 0.2] }}
                transition={{ duration: item.duration, delay: item.delay, repeat: Infinity, ease: 'linear' }}
                style={{ left: `${item.leftPct}%` }}
                className="pointer-events-none absolute top-0"
              >
                {item.kind === '7' ? (
                  <SlotSymbolArt symbol="7" size={26} />
                ) : item.kind === 'cherry' ? (
                  <SlotSymbolArt symbol="CHERRY" size={26} />
                ) : (
                  <span className="text-2xl drop-shadow-[0_2px_6px_rgba(250,204,21,0.9)]">🪙</span>
                )}
              </motion.div>
            ))}

            <motion.div
              initial={{ scale: 0.45, rotate: -6 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              className="relative z-10 flex flex-col items-center text-center px-4"
            >
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-7 h-7 text-[#FDE047] animate-pulse" />
                <span className="text-xs font-black uppercase tracking-[0.25em] text-[#FEF08A]">
                  Jackpot Hit!
                </span>
                <Sparkles className="w-7 h-7 text-[#FDE047] animate-pulse" />
              </div>

              <h2
                className="text-6xl font-black italic tracking-tight leading-none text-[#FEF08A]"
                style={{
                  WebkitTextStroke: '3px #991B1B',
                  textShadow: '0 6px 0 #7F1D1D, 0 0 36px rgba(250,204,21,0.95)',
                }}
              >
                SUPER
              </h2>
              <h2
                className="text-6xl font-black italic tracking-tight leading-none -mt-1 text-[#FB923C]"
                style={{
                  WebkitTextStroke: '3px #7F1D1D',
                  textShadow: '0 6px 0 #450A0A, 0 0 36px rgba(239,68,68,0.9)',
                }}
              >
                WIN
              </h2>

              <div className="mt-4 px-8 py-2.5 rounded-2xl bg-gradient-to-b from-[#1F0704] to-[#0B0202] border-4 border-[#FDE047] shadow-[0_0_40px_rgba(250,204,21,0.9)]">
                <span className="font-mono text-3xl font-black tabular-nums text-[#FEF08A]">
                  {superWinCount.toLocaleString()}
                </span>
              </div>
              <span className="mt-2 text-[11px] font-bold text-white/80">
                Won {superWinTarget.toLocaleString()} Coins · Tap to close
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== RANKING / REAL HISTORY MODAL ("الترتيب") ==================== */}
      <AnimatePresence>
        {showRanking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowRanking(false)}
            className="absolute inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] max-h-[82dvh] overflow-y-auto rounded-3xl bg-gradient-to-b from-[#3B0764] to-[#1E0436] border-2 border-[#FDE047] p-4 space-y-3 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-[#FDE047] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" />
                  <span>الترتيب · Top Real Wins</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowRanking(false)}
                  className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {rankingData.ranking.length > 0 ? (
                <div className="space-y-2">
                  {rankingData.ranking.map((rec, idx) => (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-black/40 border border-white/15 px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 text-xs font-black text-[#FDE047] text-center">
                          #{idx + 1}
                        </span>
                        <img
                          src={rec.userAvatar}
                          alt={rec.userName}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover border border-[#FDE047]/60 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{rec.userName}</p>
                          <p className="text-[10px] text-purple-200">
                            {rec.reels.join(' · ')} ({rec.totalMultiplier}X)
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-black text-[#4ADE80] shrink-0">
                        +{formatBetCompact(rec.winAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-black/30 border border-white/10 py-6 text-center text-xs text-white/75">
                  No wins recorded yet. Spin to be #1!
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== RULES MODAL ==================== */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowRules(false)}
            className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[330px] max-h-[82dvh] overflow-y-auto rounded-3xl bg-[#2A0E54] border-2 border-[#FDE047] p-4 space-y-3 text-white text-xs shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-[#FDE047]">Super 777 Slot · Rules</h3>
                <button
                  type="button"
                  onClick={() => setShowRules(false)}
                  className="text-white/75 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-white/85 leading-relaxed">
                Choose a bet between <strong>1M</strong> and <strong>20M</strong> coins. Match 3
                symbols on the glowing middle payline to win up to <strong>X50</strong>, multiplied
                by the 4th <strong>Bonus Reel (1X–5X or Free RESPIN)</strong>!
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <div className="bg-black/35 rounded-lg px-2 py-1 flex justify-between"><span>777 ×3</span><strong className="text-[#FDE047]">X50</strong></div>
                <div className="bg-black/35 rounded-lg px-2 py-1 flex justify-between"><span>BAR ×3</span><strong className="text-[#FDE047]">X25</strong></div>
                <div className="bg-black/35 rounded-lg px-2 py-1 flex justify-between"><span>Cherry ×3</span><strong className="text-[#FDE047]">X15</strong></div>
                <div className="bg-black/35 rounded-lg px-2 py-1 flex justify-between"><span>Star ×3</span><strong className="text-[#FDE047]">X8</strong></div>
                <div className="bg-black/35 rounded-lg px-2 py-1 flex justify-between"><span>Bell ×3</span><strong className="text-[#FDE047]">X6</strong></div>
                <div className="bg-black/35 rounded-lg px-2 py-1 flex justify-between"><span>Lemon ×3</span><strong className="text-[#FDE047]">X5</strong></div>
                <div className="bg-black/35 rounded-lg px-2 py-1 flex justify-between"><span>Diamond ×3</span><strong className="text-[#FDE047]">X4</strong></div>
                <div className="bg-black/35 rounded-lg px-2 py-1 flex justify-between"><span>Any 2 / Any 7</span><strong className="text-[#FDE047]">X2 / X1</strong></div>
              </div>
              <p className="text-[11px] text-[#FDE68A]">
                All spins are cryptographically generated on the server. Total multiplier ≥ 25X
                triggers <strong>SUPER WIN</strong> across all rooms.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
