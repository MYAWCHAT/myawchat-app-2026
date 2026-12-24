import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, CheckCircle2, Sparkles, X } from 'lucide-react';
import { SculptedBackpackFrame } from './BackpackArtwork';

export const DAY5_FRAME_VIDEO_URL = '/assets/aistudio/VID-20261222-WA0011_8ff5bc92.mp4';
export const DAY6_ENTRANCE_VIDEO_URL = '/assets/aistudio/VID-20261222-WA0010_afbb1015.mp4';
const APP_MASCOT_AVATAR = '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg';

export interface DailySignInReward {
  day: number;
  coins: number;
  bonusType?: 'frame' | 'entrance' | 'vip1';
  bonusLabel?: string;
  bonusArabic?: string;
  bonusDays?: number;
  isBigReward?: boolean;
}

export const DAILY_SIGNIN_REWARDS: DailySignInReward[] = [
  { day: 1, coins: 3_700_000 },
  { day: 2, coins: 5_300_000 },
  { day: 3, coins: 6_700_000 },
  { day: 4, coins: 8_200_000 },
  {
    day: 5,
    coins: 9_300_000,
    bonusType: 'frame',
    bonusLabel: 'Frame',
    bonusArabic: 'اطار',
    bonusDays: 3,
  },
  {
    day: 6,
    coins: 10_700_000,
    bonusType: 'entrance',
    bonusLabel: 'Entrance',
    bonusArabic: 'دخولية',
    bonusDays: 3,
  },
  {
    day: 7,
    coins: 12_000_000,
    bonusType: 'vip1',
    bonusLabel: 'VIP 1',
    bonusDays: 3,
    isBigReward: true,
  },
];

export interface DailySignInUserState {
  streak: number;
  lastSignInDate: string | null;
  lastAutoPopupDate: string | null;
  frameExpiresAtMs?: number | null;
  entranceExpiresAtMs?: number | null;
  vip1ExpiresAtMs?: number | null;
}

