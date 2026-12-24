import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Clover,
  Dices,
  Sparkles,
  Spade,
  Coins,
  Rocket,
  Crown,
  Gift,
  Utensils,
  Orbit,
  Cherry,
  Trophy,
  Gem,
  Zap,
  Flame,
  LayoutGrid,
  ChevronRight,
  Mic,
  Users,
  X,
} from 'lucide-react';
import { ARCADE_GAMES, ArcadeGame, TOP_JACKPOTS } from '../data/smixeData';
import { MEDAL_CATALOG } from '../data/medalData';
import { SmixeCat } from './SmixeCatMascot';
import { JackpotWheelGame } from './JackpotWheelGame';

interface GamesViewProps {
  coins: number;
  onPlayGame: (
    game:
      | ArcadeGame
      | { id: string; name: string; mode: string; jackpotSeed: number; symbols?: string[] }
  ) => void;
  onClaimPromo: () => void;
  promoClaimed: boolean;
  onGoToRoom: () => void;
  onClaimActivityBonus: (amount: number, label: string) => void;
  onSpinResult: (bet: number, win: number, label: string, isJackpot?: boolean) => void;
  onOpenWallet: () => void;
}

const GAME_ICON_MAP: Record<ArcadeGame['iconKey'], React.ReactNode> = {
  clover: <Clover className="w-7 h-7 text-white drop-shadow" />,
  slot: <Dices className="w-7 h-7 text-white drop-shadow" />,
  seven: <span className="font-display text-2xl font-extrabold text-white drop-shadow">77</span>,
  cards: <Spade className="w-7 h-7 text-white drop-shadow" />,
  coins: <Coins className="w-7 h-7 text-white drop-shadow" />,
  rocket: <Rocket className="w-7 h-7 text-white drop-shadow" />,
  lion: <Crown className="w-7 h-7 text-white drop-shadow" />,
  gift: <Gift className="w-7 h-7 text-white drop-shadow" />,
  burger: <Utensils className="w-7 h-7 text-white drop-shadow" />,
  galaxy: <Orbit className="w-7 h-7 text-white drop-shadow" />,
  fruit: <Cherry className="w-7 h-7 text-white drop-shadow" />,
  cricket: <Trophy className="w-7 h-7 text-white drop-shadow" />,
  gem: <Gem className="w-7 h-7 text-white drop-shadow" />,
  bolt: <Zap className="w-7 h-7 text-white drop-shadow" />,
  crown: <Flame className="w-7 h-7 text-white drop-shadow" />,
  mahjong: <LayoutGrid className="w-7 h-7 text-white drop-shadow" />,
};

interface TopActivity {
  id: string;
  label: string;
  title: string;
  desc: string;
  emoji: string;
  thumb: string;
  ctaLabel: string;
  action: 'bonus' | 'room' | 'fruit' | 'jackpot';
}

