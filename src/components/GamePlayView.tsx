import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  Coins,
  Volume2,
  VolumeX,
  Trophy,
  Sparkles,
  X,
  Flame,
  Zap,
} from 'lucide-react';
import { ARCADE_GAMES } from '../data/smixeData';
import { playSpinSound, playWinSound } from '../utils/soundFx';
import { SmixeCat } from './SmixeCatMascot';
import { SuperLionGame } from './SuperLionGame';
import { RealSlotGame } from './RealSlotGame';

interface ActiveGameInfo {
  id: string;
  name: string;
  mode: string;
  jackpotSeed: number;
  symbols?: string[];
}

interface GamePlayViewProps {
  game: ActiveGameInfo;
  coins: number;
  userName?: string;
  userAvatar?: string;
  onBack: () => void;
  onOpenWallet: () => void;
  onSpinResult: (bet: number, win: number, label: string, isJackpot?: boolean) => void;
}

const DEFAULT_SYMBOLS = ['7️⃣', '💎', '👑', '🦁', '🍒', '🍀'];
const BET_OPTIONS = [1_000, 5_000, 25_000, 100_000];
const FRUIT_POOL = ['🍓', '🍇', '🍉', '🍊', '🍋', '🍎', '🍍'];

function createFruitGrid(forceCluster = false): string[] {
  const arr = Array.from({ length: 49 }, () => FRUIT_POOL[Math.floor(Math.random() * FRUIT_POOL.length)]);
  if (forceCluster) {
    // Seed a guaranteed 5+ connected cluster of a random fruit
    const fruit = FRUIT_POOL[Math.floor(Math.random() * FRUIT_POOL.length)];
    const startRow = Math.floor(Math.random() * 4) + 1;
    const startCol = Math.floor(Math.random() * 4) + 1;
    const offsets = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
      [0, 2],
    ];
    offsets.forEach(([dr, dc]) => {
      arr[(startRow + dr) * 7 + (startCol + dc)] = fruit;
    });
  }
  return arr;
}

function findFruitClusters(grid: string[]): Set<number> {
  const visited = new Set<number>();
  const exploded = new Set<number>();
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let i = 0; i < 49; i++) {
    if (visited.has(i)) continue;
    const target = grid[i];
    const queue = [i];
    const group: number[] = [];
    visited.add(i);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      group.push(curr);
      const r = Math.floor(curr / 7);
      const c = curr % 7;

      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < 7 && nc >= 0 && nc < 7) {
          const ni = nr * 7 + nc;
          if (!visited.has(ni) && grid[ni] === target) {
            visited.add(ni);
            queue.push(ni);
          }
        }
      }
    }

    if (group.length >= 5) {
      group.forEach((idx) => exploded.add(idx));
    }
  }
  return exploded;
}

