import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Crown,
  Lock,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  BookOpen,
  SlidersHorizontal,
  Plus,
} from 'lucide-react';
import {
  LevelProgressInfo,
  WEALTH_BRACKETS,
  WEALTH_REWARDS,
  PREMIUM_ID_TABLE,
  GRADE_RULES,
  WealthReward,
  formatExp,
  formatFullExp,
} from '../data/gradeData';
import { CrystalGem3D } from './CrystalGem3D';
import { WingedHeader, TierMedalEmblem } from './TierEmblems';

interface WealthViewProps {
  progress: LevelProgressInfo;
  activeId: string;
  userName?: string;
  userAvatar?: string;
  equippedRewards: string[];
  onOpenRecharge: () => void;
  onSendGiftExp?: (goldAmount: number, giftName?: string) => void;
  onSelectReward: (reward: WealthReward) => void;
  onClaimPremiumId: (sampleId: string, levelRequired: number) => void;
  onOpenRules: () => void;
}

export function WealthView({
  progress,
  activeId,
  userName,
  userAvatar,
  equippedRewards,
  onOpenRecharge,
  onSendGiftExp,
  onSelectReward,
  onClaimPremiumId,
  onOpenRules,
}: WealthViewProps) {
  const [selectedBracketId, setSelectedBracketId] = useState<string>('all');
  const [customGiftInput, setCustomGiftInput] = useState<string>('100000000');
  const carouselRef = useRef<HTMLDivElement>(null);

  const handleSendCustom = () => {
    const val = parseInt(customGiftInput, 10);
    if (!isNaN(val) && val > 0 && onSendGiftExp) {
      onSendGiftExp(val, `Custom Gift ${formatExp(val)}`);
    }
  };

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const offset = dir === 'left' ? -260 : 260;
    carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const visibleRewards =
    selectedBracketId === 'all'
      ? WEALTH_REWARDS
      : WEALTH_REWARDS.filter((r) => r.bracketId === selectedBracketId);

  const hasEquippedMark = equippedRewards.includes('w-31') || equippedRewards.includes('w-45');
  const hasEquippedLogo = equippedRewards.includes('w-51') || equippedRewards.includes('w-71');
  const hasClubPass = equippedRewards.includes('w-62');

  return (
    <motion.div
      key="wealth-view"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-7 pb-14"
    >
      {/* Top Hero + Main Level Card (2-column on desktop, stacked on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* SUPER RICH CLUB Banner + Profile */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-[#120F0A] flex flex-col justify-between min-h-[210px]"
        >
          <img
            src="/src/assets/images/super_rich_banner_1796472707659.jpg"
            alt="Super Rich Club Golden Crown and Wings"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A07] via-[#0C0A07]/65 to-black/35" />

          {/* Top Crest Title */}
          <div className="relative z-10 px-5 pt-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#F4CE6A] shrink-0" />
              <span className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-gold-metallic uppercase">
                SUPER RICH CLUB
              </span>
            </div>
            <span className="text-xs font-mono text-[#E7C873]/90 tabular-nums">
              {hasClubPass ? 'Club Member' : 'Lv.62 Entry'}
            </span>
          </div>

          {/* Profile Avatar & Equipped Status */}
          <div className="relative z-10 px-5 pb-5 pt-6 flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-[#B7841E] via-[#FFF0B3] to-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.35)]">
                <img
                  src={userAvatar || '/src/assets/images/vip_user_avatar_1796472708211.jpg'}
                  alt={userName || 'Member Avatar'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover bg-[#18140E]"
                />
              </div>
              {hasEquippedMark && (
                <div
                  title="Level Mark Equipped"
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br from-[#FDE68A] to-[#B7841E] border border-[#0C0A07] flex items-center justify-center text-[#191103]"
                >
                  <Crown className="w-3.5 h-3.5" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-semibold text-white truncate">{userName || 'OFFICIEL'}</h1>
                {hasEquippedLogo && (
                  <span className="text-xs font-mono font-semibold text-[#FDE68A]">
                    · VIP Crest
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-[#D6C5A3] font-mono tabular-nums">
                <span>ID: {activeId}</span>
                <span aria-hidden="true">·</span>
                <span>Wealth Lv.{progress.level}</span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Large Gold Level Card + 3D Blue Crystal Gem */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 relative overflow-hidden rounded-3xl border border-[#F4CE6A]/45 bg-gradient-to-br from-[#3A2B11] via-[#1C1509] to-[#0E0B07] p-5 sm:p-6 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
        >
          {/* Subtle gold sheen corner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-radial from-[#F4CE6A]/20 via-[#D4AF37]/5 to-transparent blur-2xl"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-gold-metallic tabular-nums">
                  Lv.{progress.level}
                </span>
                <span className="text-sm font-medium text-[#F5E6C4]">
                  {progress.isMaxLevel ? 'MAX LEVEL 200' : `Target: Lv.${progress.level + 1}`}
                </span>
              </div>
              <p className="text-xs text-[#D4C098] font-mono">
                Formula: 2.5B × (n+1) · Sending gift = +100% EXP
              </p>

              <div className="pt-2 flex items-center gap-2 flex-wrap">
                <button
                  onClick={onOpenRecharge}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] text-xs font-bold tracking-wide hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Recharge EXP
                </button>
                <button
                  onClick={onOpenRules}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-black/40 border border-[#D4AF37]/35 text-[#FDE68A] text-xs font-medium hover:bg-black/60 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Test Levels (0-200)
                </button>
              </div>
            </div>

            {/* 3D Blue Crystal Gem */}
            <CrystalGem3D variant="wealth" size={114} />
          </div>

          {/* Middle Need EXP + Percentage + Gold Progress Bar */}
          <div className="relative z-10 mt-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <p className="text-[#F5E6C4] font-medium tabular-nums truncate">
                {progress.isMaxLevel ? (
                  <span className="text-[#86EFAC] font-semibold">Maximum Level 200 Reached!</span>
                ) : (
                  <>
                    Need{' '}
                    <span className="font-mono font-semibold text-[#FDE68A]">
                      {formatExp(progress.remainingExp)}
                    </span>{' '}
                    ({progress.remainingExp.toLocaleString()} EXP) to Lv.{progress.level + 1}
                  </>
                )}
              </p>
              <span className="font-mono tabular-nums font-bold text-[#FDE68A] shrink-0">
                {progress.percentage.toFixed(2)}%
              </span>
            </div>

            {/* Gold Progress Track */}
            <div className="relative h-3.5 w-full rounded-full bg-black/60 border border-[#D4AF37]/30 overflow-hidden">
              <motion.div
                initial={false}
                animate={{ scaleX: Math.max(0.015, progress.percentage / 100) }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
                className="relative h-full w-full rounded-full bg-gradient-to-r from-[#B7841E] via-[#F7D774] to-[#FFF4C2]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
              </motion.div>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-mono tabular-nums text-[#C9B48C]">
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

      {/* Interactive Gift 100,000,000 (+100% EXP) Action Bar */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border border-[#F4CE6A]/40 bg-gradient-to-r from-[#2A1D0B] via-[#1A1207] to-[#120D05] p-4 sm:p-5 shadow-[0_12px_32px_rgba(0,0,0,0.5)] space-y-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FDE68A] to-[#B7841E] text-[#1B1304] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-sm sm:text-base font-bold text-gold-metallic tracking-wide">
                SENDING GIFT = +100% EXP (LEVEL UP AUTOMATICALLY)
              </h3>
              <p className="text-xs text-[#D6C5A3]">
                Gift 100,000,000 = +100,000,000 EXP · Formula: 2,500,000,000 × (n+1)
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto px-2.5 py-1 rounded-full bg-[#FDE68A]/10 border border-[#FDE68A]/30 text-[11px] font-mono text-[#FDE68A]">
            Auto Level-Up On
          </span>
        </div>

        {/* Quick Send Gift Action Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            onClick={() => onSendGiftExp && onSendGiftExp(100_000_000, 'Gift 100,000,000')}
            className="min-h-[46px] px-3 py-2 rounded-2xl bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] font-bold text-xs sm:text-sm hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5 text-center"
          >
            <span>🎁 Send Gift 100M</span>
            <span className="text-[11px] font-mono opacity-80">(+100M)</span>
          </button>

          <button
            onClick={() => onSendGiftExp && onSendGiftExp(500_000_000, 'Gift 500,000,000')}
            className="min-h-[46px] px-3 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-[#F4CE6A]/30 text-white font-semibold text-xs sm:text-sm active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center"
          >
            <span>💎 Send 500M</span>
            <span className="text-[11px] font-mono text-[#FDE68A]">(+500M)</span>
          </button>

          <button
            onClick={() => onSendGiftExp && onSendGiftExp(2_500_000_000, 'Apex 2.5B Leap')}
            className="min-h-[46px] px-3 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-[#F4CE6A]/30 text-white font-semibold text-xs sm:text-sm active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center"
          >
            <span>👑 Send 2.5B</span>
            <span className="text-[11px] font-mono text-[#FDE68A]">(+2.5B)</span>
          </button>

          <button
            onClick={() => onSendGiftExp && onSendGiftExp(5_000_000_000, 'Sovereign 5.0B Leap')}
            className="min-h-[46px] px-3 py-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-[#F4CE6A]/30 text-white font-semibold text-xs sm:text-sm active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 text-center"
          >
            <span>🚀 Send 5.0B</span>
            <span className="text-[11px] font-mono text-[#FDE68A]">(+5.0B)</span>
          </button>
        </div>

        {/* Custom Gift Amount Sender */}
        <div className="pt-1 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="number"
              min={1}
              step={10000000}
              value={customGiftInput}
              onChange={(e) => setCustomGiftInput(e.target.value)}
              placeholder="Gift Gold Amount"
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-black/40 border border-white/15 text-sm font-mono text-white placeholder-white/40 focus:outline-none focus:border-[#F4CE6A]"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[#FDE68A]">
              ={formatExp(parseInt(customGiftInput, 10) || 0)} EXP
            </span>
          </div>
          <button
            onClick={handleSendCustom}
            className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] font-bold text-xs hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            Send Gift (+100% EXP)
          </button>
        </div>
      </motion.section>

      {/* Medal Carousel Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="w-20 hidden sm:block" />
          <WingedHeader title="Medal" variant="wealth" />
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => scrollCarousel('left')}
              aria-label="Scroll medals left"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-[#D4AF37]/25 flex items-center justify-center text-[#F4CE6A] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scrollCarousel('right')}
              aria-label="Scroll medals right"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-[#D4AF37]/25 flex items-center justify-center text-[#F4CE6A] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div
          ref={carouselRef}
          className="flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {WEALTH_BRACKETS.map((bracket, index) => {
            const bracketRewards = WEALTH_REWARDS.filter((r) => r.bracketId === bracket.id);
            const unlockedCount = bracketRewards.filter((r) => progress.level >= r.level).length;
            const totalCount = bracketRewards.length;
            const isSelected = selectedBracketId === bracket.id;
            const isTierReached = progress.level >= bracket.minLevel;

            return (
              <div
                key={bracket.id}
                role="button"
                tabIndex={0}
                onClick={() =>
                  setSelectedBracketId((prev) => (prev === bracket.id ? 'all' : bracket.id))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedBracketId((prev) => (prev === bracket.id ? 'all' : bracket.id));
                  }
                }}
                className={`snap-start shrink-0 w-[228px] sm:w-[242px] rounded-3xl border p-4 bg-gradient-to-b ${bracket.accentGradient} transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'border-[#FCE694] ring-1 ring-[#FCE694]/50 shadow-[0_12px_30px_rgba(212,175,55,0.22)]'
                    : 'border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#FDE68A] tabular-nums">
                      {bracket.label}
                    </p>
                    <p className="text-xs text-[#C9B48C] mt-0.5">{bracket.tierName}</p>
                  </div>
                  <TierMedalEmblem
                    tierIndex={index}
                    variant="wealth"
                    label={bracket.id}
                    unlocked={isTierReached}
                  />
                </div>

                <div className="space-y-3">
                  <p className="text-xs text-[#EADBC0] font-mono tabular-nums">
                    Rewards unlocked {unlockedCount}/{totalCount}
                  </p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenRecharge();
                    }}
                    className="w-full min-h-[42px] rounded-xl bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] text-xs font-bold tracking-wide hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    Recharge
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Rewards List Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-3.5"
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white">
              {selectedBracketId === 'all'
                ? 'Level Rewards & Milestones'
                : `Rewards · Lv.${selectedBracketId.replace('-', '-Lv.')}`}
            </h3>
            <p className="text-xs text-[#B8A684]">
              Tap any medal card above to filter, or press GO on unlocked rewards.
            </p>
          </div>

          {selectedBracketId !== 'all' && (
            <button
              onClick={() => setSelectedBracketId('all')}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#271E0E] border border-[#D4AF37]/40 text-xs font-medium text-[#FDE68A] hover:bg-[#342812] transition-colors cursor-pointer whitespace-nowrap"
            >
              Show All Rewards
            </button>
          )}
        </div>

        <div className="rounded-3xl border border-[#D4AF37]/25 bg-[#120F0A] divide-y divide-white/[0.06] overflow-hidden">
          {visibleRewards.map((reward, idx) => {
            const unlocked = progress.level >= reward.level;
            const isEquipped = equippedRewards.includes(reward.id);

            return (
              <motion.div
                key={reward.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.3) }}
                onClick={() => onSelectReward(reward)}
                className="px-4 sm:px-5 py-4 flex items-center justify-between gap-4 hover:bg-white/[0.025] transition-colors cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap text-sm">
                    <span className="font-mono font-bold text-[#FDE68A] tabular-nums">
                      Lv.{reward.level}
                    </span>
                    <span aria-hidden="true" className="text-white/30">
                      ·
                    </span>
                    <span className="font-semibold text-white">{reward.title}</span>
                    {reward.subtitle && (
                      <>
                        <span aria-hidden="true" className="text-white/30">
                          ·
                        </span>
                        <span className="font-mono text-xs text-[#E7C873]">
                          {reward.subtitle}
                        </span>
                      </>
                    )}
                    {isEquipped && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#86EFAC]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#B6A586] leading-relaxed">{reward.description}</p>
                </div>

                {/* Right Action: GO button or Lock */}
                <div className="shrink-0">
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectReward(reward);
                      }}
                      className="min-h-[44px] min-w-[68px] px-5 rounded-xl bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] font-bold text-xs tracking-wider uppercase hover:brightness-105 active:scale-[0.97] transition-all cursor-pointer shadow-[0_4px_14px_rgba(212,175,55,0.28)]"
                    >
                      GO
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Locked until Lv.${reward.level}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectReward(reward);
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/45 hover:text-white/75 transition-colors cursor-pointer"
                    >
                      <Lock className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Bottom Desktop 2-Column Split: Premium ID Full Table + Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Premium ID Table */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 rounded-3xl border border-[#D4AF37]/25 bg-[#120F0A] overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F4CE6A]" />
                Premium ID Table
              </h3>
              <p className="text-xs text-[#B8A684] mt-0.5">
                Exclusive vanity IDs unlocked by Wealth Grade
              </p>
            </div>
            <span className="text-xs font-mono text-[#E7C873] tabular-nums">
              Current ID: {activeId}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#B8A684]">
                  <th className="py-3 px-4 font-medium">Level</th>
                  <th className="py-3 px-4 font-medium">Format</th>
                  <th className="py-3 px-4 font-medium">Sample ID</th>
                  <th className="py-3 px-4 font-medium">Validity</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs sm:text-sm">
                {PREMIUM_ID_TABLE.map((row) => {
                  const unlocked = progress.level >= row.levelRequired;
                  const isCurrent = activeId === row.sampleId;

                  return (
                    <tr key={row.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums font-semibold text-[#FDE68A]">
                        Lv.{row.levelRequired}
                      </td>
                      <td className="py-3 px-4 text-[#E7D9BE]">{row.digits}</td>
                      <td className="py-3 px-4 font-mono font-bold text-white">{row.sampleId}</td>
                      <td className="py-3 px-4 text-[#B8A684]">{row.validity}</td>
                      <td className="py-3 px-4 text-right">
                        {isCurrent ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#86EFAC]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Equipped
                          </span>
                        ) : unlocked ? (
                          <button
                            onClick={() => onClaimPremiumId(row.sampleId, row.levelRequired)}
                            className="min-h-[36px] px-3.5 rounded-lg bg-gradient-to-r from-[#FCE694] to-[#C88E20] text-[#1A1204] text-xs font-bold hover:brightness-105 transition-all cursor-pointer"
                          >
                            GO
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-white/40 font-mono">
                            <Lock className="w-3.5 h-3.5" />
                            Lv.{row.levelRequired}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.section>

        {/* Rules Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 rounded-3xl border border-[#D4AF37]/25 bg-[#120F0A] p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#F4CE6A]" />
              Rules
            </h3>
            <button
              onClick={onOpenRules}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-[#FDE68A] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Test Levels
            </button>
          </div>

          <div className="space-y-3">
            {GRADE_RULES.map((rule, idx) => (
              <div key={rule.title} className="space-y-1">
                <p className="text-xs font-semibold text-[#FDE68A]">
                  0{idx + 1}. {rule.title}
                </p>
                <p className="text-xs text-[#B8A684] leading-relaxed">{rule.body}</p>
              </div>
            ))}
          </div>
        </motion.section>
      </div>
    </motion.div>
  );
}