const TOP_ACTIVITIES: TopActivity[] = [
  {
    id: 'act-daily',
    label: 'أنشطة',
    title: 'الأنشطة اليومية · Daily Check-in',
    desc: 'استلم مكافأة الحضور اليومي من SMIXE Cat (+5,000 عملة مجانية)!',
    emoji: '🎯',
    thumb: '/src/assets/images/bestie_banner_bg_1796559230253.jpg',
    ctaLabel: 'استلام +5,000 🪙',
    action: 'bonus',
  },
  {
    id: 'act-contest',
    label: 'مسابقات',
    title: 'مسابقة Fruit Party 7×7',
    desc: 'فجّر مجموعات 5+ فواكه واربح مضاعفات تصل إلى ×16 في التحدي الأسبوعي.',
    emoji: '🍓',
    thumb: '/src/assets/images/super_rich_banner_1796472707659.jpg',
    ctaLabel: 'العب Fruit Party',
    action: 'fruit',
  },
  {
    id: 'act-gifts',
    label: 'هدايا',
    title: 'تحدي الهدايا الملكية 🐉',
    desc: 'أرسل التنين أو القلعة داخل الغرف لإطلاق الصواريخ والألعاب النارية والبانر الذهبي!',
    emoji: '🎁',
    thumb: '/src/assets/images/charm_velvet_banner_1796472709000.jpg',
    ctaLabel: 'إرسال هدية بالغرفة',
    action: 'room',
  },
  {
    id: 'act-vip',
    label: 'غرف VIP',
    title: 'قصر Adam_Royal · غرفة 1063 🇲🇦',
    desc: 'غرفة المغرب الرسمية المفتوحة بـ 12 مقعداً وتأثير النمر Leopard x50K.',
    emoji: '👑',
    thumb: '/src/assets/images/palace_room_bg_1796559229360.jpg',
    ctaLabel: 'دخول غرفة 1063',
    action: 'room',
  },
  {
    id: 'act-events',
    label: 'فعاليات',
    title: 'فعالية JackpotSuper 3×3',
    desc: 'جرب حظك في JackpotSuper مع عداد الجائزة الكبرى المباشر!',
    emoji: '✨',
    thumb: '/src/assets/images/bestie_banner_bg_1796559230253.jpg',
    ctaLabel: 'افتح JackpotSuper',
    action: 'jackpot',
  },
];