export function GamePlayView({
  game,
  coins,
  userName,
  userAvatar,
  onBack,
  onOpenWallet,
  onSpinResult,
}: GamePlayViewProps) {
  if (game.id === 'super-lion' || game.mode === 'superlion') {
    return (
      <div className="h-[100dvh] max-h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-[#1C0B04]">
        <SuperLionGame
          coins={coins}
          userName={userName}
          userAvatar={userAvatar}
          onBack={onBack}
          onOpenWallet={onOpenWallet}
          onSpinResult={onSpinResult}
        />
      </div>
    );
  }

  if (game.id === 'real-slot-777') {
    return (
      <div className="h-[100dvh] max-h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-[#1D0835]">
        <RealSlotGame
          coins={coins}
          userName={userName}
          userAvatar={userAvatar}
          onBack={onBack}
          onOpenWallet={onOpenWallet}
          onSpinResult={onSpinResult}
        />
      </div>
    );
  }

  const fullGame = useMemo(
    () => ARCADE_GAMES.find((g) => g.id === game.id),
    [game.id]
  );

  const symbols =
    game.symbols && game.symbols.length >= 3
      ? game.symbols
      : fullGame?.symbols ?? DEFAULT_SYMBOLS;

  const arenaBg = fullGame?.arenaBg ?? 'from-[#003B3F] via-[#121D22] to-[#15151C]';
  const accentColor = fullGame?.accentColor ?? '#D4AF37';
  const tagline = fullGame?.tagline ?? 'SMIXE VIP Arena';

  const [muted, setMuted] = useState(false);
  const [bet, setBet] = useState(1_000);
  const [spinning, setSpinning] = useState(false);
  const [resultText, setResultText] = useState<string>('اضغط SPIN للبدء');

  // Live ticking jackpot pool (especially highlighted on JackpotSuper)
  const [livePool, setLivePool] = useState<number>(game.jackpotSeed);

  // Fruit Party 7x7 state
  const [fruitGrid, setFruitGrid] = useState<string[]>(() => createFruitGrid(false));
  const [explodedCells, setExplodedCells] = useState<Set<number>>(new Set());
  const [fruitMultiplier, setFruitMultiplier] = useState<number>(1);

  // JackpotSuper 3x3 (9 cells) state
  const [grid3x3, setGrid3x3] = useState<string[]>(() =>
    Array.from({ length: 9 }, (_, i) => symbols[i % symbols.length])
  );

  // Mahjong 4x3 (12 tiles) state
  const [mahjongTiles, setMahjongTiles] = useState<string[]>(() =>
    Array.from({ length: 12 }, (_, i) => symbols[i % symbols.length])
  );

  // Classic themed 3-reel / 5-icon state for other unique games
  const [reels, setReels] = useState<string[]>([symbols[0], symbols[1], symbols[2]]);

  const [winnerPopup, setWinnerPopup] = useState<{
    amount: number;
    multiplier: number;
    combo: string[];
    isJackpot: boolean;
  } | null>(null);

  const [recentWinners, setRecentWinners] = useState<
    { name: string; amount: number; time: string }[]
  >([
    { name: 'سارة', amount: 50_000, time: 'الآن' },
    { name: 'Karim_VIP', amount: 15_000, time: 'منذ 2 د' },
    { name: 'Amira_Lux', amount: 125_000, time: 'منذ 7 د' },
  ]);

  // Reset board when switching game
  useEffect(() => {
    setLivePool(game.jackpotSeed);
    setReels([symbols[0], symbols[1], symbols[2]]);
    setGrid3x3(Array.from({ length: 9 }, (_, i) => symbols[i % symbols.length]));
    setMahjongTiles(Array.from({ length: 12 }, (_, i) => symbols[i % symbols.length]));
    setFruitGrid(createFruitGrid(false));
    setExplodedCells(new Set());
    setFruitMultiplier(1);
    setResultText(game.id === 'fruit-party' ? 'اضغط DROP لتفجير +5 فواكه' : 'اضغط SPIN للبدء');
  }, [game.id]);

  // Live Jackpot Ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      setLivePool((p) => p + Math.floor(Math.random() * 240 + 60));
    }, 900);
    return () => window.clearInterval(id);
  }, []);

  const recordWin = (win: number, mult: number, combo: string[], isJackpot: boolean) => {
    playWinSound(muted, isJackpot);
    setRecentWinners((prev) => [
      { name: 'Adam_Royal (أنت)', amount: win, time: 'الآن' },
      ...prev.slice(0, 4),
    ]);
    onSpinResult(
      0,
      win,
      isJackpot ? `JACKPOT +${win.toLocaleString()}` : `ربحت +${win.toLocaleString()}`,
      isJackpot || win >= 25_000
    );
    setWinnerPopup({ amount: win, multiplier: mult, combo, isJackpot });
  };

  // 1) Fruit Party 7x7 Handler
  const handleFruitPartyDrop = () => {
    if (spinning) return;
    if (coins < bet) {
      setResultText('رصيدك غير كافي — اشحن من Wallet');
      return;
    }

    onSpinResult(bet, 0, '');
    setWinnerPopup(null);
    setSpinning(true);
    setExplodedCells(new Set());
    setResultText('الفواكه تتساقط...');
    playSpinSound(muted);

    let step = 0;
    const anim = window.setInterval(() => {
      step += 1;
      setFruitGrid(createFruitGrid(false));
      if (step >= 6) {
        window.clearInterval(anim);
        const shouldWin = Math.random() < 0.72;
        const finalGrid = createFruitGrid(shouldWin);
        setFruitGrid(finalGrid);
        const exploded = findFruitClusters(finalGrid);
        setExplodedCells(exploded);

        if (exploded.size >= 5) {
          const mult = exploded.size >= 9 ? 16 : exploded.size >= 7 ? 8 : Math.random() < 0.45 ? 4 : 2;
          setFruitMultiplier(mult);
          const win = bet * mult;
          setResultText(`💥 انفجار ${exploded.size} فواكه! مضاعف ×${mult} = ${win.toLocaleString()}`);
          window.setTimeout(() => {
            // Cascade refill after explosion
            setFruitGrid(createFruitGrid(false));
            setExplodedCells(new Set());
            setSpinning(false);
            recordWin(win, mult, ['🍓', '🍍', '🍉'], mult >= 8);
          }, 700);
        } else {
          setFruitMultiplier(1);
          setSpinning(false);
          setResultText('لم تتجمع 5 فواكه متجاورة — جرب مرة أخرى');
        }
      }
    }, 90);
  };

  // 2) JackpotSuper 3x3 Slot Handler
  const handleGrid3x3Spin = () => {
    if (spinning) return;
    if (coins < bet) {
      setResultText('رصيدك غير كافي — اشحن من Wallet');
      return;
    }
    onSpinResult(bet, 0, '');
    setWinnerPopup(null);
    setSpinning(true);
    setResultText('تدوير 3×3 Jackpot...');
    playSpinSound(muted);

    let ticks = 0;
    const cycle = window.setInterval(() => {
      ticks += 1;
      setGrid3x3(Array.from({ length: 9 }, () => symbols[Math.floor(Math.random() * symbols.length)]));
      if (ticks >= 10) {
        window.clearInterval(cycle);
        const next = Array.from({ length: 9 }, () => symbols[Math.floor(Math.random() * symbols.length)]);
        const roll = Math.random();
        if (roll < 0.22) {
          // Center row jackpot!
          const s = symbols[0];
          next[3] = s;
          next[4] = s;
          next[5] = s;
        } else if (roll < 0.65) {
          const s = symbols[Math.floor(Math.random() * symbols.length)];
          next[3] = s;
          next[4] = s;
          next[5] = s;
        }
        setGrid3x3(next);
        setSpinning(false);

        const midMatch = next[3] === next[4] && next[4] === next[5];
        const topMatch = next[0] === next[1] && next[1] === next[2];
        const botMatch = next[6] === next[7] && next[7] === next[8];

        if (midMatch && next[3] === symbols[0]) {
          const win = bet * 35;
          setResultText(`👑 SUPER JACKPOT! +${win.toLocaleString()} Coins`);
          recordWin(win, 35, [next[3], next[4], next[5]], true);
        } else if (midMatch || topMatch || botMatch) {
          const win = bet * 6;
          setResultText(`🎉 فوز خط أفقي! +${win.toLocaleString()} Coins`);
          recordWin(win, 6, [next[3], next[4], next[5]], false);
        } else {
          setResultText('حاول مرة أخرى 🍀');
        }
      }
    }, 70);
  };

  // 3) MahjongSlot 4x3 Tiles Handler
  const handleMahjongSpin = () => {
    if (spinning) return;
    if (coins < bet) {
      setResultText('رصيدك غير كافي — اشحن من Wallet');
      return;
    }
    onSpinResult(bet, 0, '');
    setWinnerPopup(null);
    setSpinning(true);
    setResultText('خلط أحجار الماهجونغ...');
    playSpinSound(muted);

    let ticks = 0;
    const cycle = window.setInterval(() => {
      ticks += 1;
      setMahjongTiles(Array.from({ length: 12 }, () => symbols[Math.floor(Math.random() * symbols.length)]));
      if (ticks >= 10) {
        window.clearInterval(cycle);
        const next = Array.from({ length: 12 }, () => symbols[Math.floor(Math.random() * symbols.length)]);
        const roll = Math.random();
        if (roll < 0.62) {
          const winTile = symbols[0];
          next[4] = winTile;
          next[5] = winTile;
          next[6] = winTile;
          if (roll < 0.2) next[7] = winTile;
        }
        setMahjongTiles(next);
        setSpinning(false);

        const rowMatch4 = next[4] === next[5] && next[5] === next[6] && next[6] === next[7];
        const rowMatch3 = next[4] === next[5] && next[5] === next[6];
        if (rowMatch4) {
          const win = bet * 25;
          setResultText(`🀄 MAHJONG WAYS ×25! +${win.toLocaleString()}`);
          recordWin(win, 25, ['🀄', '🀅', '🀆'], true);
        } else if (rowMatch3) {
          const win = bet * 5;
          setResultText(`🀅 فوز أحجار التنين ×5! +${win.toLocaleString()}`);
          recordWin(win, 5, [next[4], next[5], next[6]], false);
        } else {
          setResultText('جرب جولة ماهجونغ أخرى');
        }
      }
    }, 75);
  };

  // 4) Standard Unique Themed Slot Handler
  const handleStandardSpin = () => {
    if (spinning) return;
    if (coins < bet) {
      setResultText('رصيدك غير كافي — اشحن من Wallet');
      return;
    }
    onSpinResult(bet, 0, '');
    setWinnerPopup(null);
    setSpinning(true);
    setResultText('جاري التدوير...');
    playSpinSound(muted);

    let ticks = 0;
    const cycle = window.setInterval(() => {
      ticks += 1;
      setReels([
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
      ]);

      if (ticks >= 11) {
        window.clearInterval(cycle);
        const roll = Math.random();
        let a = symbols[Math.floor(Math.random() * symbols.length)];
        let b = symbols[Math.floor(Math.random() * symbols.length)];
        let c = symbols[Math.floor(Math.random() * symbols.length)];

        if (roll < 0.18) {
          b = a;
          c = a;
        } else if (roll < 0.64 && a !== b && b !== c && a !== c) {
          b = a;
        }

        setReels([a, b, c]);
        setSpinning(false);

        if (a === b && b === c) {
          const mult = a === symbols[0] ? 50 : 20;
          const win = bet * mult;
          setResultText(`JACKPOT! ربحت ${win.toLocaleString()} عملة`);
          recordWin(win, mult, [a, b, c], true);
        } else if (a === b || b === c || a === c) {
          const mult = 5;
          const win = bet * mult;
          setResultText(`مبروك! ربحت ${win.toLocaleString()} عملة`);
          recordWin(win, mult, [a, b, c], false);
        } else {
          setResultText('حاول مرة أخرى 🍀');
        }
      }
    }, 65);
  };

  const triggerGameAction = () => {
    if (game.id === 'fruit-party') return handleFruitPartyDrop();
    if (game.id === 'jackpot-super') return handleGrid3x3Spin();
    if (game.id === 'mahjong-slot') return handleMahjongSpin();
    return handleStandardSpin();
  };

  return (
    <motion.div
      key="play-view"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.24 }}
      className="space-y-4 px-4 pt-4 pb-8"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="min-h-[44px] px-4 rounded-xl bg-[#1E1E26] hover:bg-[#282833] text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          رجوع للألعاب
        </button>

        <button
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-[#1E1E26] hover:bg-[#282833] flex items-center justify-center text-white/80 cursor-pointer"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Unique Game Arena */}
      <div
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-b ${arenaBg} border-2 p-4 sm:p-6 text-center space-y-4 shadow-2xl`}
        style={{ borderColor: `${accentColor}66` }}
      >
        {/* Special Theme Backdrops */}
        {game.id === 'cleopatra-slot' && (
          <svg
            viewBox="0 0 400 180"
            className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-25"
            aria-hidden="true"
          >
            <polygon points="10,180 120,45 230,180" fill="#D4AF37" />
            <polygon points="160,180 285,30 410,180" fill="#B7841E" />
            <circle cx="330" cy="40" r="22" fill="#FDE68A" />
          </svg>
        )}

        {game.id === 'samba-nights' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-[#22c55e] via-[#facc15] to-[#ec4899]"
          />
        )}

        {/* Header + Live Jackpot Counter */}
        <div className="relative z-10 space-y-1.5">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/50 border text-xs font-mono tabular-nums font-extrabold"
            style={{ borderColor: `${accentColor}88`, color: accentColor }}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>JACKPOT POOL: {livePool.toLocaleString()}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            {game.name}
          </h1>
          <p className="text-xs font-medium text-white/75">{tagline}</p>
        </div>

        {/* UNIQUE BOARD RENDERERS */}
        {game.id === 'fruit-party' ? (
          /* 1) FRUIT PARTY: 7x7 Grid of Fruits, Match 5+ Explode + Multiplier */
          <div className="relative z-10 rounded-2xl bg-black/45 border border-[#F472B6]/40 p-3 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold px-1">
              <span className="text-[#F9A8D4]">7×7 Cascade Cluster (5+ Explode)</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F472B6] text-[#1A0412] font-mono">
                Multiplier ×{fruitMultiplier}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 max-w-sm mx-auto">
              {fruitGrid.map((fruit, idx) => {
                const isBoom = explodedCells.has(idx);
                return (
                  <motion.div
                    key={`${idx}-${fruit}-${isBoom}`}
                    initial={spinning ? { y: -14, opacity: 0.6 } : false}
                    animate={
                      isBoom
                        ? { scale: [1, 1.3, 0], opacity: [1, 1, 0] }
                        : { y: 0, scale: 1, opacity: 1 }
                    }
                    transition={{ duration: isBoom ? 0.45 : 0.18 }}
                    className={`aspect-square rounded-lg flex items-center justify-center text-lg sm:text-2xl select-none border ${
                      isBoom
                        ? 'bg-[#F472B6]/50 border-[#FDE047] shadow-[0_0_12px_#F472B6]'
                        : 'bg-white/[0.06] border-white/10'
                    }`}
                  >
                    {isBoom ? '💥' : fruit}
                  </motion.div>
                );
              })}
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#FDE047]">{resultText}</p>
          </div>
        ) : game.id === 'jackpot-super' ? (
          /* 2) JACKPOT SUPER: 3x3 Slot + Big Top Jackpot */
          <div className="relative z-10 rounded-2xl bg-black/50 border-2 border-[#FFD700]/50 p-4 space-y-3">
            <div className="grid grid-cols-3 gap-2.5 max-w-[280px] mx-auto">
              {grid3x3.map((sym, idx) => {
                const isCenterRow = idx >= 3 && idx <= 5;
                return (
                  <motion.div
                    key={idx}
                    animate={spinning ? { y: [-6, 6, -6] } : { y: 0 }}
                    transition={{ duration: 0.14, repeat: spinning ? Infinity : 0, delay: (idx % 3) * 0.04 }}
                    className={`aspect-square rounded-xl flex items-center justify-center text-3xl sm:text-4xl border-2 ${
                      isCenterRow
                        ? 'bg-gradient-to-b from-[#452B08] to-[#1E1304] border-[#FFD700]'
                        : 'bg-[#171210] border-white/15 opacity-85'
                    }`}
                  >
                    {sym}
                  </motion.div>
                );
              })}
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#FFD700]">{resultText}</p>
          </div>
        ) : game.id === 'mahjong-slot' ? (
          /* 3) MAHJONG SLOT: 4x3 Carved Mahjong Tiles Grid */
          <div className="relative z-10 rounded-2xl bg-[#04241B]/90 border-2 border-[#10B981]/50 p-4 space-y-3">
            <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
              {mahjongTiles.map((tile, idx) => (
                <motion.div
                  key={idx}
                  animate={spinning ? { rotateY: [0, 180, 360] } : { rotateY: 0 }}
                  transition={{ duration: 0.28, repeat: spinning ? Infinity : 0, delay: (idx % 4) * 0.05 }}
                  className="h-16 sm:h-20 rounded-xl bg-gradient-to-b from-[#FEFDF8] to-[#E7E2D2] border-b-4 border-r-2 border-[#059669] flex items-center justify-center text-3xl sm:text-4xl shadow-lg"
                >
                  {tile}
                </motion.div>
              ))}
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#34D399]">{resultText}</p>
          </div>
        ) : (
          /* 4) ALL OTHER 13 UNIQUE THEMED GAMES */
          <div
            className="relative z-10 py-6 px-3 rounded-2xl bg-black/45 border space-y-4"
            style={{ borderColor: `${accentColor}44` }}
          >
            {game.id === 'greedy-cat' && (
              <div className="flex justify-center">
                <SmixeCat size={72} jumping={spinning} variant="crown" />
              </div>
            )}

            <div className="flex items-center justify-center gap-3 sm:gap-5 text-5xl sm:text-6xl select-none">
              {reels.map((sym, idx) => (
                <motion.div
                  key={idx}
                  animate={spinning ? { y: [-8, 8, -8] } : { y: 0 }}
                  transition={{ duration: 0.14, repeat: spinning ? Infinity : 0, delay: idx * 0.05 }}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-black/60 border-2 flex items-center justify-center shadow-inner"
                  style={{ borderColor: `${accentColor}88` }}
                >
                  {sym}
                </motion.div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold" style={{ color: accentColor }}>
              <Zap className="w-4 h-4" />
              <span>{resultText}</span>
            </div>
          </div>
        )}

        {/* Balance + Bet Selector */}
        <div className="relative z-10 flex items-center justify-between gap-3 flex-wrap text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-mono tabular-nums text-white">
            <Coins className="w-4 h-4 text-[#FFD700]" />
            <span>رصيدك:</span>
            <strong className="text-[#FFD700]">{coins.toLocaleString()}</strong>
          </div>

          <div className="flex items-center gap-1.5">
            {BET_OPTIONS.map((opt) => (
              <button
                key={opt}
                disabled={spinning}
                onClick={() => setBet(opt)}
                className={`min-h-[36px] px-3 rounded-xl font-mono tabular-nums text-xs font-bold transition-colors cursor-pointer ${
                  bet === opt
                    ? 'bg-[#FFD700] text-[#003B3F]'
                    : 'bg-white/10 text-white/80 hover:bg-white/15'
                }`}
              >
                {(opt / 1000).toFixed(0)}K
              </button>
            ))}
          </div>
        </div>

        {/* SPIN / DROP Action Button */}
        <div className="relative z-10 flex flex-col sm:flex-row gap-3">
          <button
            onClick={triggerGameAction}
            disabled={spinning}
            className="flex-1 min-h-[52px] rounded-2xl bg-gradient-to-r from-[#FFD700] to-[#D4AF37] text-[#003B3F] font-extrabold text-base hover:brightness-105 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer shadow-[0_8px_24px_rgba(212,175,55,0.3)]"
          >
            {spinning
              ? game.id === 'fruit-party'
                ? 'DROPPING FRUITS...'
                : 'SPINNING...'
              : game.id === 'fruit-party'
              ? `DROP 7×7 🍓 · ${bet.toLocaleString()} Coins`
              : `SPIN 🎰 · ${bet.toLocaleString()} Coins`}
          </button>

          {coins < bet && (
            <button
              onClick={onOpenWallet}
              className="min-h-[52px] px-5 rounded-2xl bg-[#28a745] text-white font-bold text-sm cursor-pointer"
            >
              شحن من Wallet
            </button>
          )}
        </div>
      </div>

      {/* Last Winners */}
      <div className="rounded-2xl bg-[#1A1A23] border border-white/[0.08] p-4 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#D4AF37]" />
          آخر الفائزين في {game.name}
        </h3>
        <div className="divide-y divide-white/[0.06]">
          {recentWinners.map((w, i) => (
            <div key={`${w.name}-${i}`} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
              <span className="font-medium text-white">{w.name}</span>
              <span className="font-mono tabular-nums font-bold text-[#D4AF37]">
                +{w.amount.toLocaleString()} 🪙
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Winner Popup Modal */}
      <AnimatePresence>
        {winnerPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWinnerPopup(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#003B3F] via-[#042427] to-[#111] border-2 border-[#D4AF37] p-6 text-center space-y-4 shadow-[0_0_50px_rgba(212,175,55,0.4)]"
            >
              <button
                onClick={() => setWinnerPopup(null)}
                aria-label="Close winner popup"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/10 text-white/75 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex justify-center">
                <SmixeCat size={108} jumping variant="cheer" />
              </div>

              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#00C2A8]">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  {winnerPopup.isJackpot ? 'MEGA JACKPOT WINNER!' : 'CONGRATULATIONS WINNER!'}
                </div>
                <p className="font-mono tabular-nums text-3xl font-extrabold text-gold-metallic">
                  +{winnerPopup.amount.toLocaleString()} 🪙
                </p>
                <p className="text-xs text-white/75">
                  {winnerPopup.combo.join(' ')} · {winnerPopup.multiplier}x Win
                </p>
              </div>

              <button
                onClick={() => setWinnerPopup(null)}
                className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#FDE68A] text-[#003B3F] font-extrabold text-sm cursor-pointer hover:brightness-105"
              >
                استلام الأرباح · Collect
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
