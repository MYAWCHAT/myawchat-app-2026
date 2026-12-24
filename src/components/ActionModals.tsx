import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Crown,
  Sparkles,
  Check,
  Lock,
  Coins,
  ShieldCheck,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Users,
  Gift,
  RotateCcw,
} from 'lucide-react';
import {
  RECHARGE_PACKS,
  CHARM_GIFT_PACKS,
  GRADE_RULES,
  WealthReward,
  CharmMedalBracket,
  CharmEquityItem,
  GradeTab,
  formatExp,
  formatFullExp,
  MAX_LEVEL,
} from '../data/gradeData';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  variant: GradeTab;
  children: React.ReactNode;
}

function ModalShell({ open, onClose, title, variant, children }: ModalShellProps) {
  const isWealth = variant === 'wealth';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border shadow-2xl overflow-hidden max-h-[88vh] flex flex-col ${
              isWealth
                ? 'bg-[#14110C] border-[#D4AF37]/35 text-[#F7F1E3]'
                : 'bg-[#1F0D26] border-[#F472B6]/35 text-[#FDF2F8]'
            }`}
          >
            {/* Mobile sheet grabber */}
            <div className="sm:hidden flex justify-center pt-3">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3
                className={`font-display text-lg font-bold tracking-wide ${
                  isWealth ? 'text-gold-metallic' : 'text-charm-metallic'
                }`}
              >
                {title}
              </h3>
              <button
                onClick={onClose}
                aria-label="Close dialog"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- RECHARGE MODAL ---------------- */
interface RechargeModalProps {
  open: boolean;
  onClose: () => void;
  currentExp: number;
  currentLevel: number;
  remainingExp: number;
  onRecharge: (goldAmount: number) => void;
}

export function RechargeModal({
  open,
  onClose,
  currentExp,
  currentLevel,
  remainingExp,
  onRecharge,
}: RechargeModalProps) {
  const [selectedPackId, setSelectedPackId] = useState(RECHARGE_PACKS[1].id);
  const selectedPack = RECHARGE_PACKS.find((p) => p.id === selectedPackId) ?? RECHARGE_PACKS[0];

  const handleConfirm = () => {
    onRecharge(selectedPack.gold);
    onClose();
  };

  return (
    <ModalShell open={open} onClose={onClose} title="Recharge Gold" variant="wealth">
      <div className="rounded-2xl bg-black/45 border border-[#D4AF37]/25 p-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#C8B99B]">Current Wealth Grade · Lv.{currentLevel}</p>
          <p className="font-mono tabular-nums text-base font-semibold text-[#FDE68A] mt-0.5">
            {currentExp.toLocaleString()} EXP
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#C8B99B]">To Lv.{currentLevel + 1}</p>
          <p className="font-mono tabular-nums text-sm font-medium text-white">
            {remainingExp.toLocaleString()} EXP
          </p>
        </div>
      </div>

      <p className="text-xs text-[#C8B99B]">
        1 gold = 1 Wealth EXP point. Select a gold package to boost your grade and unlock rewards immediately.
      </p>

      <div className="space-y-2.5">
        {RECHARGE_PACKS.map((pack) => {
          const active = pack.id === selectedPackId;
          return (
            <button
              key={pack.id}
              onClick={() => setSelectedPackId(pack.id)}
              className={`w-full min-h-[56px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#3B2B0E] to-[#1D1609] border-[#F4CE6A] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                  : 'bg-white/[0.03] border-white/10 hover:border-[#D4AF37]/40'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FDE68A] to-[#B7841E] flex items-center justify-center text-[#1B1304] shrink-0">
                  <Coins className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono tabular-nums text-sm font-semibold text-white truncate">
                    {pack.label}
                  </p>
                  <p className="text-xs text-[#E7C873]">{pack.bonusLabel}</p>
                </div>
              </div>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#FDE68A] shrink-0">
                {pack.priceDisplay}
              </span>
            </button>
          );
        })}
      </div>

      <button
        onClick={handleConfirm}
        className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] font-semibold text-sm tracking-wide hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
      >
        Confirm Recharge (+{selectedPack.gold.toLocaleString()} EXP)
      </button>
    </ModalShell>
  );
}