export function GamesView({
  coins,
  onPlayGame,
  onClaimPromo,
  promoClaimed,
  onGoToRoom,
  onClaimActivityBonus,
  onSpinResult,
  onOpenWallet,
}: GamesViewProps) {
  const [tickOffset, setTickOffset] = useState(0);
  const [catJumping, setCatJumping] = useState(false);
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);
  const [dailyBonusClaimed, setDailyBonusClaimed] = useState(false);

  // Live subtly ticking Ranking Jackpot pools
  useEffect(() => {
    const id = window.setInterval(() => {
      setTickOffset((prev) => prev + Math.floor(Math.random() * 180 + 45));
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  const formatPool = (val: number) => val.toString().padStart(13, '0');

  const triggerCatJump = () => {
    setCatJumping(true);
    window.setTimeout(() => setCatJumping(false), 800);
  };

  const selectedActivity = TOP_ACTIVITIES.find((a) => a.id === activeActivityId) ?? null;

  const handleActivityCta = (act: TopActivity) => {
    if (act.action === 'bonus') {
      if (dailyBonusClaimed) {
        onGoToRoom();
        return;
      }
      setDailyBonusClaimed(true);
      onClaimActivityBonus(5_000, 'الأنشطة اليومية');
    } else if (act.action === 'room') {
      onGoToRoom();
    } else if (act.action === 'fruit') {
      const g = ARCADE_GAMES.find((x) => x.id === 'fruit-party');
      if (g) onPlayGame(g);
    } else if (act.action === 'jackpot') {
      const g = ARCADE_GAMES.find((x) => x.id === 'jackpot-super');
      if (g) onPlayGame(g);
    }
  };

  return (
    <motion.div
      key="games-view"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-4 sm:space-y-5 pb-28"
    >
      {/* 5. Glossy 3D Official Top Banner with SMIXE Cat + Chat Balloon */}
      <div className="gloss-banner rounded-3xl bg-gradient-to-br from-[#003B3F] via-[#045257] to-[#0B2226] border border-[#D4AF37]/70 p-4 sm:p-5">
        <div className="relative z-10 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={triggerCatJump}
              aria-label="SMIXE Cat Mascot"
              className="cursor-pointer focus-visible:outline-none shrink-0"
            >
              <SmixeCat size={82} jumping={catJumping} variant="happy" />
            </button>

            <div className="space-y-1.5 min-w-0">
              <div className="inline-block bg-white text-[#003B3F] rounded-2xl rounded-bl-sm px-3 py-1 shadow-md">
                <p className="text-xs font-extrabold tracking-tight">
                  Welcome to MYAW CHAT!
                </p>
              </div>
              <h1 className="font-display text-lg sm:text-xl font-extrabold text-gold-metallic truncate">
                ✨ MYAW CHAT · Official
              </h1>
              <p className="text-[11px] font-mono text-[#E0F7F4]">
                ID: <strong className="text-[#FFD700]">1063</strong> ✅ موثق · 🇲🇦 Luxury Palace
              </p>
            </div>
          </div>

          <button
            onClick={onGoToRoom}
            className="btn-3d min-h-[44px] px-5 rounded-2xl bg-gradient-to-b from-[#FFD700] to-[#D4AF37] text-[#003B3F] font-extrabold text-xs sm:text-sm cursor-pointer shrink-0 whitespace-nowrap"
          >
            دخول القصر · 1063
          </button>
        </div>
      </div>

      {/* Top Interactive Activities Strip (3D Glossy Cards - Tap to Open) */}
      <div className="space-y-2.5">
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {TOP_ACTIVITIES.map((act) => {
            const isActive = activeActivityId === act.id;
            return (
              <button
                key={act.id}
                onClick={() => setActiveActivityId(isActive ? null : act.id)}
                className={`card-3d min-w-[82px] rounded-2xl p-2 flex flex-col items-center gap-1.5 cursor-pointer transition-transform shrink-0 ${
                  isActive ? 'ring-2 ring-[#FFD700] scale-[1.03]' : 'hover:scale-[1.02]'
                }`}
              >
                <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-[#D4AF37] shadow">
                  <img
                    src={act.thumb}
                    alt={act.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 bg-black/35 flex items-center justify-center text-lg">
                    {act.emoji}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-white whitespace-nowrap">
                  {act.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Expandable Activity Details Box */}
        <AnimatePresence>
          {selectedActivity && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="card-3d rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#FFD700] flex items-center gap-1.5">
                    <span>{selectedActivity.emoji}</span>
                    <span>{selectedActivity.title}</span>
                  </h3>
                  <button
                    onClick={() => setActiveActivityId(null)}
                    aria-label="Close activity"
                    className="text-white/60 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-white/85">{selectedActivity.desc}</p>
              </div>
              <button
                onClick={() => handleActivityCta(selectedActivity)}
                className="btn-3d min-h-[40px] px-4 rounded-xl bg-gradient-to-b from-[#00E0C2] to-[#00C2A8] text-[#003B3F] font-extrabold text-xs cursor-pointer shrink-0"
              >
                {selectedActivity.action === 'bonus' && dailyBonusClaimed
                  ? 'تم الاستلام ✓ · دخول الغرفة'
                  : selectedActivity.ctaLabel}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Promo Banner: KASHMIRI - 2GIRL3 */}
      <div className="gloss-banner rounded-2xl bg-gradient-to-r from-[#ff9800] to-[#ff5722] p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3 min-w-0 relative z-10">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/70 shrink-0 bg-[#3E1C00]">
            <img
              src="/src/assets/images/vip_user_avatar_1796472708211.jpg"
              alt="KASHMIRI - 2GIRL3 Host"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm sm:text-base text-white truncate">
              KASHMIRI - 2GIRL3
            </p>
            <p className="text-xs text-[#ffe0b2]">get 10 times coins.</p>
          </div>
        </div>

        <button
          onClick={onClaimPromo}
          className="btn-3d relative z-10 min-h-[42px] px-5 rounded-full bg-gradient-to-r from-[#FFD700] to-[#FFA000] text-[#1A1204] font-extrabold text-xs sm:text-sm tracking-wide cursor-pointer shrink-0"
        >
          {promoClaimed ? 'PLAY' : 'GO'}
        </button>
      </div>

      <JackpotWheelGame
        coins={coins}
        onSpinResult={onSpinResult}
        onOpenWallet={onOpenWallet}
      />

      {/* Party Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-[#A1A1AA]">Party</h2>
          <button
            onClick={onGoToRoom}
            className="text-xs font-medium text-[#00C2A8] hover:underline cursor-pointer"
          >
            Enter Official Room ›
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => {
              const g = ARCADE_GAMES.find((x) => x.id === 'super-lion');
              if (g) onPlayGame(g);
            }}
            className="card-3d rounded-2xl p-4 flex items-center justify-between gap-3 transition-transform hover:scale-[1.01] cursor-pointer border border-[#F59E0B]/60 bg-gradient-to-r from-[#451A03]/90 to-[#78350F]/80 sm:col-span-2"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-[#FDE047] shrink-0 shadow-[0_0_12px_rgba(250,204,21,0.5)]">
                <img
                  src="/src/assets/images/super_lion_mascot_1797078822831.jpg"
                  alt="Super Lion"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-left min-w-0">
                <p className="text-sm font-extrabold text-[#FEF08A] truncate">
                  SUPER LION · Desert Jackpot
                </p>
                <p className="text-xs text-[#FDE68A]/85 truncate">
                  8 Food Houses (Chicken x45 · Fish x25) · Live Jackpot
                </p>
              </div>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FDE047] to-[#F59E0B] text-[#451A03] text-xs font-black shrink-0 shadow">
              PLAY
            </span>
          </button>

          <button
            onClick={() => {
              const g = ARCADE_GAMES.find((x) => x.id === 'real-slot-777');
              if (g) onPlayGame(g);
            }}
            className="card-3d rounded-2xl p-4 flex items-center justify-between gap-3 transition-transform hover:scale-[1.01] cursor-pointer border border-[#FACC15]/70 bg-gradient-to-r from-[#4C1D95]/95 via-[#7E22CE]/85 to-[#991B1B]/85 sm:col-span-2"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#DC2626] to-[#7F1D1D] border-2 border-[#FEF08A] shrink-0 shadow-[0_0_14px_rgba(250,204,21,0.65)] flex items-center justify-center">
                <span className="text-lg font-black text-[#FEF08A] drop-shadow">777</span>
              </div>
              <div className="text-left min-w-0">
                <p className="text-sm font-extrabold text-[#FEF08A] truncate">
                  SUPER 777 SLOT · Bonus Reel
                </p>
                <p className="text-xs text-purple-100/90 truncate">
                  1M–20M Bets · 5X &amp; RESPIN Reel · SUPER WIN ×50
                </p>
              </div>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FEF08A] to-[#F59E0B] text-[#3B0764] text-xs font-black shrink-0 shadow">
              SPIN
            </span>
          </button>

          <button
            onClick={onGoToRoom}
            className="card-3d rounded-2xl p-4 flex items-center justify-between gap-3 text-right transition-transform hover:scale-[1.01] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#003B3F] to-[#00C2A8] flex items-center justify-center text-white shrink-0">
                <Mic className="w-5 h-5" />
              </div>
              <div className="text-left min-w-0">
                <p className="text-sm font-semibold text-white truncate">Adam_Royal Palace 🇲🇦</p>
                <p className="text-xs text-[#A1A1AA]">Room 1063 · 12 Voice Seats · Leopard x50K</p>
              </div>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-[#28a745] text-white text-xs font-bold shrink-0">
              Join
            </span>
          </button>

          <button
            onClick={() => {
              const g = ARCADE_GAMES.find((x) => x.id === 'greedy-cat');
              if (g) onPlayGame(g);
            }}
            className="card-3d rounded-2xl p-4 flex items-center justify-between gap-3 transition-transform hover:scale-[1.01] cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#9c27b0] to-[#ec4899] flex items-center justify-center text-white shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="text-left min-w-0">
                <p className="text-sm font-semibold text-white truncate">Greedy Cat Jackpot</p>
                <p className="text-xs text-[#A1A1AA]">Win up to 50x Coins with SMIXE Cat</p>
              </div>
            </div>
            <Sparkles className="w-5 h-5 text-[#FFD700] shrink-0" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
