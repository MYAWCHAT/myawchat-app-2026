import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ChevronLeft, Trophy, Users } from 'lucide-react';
import { RoomListing } from '../data/smixeData';
import {
  getRealAttractionRanking,
  getRealCpRanking,
  getRealFamiliesRanking,
  getRealRoomsRanking,
  getRealWealthRanking,
} from '../data/rankingLedger';

export type HomeRankingPageType = 'ranking' | 'top-families' | 'cp';
type PeriodKey = 'Daily' | 'Weekly' | 'Monthly';
type RankingCategoryKey = 'Wealth' | 'Attraction' | 'Rooms';

interface HomeRankingPagesModalProps {
  page: HomeRankingPageType | null;
  onClose: () => void;
  userName?: string;
  userAvatar?: string;
  rooms?: RoomListing[];
  onEnterRoom?: (room: RoomListing) => void;
}

const DEFAULT_AVATAR = '/src/assets/images/vip_user_avatar_1796472708211.jpg';

function PulseHeartIcon({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const w = size === 'sm' ? 'w-14 h-7' : 'w-20 h-8';
  return (
    <svg viewBox="0 0 80 32" className={`${w} shrink-0`} fill="none" aria-hidden="true">
      <path
        d="M4 17H18L22 10L27 23L31 17H34"
        stroke="rgba(255,255,255,0.88)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M46 17H49L53 10L58 23L62 17H76"
        stroke="rgba(255,255,255,0.88)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M40 24.5C40 24.5 31 18.6 31 12.6C31 9.5 33.4 7 36.4 7C38.2 7 39.4 8 40 9.1C40.6 8 41.8 7 43.6 7C46.6 7 49 9.5 49 12.6C49 18.6 40 24.5 40 24.5Z"
        fill="url(#cpPulseHeartGrad)"
        stroke="#FFF1F2"
        strokeWidth="1.3"
      />
      <defs>
        <linearGradient id="cpPulseHeartGrad" x1="31" y1="7" x2="49" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF9EBB" />
          <stop offset="0.55" stopColor="#FB377B" />
          <stop offset="1" stopColor="#E11D48" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function WingedPodiumAvatar({
  avatar,
  rank,
  size = 'md',
}: {
  avatar: string;
  rank: 1 | 2 | 3;
  size?: 'lg' | 'md';
}) {
  const frameColors =
    rank === 1
      ? {
          ring: 'border-[#FFD700] shadow-[0_0_24px_rgba(255,215,0,0.7)]',
          wingFill: 'url(#podiumWingGold)',
          badgeBg: 'from-[#FF512F] via-[#F09819] to-[#D97706]',
          crownColor: '#FFD700',
        }
      : rank === 2
      ? {
          ring: 'border-[#60A5FA] shadow-[0_0_18px_rgba(59,130,246,0.65)]',
          wingFill: 'url(#podiumWingBlue)',
          badgeBg: 'from-[#2563EB] to-[#60A5FA]',
          crownColor: '#93C5FD',
        }
      : {
          ring: 'border-[#C084FC] shadow-[0_0_18px_rgba(168,85,247,0.65)]',
          wingFill: 'url(#podiumWingPurple)',
          badgeBg: 'from-[#7E22CE] to-[#C084FC]',
          crownColor: '#E9D5FF',
        };

  const dim = size === 'lg' ? 'w-20 h-20' : 'w-16 h-16';
  const wrapW = size === 'lg' ? 'w-44 h-28' : 'w-32 h-24';

  return (
    <div className={`relative ${wrapW} flex items-center justify-center mx-auto`}>
      {/* Winged Crest SVG Backdrop */}
      <svg
        viewBox="0 0 180 110"
        className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.55)]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="podiumWingGold" x1="0" y1="10" x2="180" y2="95" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF7CC" />
            <stop offset="0.5" stopColor="#FBBF24" />
            <stop offset="1" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="podiumWingBlue" x1="0" y1="10" x2="180" y2="95" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E0F2FE" />
            <stop offset="0.5" stopColor="#38BDF8" />
            <stop offset="1" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="podiumWingPurple" x1="0" y1="10" x2="180" y2="95" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F3E8FF" />
            <stop offset="0.5" stopColor="#A855F7" />
            <stop offset="1" stopColor="#6B21A8" />
          </linearGradient>
        </defs>
        {/* Left Wing Feathers */}
        <path
          d="M54 54C34 50 18 36 8 18C22 23 36 28 48 37C30 33 17 29 11 33C26 39 39 43 49 48C34 48 22 48 16 53C29 56 41 58 53 60L54 54Z"
          fill={frameColors.wingFill}
          opacity="0.95"
        />
        {/* Right Wing Feathers */}
        <path
          d="M126 54C146 50 162 36 172 18C158 23 144 28 132 37C150 33 163 29 169 33C154 39 141 43 131 48C146 48 158 48 164 53C151 56 139 58 127 60L126 54Z"
          fill={frameColors.wingFill}
          opacity="0.95"
        />
        {/* Crown on top */}
        <path
          d="M72 22L78 8L90 16L102 8L108 22H72Z"
          fill={frameColors.crownColor}
          stroke="#FFFBEB"
          strokeWidth="1.5"
        />
      </svg>

      {/* Avatar */}
      <div className={`relative z-10 mt-2 ${dim} rounded-full border-[3px] ${frameColors.ring} overflow-hidden bg-slate-900`}>
        <img
          src={avatar}
          alt={`Top ${rank}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>

      {/* TOP 1 / 2 / 3 Badge */}
      <span
        className={`relative z-20 -bottom-2.5 position-badge px-2.5 py-0.5 rounded-full bg-gradient-to-r ${frameColors.badgeBg} border border-white/80 text-white text-[10px] font-black tracking-wider shadow-lg`}
        style={{ position: 'absolute', bottom: '4px' }}
      >
        TOP {rank}
      </span>
    </div>
  );
}

export function HomeRankingPagesModal({
  page,
  onClose,
  userName: _userName = 'OFFICIEL',
  userAvatar: _userAvatar = DEFAULT_AVATAR,
  rooms = [],
  onEnterRoom,
}: HomeRankingPagesModalProps) {
  const [period, setPeriod] = useState<PeriodKey>('Daily');
  const [rankingCat, setRankingCat] = useState<RankingCategoryKey>('Wealth');
  const [countdownSec, setCountdownSec] = useState<number>(6 * 3600 + 7 * 60 + 6);

  useEffect(() => {
    if (!page) return;
    setPeriod('Daily');
    if (page === 'ranking') setRankingCat('Wealth');
  }, [page]);

  useEffect(() => {
    if (page !== 'top-families') return;
    const t = window.setInterval(() => {
      setCountdownSec((prev) => (prev > 0 ? prev - 1 : 6 * 3600 + 7 * 60 + 6));
    }, 1000);
    return () => window.clearInterval(t);
  }, [page]);

  const timerParts = useMemo(() => {
    const d = Math.floor(countdownSec / 86400);
    const h = Math.floor((countdownSec % 86400) / 3600);
    const m = Math.floor((countdownSec % 3600) / 60);
    const s = countdownSec % 60;
    return [d, h, m, s].map((v) => String(v).padStart(2, '0'));
  }, [countdownSec]);

  const rankingItems = useMemo(() => {
    if (!page) return [];
    if (rankingCat === 'Wealth') return getRealWealthRanking(period);
    if (rankingCat === 'Attraction') return getRealAttractionRanking(period);
    return getRealRoomsRanking(period);
  }, [rankingCat, period, page]);

  const familyItems = useMemo(() => (page ? getRealFamiliesRanking(period) : []), [period, page]);
  const cpItems = useMemo(() => (page ? getRealCpRanking(period) : []), [period, page]);

  if (!page || typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[120] flex flex-col overflow-hidden"
    >
      {/* ==================== PAGE 1: WEALTH / ATTRACTION / ROOMS RANKING ==================== */}
      {page === 'ranking' && (
        <div className="relative flex-1 flex flex-col bg-[#140B03] overflow-hidden">
          {/* Top Hero Section with Golden Temple Backdrop */}
          <div className="relative shrink-0 pb-4 overflow-hidden">
            <img
              src="/src/assets/images/wealth_ranking_hero_bg_1797271399049.jpg"
              alt="Wealth Ranking Backdrop"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/20 to-[#140B03]/95"
            />

            {/* Header Bar: Back | Wealth · Attraction · Rooms | People Icon */}
            <div className="relative z-10 max-w-2xl mx-auto px-3 pt-3 pb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Back to Home"
                onClick={onClose}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <div className="flex items-center justify-center gap-6">
                {(['Wealth', 'Attraction', 'Rooms'] as const).map((cat) => {
                  const active = rankingCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setRankingCat(cat)}
                      className={`relative py-1.5 text-base sm:text-lg font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                        active ? 'text-white' : 'text-white/70 hover:text-white'
                      }`}
                    >
                      <span>{cat}</span>
                      {active && (
                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-white shadow" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="w-10 h-10 rounded-full flex items-center justify-center text-[#5EEAD4] shrink-0">
                <Users className="w-5 h-5" />
              </div>
            </div>

            {/* Daily / Weekly / Monthly Pill */}
            <div className="relative z-10 max-w-md mx-auto px-5 pt-1 pb-3">
              <div className="rounded-full bg-[#09343A]/85 border border-white/15 p-1 grid grid-cols-3 backdrop-blur-md">
                {(['Daily', 'Weekly', 'Monthly'] as const).map((p) => {
                  const active = period === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p)}
                      className={`min-h-[34px] rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0F766E] text-white shadow'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Podium Top 2 (left) | Top 1 (center) | Top 3 (right) */}
            <div className="relative z-10 max-w-xl mx-auto px-2 pt-1 grid grid-cols-3 items-end text-center gap-1">
              {/* Top 2 */}
              {rankingItems[1] && (
                <div className="pb-1">
                  <WingedPodiumAvatar avatar={rankingItems[1].avatar} rank={2} size="md" />
                  <p className="mt-1 text-xs font-extrabold text-white truncate px-1 drop-shadow">
                    {rankingItems[1].name}
                  </p>
                  <p className="text-xs font-mono font-extrabold text-[#FBBF24] tabular-nums drop-shadow">
                    {rankingItems[1].score}
                  </p>
                </div>
              )}

              {/* Top 1 */}
              {rankingItems[0] && (
                <div className="-mt-4 pb-3">
                  <WingedPodiumAvatar avatar={rankingItems[0].avatar} rank={1} size="lg" />
                  <p className="mt-1.5 text-sm font-extrabold text-white truncate px-1 drop-shadow">
                    {rankingItems[0].name}
                  </p>
                  <p className="text-xs sm:text-sm font-mono font-extrabold text-[#FDE047] tabular-nums drop-shadow">
                    {rankingItems[0].score}
                  </p>
                </div>
              )}

              {/* Top 3 */}
              {rankingItems[2] && (
                <div className="pb-1">
                  <WingedPodiumAvatar avatar={rankingItems[2].avatar} rank={3} size="md" />
                  <p className="mt-1 text-xs font-extrabold text-white truncate px-1 drop-shadow">
                    {rankingItems[2].name}
                  </p>
                  <p className="text-xs font-mono font-extrabold text-[#FBBF24] tabular-nums drop-shadow">
                    {rankingItems[2].score}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* White Bottom Sheet Ranking List */}
          <div className="relative z-10 flex-1 bg-white rounded-t-[26px] overflow-y-auto shadow-[0_-10px_30px_rgba(0,0,0,0.45)]">
            {rankingItems.length === 0 ? (
              <div className="max-w-md mx-auto px-6 py-16 text-center space-y-2">
                <Trophy className="w-10 h-10 text-amber-400 mx-auto" />
                <p className="text-base font-extrabold text-slate-800">
                  No Ranking Yet
                </p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Rankings will appear automatically once users start working, sending gifts, and supporting rooms.
                </p>
              </div>
            ) : (
              <div className="max-w-2xl mx-auto divide-y divide-slate-100 px-4 py-2">
                {rankingItems.slice(3).map((item) => {
                  const matchedRoom = item.roomId
                    ? rooms.find((r) => r.id === item.roomId)
                    : undefined;
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (matchedRoom && onEnterRoom) {
                          onClose();
                          onEnterRoom(matchedRoom);
                        }
                      }}
                      className={`py-3.5 flex items-center justify-between gap-3 ${
                        matchedRoom ? 'cursor-pointer hover:bg-slate-50 rounded-xl px-2 -mx-2' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.avatar}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <span className="text-sm sm:text-base font-bold text-slate-900 truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-sm font-mono font-extrabold text-slate-900 tabular-nums shrink-0">
                        {item.score}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== PAGE 2: TOP FAMILIES ==================== */}
      {page === 'top-families' && (
        <div className="relative flex-1 flex flex-col bg-[#140A05] text-white overflow-hidden">
          {/* Top Hero Section with Gothic Colosseum Backdrop */}
          <div className="relative shrink-0 pb-4 overflow-hidden">
            <img
              src="/src/assets/images/top_families_hero_bg_1797271396779.jpg"
              alt="Top Families Backdrop"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#140A05]"
            />

            {/* Header: Back | Top Families | Timer 00:06:07:06 */}
            <div className="relative z-10 max-w-2xl mx-auto px-3 pt-3 pb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Back to Home"
                onClick={onClose}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <h2 className="font-display text-lg sm:text-xl font-extrabold text-white tracking-wide">
                Top Families
              </h2>

              <div className="flex items-center gap-1 text-[11px] font-mono tabular-nums font-extrabold shrink-0">
                {timerParts.map((part, i) => (
                  <React.Fragment key={i}>
                    <span className="px-1.5 py-0.5 rounded bg-black/75 border border-white/15 text-white">
                      {part}
                    </span>
                    {i < 3 && <span className="text-white/70">:</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Gold Daily / Weekly / Monthly Pill */}
            <div className="relative z-10 max-w-xs mx-auto px-4 pt-1 pb-4">
              <div className="rounded-full bg-black/65 border border-[#D4AF37]/80 p-1 grid grid-cols-3">
                {(['Daily', 'Weekly', 'Monthly'] as const).map((p) => {
                  const active = period === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p)}
                      className={`min-h-[32px] rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#FDE68A] to-[#D4AF37] text-[#1A0D02] shadow'
                          : 'text-white/85 hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Podium 2 (Blue Left) | 1 (Red Center) | 3 (Orange Right) */}
            <div className="relative z-10 max-w-xl mx-auto px-3 grid grid-cols-3 items-end gap-2 text-center">
              {/* Rank 2 - Blue Left */}
              {familyItems[1] && (
                <div className="flex flex-col items-center">
                  <div className="relative w-full rounded-t-2xl bg-gradient-to-b from-[#1E3A8A]/90 via-[#1D4ED8]/60 to-[#0F172A]/95 border border-[#60A5FA]/80 pt-4 pb-3 px-2 shadow-[0_0_20px_rgba(37,99,235,0.45)]">
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#E0F2FE] to-[#60A5FA] text-[#0F172A] text-[11px] font-black shadow">
                      2
                    </span>
                    <div className="w-14 h-14 mx-auto rounded-full border-2 border-[#93C5FD] overflow-hidden shadow-lg">
                      <img
                        src={familyItems[1].avatar}
                        alt={familyItems[1].name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="mt-2 text-[11px] font-extrabold text-white truncate">
                      {familyItems[1].name}
                    </p>
                  </div>
                  <div className="w-full h-11 rounded-b-xl bg-gradient-to-b from-[#475569] to-[#1E1B4B] border-x border-b border-slate-400/50 flex items-center justify-center">
                    <span className="w-6 h-6 rounded-md rotate-45 bg-[#3B82F6] border border-white/60 flex items-center justify-center shadow">
                      <span className="-rotate-45 text-xs font-black text-white">2</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Rank 1 - Red Center */}
              {familyItems[0] && (
                <div className="flex flex-col items-center -mt-4">
                  <div className="relative w-full rounded-t-2xl bg-gradient-to-b from-[#991B1B]/95 via-[#7F1D1D]/75 to-[#2D0808]/95 border-2 border-[#FFD700] pt-5 pb-4 px-2 shadow-[0_0_28px_rgba(220,38,38,0.55)]">
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-[#FFF3C4] via-[#FFD700] to-[#B45309] text-[#2D0808] text-xs font-black shadow">
                      👑 1
                    </span>
                    <div className="w-16 h-16 mx-auto rounded-full border-[3px] border-[#FFD700] overflow-hidden shadow-xl">
                      <img
                        src={familyItems[0].avatar}
                        alt={familyItems[0].name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="mt-2 text-xs font-extrabold text-[#FFE999] truncate">
                      {familyItems[0].name}
                    </p>
                  </div>
                  <div className="w-full h-14 rounded-b-xl bg-gradient-to-b from-[#92400E] to-[#450A0A] border-x border-b border-[#FFD700]/65 flex items-center justify-center">
                    <span className="w-7 h-7 rounded-md rotate-45 bg-gradient-to-br from-[#FDE68A] to-[#B91C1C] border border-white/75 flex items-center justify-center shadow">
                      <span className="-rotate-45 text-xs font-black text-white">1</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Rank 3 - Orange Right */}
              {familyItems[2] && (
                <div className="flex flex-col items-center">
                  <div className="relative w-full rounded-t-2xl bg-gradient-to-b from-[#9A3412]/90 via-[#C2410C]/60 to-[#271005]/95 border border-[#FB923C]/80 pt-4 pb-3 px-2 shadow-[0_0_20px_rgba(234,88,12,0.45)]">
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FFEDD5] to-[#FB923C] text-[#431407] text-[11px] font-black shadow">
                      3
                    </span>
                    <div className="w-14 h-14 mx-auto rounded-full border-2 border-[#FDBA74] overflow-hidden shadow-lg">
                      <img
                        src={familyItems[2].avatar}
                        alt={familyItems[2].name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="mt-2 text-[11px] font-extrabold text-white truncate">
                      {familyItems[2].name}
                    </p>
                  </div>
                  <div className="w-full h-9 rounded-b-xl bg-gradient-to-b from-[#78350F] to-[#271005] border-x border-b border-[#FB923C]/50 flex items-center justify-center">
                    <span className="w-6 h-6 rounded-md rotate-45 bg-[#EA580C] border border-white/60 flex items-center justify-center shadow">
                      <span className="-rotate-45 text-xs font-black text-white">3</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Numbered List 4, 5, 6... */}
          <div className="flex-1 overflow-y-auto px-4 pb-6 pt-2">
            {familyItems.length === 0 ? (
              <div className="max-w-md mx-auto px-6 py-16 text-center space-y-2">
                <Trophy className="w-10 h-10 text-[#FFD700]/65 mx-auto" />
                <p className="text-base font-extrabold text-[#FFE999]">
                  No Top Families Yet
                </p>
                <p className="text-xs text-white/65 leading-relaxed">
                  Top Families will appear here automatically once real family members work and send support.
                </p>
              </div>
            ) : (
              <div className="max-w-2xl mx-auto divide-y divide-white/[0.06]">
                {familyItems.slice(3).map((fam, idx) => (
                  <div
                    key={fam.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="w-6 text-center text-sm font-mono font-bold text-white/75 tabular-nums shrink-0">
                        {idx + 4}
                      </span>
                      <img
                        src={fam.avatar}
                        alt={fam.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border border-[#D4AF37]/45 shrink-0"
                      />
                      <span className="text-sm sm:text-base font-extrabold text-white truncate">
                        {fam.name}
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#FDE68A] tabular-nums shrink-0">
                      {fam.score}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== PAGE 3: CP COUPLES RANKING ==================== */}
      {page === 'cp' && (
        <div className="relative flex-1 flex flex-col bg-[#9D174D] overflow-hidden">
          {/* Top Palace Staircase Hero Section */}
          <div className="relative shrink-0 pb-4 overflow-hidden">
            <img
              src="/src/assets/images/cp_palace_hero_bg_1797271398276.jpg"
              alt="CP Palace Backdrop"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#831843]/45 via-[#BE185D]/25 to-[#FF477E]/90"
            />

            {/* Header: Back | CP | Spacer */}
            <div className="relative z-10 max-w-2xl mx-auto px-3 pt-3 pb-2 flex items-center justify-between">
              <button
                type="button"
                aria-label="Back to Home"
                onClick={onClose}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <div className="text-center">
                <h2 className="font-display text-lg font-extrabold text-white tracking-wide">
                  CP
                </h2>
                <div className="w-5 h-[3px] rounded-full bg-white mx-auto mt-0.5" />
              </div>

              <div className="w-10" />
            </div>

            {/* Frosted Daily / Weekly / Monthly Pill */}
            <div className="relative z-10 max-w-md mx-auto px-5 pt-1 pb-4">
              <div className="rounded-2xl bg-black/35 border border-white/20 p-1 grid grid-cols-3 backdrop-blur-md">
                {(['Daily', 'Weekly', 'Monthly'] as const).map((p) => {
                  const active = period === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p)}
                      className={`min-h-[38px] rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-white/25 text-white border border-white/35 shadow'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Top 1 Couple (Upper Center) */}
            {cpItems[0] && (
              <div className="relative z-10 max-w-sm mx-auto px-3 pb-3 flex items-center justify-center gap-1.5">
                <div className="flex flex-col items-center w-24">
                  <div className="relative w-16 h-16 rounded-full border-[3px] border-[#FFD700] shadow-[0_0_20px_rgba(255,215,0,0.7)] overflow-hidden">
                    <img
                      src={cpItems[0].leftAvatar}
                      alt={cpItems[0].leftName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="-mt-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FFD700] text-[#451A03] text-[9px] font-black shadow z-10">
                    TOP1
                  </span>
                  <p className="mt-1 text-xs font-extrabold text-white truncate max-w-full drop-shadow">
                    {cpItems[0].leftName}
                  </p>
                </div>

                <div className="flex flex-col items-center -mt-4">
                  <PulseHeartIcon />
                  <span className="text-xs font-mono font-extrabold text-[#FDE047] tabular-nums drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                    {cpItems[0].score}
                  </span>
                </div>

                <div className="flex flex-col items-center w-24">
                  <div className="relative w-16 h-16 rounded-full border-[3px] border-[#FFD700] shadow-[0_0_20px_rgba(255,215,0,0.7)] overflow-hidden">
                    <img
                      src={cpItems[0].rightAvatar}
                      alt={cpItems[0].rightName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="-mt-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FFD700] text-[#451A03] text-[9px] font-black shadow z-10">
                    TOP1
                  </span>
                  <p className="mt-1 text-xs font-extrabold text-white truncate max-w-full drop-shadow">
                    {cpItems[0].rightName}
                  </p>
                </div>
              </div>
            )}

            {/* Top 2 (Left) & Top 3 (Right) Couples */}
            <div className="relative z-10 max-w-xl mx-auto px-2 grid grid-cols-2 gap-2">
              {cpItems[1] && (
                <div className="flex items-center justify-center gap-1">
                  <div className="flex flex-col items-center w-14">
                    <div className="w-12 h-12 rounded-full border-2 border-[#93C5FD] shadow-[0_0_12px_rgba(96,165,250,0.65)] overflow-hidden">
                      <img
                        src={cpItems[1].leftAvatar}
                        alt={cpItems[1].leftName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="-mt-1.5 px-1.5 py-0.2 rounded-full bg-[#3B82F6] text-white text-[8px] font-black z-10">
                      TOP2
                    </span>
                    <p className="mt-0.5 text-[11px] font-bold text-white truncate max-w-full">
                      {cpItems[1].leftName}
                    </p>
                  </div>

                  <div className="flex flex-col items-center -mt-3">
                    <PulseHeartIcon size="sm" />
                    <span className="text-[11px] font-mono font-extrabold text-[#FDE047] tabular-nums">
                      {cpItems[1].score}
                    </span>
                  </div>

                  <div className="flex flex-col items-center w-14">
                    <div className="w-12 h-12 rounded-full border-2 border-[#93C5FD] shadow-[0_0_12px_rgba(96,165,250,0.65)] overflow-hidden">
                      <img
                        src={cpItems[1].rightAvatar}
                        alt={cpItems[1].rightName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="-mt-1.5 px-1.5 py-0.2 rounded-full bg-[#3B82F6] text-white text-[8px] font-black z-10">
                      TOP2
                    </span>
                    <p className="mt-0.5 text-[11px] font-bold text-white truncate max-w-full">
                      {cpItems[1].rightName}
                    </p>
                  </div>
                </div>
              )}

              {cpItems[2] && (
                <div className="flex items-center justify-center gap-1">
                  <div className="flex flex-col items-center w-14">
                    <div className="w-12 h-12 rounded-full border-2 border-[#FDBA74] shadow-[0_0_12px_rgba(251,146,60,0.65)] overflow-hidden">
                      <img
                        src={cpItems[2].leftAvatar}
                        alt={cpItems[2].leftName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="-mt-1.5 px-1.5 py-0.2 rounded-full bg-[#EA580C] text-white text-[8px] font-black z-10">
                      TOP3
                    </span>
                    <p className="mt-0.5 text-[11px] font-bold text-white truncate max-w-full">
                      {cpItems[2].leftName}
                    </p>
                  </div>

                  <div className="flex flex-col items-center -mt-3">
                    <PulseHeartIcon size="sm" />
                    <span className="text-[11px] font-mono font-extrabold text-[#FDE047] tabular-nums">
                      {cpItems[2].score}
                    </span>
                  </div>

                  <div className="flex flex-col items-center w-14">
                    <div className="w-12 h-12 rounded-full border-2 border-[#FDBA74] shadow-[0_0_12px_rgba(251,146,60,0.65)] overflow-hidden">
                      <img
                        src={cpItems[2].rightAvatar}
                        alt={cpItems[2].rightName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="-mt-1.5 px-1.5 py-0.2 rounded-full bg-[#EA580C] text-white text-[8px] font-black z-10">
                      TOP3
                    </span>
                    <p className="mt-0.5 text-[11px] font-bold text-white truncate max-w-full">
                      {cpItems[2].rightName}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* White Sheet with Pink Couple Cards Below */}
          <div className="relative z-10 flex-1 bg-white rounded-t-[26px] overflow-y-auto px-4 py-4 space-y-3.5">
            {cpItems.length === 0 ? (
              <div className="max-w-md mx-auto px-6 py-16 text-center space-y-2">
                <Trophy className="w-10 h-10 text-pink-400 mx-auto" />
                <p className="text-base font-extrabold text-slate-800">
                  No CP Ranking Yet
                </p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  CP couples will appear here automatically once active partners send gifts and support.
                </p>
              </div>
            ) : (
              <div className="max-w-xl mx-auto space-y-3.5">
                {cpItems.slice(3).map((cp) => (
                  <div
                    key={cp.id}
                    className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#FF6CAB] via-[#FF85C0] to-[#FFC3E1] px-5 py-3.5 flex items-center justify-between gap-2 shadow-[0_6px_18px_rgba(244,63,94,0.2)]"
                  >
                    {/* Decorative big soft heart watermark on right */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 rounded-full bg-white/20 blur-sm"
                    />

                    <div className="flex flex-col items-center gap-1 min-w-0">
                      <img
                        src={cp.leftAvatar}
                        alt={cp.leftName}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-full object-cover border-2 border-white shadow shrink-0"
                      />
                      <span className="text-[11px] font-bold text-white truncate max-w-[72px] drop-shadow">
                        {cp.leftName}
                      </span>
                    </div>

                    <div className="relative z-10 flex flex-col items-center">
                      <PulseHeartIcon />
                      <span className="text-xs sm:text-sm font-mono font-extrabold text-[#FDE047] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                        {cp.score}
                      </span>
                    </div>

                    <div className="relative z-10 flex flex-col items-center gap-1 min-w-0">
                      <img
                        src={cp.rightAvatar}
                        alt={cp.rightName}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-full object-cover border-2 border-white shadow shrink-0"
                      />
                      <span className="text-[11px] font-bold text-white truncate max-w-[72px] drop-shadow">
                        {cp.rightName}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>,
    document.body
  );
}
