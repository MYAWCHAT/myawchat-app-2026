import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  Crown,
  Sparkles,
  Heart,
  Plus,
  X,
  Trash2,
} from 'lucide-react';
import { ProfileSettingsData, MeSubPageId } from './MeInnerPages';
import {
  CpPrivilegesView,
  DEFAULT_CP_PRIVILEGES,
  RelationshipPrivilegesConfig,
} from './CpPrivilegesView';
import {
  breakCpForFree,
  formatCpCooldownRemaining,
  getCpCooldownRemainingMs,
  getCpLevelFromIntimacy,
  loadCpState,
  saveCpState,
} from '../data/cpSystemData';

interface CpPalaceViewProps {
  profile: ProfileSettingsData;
  activeVipTier: number;
  svipLevel: number;
  coins: number;
  onUpdateProfile?: (next: ProfileSettingsData) => void;
  onShowToast: (msg: string) => void;
  onSwitchSubPage: (sub: MeSubPageId) => void;
  onBack: () => void;
}

export function CpPalaceView({
  profile,
  onUpdateProfile,
  onShowToast,
  onBack,
}: CpPalaceViewProps) {
  const [cpState, setCpState] = useState(() => loadCpState());
  const cpIntimacy = cpState.intimacy;
  const cpLevel = getCpLevelFromIntimacy(cpIntimacy);
  const cpDays =
    cpState.hasCp && cpState.startedAtMs
      ? Math.max(1, Math.floor((Date.now() - cpState.startedAtMs) / (24 * 60 * 60 * 1000)) + 1)
      : 0;
  const cpCooldownMs = getCpCooldownRemainingMs(cpState);

  const [showPrivileges, setShowPrivileges] = useState(false);
  const [showCpModal, setShowCpModal] = useState(false);

  const cpConfig: RelationshipPrivilegesConfig = profile.cpPrivileges ?? DEFAULT_CP_PRIVILEGES;
  const myAvatar =
    profile.customAvatarUrl || '/src/assets/images/vip_user_avatar_1796472708211.jpg';
  const myDisplayName = profile.name || 'Me';

  if (showPrivileges) {
    return (
      <CpPrivilegesView
        config={cpConfig}
        userName={profile.name}
        onApplyConfig={(next) => {
          onUpdateProfile?.({ ...profile, cpPrivileges: next });
        }}
        onShowToast={onShowToast}
        onBack={() => setShowPrivileges(false)}
      />
    );
  }

  return (
    <motion.div
      key="cp-palace-view"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="-mx-3 sm:-mx-4 min-h-screen flex flex-col bg-gradient-to-b from-[#3B1670] via-[#4C1D95] to-[#240B4D] text-white select-none overflow-x-hidden pb-12"
    >
      <div className="mx-auto w-full max-w-[480px] flex flex-col px-4 pt-4 space-y-6">
        {/* Clean Top Header (no overlapping or garbled artwork text) */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Profile"
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="px-5 py-1.5 rounded-full bg-gradient-to-r from-[#8B5CF6]/80 via-[#A855F7]/85 to-[#8B5CF6]/80 border border-[#FDE68A]/70 shadow-[0_4px_16px_rgba(0,0,0,0.28)]">
            <h1 className="text-base font-black tracking-wide text-[#FEF08A] drop-shadow">
              My CP
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setShowPrivileges(true)}
            aria-label="CP Privileges"
            className="px-3.5 h-10 rounded-full bg-white/95 hover:bg-white text-[#4C1D95] border border-[#FDE68A]/70 shadow flex items-center gap-1.5 text-xs font-extrabold cursor-pointer active:scale-95 transition-transform shrink-0"
          >
            <Crown className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Privileges</span>
          </button>
        </div>

        {/* Pure CSS Royal Stage & My CP Plaque */}
        <div className="relative pt-5 pb-8 px-1">
          {/* Soft ambient palace glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 bottom-0 rounded-full bg-radial from-[#C084FC]/30 via-[#EC4899]/10 to-transparent blur-2xl"
          />
          {cpConfig.applied && cpConfig.nestLightingEnabled && (
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.22, 0.55, 0.22] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-x-8 top-4 bottom-4 rounded-full bg-radial from-[#FDE68A]/35 via-[#F472B6]/20 to-transparent blur-xl"
            />
          )}

          {/* Main Crimson-Rose My CP Plaque */}
          <button
            type="button"
            onClick={() => setShowCpModal(true)}
            aria-label="Open My CP Details"
            className="relative w-full text-left rounded-3xl border-2 border-[#FDE68A]/80 bg-gradient-to-br from-[#9F1239] via-[#BE123C] to-[#701A35] px-4 pt-9 pb-6 shadow-[0_18px_40px_rgba(15,4,36,0.55),inset_0_1px_0_rgba(255,255,255,0.28)] cursor-pointer active:scale-[0.99] transition-transform"
          >
            {/* Top Level Heart Crest */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-1 px-4 py-1 rounded-full bg-gradient-to-r from-[#F472B6] via-[#EC4899] to-[#F472B6] border-2 border-[#FEF08A] shadow-lg">
              <Heart className="w-3.5 h-3.5 text-white fill-white" />
              <span className="text-xs font-black text-white tabular-nums">Lv.{cpLevel}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              {/* Left: Current User */}
              <div className="flex flex-col items-center gap-2 w-[31%]">
                <div className="w-[74px] h-[74px] rounded-full p-[3px] bg-gradient-to-br from-[#FEF08A] via-white to-[#F472B6] shadow-lg">
                  <img
                    src={myAvatar}
                    alt={myDisplayName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover bg-[#3B1670]"
                  />
                </div>
                <span className="text-xs font-extrabold text-white truncate max-w-full drop-shadow">
                  {myDisplayName}
                </span>
              </div>

              {/* Center: Diamond Heart + Heartbeat + Days */}
              <div className="flex flex-col items-center gap-2.5 flex-1 min-w-0">
                <div className="flex items-center justify-center w-full gap-1">
                  <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-white/80 to-white rounded-full" />
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-12 h-12 rounded-full bg-gradient-to-b from-[#BAE6FD] via-[#38BDF8] to-[#0284C7] border-2 border-white shadow-[0_0_20px_rgba(125,211,252,0.75)] flex items-center justify-center shrink-0"
                  >
                    <Heart className="w-6 h-6 text-white fill-white" />
                  </motion.div>
                  <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-white/80 to-white rounded-full" />
                </div>

                <span className="px-3.5 py-1 rounded-full bg-white/20 border border-white/55 text-[11px] font-extrabold text-white tabular-nums backdrop-blur-sm">
                  {cpDays} day
                </span>
              </div>

              {/* Right: Real CP Partner OR Empty "+" Slot (Zero fake SARA account) */}
              {cpState.hasCp && cpState.partnerName ? (
                <div className="flex flex-col items-center gap-2 w-[31%]">
                  <div className="w-[74px] h-[74px] rounded-full p-[3px] bg-gradient-to-br from-[#FBCFE8] via-white to-[#FEF08A] shadow-lg">
                    {cpState.partnerAvatar ? (
                      <img
                        src={cpState.partnerAvatar}
                        alt={cpState.partnerName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-full object-cover bg-[#581C87]"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-[#581C87] flex items-center justify-center text-xl font-black text-white">
                        {cpState.partnerName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-extrabold text-white truncate max-w-full drop-shadow">
                    {cpState.partnerName}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 w-[31%]">
                  <div className="w-[74px] h-[74px] rounded-full border-2 border-dashed border-white/85 bg-white/15 flex items-center justify-center shadow-inner">
                    <Plus className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-[11px] font-bold text-pink-100 text-center leading-tight">
                    No CP yet
                  </span>
                </div>
              )}
            </div>
          </button>

          {/* Subtle Royal Pedestal Reflection */}
          <div
            aria-hidden="true"
            className="mx-auto mt-3 h-4 w-[76%] rounded-full bg-gradient-to-r from-transparent via-[#FDE68A]/35 to-transparent blur-sm"
          />
        </div>

        {/* Clean CP Summary & Rules Card */}
        <div className="rounded-3xl bg-white/10 border border-white/20 backdrop-blur-md p-4 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#FEF08A]">CP Intimacy</span>
            <span className="font-mono text-sm font-black text-white tabular-nums">
              {cpIntimacy.toLocaleString()}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-black/25 border border-white/15 py-2.5 px-2">
              <p className="text-xs font-black text-[#FDE68A]">Free</p>
              <p className="text-[10px] text-white/75 mt-0.5">Formation</p>
            </div>
            <div className="rounded-2xl bg-black/25 border border-white/15 py-2.5 px-2">
              <p className="text-xs font-black text-[#FBCFE8]">100%</p>
              <p className="text-[10px] text-white/75 mt-0.5">Gift Value</p>
            </div>
            <div className="rounded-2xl bg-black/25 border border-white/15 py-2.5 px-2">
              <p className="text-xs font-black text-[#93C5FD]">3 Days</p>
              <p className="text-[10px] text-white/75 mt-0.5">Break Cooldown</p>
            </div>
          </div>

          {cpCooldownMs > 0 && (
            <div className="rounded-xl bg-amber-500/20 border border-amber-300/40 px-3 py-2 text-center text-[11px] font-bold text-amber-200">
              Cooldown: {formatCpCooldownRemaining(cpCooldownMs)} remaining
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setShowCpModal(true)}
              className="min-h-[42px] rounded-xl bg-gradient-to-r from-[#EC4899] to-[#BE185D] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow cursor-pointer active:scale-95 transition-transform"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>{cpState.hasCp ? 'Manage CP' : 'CP Details'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPrivileges(true)}
              className="min-h-[42px] rounded-xl bg-gradient-to-r from-[#FEF08A] to-[#F59E0B] text-[#3B1E00] text-xs font-extrabold flex items-center justify-center gap-1.5 shadow cursor-pointer active:scale-95 transition-transform"
            >
              <Sparkles className="w-4 h-4" />
              <span>Privileges</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================== CP DETAIL & HEART BOOST MODAL ===================== */}
      <AnimatePresence>
        {showCpModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCpModal(false)}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#881337] to-[#4C0519] border-2 border-white/70 p-5 text-center space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#FBCFE8]">
                  CP Lv.{cpLevel} · {cpDays} Days Together
                </span>
                <button
                  type="button"
                  onClick={() => setShowCpModal(false)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <p className="text-sm font-extrabold text-white">
                  {cpState.hasCp && cpState.partnerName
                    ? `${profile.name} & ${cpState.partnerName}`
                    : 'No Active CP'}
                </p>
                <p className="mt-1 font-mono text-xl font-black text-[#FDE68A] tabular-nums">
                  {cpIntimacy.toLocaleString()} Intimacy
                </p>
                <p className="mt-1 text-[10px] font-semibold text-pink-100/80">
                  Free CP · Mutual Friends Only · 100% Gift Value · Free Unbind (3d Cooldown)
                </p>
                {cpCooldownMs > 0 && (
                  <p className="mt-1 text-[11px] font-bold text-amber-300">
                    Cooldown: {formatCpCooldownRemaining(cpCooldownMs)} remaining
                  </p>
                )}
              </div>

              {cpConfig.applied && (
                <div className="rounded-2xl bg-black/30 border border-pink-300/35 p-2.5 text-[11px] text-[#FDE68A] flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                  <span>Frame Lv.{cpConfig.frameLevel}</span>
                  <span>·</span>
                  <span>Ring Lv.{cpConfig.ringLevel}</span>
                  <span>·</span>
                  <span>Nest Lv.{cpConfig.nestBgLevel}</span>
                  <span>·</span>
                  <span>{cpConfig.levelTagRange}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...cpState, intimacy: cpState.intimacy + 5_000 };
                    saveCpState(next);
                    setCpState(next);
                    onShowToast('💖 Sent CP Heart (+5,000 Intimacy · 100% value)!');
                  }}
                  className="min-h-[44px] rounded-xl bg-gradient-to-r from-[#EC4899] to-[#BE185D] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  Send Heart
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCpModal(false);
                    setShowPrivileges(true);
                  }}
                  className="min-h-[44px] rounded-xl bg-gradient-to-r from-[#FEF08A] to-[#F59E0B] text-[#3B1E00] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Privileges
                </button>
              </div>

              {cpState.hasCp && (
                <button
                  type="button"
                  onClick={() => {
                    const next = breakCpForFree();
                    setCpState(next);
                    onShowToast('CP unbound for free. 3-day cooldown started.');
                  }}
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-xs font-bold text-white/90 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Unbind CP (Free · 3d Cooldown)</span>
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
