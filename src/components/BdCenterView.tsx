import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Gift,
  Coins,
  Link2,
  Users,
  X,
  Lock,
  Clock,
} from 'lucide-react';
import {
  BD_CASH_UNAVAILABLE_MESSAGE,
  BD_EXCHANGE_PACKS,
  BD_LEVELS,
  BD_REWARD_RULES,
  BD_WELCOME_CLAIMED_DEVICES_KEY,
  BD_WELCOME_COINS,
  BD_WELCOME_DAYS,
  BD_WELCOME_PENDING_KEY,
  BdExchangePack,
  BdLevelConfig,
  BdOwnerLedger,
  checkWelcomeEligibility,
  formatUsdClean,
  getNextMondayUtc530Countdown,
  makeBdInviteCode,
} from '../data/bdData';

interface BdCenterViewProps {
  activeId: string;
  userName: string;
  ledger: BdOwnerLedger;
  linkedToBdOwnerId?: string | null;
  deviceId?: string;
  accountCreatedAtMsMap?: Record<string, number>;
  onClaimLevelReward: (levelCfg: BdLevelConfig) => { ok: boolean; message: string };
  onExchangeCashToCoins: (pack: BdExchangePack) => { ok: boolean; message: string };
  onSendWelcomePackage?: (targetFriendId: string) => { ok: boolean; message: string };
  onAcceptWelcomePackage?: () => { ok: boolean; message: string };
  onShowToast: (msg: string) => void;
  onBack: () => void;
}

const CHEST_HERO_IMG = '/assets/bd/bd_treasure_chest_hero.jpg';
const CASH_STACK_IMG = '/assets/bd/bd_cash_stack.jpg';