/* ---------------- WEALTH REWARD GO / LOCK MODAL ---------------- */
interface WealthRewardModalProps {
  reward: WealthReward | null;
  onClose: () => void;
  userLevel: number;
  remainingExp: number;
  isActivated: boolean;
  activeId: string;
  onActivateReward: (reward: WealthReward) => void;
  onOpenRecharge: () => void;
}

export function WealthRewardModal({
  reward,
  onClose,
  userLevel,
  remainingExp,
  isActivated,
  activeId,
  onActivateReward,
  onOpenRecharge,
}: WealthRewardModalProps) {
  if (!reward) return null;
  const unlocked = userLevel >= reward.level;

  return (
    <ModalShell
      open={Boolean(reward)}
      onClose={onClose}
      title={unlocked ? `Lv.${reward.level} Reward` : `Locked · Lv.${reward.level}`}
      variant="wealth"
    >
      <div className="rounded-2xl bg-black/45 border border-[#D4AF37]/25 p-5 text-center space-y-3">
        <div
          className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center ${
            unlocked
              ? 'bg-gradient-to-br from-[#FDE68A] to-[#B7841E] text-[#191103]'
              : 'bg-white/5 border border-white/10 text-white/50'
          }`}
        >
          {unlocked ? <Crown className="w-7 h-7" /> : <Lock className="w-6 h-6" />}
        </div>

        <div>
          <p className="text-xs font-mono text-[#E7C873]">Lv.{reward.level} Milestone</p>
          <h4 className="text-lg font-semibold text-white mt-1">{reward.title}</h4>
          {reward.subtitle && (
            <p className="text-xs font-mono text-[#FDE68A] mt-1">{reward.subtitle}</p>
          )}
        </div>

        <p className="text-sm text-[#C8B99B] leading-relaxed">{reward.description}</p>

        {reward.category === 'id' && reward.claimedIdValue && (
          <div className="pt-2">
            <p className="text-xs text-[#C8B99B]">
              {activeId === reward.claimedIdValue
                ? `Currently active on your profile: ID ${activeId}`
                : `Applying this reward updates your VIP Profile ID to ${reward.claimedIdValue}.`}
            </p>
          </div>
        )}

        {reward.category === 'club' && unlocked && (
          <div className="rounded-xl bg-[#271C0B] border border-[#D4AF37]/40 p-3 text-left text-xs text-[#F4DDA0] space-y-1">
            <p className="font-semibold text-[#FDE68A]">Super Rich Club Concierge</p>
            <p>
              Verified Lv.{userLevel} eligibility. Official concierge code:{' '}
              <span className="font-mono font-semibold text-white">SRC-VIP-{userLevel}</span>
            </p>
          </div>
        )}
      </div>

      {unlocked ? (
        <button
          onClick={() => {
            onActivateReward(reward);
            onClose();
          }}
          className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
        >
          {isActivated ? (
            <>
              <Check className="w-4 h-4" />
              Equipped · Tap to Re-confirm
            </>
          ) : reward.category === 'id' ? (
            `Claim & Equip ID: ${reward.claimedIdValue}`
          ) : reward.category === 'club' ? (
            'Enter Super Rich Club'
          ) : (
            'Activate & Equip Now'
          )}
        </button>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 text-xs text-[#C8B99B] flex items-center justify-between">
            <span>Levels needed</span>
            <span className="font-mono tabular-nums text-white font-semibold">
              {reward.level - userLevel} more levels ({remainingExp.toLocaleString()} EXP to next)
            </span>
          </div>
          <button
            onClick={() => {
              onClose();
              onOpenRecharge();
            }}
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] font-semibold text-sm hover:brightness-105 transition-all cursor-pointer"
          >
            Recharge Gold to Level Up
          </button>
        </div>
      )}
    </ModalShell>
  );
}

/* ---------------- CHARM EQUITY MODAL ---------------- */
interface CharmEquityModalProps {
  equity: CharmEquityItem | null;
  onClose: () => void;
  charmLevel: number;
  activeToggles: Record<string, boolean>;
  onToggleEquity: (id: CharmEquityItem['id']) => void;
  onReceiveGift: (gold: number, name: string) => void;
}

export function CharmEquityModal({
  equity,
  onClose,
  charmLevel,
  activeToggles,
  onToggleEquity,
  onReceiveGift,
}: CharmEquityModalProps) {
  if (!equity) return null;
  const unlocked = charmLevel >= equity.unlockLevel;
  const isEnabled = Boolean(activeToggles[equity.id]);

  const iconMap = {
    gif_avatar: <Sparkles className="w-6 h-6" />,
    visitors: <Users className="w-6 h-6" />,
    stealth: isEnabled ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />,
    send_image: <ImageIcon className="w-6 h-6" />,
  };

  return (
    <ModalShell open={Boolean(equity)} onClose={onClose} title={equity.title} variant="charm">
      <div className="rounded-2xl bg-black/35 border border-[#F472B6]/30 p-5 text-center space-y-3">
        <div
          className={`mx-auto w-14 h-14 rounded-full flex items-center justify-center ${
            unlocked
              ? 'bg-gradient-to-br from-[#F9A8D4] to-[#A855F7] text-[#1C0823]'
              : 'bg-white/5 border border-white/10 text-white/50'
          }`}
        >
          {unlocked ? iconMap[equity.id] : <Lock className="w-6 h-6" />}
        </div>

        <div>
          <p className="text-xs font-mono text-[#F9A8D4]">{equity.subtitle}</p>
          <h4 className="text-lg font-semibold text-white mt-1">{equity.title}</h4>
        </div>

        <p className="text-sm text-[#E9D5FF]/80 leading-relaxed">{equity.description}</p>
      </div>

      {unlocked && equity.id === 'visitors' && (
        <div className="rounded-2xl bg-white/[0.04] border border-white/10 divide-y divide-white/10">
          {[
            { name: 'Layla_Rose', level: 'Lv.44', time: '2m ago' },
            { name: 'Karim_VIP', level: 'Lv.52', time: '14m ago' },
            { name: 'Nour_Star', level: 'Lv.39', time: '1h ago' },
          ].map((v) => (
            <div key={v.name} className="px-4 py-3 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-white">{v.name}</p>
                <p className="text-xs text-[#F9A8D4] font-mono">{v.level}</p>
              </div>
              <span className="text-xs text-white/60">{v.time}</span>
            </div>
          ))}
        </div>
      )}

      {unlocked ? (
        <button
          onClick={() => {
            onToggleEquity(equity.id);
            onClose();
          }}
          className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#F9A8D4] via-[#EC4899] to-[#A855F7] text-white font-semibold text-sm hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
        >
          {equity.id === 'visitors'
            ? 'Done Viewing Visitors'
            : isEnabled
            ? `Disable ${equity.title}`
            : `Enable ${equity.title}`}
        </button>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-center text-[#F9A8D4]">
            Reach Charm Lv.{equity.unlockLevel} to unlock this equity privilege.
          </p>
          <button
            onClick={() => {
              onReceiveGift(CHARM_GIFT_PACKS[1].goldValue, CHARM_GIFT_PACKS[1].name);
              onClose();
            }}
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#F9A8D4] via-[#EC4899] to-[#A855F7] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Gift className="w-4 h-4" />
            Receive Diamond Tiara (+28M EXP)
          </button>
        </div>
      )}
    </ModalShell>
  );
}

/* ---------------- CHARM MEDAL DETAIL MODAL ---------------- */
interface CharmMedalModalProps {
  bracket: CharmMedalBracket | null;
  onClose: () => void;
  charmLevel: number;
}

export function CharmMedalModal({ bracket, onClose, charmLevel }: CharmMedalModalProps) {
  if (!bracket) return null;
  const unlocked = charmLevel >= bracket.minLevel;

  return (
    <ModalShell open={Boolean(bracket)} onClose={onClose} title={`Medal · ${bracket.label}`} variant="charm">
      <div className="rounded-2xl bg-black/35 border border-[#F472B6]/30 p-5 text-center space-y-2.5">
        <p className="font-mono text-xs text-[#F9A8D4]">{bracket.label}</p>
        <h4 className="font-display text-xl font-bold text-white">{bracket.tierTitle}</h4>
        <p className="text-sm text-[#E9D5FF]/85">{bracket.perkSummary}</p>
        <div className="pt-2 text-xs font-mono">
          {unlocked ? (
            <span className="text-[#86EFAC]">Unlocked at Lv.{bracket.minLevel}</span>
          ) : (
            <span className="text-white/60">Unlocks at Charm Lv.{bracket.minLevel}</span>
          )}
        </div>
      </div>
      <button
        onClick={onClose}
        className="w-full min-h-[48px] rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-sm transition-colors cursor-pointer"
      >
        Close
      </button>
    </ModalShell>
  );
}

/* ---------------- RULES & LEVEL SIMULATOR MODAL ---------------- */
interface RulesModalProps {
  open: boolean;
  onClose: () => void;
  activeTab: GradeTab;
  onJumpLevel: (type: GradeTab, level: number) => void;
  onResetAll: () => void;
}

export function RulesModal({
  open,
  onClose,
  activeTab,
  onJumpLevel,
  onResetAll,
}: RulesModalProps) {
  const [customLevelInput, setCustomLevelInput] = useState<string>('1');

  const handleCustomJump = () => {
    const val = parseInt(customLevelInput, 10);
    if (!isNaN(val) && val >= 0 && val <= MAX_LEVEL) {
      onJumpLevel(activeTab, val);
      onClose();
    }
  };

  return (
    <ModalShell open={open} onClose={onClose} title="Grade Rules & Level Preview (0-200)" variant={activeTab}>
      <div className="space-y-3">
        {GRADE_RULES.map((rule) => (
          <div key={rule.title} className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-1">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#F4CE6A] shrink-0" />
              {rule.title}
            </h4>
            <p className="text-xs text-white/75 leading-relaxed">{rule.body}</p>
          </div>
        ))}
      </div>

      {/* Interactive Level Preview Controls */}
      <div className="rounded-2xl bg-black/40 border border-white/10 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-white">Interactive Level Tester (0 → 200)</p>
          <button
            onClick={() => {
              onResetAll();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Default (Lv.1)
          </button>
        </div>
        <p className="text-xs text-white/65">
          Formula: 2,500,000,000 × (n+1) · Jump directly to test any level:
        </p>

        {/* Custom Level Input */}
        <div className="flex items-center gap-2 pt-1">
          <div className="relative flex-1">
            <input
              type="number"
              min={0}
              max={MAX_LEVEL}
              value={customLevelInput}
              onChange={(e) => setCustomLevelInput(e.target.value)}
              placeholder="Enter level (0 - 200)"
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#F4CE6A]"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-white/50">
              Max 200
            </span>
          </div>
          <button
            onClick={handleCustomJump}
            className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] font-semibold text-xs hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            Jump to Level
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
          {[
            { label: 'Lv.0 (0 EXP)', level: 0 },
            { label: 'Lv.1 (2.5B)', level: 1 },
            { label: 'Lv.2 (7.5B)', level: 2 },
            { label: 'Lv.3 (15B)', level: 3 },
            { label: 'Lv.10', level: 10 },
            { label: 'Lv.35 (ADEA)', level: 35 },
            { label: 'Lv.50 (8888)', level: 50 },
            { label: 'Lv.62 (Club)', level: 62 },
            { label: 'Lv.80 (AAA)', level: 80 },
            { label: 'Lv.100 (999)', level: 100 },
            { label: 'Lv.160 (88)', level: 160 },
            { label: 'Lv.200 (Apex 1)', level: 200 },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                onJumpLevel(activeTab, preset.level);
                onClose();
              }}
              className="min-h-[38px] px-2 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-mono text-white transition-colors cursor-pointer whitespace-nowrap truncate text-center"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </ModalShell>
  );
}

/* ---------------- AUTOMATIC LEVEL UP CELEBRATION MODAL ---------------- */
export interface LevelUpCelebrationData {
  type: GradeTab;
  oldLevel: number;
  newLevel: number;
  expGained: number;
}

interface LevelUpModalProps {
  data: LevelUpCelebrationData | null;
  onClose: () => void;
}

export function LevelUpModal({ data, onClose }: LevelUpModalProps) {
  if (!data) return null;
  const isWealth = data.type === 'wealth';
  const levelsJumped = data.newLevel - data.oldLevel;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.82, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 20 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className={`relative z-10 w-full max-w-md rounded-3xl border p-6 text-center shadow-[0_0_60px_rgba(212,175,55,0.4)] overflow-hidden ${
            isWealth
              ? 'bg-gradient-to-b from-[#2B1F0C] via-[#171209] to-[#0A0805] border-[#F4CE6A]'
              : 'bg-gradient-to-b from-[#3B1439] via-[#1F0B20] to-[#0D050E] border-[#F472B6]'
          }`}
        >
          {/* Shimmering radial background */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-3xl opacity-60 ${
              isWealth ? 'bg-[#F4CE6A]' : 'bg-[#F472B6]'
            }`}
          />

          <div className="relative z-10 space-y-4">
            <div className="mx-auto w-20 h-20 rounded-full flex items-center justify-center bg-gradient-to-tr from-[#B7841E] via-[#FDE68A] to-[#FCE694] text-[#1B1304] shadow-[0_0_35px_rgba(244,206,106,0.6)]">
              <Crown className="w-10 h-10 animate-pulse" />
            </div>

            <div className="space-y-1">
              <span
                className={`text-xs font-mono uppercase tracking-[0.2em] font-bold ${
                  isWealth ? 'text-[#FDE68A]' : 'text-[#FBCFE8]'
                }`}
              >
                Automatic Level Up
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-wide">
                LEVEL {data.newLevel}!
              </h2>
              <p className="text-sm font-medium text-white/80">
                {isWealth ? 'Wealth Grade Upgraded' : 'Charm Grade Upgraded'}
                {levelsJumped > 1 && ` · +${levelsJumped} Levels Jumped!`}
              </p>
            </div>

            <div className="rounded-2xl bg-black/55 border border-white/10 p-3.5 space-y-2 text-xs font-mono text-left">
              <div className="flex justify-between text-white/70">
                <span>Previous Level:</span>
                <span className="text-white font-semibold">Lv.{data.oldLevel}</span>
              </div>
              <div className="flex justify-between text-[#86EFAC]">
                <span>New Level:</span>
                <span className="font-bold text-sm">Lv.{data.newLevel}</span>
              </div>
              <div className="flex justify-between text-white/80 pt-1 border-t border-white/10">
                <span>Gift EXP Gained:</span>
                <span className={isWealth ? 'text-[#FDE68A] font-bold' : 'text-[#FBCFE8] font-bold'}>
                  +{formatExp(data.expGained)} (+100% Gift)
                </span>
              </div>
              <div className="flex justify-between text-white/60 text-[11px]">
                <span>Level Formula:</span>
                <span>2.5B × (n+1)</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className={`w-full min-h-[48px] rounded-xl font-bold text-sm tracking-wide transition-all cursor-pointer shadow-lg active:scale-[0.98] ${
                isWealth
                  ? 'bg-gradient-to-r from-[#FCE694] via-[#E5B84B] to-[#C88E20] text-[#1A1204] hover:brightness-105'
                  : 'bg-gradient-to-r from-[#F9A8D4] via-[#EC4899] to-[#A855F7] text-white hover:brightness-105'
              }`}
            >
              Claim & Continue
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

