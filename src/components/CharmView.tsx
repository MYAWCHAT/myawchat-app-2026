import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Gift,
  Lock,
  Sparkles,
  Users,
  EyeOff,
  Eye,
  Image as ImageIcon,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  LevelProgressInfo,
  CHARM_MEDAL_BRACKETS,
  CHARM_EQUITIES,
  CHARM_GIFT_PACKS,
  CharmMedalBracket,
  CharmEquityItem,
  formatExp,
  formatFullExp,
} from '../data/gradeData';
import { CrystalGem3D } from './CrystalGem3D';
import { WingedHeader, TierMedalEmblem } from './TierEmblems';

interface CharmViewProps {
  progress: LevelProgressInfo;
  activeId: string;
  userName?: string;
  userAvatar?: string;
  equityToggles: Record<string, boolean>;
  onReceiveGift: (gold: number, giftName: string) => void;
  onSelectMedalBracket: (bracket: CharmMedalBracket) => void;
  onSelectEquity: (equity: CharmEquityItem) => void;
  onOpenRules: () => void;
}

export function CharmView({
  progress,
  activeId,
  userName,
  userAvatar,
  equityToggles,
  onReceiveGift,
  onSelectMedalBracket,
  onSelectEquity,
  onOpenRules,
}: CharmViewProps) {
  const [customGiftInput, setCustomGiftInput] = useState<string>('100000000');
  const gifAvatarEnabled = progress.level >= 20 && Boolean(equityToggles['gif_avatar']);
  const stealthEnabled = progress.level >= 10 && Boolean(equityToggles['stealth']);

  const handleReceiveCustom = () => {
    const val = parseInt(customGiftInput, 10);
    if (!isNaN(val) && val > 0) {
      onReceiveGift(val, `Custom Gift ${formatExp(val)}`);
    }
  };

  const equityIcons: Record<CharmEquityItem['id'], React.ReactNode> = {
    gif_avatar: <Sparkles className="w-6 h-6" />,
    visitors: <Users className="w-6 h-6" />,
    stealth: stealthEnabled ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />,
    send_image: <ImageIcon className="w-6 h-6" />,
  };

  return (
    <motion.div
      key="charm-view"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-7 pb-14"
    >
      {/* Top Hero Profile + Pink/Purple Level Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Charm Velvet Banner + Profile */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 relative overflow-hidden rounded-3xl border border-[#F472B6]/35 bg-[#1D0B24] flex flex-col justify-between min-h-[210px]"
        >
          <img
            src="/src/assets/images/charm_velvet_banner_1796472709000.jpg"
            alt="Charm Velvet Crystal Wings Backdrop"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14071A] via-[#1B0A22]/65 to-black/30" />

          <div className="relative z-10 px-5 pt-5 flex items-center justify-between gap-2">
            <span className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-charm-metallic uppercase">
              CHARM PRESTIGE
            </span>
            <button
              onClick={onOpenRules}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-black/35 border border-[#F472B6]/30 text-xs text-[#FBCFE8] hover:bg-black/55 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Test Levels (0-200)
            </button>
          </div>

          <div className="relative z-10 px-5 pb-5 pt-6 flex items-center gap-4">
            <div className="relative shrink-0">
              <motion.div
                animate={
                  gifAvatarEnabled
                    ? { scale: [1, 1.04, 1], rotate: [0, 3, -3, 0] }
                    : undefined
                }
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-[#EC4899] via-[#FBCFE8] to-[#A855F7] shadow-[0_0_24px_rgba(244,114,182,0.4)]"
              >
                <img
                  src={userAvatar || '/src/assets/images/vip_user_avatar_1796472708211.jpg'}
                  alt={userName || 'Charm Profile Avatar'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover bg-[#1C0B23]"
                />
              </motion.div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-semibold text-white truncate">{userName || 'OFFICIEL'}</h1>
                {stealthEnabled && (
                  <span className="text-xs font-mono text-[#F9A8D4]">· Stealth On</span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-[#F5D0FE] font-mono tabular-nums">
                <span>ID: {activeId}</span>
                <span aria-hidden="true">·</span>
                <span>Charm Lv.{progress.level}</span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Pink-Purple Level Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 relative overflow-hidden rounded-3xl border border-[#F472B6]/45 bg-gradient-to-br from-[#4D174A] via-[#2C103A] to-[#170922] p-5 sm:p-6 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-radial from-[#F472B6]/25 via-[#A855F7]/10 to-transparent blur-2xl"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-charm-metallic tabular-nums">
                  Lv.{progress.level}
                </span>
                <span className="text-sm font-medium text-[#FCE7F3]">
                  {progress.isMaxLevel ? 'MAX LEVEL 200' : `Target: Lv.${progress.level + 1}`}
                </span>
              </div>
              <p className="text-xs text-[#F5D0FE]/85 font-mono">
                Formula: 2.5B × (n+1) · Receiving gift = +100% EXP
              </p>
            </div>

            <CrystalGem3D variant="charm" size={112} />
          </div>

          <div className="relative z-10 mt-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <p className="text-[#FCE7F3] font-medium tabular-nums truncate">
                {progress.isMaxLevel ? (
                  <span className="text-[#86EFAC] font-semibold">Maximum Level 200 Reached!</span>
                ) : (
                  <>
                    Need{' '}
                    <span className="font-mono font-semibold text-[#F9A8D4]">
                      {formatExp(progress.remainingExp)}
                    </span>{' '}
                    ({progress.remainingExp.toLocaleString()} EXP) to Lv.{progress.level + 1}
                  </>
                )}
              </p>
              <span className="font-mono tabular-nums font-bold text-[#F9A8D4] shrink-0">
                {progress.percentage.toFixed(2)}%
              </span>
            </div>

            {/* Pink/Violet Progress Track */}
            <div className="relative h-3.5 w-full rounded-full bg-black/50 border border-[#F472B6]/35 overflow-hidden">
              <motion.div
                initial={false}
                animate={{ scaleX: Math.max(0.015, progress.percentage / 100) }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
                className="relative h-full w-full rounded-full bg-gradient-to-r from-[#A855F7] via-[#EC4899] to-[#FBCFE8]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
              </motion.div>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-mono tabular-nums text-[#E9D5FF]/80">
              <span>
                Step Progress: {formatExp(progress.currentLevelExp)} / {formatExp(progress.stepRequired)}
              </span>
              <span>
                Total: {formatExp(progress.currentExp)} EXP
              </span>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Interactive Receive Gift 100M (+100% EXP) Action Bar */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-[#F472B6]/40 bg-gradient-to-r from-[#2F0F30] via-[#1D0920] to-[#120514] p-4 sm:p-5 shadow-[0_12px_32px_rgba(0,0,0,0.5)] space-y-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F472B6] to-[#A855F7] text-white flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-sm sm:text-base font-bold text-charm-metallic tracking-wide">
                RECEIVING GIFT = +100% EXP (LEVEL UP AUTOMATICALLY)
              </h3>
              <p className="text-xs text-[#F5D0FE]/80">
                Gift 100,000,000 = +100,000,000 EXP · Formula: 2,500,000,000 × (n+1)
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-1 rounded-full bg-[#F472B6]/15 border border-[#F472B6]/30 text-[11px] font-mono text-[#FBCFE8]">
            Auto Level-Up On
          </span>
        </div>

        {/* Quick Receive Gift Action Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            onClick={() => onReceiveGift(100_000_000, 'Mega Gift 100M Box')}
            className="min-h-[46px] px-3 py-2 rounded-2xl bg-gradient-to-r from-[#F9A8D4] via-[#EC4899] to-[#A855F7] text-white font-bold text-xs sm:text-sm hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5 text-center"
          >
            <span>🌸 Receive 100M</span>
            <span className="text-[11px] font-mono opacity-90">(+100M)</span>
          </button>

          <button
            onClick={() => onReceiveGift(500_000_000, 'Imperial Pink Yacht 500M')}
            className="min-h-[46px] px-3 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-[#F472B6]/35 text-white font-semibold text-xs sm:text-sm active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center"
          >
            <span>💎 Receive 500M</span>
            <span className="text-[11px] font-mono text-[#F9A8D4]">(+500M)</span>
          </button>

          <button
            onClick={() => onReceiveGift(2_500_000_000, 'Apex Sovereign Crown 2.5B')}
            className="min-h-[46px] px-3 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-[#F472B6]/35 text-white font-semibold text-xs sm:text-sm active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center"
          >
            <span>👑 Receive 2.5B</span>
            <span className="text-[11px] font-mono text-[#F9A8D4]">(+2.5B)</span>
          </button>

          <button
            onClick={() => onReceiveGift(5_000_000_000, 'Cosmic Phoenix 5.0B')}
            className="min-h-[46px] px-3 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-[#F472B6]/35 text-white font-semibold text-xs sm:text-sm active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center"
          >
            <span>🚀 Receive 5.0B</span>
            <span className="text-[11px] font-mono text-[#F9A8D4]">(+5.0B)</span>
          </button>
        </div>

        {/* Custom Gift Amount Receiver */}
        <div className="pt-1 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="number"
              min={1}
              step={10000000}
              value={customGiftInput}
              onChange={(e) => setCustomGiftInput(e.target.value)}
              placeholder="Gift Gold Amount"
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-black/40 border border-white/15 text-sm font-mono text-white placeholder-white/40 focus:outline-none focus:border-[#F472B6]"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#F9A8D4]">
              ={formatExp(parseInt(customGiftInput, 10) || 0)} EXP
            </span>
          </div>
          <button
            onClick={handleReceiveCustom}
            className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#F9A8D4] via-[#EC4899] to-[#A855F7] text-white font-bold text-xs hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            Receive Gift (+100% EXP)
          </button>
        </div>
      </motion.section>

      {/* Way to level up */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-[#F472B6]/30 bg-[#1B0B24] p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F472B6] to-[#9333EA] flex items-center justify-center text-white shadow-[0_8px_20px_rgba(236,72,153,0.3)] shrink-0">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Way to level up</h2>
              <p className="text-xs sm:text-sm text-[#F5D0FE]/85 mt-0.5">
                Receiving gifts increases the charm level ·{' '}
                <span className="font-mono text-[#F9A8D4]">1 gold = 1 point</span>
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Receive Gift Triggers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {CHARM_GIFT_PACKS.map((gift) => (
            <button
              key={gift.id}
              onClick={() => onReceiveGift(gift.goldValue, gift.name)}
              className="min-h-[56px] px-4 py-3 rounded-2xl bg-white/[0.04] hover:bg-[#F472B6]/15 border border-[#F472B6]/25 hover:border-[#F472B6]/60 text-left flex items-center justify-between gap-3 transition-all active:scale-[0.98] cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{gift.name}</p>
                <p className="text-xs text-[#F9A8D4] font-mono tabular-nums">
                  +{(gift.goldValue / 1_000_000).toFixed(1)}M EXP
                </p>
              </div>
              <span className="text-xs font-semibold text-[#FCE7F3] shrink-0">Receive</span>
            </button>
          ))}
        </div>
      </motion.section>

      {/* Charm Medal Grid (V1-10 to V91-100) */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-4"
      >
        <WingedHeader title="Medal" variant="charm" />

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {CHARM_MEDAL_BRACKETS.map((bracket, index) => {
            const unlocked = progress.level >= bracket.minLevel;
            const isCurrent =
              progress.level >= bracket.minLevel && progress.level <= bracket.maxLevel;

            return (
              <button
                key={bracket.id}
                onClick={() => onSelectMedalBracket(bracket)}
                className={`rounded-2xl border p-3.5 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-gradient-to-b from-[#581C5A] to-[#270E33] border-[#F472B6] shadow-[0_8px_24px_rgba(236,72,153,0.25)]'
                    : unlocked
                    ? 'bg-[#210D2B] border-[#F472B6]/35 hover:border-[#F472B6]/70'
                    : 'bg-[#16091E] border-white/10 hover:border-[#F472B6]/35'
                }`}
              >
                <TierMedalEmblem
                  tierIndex={index}
                  variant="charm"
                  label={bracket.label}
                  unlocked={unlocked}
                />
                <div className="text-center">
                  <p className="font-mono text-xs font-bold text-white tabular-nums">
                    {bracket.label}
                  </p>
                  <p className="text-[11px] text-[#F5D0FE]/75 truncate max-w-[110px]">
                    {bracket.tierTitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* Equity: 4 Circular Privileges */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-[#F472B6]/30 bg-[#1B0B24] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-white">Equity</h2>
            <p className="text-xs text-[#F5D0FE]/75 mt-0.5">
              Privileges unlock automatically as your Charm level grows
            </p>
          </div>
          <span className="font-mono text-xs text-[#F9A8D4] tabular-nums">
            {CHARM_EQUITIES.filter((e) => progress.level >= e.unlockLevel).length}/
            {CHARM_EQUITIES.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {CHARM_EQUITIES.map((eq) => {
            const unlocked = progress.level >= eq.unlockLevel;
            const isEnabled = unlocked && Boolean(equityToggles[eq.id]);

            return (
              <button
                key={eq.id}
                onClick={() => onSelectEquity(eq)}
                className="group flex flex-col items-center text-center gap-2.5 cursor-pointer"
              >
                <div className="relative">
                  <div
                    className={`w-[72px] h-[72px] rounded-full flex items-center justify-center transition-all group-hover:scale-105 ${
                      unlocked
                        ? 'bg-gradient-to-br from-[#F472B6] via-[#D946EF] to-[#7E22CE] text-white shadow-[0_10px_24px_rgba(236,72,153,0.35)] ring-2 ring-[#FBCFE8]/45'
                        : 'bg-white/[0.05] border border-white/15 text-white/40'
                    }`}
                  >
                    {equityIcons[eq.id]}
                  </div>

                  {!unlocked ? (
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#1B0B24] border border-white/20 flex items-center justify-center text-white/75">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                  ) : isEnabled ? (
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#1B0B24] border border-[#86EFAC]/50 flex items-center justify-center text-[#86EFAC]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                  ) : null}
                </div>

                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-white">{eq.title}</p>
                  <p className="text-xs text-[#F5D0FE]/75">{eq.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </motion.section>
    </motion.div>
  );
}