export function BdCenterView({
  activeId,
  userName,
  ledger,
  linkedToBdOwnerId = null,
  deviceId = '',
  accountCreatedAtMsMap = {},
  onClaimLevelReward,
  onExchangeCashToCoins,
  onSendWelcomePackage,
  onAcceptWelcomePackage,
  onShowToast,
  onBack,
}: BdCenterViewProps) {
  const [subView, setSubView] = useState<'main' | 'withdraw'>('main');
  const [withdrawTab, setWithdrawTab] = useState<'exchange' | 'cash'>('exchange');
  const [selectedLevel, setSelectedLevel] = useState<number>(2);
  const [selectedExchangeId, setSelectedExchangeId] = useState<string>(BD_EXCHANGE_PACKS[0].id);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [welcomeStatus, setWelcomeStatus] = useState<string>('');
  const [welcomeVersion, setWelcomeVersion] = useState<number>(0);
  const [countdown, setCountdown] = useState(() => getNextMondayUtc530Countdown());

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getNextMondayUtc530Countdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const bdCode = ledger.bdCode || makeBdInviteCode(activeId);
  const bdInviteLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?bd=${encodeURIComponent(bdCode)}`
      : `https://smixe.app/?bd=${encodeURIComponent(bdCode)}`;

  const activeLevelCfg =
    BD_LEVELS.find((lvl) => lvl.level === selectedLevel) ?? BD_LEVELS[1];

  const isSelectedClaimed = ledger.claimedLevels.includes(activeLevelCfg.level);
  const isSelectedUnlocked = ledger.friendsRechargeUsd >= activeLevelCfg.targetRechargeUsd;
  const selectedExchangePack =
    BD_EXCHANGE_PACKS.find((p) => p.id === selectedExchangeId) ?? BD_EXCHANGE_PACKS[0];

  const copyText = (text: string, type: 'code' | 'link') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedType(type);
    onShowToast(
      type === 'code'
        ? `Copied BD Code: ${bdCode}`
        : `Copied BD Invite Link (${bdCode})`
    );
    window.setTimeout(() => setCopiedType(null), 1800);
  };

  // ==================== WITHDRAW / EXCHANGE SUBVIEW ====================
  if (subView === 'withdraw') {
    return (
      <div className="min-h-screen bg-[#FAF5EA] text-[#3B2611] pb-28 -mx-3 sm:-mx-4 px-3 sm:px-4 pt-2">
        {/* Top Bar */}
        <div className="sticky top-0 z-30 bg-[#FAF5EA]/95 backdrop-blur-md border-b border-[#E5D4B3] -mx-3 sm:-mx-4 px-3 sm:px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSubView('main')}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#3B2611] hover:bg-[#EFE2C8] cursor-pointer"
            aria-label="Back to BD Center"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-base font-extrabold text-[#2B1909]">Withdraw</h2>
          <div className="w-11" />
        </div>

        <div className="max-w-2xl mx-auto space-y-4 pt-4">
          {/* Cash Balance Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#F7DDA0] via-[#F2CE84] to-[#E6B95E] border-2 border-[#D9A74A] p-4 shadow-md relative overflow-hidden">
            <div className="flex items-center justify-between gap-3 relative z-10">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-sm font-bold text-[#4A2E0E]">Cash Balance</span>
                  <button
                    type="button"
                    onClick={() => setShowRecordModal(true)}
                    className="px-2.5 py-1 rounded-full bg-white/90 hover:bg-white text-[#6D4715] text-xs font-extrabold flex items-center gap-0.5 shadow-sm cursor-pointer"
                  >
                    <span>Record</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-2xl sm:text-3xl font-extrabold font-mono text-[#DC2626] tracking-tight">
                  {formatUsdClean(ledger.cashBalanceUsd)}
                </p>
                <p className="text-[11px] font-semibold text-[#5C3A14]">
                  Total Earned: {formatUsdClean(ledger.totalRewardsUsd)}
                </p>
              </div>
              <div className="w-24 h-24 rounded-2xl overflow-hidden border border-[#C99738]/60 bg-[#6A4315]/20 shrink-0 shadow">
                <img
                  src={CASH_STACK_IMG}
                  alt="Cash Balance"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Boxed Tabs: Exchange | Cash */}
          <div className="grid grid-cols-2 gap-2.5 bg-[#EFE4CC] p-1.5 rounded-2xl border border-[#DFC99B]">
            <button
              type="button"
              onClick={() => setWithdrawTab('exchange')}
              className={`min-h-[44px] rounded-xl font-extrabold text-sm transition-all cursor-pointer border ${
                withdrawTab === 'exchange'
                  ? 'bg-white text-[#2B1909] border-[#D4AF37] shadow-sm'
                  : 'bg-transparent text-[#6E5332] border-transparent hover:bg-white/40'
              }`}
            >
              Exchange
            </button>
            <button
              type="button"
              onClick={() => setWithdrawTab('cash')}
              className={`min-h-[44px] rounded-xl font-extrabold text-sm transition-all cursor-pointer border ${
                withdrawTab === 'cash'
                  ? 'bg-white text-[#2B1909] border-[#D4AF37] shadow-sm'
                  : 'bg-transparent text-[#6E5332] border-transparent hover:bg-white/40'
              }`}
            >
              Cash
            </button>
          </div>

          {withdrawTab === 'exchange' ? (
            <div className="rounded-2xl bg-white border-2 border-[#E5D2AE] p-4 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#2B1909]">
                  Exchange Cash to Coins
                </h3>
                <span className="text-[11px] font-bold text-[#8A5A19]">
                  Official Rate (~500M Coins / $1)
                </span>
              </div>

              {/* Table WITH BOXES matching user's exact recharge rates */}
              <div className="border border-[#E8D7B5] rounded-xl overflow-hidden">
                <div className="grid grid-cols-3 bg-[#FBF4E4] border-b border-[#E8D7B5] px-3 py-2.5 text-[11px] font-extrabold text-[#6E4916]">
                  <span>Cash Cost</span>
                  <span className="text-center">Exchange Coins</span>
                  <span className="text-right">Select</span>
                </div>
                <div className="divide-y divide-[#F1E4C8]">
                  {BD_EXCHANGE_PACKS.map((pack) => {
                    const selected = pack.id === selectedExchangePack.id;
                    const canAfford = ledger.cashBalanceUsd + 1e-6 >= pack.usdAmount;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => setSelectedExchangeId(pack.id)}
                        className={`w-full grid grid-cols-3 items-center px-3 py-3.5 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#FFF5D6]'
                            : 'bg-white hover:bg-[#FCF8EE]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-1 rounded-lg border text-xs font-mono font-extrabold ${
                              selected
                                ? 'bg-[#F59E0B] text-white border-[#D97706]'
                                : 'bg-[#FAF2DF] text-[#5C3A14] border-[#E2CCA2]'
                            }`}
                          >
                            {pack.usdLabel}
                          </span>
                        </div>
                        <div className="flex items-center justify-center gap-1.5">
                          <Coins className="w-4 h-4 text-[#D97706] shrink-0" />
                          <span className="text-xs sm:text-sm font-mono font-extrabold text-[#B45309]">
                            {pack.coins.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-end">
                          <span
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-extrabold ${
                              selected
                                ? 'bg-[#B45309] text-white border-[#92400E]'
                                : canAfford
                                ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                                : 'bg-stone-100 text-stone-500 border-stone-200'
                            }`}
                          >
                            {selected ? 'Selected ✓' : 'Select'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-[#FBF4E4] border border-[#E6D2A7] p-3 flex items-center justify-between text-xs">
                <span className="font-bold text-[#6E4916]">Selected Pack:</span>
                <span className="font-mono font-extrabold text-[#B45309]">
                  {selectedExchangePack.usdLabel} → {selectedExchangePack.coinsLabel}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const res = onExchangeCashToCoins(selectedExchangePack);
                  onShowToast(res.message);
                }}
                className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#F7B500] via-[#F29F05] to-[#D97706] text-white font-extrabold text-sm shadow-md hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer"
              >
                Exchange ({selectedExchangePack.usdLabel} → {selectedExchangePack.coins.toLocaleString()} Coins)
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border-2 border-[#E5D2AE] p-6 space-y-4 shadow-sm text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] border border-[#F59E0B]/50 text-[#B45309] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-[#5C3A14] leading-relaxed max-w-md mx-auto">
                {BD_CASH_UNAVAILABLE_MESSAGE}
              </p>
              <button
                type="button"
                onClick={() => setWithdrawTab('exchange')}
                className="min-h-[44px] px-5 rounded-xl bg-[#FBF4E4] border border-[#D4AF37] text-[#78350F] font-extrabold text-xs cursor-pointer"
              >
                Switch to Exchange Coins ›
              </button>
            </div>
          )}
        </div>

        {/* Shared Record Modal */}
        <BdRecordModal
          open={showRecordModal}
          ledger={ledger}
          onClose={() => setShowRecordModal(false)}
        />
      </div>
    );
  }

  // ==================== MAIN BD CENTER VIEW ====================
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#241305] via-[#3A1E08] to-[#231205] text-white pb-28 -mx-3 sm:-mx-4 px-3 sm:px-4">
      {/* Top Bar: Back + ONLY "Get Cash" header + "?" Help Button (no crossed-out pill) */}
      <div className="sticky top-0 z-30 bg-[#1F1004]/90 backdrop-blur-md border-b border-[#D4AF37]/30 -mx-3 sm:-mx-4 px-3 sm:px-4 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#FFE999] hover:bg-white/10 cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="px-5 py-1.5 rounded-full bg-gradient-to-b from-[#FFE57F] via-[#F2B830] to-[#C88714] border border-[#FFF4C2] shadow-[0_2px_12px_rgba(245,158,11,0.45)]">
          <span className="text-sm font-extrabold text-[#3E2004] tracking-wide">
            Get Cash
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowRulesModal(true)}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          aria-label="Reward Rules"
        >
          <span className="w-8 h-8 rounded-full bg-[#4B1D0B] border-2 border-[#FFD700] text-[#FFE999] font-extrabold text-sm flex items-center justify-center shadow">
            ?
          </span>
        </button>
      </div>

      <div className="max-w-3xl mx-auto space-y-4 pt-3">
        {/* Hero Treasure Chest Banner */}
        <div className="relative rounded-3xl overflow-hidden border-2 border-[#D4AF37]/80 shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
          <img
            src={CHEST_HERO_IMG}
            alt="Invite friends to Get Cash"
            referrerPolicy="no-referrer"
            className="w-full h-48 sm:h-56 object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#241305] via-[#241305]/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-3 text-center px-4">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-[#FFF7C2] via-[#FFD447] to-[#D97706] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              Invite friends to Get Cash
            </h1>
            <p className="text-[11px] font-mono text-[#FFE999]/90 mt-0.5">
              BD Owner: {userName} (ID: {activeId}) · Code: {bdCode}
            </p>
          </div>
        </div>

        {/* MY CASH CARD */}
        <div className="rounded-3xl bg-gradient-to-b from-[#5A300C] to-[#412106] border-2 border-[#D4AF37]/75 p-4 pt-6 relative shadow-xl">
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-7 py-1 rounded-full bg-gradient-to-r from-[#C88A1A] via-[#FFE082] to-[#C88A1A] border border-[#FFF4C2] shadow">
            <span className="text-xs sm:text-sm font-extrabold text-[#4A2504]">
              My Cash
            </span>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-[#FCE4A6] via-[#F9D989] to-[#F4CB6C] border border-[#FFF0C2] p-3.5 text-[#4A2504]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
              <div className="bg-white/65 border border-[#D4AF37]/50 rounded-xl p-2.5">
                <p className="text-[11px] font-bold text-[#7C4A12]">Cash Balance</p>
                <p className="text-lg font-mono font-extrabold text-[#B91C1C]">
                  {formatUsdClean(ledger.cashBalanceUsd)}
                </p>
              </div>
              <div className="bg-white/65 border border-[#D4AF37]/50 rounded-xl p-2.5">
                <p className="text-[11px] font-bold text-[#7C4A12]">Total Rewards</p>
                <p className="text-lg font-mono font-extrabold text-[#4A2504]">
                  {formatUsdClean(ledger.totalRewardsUsd)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setWithdrawTab('exchange');
                  setSubView('withdraw');
                }}
                className="min-h-[48px] px-4 rounded-xl bg-gradient-to-b from-[#D94B1A] to-[#8F1D0A] border-2 border-[#FFD700] text-white font-extrabold text-sm shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                Exchange
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 px-1">
            <span className="text-[11px] text-[#FFE999]/80">
              Linked Friends: <strong className="text-[#FFD700]">{ledger.linkedFriends.length}</strong>
            </span>
            <button
              type="button"
              onClick={() => setShowRecordModal(true)}
              className="min-h-[36px] px-3 rounded-lg bg-black/30 border border-[#D4AF37]/40 text-xs font-extrabold text-[#FFE999] flex items-center gap-1 hover:bg-black/45 cursor-pointer"
            >
              <span>Record</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* REWARD RULES SECTION (Countdown + Level Scroller + Selected Reward Box + Full Tables) */}
        <div className="rounded-3xl bg-gradient-to-b from-[#5A300C] to-[#3B1D05] border-2 border-[#D4AF37]/75 p-4 pt-6 relative shadow-xl space-y-4">
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-7 py-1 rounded-full bg-gradient-to-r from-[#C88A1A] via-[#FFE082] to-[#C88A1A] border border-[#FFF4C2] shadow">
            <span className="text-xs sm:text-sm font-extrabold text-[#4A2504]">
              Reward Rules
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowRulesModal(true)}
            className="absolute top-2.5 right-3 w-7 h-7 rounded-full bg-[#4B1D0B] border border-[#FFD700] text-[#FFE999] text-xs font-extrabold flex items-center justify-center cursor-pointer"
            aria-label="Open Reward Rules Popup"
          >
            ?
          </button>

          {/* Weekly Monday 00:00 (UTC+5:30) Countdown Boxes */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              {[
                { val: countdown.days, label: 'Days' },
                { val: countdown.hours, label: 'Hours' },
                { val: countdown.mins, label: 'Mins' },
                { val: countdown.secs, label: 'Secs' },
              ].map((unit, idx) => (
                <React.Fragment key={unit.label}>
                  <div className="w-14 sm:w-16 rounded-xl bg-gradient-to-b from-[#FFF7DF] to-[#F1D58D] border-2 border-[#D4AF37] py-1.5 text-center shadow">
                    <p className="text-lg sm:text-xl font-mono font-extrabold text-[#8B2E06] leading-tight">
                      {unit.val}
                    </p>
                    <p className="text-[10px] font-bold text-[#6E4212]">{unit.label}</p>
                  </div>
                  {idx < 3 && (
                    <span className="text-[#FFD700] font-extrabold text-lg">:</span>
                  )}
                </React.Fragment>
              ))}
            </div>
            <p className="text-center text-xs font-semibold text-[#FFE999]/90 px-2 pt-1">
              The user that you invited made a recharge and you can get the following rewards:
            </p>
          </div>

          {/* Horizontal Level Chevron Strip (Inspect Lv.1 - Lv.12) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            {BD_LEVELS.map((lvl) => {
              const active = lvl.level === selectedLevel;
              const unlocked = ledger.friendsRechargeUsd >= lvl.targetRechargeUsd;
              const claimed = ledger.claimedLevels.includes(lvl.level);
              return (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => setSelectedLevel(lvl.level)}
                  className={`shrink-0 min-w-[78px] min-h-[48px] px-2.5 py-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-[#FFE680] to-[#F5B025] border-[#FFF8DC] text-[#4A2504] shadow-md scale-[1.03]'
                      : claimed
                      ? 'bg-[#134E3A]/80 border-[#34D399]/70 text-[#A7F3D0]'
                      : unlocked
                      ? 'bg-[#7C4710] border-[#FFD700]/70 text-[#FFF3C4]'
                      : 'bg-[#3C2008] border-[#8A5A19]/60 text-[#E6C78B]'
                  }`}
                >
                  <p className="text-xs font-extrabold">{lvl.code}</p>
                  <p className="text-[11px] font-mono font-bold">
                    {lvl.cashUsd.toFixed(1)} USD
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Level REWARD Showcase Box (Matches Screenshots Lv.2, Lv.4, Lv.6...) */}
          <div className="rounded-2xl bg-gradient-to-b from-[#FDE7AC] to-[#EDC56D] border-2 border-[#FFF1C4] p-4 pt-6 relative text-[#4A2504] shadow-inner">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-6 py-0.5 rounded-full bg-gradient-to-r from-[#A45D18] via-[#C87D28] to-[#A45D18] border border-[#FFE5A3] shadow">
              <span className="text-xs font-extrabold text-white">
                Reward · {activeLevelCfg.code}
              </span>
            </div>

            <div
              className={`grid gap-3 ${
                activeLevelCfg.level === 12
                  ? 'grid-cols-3'
                  : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {/* 1. Cash Box (Removed for Lv.12 — only Frame, Vehicle & Badge remain) */}
              {activeLevelCfg.level !== 12 && (
                <div className="rounded-xl bg-[#9B5D1B]/15 border border-[#B06C20]/40 p-2.5 text-center space-y-1.5">
                  <div className="w-16 h-16 mx-auto rounded-xl overflow-hidden border-2 border-[#34D399]/70 bg-[#5C360E] shadow">
                    <img
                      src={CASH_STACK_IMG}
                      alt="Cash Reward"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-mono font-extrabold text-[#7C2D12]">
                    {activeLevelCfg.cashUsd.toFixed(1)} USD
                  </p>
                </div>
              )}

              {/* 2. Avatar Frame Box (*7 days) */}
              {activeLevelCfg.hasFrame ? (
                <div className="rounded-xl bg-[#9B5D1B]/15 border border-[#B06C20]/40 p-2.5 text-center space-y-1.5 relative">
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#F59E0B] text-[#3B1D05] text-[9px] font-extrabold z-10 shadow">
                    *7 days
                  </span>
                  <div className="w-16 h-16 mx-auto rounded-xl overflow-hidden border-2 border-[#FFD700] bg-[#462508] shadow relative">
                    <img
                      src={activeLevelCfg.frameImage}
                      alt={activeLevelCfg.frameName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-x-0.5 bottom-0.5 rounded bg-black/75 text-[8px] font-extrabold text-[#FFD700] py-0.5">
                      BD {activeLevelCfg.code}
                    </span>
                  </div>
                  <p className="text-xs font-extrabold text-[#4A2504]">Avatar Frame</p>
                </div>
              ) : (
                <div className="rounded-xl bg-[#9B5D1B]/10 border border-dashed border-[#B06C20]/50 p-2.5 text-center flex flex-col items-center justify-center gap-1 sm:col-span-3">
                  <span className="text-[11px] font-extrabold text-[#7C4A12]">
                    🎁 Welcome Package includes VIP1 (*5 days) &amp; 5B Coins
                  </span>
                  <span className="text-[10px] font-semibold text-[#6E4212]/85">
                    Available below for linked new users (≤ 5 days · once per phone)
                  </span>
                </div>
              )}

              {/* 3. Vehicle Box (*7 days, Lv.4+) */}
              {activeLevelCfg.hasVehicle && activeLevelCfg.vehicleImage && (
                <div className="rounded-xl bg-[#9B5D1B]/15 border border-[#B06C20]/40 p-2.5 text-center space-y-1.5 relative">
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#F59E0B] text-[#3B1D05] text-[9px] font-extrabold z-10 shadow">
                    *7 days
                  </span>
                  <div className="w-16 h-16 mx-auto rounded-xl overflow-hidden border-2 border-[#94A3B8] bg-[#3B1D05] shadow relative">
                    <img
                      src={activeLevelCfg.vehicleImage}
                      alt={activeLevelCfg.vehicleName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-x-0.5 bottom-0.5 rounded bg-black/75 text-[8px] font-extrabold text-white py-0.5">
                      {activeLevelCfg.level >= 7 ? 'Gold BD' : 'Silver BD'}
                    </span>
                  </div>
                  <p className="text-xs font-extrabold text-[#4A2504]">Vehicle</p>
                </div>
              )}

              {/* 4. BD Badge Box (*7 days / *1, Lv.6+) */}
              {activeLevelCfg.hasBadge && activeLevelCfg.badgeImage && (
                <div className="rounded-xl bg-[#9B5D1B]/15 border border-[#B06C20]/40 p-2.5 text-center space-y-1.5 relative">
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#F59E0B] text-[#3B1D05] text-[9px] font-extrabold z-10 shadow">
                    *7 days
                  </span>
                  <div className="w-16 h-16 mx-auto rounded-xl overflow-hidden border-2 border-[#10B981] bg-[#2D1805] shadow">
                    <img
                      src={activeLevelCfg.badgeImage}
                      alt={activeLevelCfg.badgeName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-extrabold text-[#4A2504]">BD Badge</p>
                </div>
              )}
            </div>

            {/* Selected Level Progress + Claim Box */}
            <div className="mt-4 pt-3 border-t border-[#C48E38]/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <div className="space-y-1 flex-1">
                <p className="text-xs font-extrabold text-[#5C3409]">
                  Friends&apos; Recharges: {ledger.friendsRechargeUsd.toFixed(0)} USD /{' '}
                  {activeLevelCfg.targetRechargeUsd.toLocaleString()} USD
                </p>
                <div className="h-2 rounded-full bg-[#B07A2E]/30 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#D97706] to-[#16A34A] transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        (ledger.friendsRechargeUsd / activeLevelCfg.targetRechargeUsd) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={isSelectedClaimed || !isSelectedUnlocked}
                onClick={() => {
                  const res = onClaimLevelReward(activeLevelCfg);
                  onShowToast(res.message);
                }}
                className={`min-h-[44px] px-4 rounded-xl font-extrabold text-xs shrink-0 transition-all ${
                  isSelectedClaimed
                    ? 'bg-[#065F46] text-[#A7F3D0] cursor-default'
                    : isSelectedUnlocked
                    ? 'bg-gradient-to-r from-[#16A34A] to-[#059669] text-white shadow hover:brightness-110 cursor-pointer'
                    : 'bg-[#8D6229]/35 text-[#6E481A] cursor-not-allowed'
                }`}
              >
                {isSelectedClaimed
                  ? 'Claimed ✓'
                  : isSelectedUnlocked
                  ? activeLevelCfg.level === 12
                    ? 'Claim Lv.12 Rewards'
                    : `Claim ${activeLevelCfg.cashUsd.toFixed(1)} USD`
                  : 'Locked'}
              </button>
            </div>
          </div>

          {/* FULL TABLE WITH BOXES: ALL 12 BD LEVELS (LEVEL + USD + STATUS) */}
          <div className="rounded-2xl bg-[#2B1504]/90 border-2 border-[#D4AF37]/60 overflow-hidden">
            <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#6E3C0E] to-[#4F2A08] border-b border-[#D4AF37]/40 flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#FFE999]">
                BD Levels Table (Lv.1 – Lv.12)
              </span>
              <span className="text-[11px] font-mono font-bold text-[#FFD700]">
                {formatUsdClean(ledger.friendsRechargeUsd)}
              </span>
            </div>

            <div className="grid grid-cols-12 bg-[#3A1D06] border-b border-[#D4AF37]/25 px-3 py-2 text-[10px] font-extrabold text-[#FDE68A] uppercase">
              <span className="col-span-4">Level</span>
              <span className="col-span-4">USD</span>
              <span className="col-span-4 text-right">Status</span>
            </div>

            <div className="divide-y divide-[#D4AF37]/15 max-h-[380px] overflow-y-auto">
              {BD_LEVELS.map((lvl) => {
                const claimed = ledger.claimedLevels.includes(lvl.level);
                const unlocked = ledger.friendsRechargeUsd >= lvl.targetRechargeUsd;
                const isSelected = lvl.level === selectedLevel;
                return (
                  <div
                    key={lvl.level}
                    onClick={() => setSelectedLevel(lvl.level)}
                    className={`grid grid-cols-12 items-center px-3 py-2.5 gap-1.5 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#7A4411]/60'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="col-span-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-lg border text-[11px] font-extrabold ${
                          lvl.isFeaturedTarget
                            ? 'bg-[#B45309]/60 border-[#FFD700]/70 text-[#FFF3C4]'
                            : 'bg-black/35 border-[#D4AF37]/30 text-[#FFE999]'
                        }`}
                      >
                        {lvl.code}
                      </span>
                    </div>

                    <div className="col-span-4 flex items-center text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-[#14532D]/80 border border-[#34D399]/50 text-[#6EE7B7] font-mono font-extrabold">
                        {lvl.cashUsd.toFixed(1)} USD
                      </span>
                    </div>

                    <div className="col-span-4 flex justify-end">
                      {claimed ? (
                        <span className="px-2 py-1 rounded-lg bg-emerald-900/70 border border-emerald-400/50 text-[10px] font-extrabold text-emerald-200">
                          Done ✓
                        </span>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const res = onClaimLevelReward(lvl);
                            onShowToast(res.message);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#16A34A] text-white text-[10px] font-extrabold cursor-pointer"
                        >
                          Claim
                        </button>
                      ) : (
                        <span className="px-2 py-1 rounded-lg bg-black/40 border border-white/10 text-[10px] font-bold text-white/50">
                          0%
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Primary CTA: Invite friends to get cash */}
          <button
            type="button"
            onClick={() => {
              copyText(bdInviteLink, 'link');
              setShowInviteModal(true);
            }}
            className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-[#D94B1A] via-[#B91C1C] to-[#7F1D1D] border-2 border-[#FFD700] text-white font-extrabold text-sm sm:text-base shadow-[0_8px_20px_rgba(185,28,28,0.45)] hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Link2 className="w-5 h-5 text-[#FFE999]" />
            <span>Invite friends to get cash</span>
          </button>
        </div>

        {/* WELCOME PACKAGE FOR BD OWNER (VIP1 *5 days + 5B Coins) */}
        {(() => {
          void welcomeVersion;
          let claimedDevices: string[] = [];
          let pendingMap: Record<
            string,
            { bdOwnerId: string; sentAt: number; claimed?: boolean }
          > = {};
          if (typeof window !== 'undefined') {
            try {
              const rawClaimed = JSON.parse(
                window.localStorage.getItem(BD_WELCOME_CLAIMED_DEVICES_KEY) || '[]'
              );
              if (Array.isArray(rawClaimed)) claimedDevices = rawClaimed;
            } catch {
              claimedDevices = [];
            }
            try {
              const rawPending = JSON.parse(
                window.localStorage.getItem(BD_WELCOME_PENDING_KEY) || '{}'
              );
              if (rawPending && typeof rawPending === 'object') pendingMap = rawPending;
            } catch {
              pendingMap = {};
            }
          }

          const linkedFriendsWithStatus = ledger.linkedFriends.map((f) => {
            const pendingRec = pendingMap[f.friendId];
            const createdAtMs = accountCreatedAtMsMap[f.friendId] ?? Date.now();
            const check = checkWelcomeEligibility({
              createdAtMs,
              invitedByBD: activeId,
              deviceId: pendingRec?.claimed ? deviceId : '',
              claimedDevices,
            });
            return {
              ...f,
              pending: Boolean(pendingRec && !pendingRec.claimed),
              claimed: Boolean(pendingRec?.claimed),
              eligible: check.ok && !pendingRec?.claimed,
              reason: pendingRec?.claimed
                ? 'Already claimed'
                : pendingRec
                ? 'Invitation sent!'
                : check.msg,
            };
          });

          const firstEligibleFriend = linkedFriendsWithStatus.find(
            (f) => f.eligible && !f.pending
          );
          const myPending = pendingMap[activeId];
          const myEligibility = checkWelcomeEligibility({
            createdAtMs: accountCreatedAtMsMap[activeId] ?? Date.now(),
            invitedByBD: linkedToBdOwnerId,
            deviceId,
            claimedDevices,
          });
          const canSend = Boolean(firstEligibleFriend);

          return (
            <div
              id="welcomeCard"
              className="rounded-2xl bg-[#2a1500] border-2 border-[#ffb800] p-4 text-white text-center space-y-3 shadow-xl"
            >
              <div className="flex items-center justify-between gap-2 text-left">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#ffb800]/20 border border-[#ffb800]/60 text-[#ffb800] flex items-center justify-center shrink-0">
                    <Gift className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-[#FFE999] truncate">
                      Welcome Package for BD Owner
                    </h3>
                    <p
                      id="linkedCount"
                      className="text-[11px] font-bold text-[#ffb800]"
                    >
                      Linked New Users: {ledger.linkedFriends.length}
                    </p>
                  </div>
                </div>
              </div>

              <p
                id="welcomeText"
                className="text-xs font-semibold text-[#FFE999]/90 leading-relaxed"
              >
                Only for new user whose account is linked to BD invitation code (≤{' '}
                {BD_WELCOME_DAYS} days · once per phone).
              </p>

              {/* Welcome Package Rewards — VIP1 (*5 days) + 5B Coins */}
              <div className="rounded-2xl bg-[#FFF2C5] p-3.5 text-[#6B4400] shadow-inner">
                <div className="flex gap-3">
                  {/* 1 - VIP1 */}
                  <div className="flex-1 bg-[#FFE9A8] rounded-xl p-2.5 text-center border border-[#E5C158]/60">
                    <div className="relative">
                      <div className="w-full aspect-square max-w-[120px] mx-auto rounded-[10px] bg-[#2a1500]/90 border border-[#FFC107]/70 flex items-center justify-center p-1.5 overflow-hidden">
                        <img
                          src="/assets/vip/frame_1.png"
                          alt="VIP1"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="absolute top-1.5 right-1.5 bg-[#FFC107] text-[#3B1D05] text-[10px] font-black px-1.5 py-0.5 rounded-lg shadow">
                        *{BD_WELCOME_DAYS} days
                      </span>
                    </div>
                    <div className="font-black text-sm mt-2 text-[#4A2504]">VIP1</div>
                    <div className="text-[11px] font-bold bg-[#F5E2A0] text-[#6B4400] inline-block px-2.5 py-0.5 rounded-full mt-1 border border-[#D4AF37]/40">
                      VIP1 · {BD_WELCOME_DAYS} days
                    </div>
                  </div>

                  {/* 2 - 5B Coins */}
                  <div className="flex-1 bg-[#FFE9A8] rounded-xl p-2.5 text-center border border-[#E5C158]/60">
                    <div className="relative">
                      <div className="w-full aspect-square max-w-[120px] mx-auto rounded-[10px] overflow-hidden border border-[#FFC107]/70 bg-[#FCE7A2]">
                        <img
                          src="/assets/aistudio/IMG-20261220-WA3596_f5c2505d.jpg"
                          alt="5B Coins"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="absolute top-1.5 right-1.5 bg-[#FFC107] text-[#3B1D05] text-[10px] font-black px-1.5 py-0.5 rounded-lg shadow">
                        *{BD_WELCOME_DAYS} days
                      </span>
                    </div>
                    <div className="font-black text-sm mt-2 text-[#4A2504]">
                      {(BD_WELCOME_COINS / 1_000_000_000).toFixed(0)}B Coins
                    </div>
                    <div className="text-[11px] font-bold bg-[#F5E2A0] text-[#6B4400] inline-block px-2.5 py-0.5 rounded-full mt-1 border border-[#D4AF37]/40">
                      {(BD_WELCOME_COINS / 1_000_000_000).toFixed(0)}B Coins
                    </div>
                  </div>
                </div>
              </div>

              {/* Linked New Users quick list */}
              {linkedFriendsWithStatus.length > 0 && (
                <div className="space-y-1.5 text-left max-h-40 overflow-y-auto">
                  {linkedFriendsWithStatus.map((f) => (
                    <div
                      key={f.friendId}
                      className="rounded-xl bg-black/35 border border-[#ffb800]/30 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">
                          {f.friendName}{' '}
                          <span className="font-mono text-[10px] text-[#FFE999]/75">
                            (ID: {f.friendId})
                          </span>
                        </p>
                        <p
                          className={`text-[10px] font-semibold ${
                            f.pending
                              ? 'text-[#34D399]'
                              : f.eligible
                              ? 'text-[#FFD700]'
                              : 'text-white/55'
                          }`}
                        >
                          {f.reason}
                        </p>
                      </div>
                      {f.eligible && !f.pending && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = onSendWelcomePackage
                              ? onSendWelcomePackage(f.friendId)
                              : { ok: false, message: 'Handler unavailable' };
                            setWelcomeStatus(res.message);
                            onShowToast(res.message);
                            setWelcomeVersion((v) => v + 1);
                          }}
                          className="shrink-0 px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold text-white cursor-pointer"
                          style={{
                            background: 'linear-gradient(90deg,#ff2d2d,#ff8c00)',
                          }}
                        >
                          Send
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Primary Send Welcome Package button (BD Owner) */}
              <button
                id="sendWelcomeBtn"
                type="button"
                disabled={!canSend}
                onClick={() => {
                  if (!firstEligibleFriend) {
                    setWelcomeStatus('No linked eligible new user');
                    return;
                  }
                  const res = onSendWelcomePackage
                    ? onSendWelcomePackage(firstEligibleFriend.friendId)
                    : { ok: false, message: 'Handler unavailable' };
                  setWelcomeStatus(res.message);
                  onShowToast(res.message);
                  setWelcomeVersion((v) => v + 1);
                }}
                className="w-full min-h-[46px] rounded-[10px] font-extrabold text-xs sm:text-sm transition-all border-0"
                style={
                  canSend
                    ? {
                        background: 'linear-gradient(90deg,#ff2d2d,#ff8c00)',
                        color: '#fff',
                        cursor: 'pointer',
                      }
                    : {
                        background: '#5a3a1a',
                        color: '#aaa',
                        cursor: 'not-allowed',
                      }
                }
              >
                {canSend ? 'Send Welcome Package' : 'Send Welcome Package (No Eligible New User)'}
              </button>

              {/* Accept Welcome Package button (when current user received a BD invitation) */}
              {myPending && !myPending.claimed && (
                <button
                  type="button"
                  onClick={() => {
                    const res = onAcceptWelcomePackage
                      ? onAcceptWelcomePackage()
                      : { ok: false, message: 'Handler unavailable' };
                    setWelcomeStatus(res.message);
                    onShowToast(res.message);
                    setWelcomeVersion((v) => v + 1);
                  }}
                  className="w-full min-h-[46px] rounded-[10px] bg-gradient-to-r from-[#16A34A] to-[#059669] text-white font-extrabold text-xs sm:text-sm shadow-lg cursor-pointer hover:brightness-110 active:scale-[0.99] transition-all"
                >
                  Accept Welcome Package (VIP1 · {BD_WELCOME_DAYS} days + 5B Coins)
                </button>
              )}

              {(welcomeStatus || (!myPending && linkedToBdOwnerId && !myEligibility.ok)) && (
                <div
                  id="welcomeStatus"
                  className="text-xs font-bold text-[#FFE999] pt-0.5"
                >
                  {welcomeStatus || myEligibility.msg}
                </div>
              )}
            </div>
          );
        })()}

        {/* Linked Account Status Box */}
        <div className="rounded-2xl bg-[#2A1504]/85 border border-[#D4AF37]/40 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#FFE999]">BD Link Status</span>
            <span className="font-mono font-bold text-[#FFD700]">{bdCode}</span>
          </div>
          {linkedToBdOwnerId ? (
            <p className="text-xs text-[#6EE7B7] font-semibold">
              You are invited to join by BD Owner ID: {linkedToBdOwnerId}
            </p>
          ) : (
            <p className="text-xs text-white/65">
              Recharges ONLY count when a friend registers/links with your BD link or code.
            </p>
          )}
        </div>
      </div>

      {/* ==================== REWARD RULES POPUP (?) ==================== */}
      {showRulesModal &&
        createPortal(
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setShowRulesModal(false)}
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#61340B] to-[#3B1E05] border-2 border-[#FFD700] p-5 pt-7 relative shadow-2xl space-y-4"
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-7 py-1 rounded-full bg-gradient-to-r from-[#C88A1A] via-[#FFE082] to-[#C88A1A] border border-[#FFF4C2] shadow">
                  <span className="text-sm font-extrabold text-[#4A2504]">
                    Reward Rules
                  </span>
                </div>

                <div className="rounded-2xl bg-[#472507]/85 border border-[#D4AF37]/45 p-4 space-y-3">
                  {BD_REWARD_RULES.map((rule) => (
                    <p
                      key={rule}
                      className="text-xs sm:text-sm font-semibold text-[#FFF3D1] leading-relaxed"
                    >
                      {rule}
                    </p>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowRulesModal(false)}
                  className="w-full min-h-[46px] rounded-xl bg-gradient-to-b from-[#D94B1A] to-[#991B1B] border-2 border-[#FFD700] text-white font-extrabold text-sm cursor-pointer shadow-md"
                >
                  Confirm
                </button>
              </motion.div>
            </motion.div>
          </AnimatePresence>,
          document.body
        )}

      {/* ==================== INVITE & LINKED FRIENDS MODAL ==================== */}
      {showInviteModal &&
        createPortal(
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setShowInviteModal(false)}
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-3xl bg-[#2A1606] border-2 border-[#D4AF37] p-5 space-y-4 shadow-2xl text-white"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-[#FFE999] flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#FFD700]" />
                    <span>Invite Friends with BD Code</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowInviteModal(false)}
                    className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  <div className="rounded-xl bg-black/45 border border-[#D4AF37]/45 p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#FFE999]/70">BD Invitation Code</p>
                      <p className="text-sm font-mono font-extrabold text-[#FFD700] truncate">
                        {bdCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(bdCode, 'code')}
                      className="px-3 py-2 rounded-lg bg-[#D4AF37] text-[#3B1D05] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      {copiedType === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy Code
                    </button>
                  </div>

                  <div className="rounded-xl bg-black/45 border border-[#D4AF37]/45 p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#FFE999]/70">BD Invite Link</p>
                      <p className="text-xs font-mono text-white/90 truncate">
                        {bdInviteLink}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(bdInviteLink, 'link')}
                      className="px-3 py-2 rounded-lg bg-[#F59E0B] text-[#3B1D05] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      {copiedType === 'link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy Link
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl bg-black/35 border border-[#D4AF37]/30 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#FFE999]">
                    <span>Linked Friends ({ledger.linkedFriends.length})</span>
                    <span>Recharges</span>
                  </div>
                  {ledger.linkedFriends.length === 0 ? (
                    <p className="text-xs text-white/60 py-2 text-center">
                      No linked friends yet. Share your BD code or link above. Without linking, recharges are NOT counted.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                      {ledger.linkedFriends.map((f) => (
                        <div
                          key={f.friendId}
                          className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-bold text-white">{f.friendName}</p>
                            <p className="text-[10px] font-mono text-white/60">
                              ID: {f.friendId} · {f.linkedAt}
                            </p>
                          </div>
                          <span className="font-mono font-extrabold text-[#FFD700]">
                            {formatUsdClean(f.rechargedUsd)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>,
          document.body
        )}

      {/* ==================== RECORD MODAL ==================== */}
      <BdRecordModal
        open={showRecordModal}
        ledger={ledger}
        onClose={() => setShowRecordModal(false)}
      />
    </div>
  );
}

function BdRecordModal({
  open,
  ledger,
  onClose,
}: {
  open: boolean;
  ledger: BdOwnerLedger;
  onClose: () => void;
}) {
  if (!open) return null;
  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-3xl bg-[#261405] border-2 border-[#D4AF37] p-5 space-y-3 shadow-2xl text-white"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#FFE999] flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#FFD700]" />
              <span>BD Cash &amp; Exchange Record</span>
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {ledger.records.length === 0 ? (
            <div className="rounded-2xl bg-black/35 border border-[#D4AF37]/25 p-6 text-center text-xs text-white/65">
              No BD records yet. Link friends with your BD code to start tracking recharges and rewards.
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {ledger.records.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl bg-black/40 border border-[#D4AF37]/30 px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{rec.title}</p>
                    <p className="text-[10px] font-mono text-white/60">{rec.timestamp}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`font-mono font-extrabold ${
                        rec.type === 'exchange' || rec.type === 'deduct'
                          ? 'text-rose-300'
                          : 'text-[#6EE7B7]'
                      }`}
                    >
                      {rec.type === 'exchange' || rec.type === 'deduct' ? '-' : '+'}
                      {rec.amountUsd.toFixed(2)} USD
                    </p>
                    {rec.coinsDelta ? (
                      <p className="text-[10px] font-mono text-[#FFD700]">
                        +{rec.coinsDelta.toLocaleString()} Coins
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