function GoldCoinPileSvg({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 drop-shadow-[0_3px_6px_rgba(180,120,0,0.35)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="coinGoldFace" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7B0" />
          <stop offset="45%" stopColor="#FFD21E" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="coinGoldRim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>

      <ellipse cx="36" cy="48" rx="14" ry="5.5" fill="url(#coinGoldRim)" />
      <ellipse cx="36" cy="44" rx="14" ry="5.5" fill="url(#coinGoldFace)" stroke="#FEF08A" strokeWidth="1" />
      <ellipse cx="36" cy="41" rx="14" ry="5.5" fill="url(#coinGoldRim)" />
      <ellipse cx="36" cy="37" rx="14" ry="5.5" fill="url(#coinGoldFace)" stroke="#FEF08A" strokeWidth="1" />
      <ellipse cx="36" cy="34" rx="14" ry="5.5" fill="url(#coinGoldRim)" />
      <ellipse cx="36" cy="30" rx="14" ry="5.5" fill="url(#coinGoldFace)" stroke="#FEF08A" strokeWidth="1" />
      <ellipse cx="36" cy="27" rx="14" ry="5.5" fill="url(#coinGoldRim)" />
      <ellipse cx="36" cy="23" rx="14" ry="5.5" fill="url(#coinGoldFace)" stroke="#FEF08A" strokeWidth="1" />

      <ellipse cx="20" cy="50" rx="12" ry="4.8" fill="url(#coinGoldRim)" />
      <ellipse cx="20" cy="46.5" rx="12" ry="4.8" fill="url(#coinGoldFace)" stroke="#FEF08A" strokeWidth="1" />
      <ellipse cx="20" cy="43.5" rx="12" ry="4.8" fill="url(#coinGoldRim)" />
      <ellipse cx="20" cy="40" rx="12" ry="4.8" fill="url(#coinGoldFace)" stroke="#FEF08A" strokeWidth="1" />
      <ellipse cx="20" cy="37" rx="12" ry="4.8" fill="url(#coinGoldRim)" />
      <ellipse cx="20" cy="33.5" rx="12" ry="4.8" fill="url(#coinGoldFace)" stroke="#FEF08A" strokeWidth="1" />

      <circle cx="44" cy="45" r="10.5" fill="url(#coinGoldRim)" />
      <circle cx="42.5" cy="44" r="10.5" fill="url(#coinGoldFace)" stroke="#FFFBEB" strokeWidth="1.2" />
      <path
        d="M42.5 38.5L44 41.8L47.5 42.3L45 44.7L45.6 48.2L42.5 46.5L39.4 48.2L40 44.7L37.5 42.3L41 41.8L42.5 38.5Z"
        fill="#FFFBEB"
        opacity="0.9"
      />
    </svg>
  );
}

function VipGoldBadge({ label = 'VIP', size = 'md' }: { label?: string; size?: 'sm' | 'md' }) {
  return (
    <span
      className={`inline-flex items-center justify-center gap-1 rounded-full font-black tracking-[0.14em] text-[#1A1200] select-none ${
        size === 'sm' ? 'px-3 py-1 text-[11px]' : 'px-4 py-1.5 text-sm'
      }`}
      style={{
        background: 'linear-gradient(90deg, #F5C518 0%, #FFEA8A 50%, #F5C518 100%)',
        boxShadow: '0 0 18px rgba(245, 197, 24, 0.8), inset 0 1px 0 rgba(255,255,255,0.7)',
      }}
    >
      <Sparkles className={size === 'sm' ? 'w-3 h-3 text-[#7C4D00]' : 'w-3.5 h-3.5 text-[#7C4D00]'} />
      <span>{label}</span>
    </span>
  );
}

function TopCalendarEmblemSvg() {
  return (
    <svg
      width="116"
      height="74"
      viewBox="0 0 140 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_8px_16px_rgba(0,0,0,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="calGreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
        <linearGradient id="calGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7B0" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <ellipse cx="22" cy="54" rx="10" ry="7" transform="rotate(-18 22 54)" fill="url(#calGold)" stroke="#FFFBEB" strokeWidth="1.4" />
      <ellipse cx="118" cy="52" rx="11" ry="7.5" transform="rotate(20 118 52)" fill="url(#calGold)" stroke="#FFFBEB" strokeWidth="1.4" />
      <circle cx="34" cy="24" r="5" fill="#FDE047" />
      <rect x="44" y="16" width="52" height="52" rx="14" fill="#FFFFFF" stroke="#DCFCE7" strokeWidth="2" />
      <path d="M44 30C44 22.268 50.268 16 58 16H82C89.732 16 96 22.268 96 30V34H44V30Z" fill="url(#calGreen)" />
      <rect x="57" y="10" width="6" height="14" rx="3" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1.5" />
      <rect x="77" y="10" width="6" height="14" rx="3" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M96 22C88 22 82 28.5 82 36.5C82 44.5 88 51 96 51C99.5 51 102.7 49.7 105.2 47.6C99.5 47.8 94.5 43.2 94.5 36.5C94.5 29.8 99.5 25.2 105.2 25.4C102.7 23.3 99.5 22 96 22Z"
        fill="url(#calGold)"
      />
      <polygon points="99,31 100.8,34.5 104.6,35 101.8,37.7 102.5,41.5 99,39.7 95.5,41.5 96.2,37.7 93.4,35 97.2,34.5" fill="#FFFBEB" />
      <g transform="rotate(-32 45 48)">
        <rect x="34" y="24" width="11" height="28" rx="4" fill="#F59E0B" stroke="#FFFBEB" strokeWidth="1.5" />
        <polygon points="34,52 45,52 39.5,60" fill="#FEF08A" />
      </g>
    </svg>
  );
}

interface DailySignInModalProps {
  open: boolean;
  streak: number;
  signedToday: boolean;
  userAvatar?: string;
  onClose: () => void;
  onClaimSignIn: () => void;
}

export function DailySignInModal({
  open,
  streak,
  signedToday,
  onClose,
  onClaimSignIn,
}: DailySignInModalProps) {
  const [lastInboxNote, setLastInboxNote] = useState<string | null>(null);

  if (typeof document === 'undefined') return null;

  const effectiveStreak = Math.min(7, Math.max(0, streak));
  const nextClaimDay = signedToday ? effectiveStreak : Math.min(7, effectiveStreak + 1);

  const topDays = DAILY_SIGNIN_REWARDS.slice(0, 4);
  const midDays = DAILY_SIGNIN_REWARDS.slice(4, 6);
  const bigDay = DAILY_SIGNIN_REWARDS[6];

  const handleClaimClick = () => {
    const claimingDay = Math.min(7, effectiveStreak + 1);
    const reward = DAILY_SIGNIN_REWARDS[claimingDay - 1] ?? DAILY_SIGNIN_REWARDS[0];
    onClaimSignIn();

    if (reward.bonusType === 'frame') {
      setLastInboxNote('🎁 تم إرسال رسالة خاصة: مبروك! ربحتي الإطار ديال اليوم 5، راه تحط ليك فالتصويرة ديالك.');
    } else if (reward.bonusType === 'entrance') {
      setLastInboxNote('🎁 تم إرسال رسالة خاصة: مبروك! ربحتي الدخولية ديال اليوم 6، غادي تبان ليك فالدخول للغرفة.');
    } else if (reward.bonusType === 'vip1') {
      setLastInboxNote('🎁 تم إرسال رسالة خاصة: مبروك! ربحتي VIP خاص ديال اليوم 7، راه بان ليك دابا.');
    } else {
      setLastInboxNote(`🎁 تم إرسال رسالة خاصة: ربحتي ${reward.coins.toLocaleString()} عملة ديال اليوم ${claimingDay}.`);
    }
  };

  return createPortal(
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[210] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.92, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, y: 24, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[392px] flex flex-col items-center my-auto"
            >
              <div className="relative w-full pt-8">
                {/* Floating Top Calendar Emblem */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                  <TopCalendarEmblemSvg />
                </div>

                {/* Main Card */}
                <div className="w-full rounded-[28px] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden text-slate-900">
                  {/* Yellow Header */}
                  <div className="bg-gradient-to-b from-[#FFE600] to-[#FFD400] pt-10 pb-3.5 px-4 text-center">
                    <h2 className="text-[22px] font-black text-[#261D00] tracking-tight leading-tight">
                      Sign in this week
                    </h2>
                    <p className="text-sm font-bold text-[#5A4400] mt-0.5 tabular-nums">
                      Signed in {effectiveStreak} Days · 🔥 {effectiveStreak} / 7
                    </p>
                  </div>

                  {/* 7-Day Reward Grid */}
                  <div className="p-3.5 space-y-2.5 bg-white">
                    {/* Top Row: Days 1-4 */}
                    <div className="grid grid-cols-4 gap-2">
                      {topDays.map((item) => {
                        const isClaimed = item.day <= effectiveStreak;
                        const isActiveToday = !signedToday && item.day === nextClaimDay;
                        return (
                          <div
                            key={item.day}
                            className={`relative rounded-2xl pt-6 pb-2 px-1 flex flex-col items-center justify-between min-h-[100px] transition-all overflow-hidden ${
                              isActiveToday
                                ? 'bg-[#FFFDF0] border-2 border-[#FFD000] shadow-[0_4px_12px_rgba(255,208,0,0.3)]'
                                : isClaimed
                                  ? 'bg-[#F0FDF4] border border-emerald-400/75'
                                  : 'bg-[#F4F8FB] border border-slate-200/70'
                            }`}
                          >
                            <span className="absolute top-0 left-0 px-2 py-0.5 rounded-br-xl bg-[#FFE01B] text-[#261D00] text-[11px] font-black leading-tight tabular-nums">
                              {item.day}
                            </span>
                            {isClaimed && (
                              <span
                                aria-label={`Day ${item.day} claimed`}
                                className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm"
                              >
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}

                            <GoldCoinPileSvg size={40} />

                            <div className="text-center leading-tight mt-1">
                              <p className="text-[10px] font-extrabold text-[#3B2F00] tabular-nums whitespace-nowrap">
                                x {item.coins.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Middle Row: Days 5-6 Wide with REAL Animated Frame & Entrance Video */}
                    <div className="grid grid-cols-2 gap-2">
                      {midDays.map((item) => {
                        const isClaimed = item.day <= effectiveStreak;
                        const isActiveToday = !signedToday && item.day === nextClaimDay;
                        return (
                          <div
                            key={item.day}
                            className={`relative rounded-2xl pt-6 pb-2.5 px-2 transition-all overflow-hidden ${
                              isActiveToday
                                ? 'bg-[#FFFDF0] border-2 border-[#FFD000] shadow-[0_4px_12px_rgba(255,208,0,0.3)]'
                                : isClaimed
                                  ? 'bg-[#F0FDF4] border border-emerald-400/75'
                                  : 'bg-[#EFF9FF] border border-sky-100'
                            }`}
                          >
                            <span className="absolute top-0 left-0 px-2.5 py-0.5 rounded-br-xl bg-[#FFE01B] text-[#261D00] text-[11px] font-black leading-tight tabular-nums">
                              {item.day}
                            </span>
                            {isClaimed && (
                              <span
                                aria-label={`Day ${item.day} claimed`}
                                className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm"
                              >
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}

                            <div className="grid grid-cols-2 gap-1 items-end">
                              {/* Coins */}
                              <div className="flex flex-col items-center">
                                <GoldCoinPileSvg size={38} />
                                <p className="text-[9.5px] font-extrabold text-[#3B2F00] tabular-nums whitespace-nowrap mt-1">
                                  x {item.coins.toLocaleString()}
                                </p>
                              </div>

                              {/* Real Day 5 Frame (WA0011) or Real Day 6 Car Video (WA0010) */}
                              <div className="flex flex-col items-center">
                                {item.bonusType === 'frame' ? (
                                  <div className="w-[54px] h-[54px] flex items-center justify-center overflow-visible pointer-events-none">
                                    <SculptedBackpackFrame
                                      variant="daily_day5_frame"
                                      videoUrl={DAY5_FRAME_VIDEO_URL}
                                      chromaMode="flood_black"
                                      size={54}
                                    >
                                      <img
                                        src={APP_MASCOT_AVATAR}
                                        alt="App Mascot"
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover"
                                      />
                                    </SculptedBackpackFrame>
                                  </div>
                                ) : (
                                  <div
                                    aria-hidden="true"
                                    className="relative w-[54px] h-[54px] rounded-xl overflow-hidden border border-purple-400/70 shadow-[0_3px_10px_rgba(124,58,237,0.35)] bg-black pointer-events-none cursor-default"
                                  >
                                    <video
                                      src={DAY6_ENTRANCE_VIDEO_URL}
                                      autoPlay
                                      muted
                                      loop
                                      playsInline
                                      className="w-full h-full object-cover pointer-events-none"
                                    />
                                  </div>
                                )}
                                <p className="text-[10px] font-extrabold text-[#3B2F00] whitespace-nowrap mt-1">
                                  {item.bonusDays}d
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Bottom Row: Day 7 Wide Big Reward with Radiant VIP Badge */}
                    {(() => {
                      const isClaimed = bigDay.day <= effectiveStreak;
                      const isActiveToday = !signedToday && bigDay.day === nextClaimDay;
                      return (
                        <div
                          className={`relative rounded-2xl pt-7 pb-3 px-3.5 transition-all overflow-hidden ${
                            isActiveToday
                              ? 'bg-gradient-to-r from-[#FFF9D6] via-[#FFFDF2] to-[#FFF2B2] border-2 border-[#FFD000] shadow-[0_6px_16px_rgba(255,208,0,0.3)]'
                              : isClaimed
                                ? 'bg-[#F0FDF4] border border-emerald-400/75'
                                : 'bg-gradient-to-r from-[#FFFBEB] via-[#FFFDF5] to-[#FEF3C7] border border-amber-200/80'
                          }`}
                        >
                          <div className="absolute top-0 left-0 flex items-center">
                            <span className="px-2.5 py-0.5 bg-[#111827] text-white text-[11px] font-black leading-tight tabular-nums">
                              {bigDay.day}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-br-xl bg-[#FFE01B] text-[#261D00] text-[11px] font-black leading-tight">
                              Big Reward
                            </span>
                          </div>

                          {isClaimed && (
                            <span
                              aria-label="Day 7 claimed"
                              className="absolute top-1.5 right-2 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm"
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}

                          <div className="relative z-10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-5">
                              {/* 12,000,000 Coins */}
                              <div className="flex flex-col items-center">
                                <GoldCoinPileSvg size={44} />
                                <p className="text-[11px] font-extrabold text-[#3B2F00] tabular-nums whitespace-nowrap mt-1">
                                  x {bigDay.coins.toLocaleString()}
                                </p>
                              </div>

                              {/* Glowing Gold VIP 1 Badge */}
                              <div className="flex flex-col items-center">
                                <div className="h-[44px] flex items-center justify-center">
                                  <VipGoldBadge label="VIP 1" size="md" />
                                </div>
                                <p className="text-[11px] font-extrabold text-[#3B2F00] whitespace-nowrap mt-1">
                                  {bigDay.bonusDays}d
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Compact Non-Blocking Private Inbox Note (No Floating Popup Over Rewards!) */}
                    {lastInboxNote && (
                      <div
                        dir="rtl"
                        className="rounded-xl bg-[#0B1224] border border-[#F5C518]/60 px-3 py-2 text-[11px] font-bold text-[#FEF08A] leading-relaxed text-right"
                      >
                        {lastInboxNote}
                      </div>
                    )}

                    {/* Primary Action Button */}
                    <div className="pt-1">
                      {signedToday ? (
                        <button
                          type="button"
                          disabled
                          className="w-full min-h-[46px] rounded-full bg-slate-100 border border-slate-200 text-slate-500 text-base font-extrabold flex items-center justify-center gap-2 cursor-not-allowed"
                        >
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          Signed Today
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleClaimClick}
                          className="w-full min-h-[46px] rounded-full bg-gradient-to-b from-[#FFE600] to-[#FFC800] hover:brightness-105 active:scale-[0.98] text-[#261D00] text-base font-black shadow-[0_6px_18px_rgba(255,200,0,0.45)] cursor-pointer transition-all"
                        >
                          Sign in to receive
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Circular Close Button */}
              <button
                type="button"
                aria-label="Close Sign-in Calendar"
                onClick={onClose}
                className="mt-3.5 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 border border-white/50 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
}
