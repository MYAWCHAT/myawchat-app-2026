import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Crown, Info, Settings, Trophy, Users } from 'lucide-react';
import { RoomListing } from '../data/smixeData';
import {
  ROOM_SUPPORT_LEVELS,
  ROOM_SUPPORT_RULES,
  RoomSupportRoomState,
  RoomSupportStore,
  createEmptyRoomSupportState,
  formatCompactSupportCoins,
  getReachedRoomSupportLevel,
  getUtc530WeekInfo,
  normalizeRoomSupportRoomState,
} from '../data/roomSupportData';

interface RoomSupportViewProps {
  onClose: () => void;
  rooms: RoomListing[];
  currentRoom: RoomListing;
  roomSupportStore: RoomSupportStore;
  activeId: string;
  onOpenRoomSettings?: () => void;
}

export function RoomSupportView({
  onClose,
  rooms,
  currentRoom,
  roomSupportStore,
  activeId,
  onOpenRoomSettings,
}: RoomSupportViewProps) {
  const [activeTab, setActiveTab] = useState<'support' | 'ranking'>('support');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const utcInfo = useMemo(() => getUtc530WeekInfo(nowMs), [nowMs]);

  const myRoom = useMemo(() => {
    return (
      rooms.find((r) => r.id === activeId) ??
      currentRoom ??
      rooms[0]
    );
  }, [rooms, activeId, currentRoom]);

  const myRoomState: RoomSupportRoomState = useMemo(() => {
    return normalizeRoomSupportRoomState(
      myRoom.id,
      roomSupportStore[myRoom.id],
      nowMs
    );
  }, [myRoom.id, roomSupportStore, nowMs]);

  const thisWeekVisitors = myRoomState.thisWeek.visitorIds.length;
  const thisWeekCoins = myRoomState.thisWeek.roomCoins;
  const thisWeekLevel = getReachedRoomSupportLevel(thisWeekVisitors, thisWeekCoins);

  const lastWeekVisitors = myRoomState.lastWeek.visitorIds.length;
  const lastWeekCoins = myRoomState.lastWeek.roomCoins;
  const lastWeekLevel = getReachedRoomSupportLevel(lastWeekVisitors, lastWeekCoins);

  const currentHighlightLevelNum = thisWeekLevel?.level ?? 0;

  const rankedRooms = useMemo(() => {
    return rooms
      .map((room) => {
        const st =
          normalizeRoomSupportRoomState(
            room.id,
            roomSupportStore[room.id],
            nowMs
          ) ?? createEmptyRoomSupportState(room.id, nowMs);
        const visitors = st.thisWeek.visitorIds.length;
        const coins = st.thisWeek.roomCoins;
        const lvl = getReachedRoomSupportLevel(visitors, coins);
        return {
          room,
          visitors,
          coins,
          level: lvl?.level ?? 0,
          rewardLabel: lvl ? lvl.totalCoinsLabel : '0',
        };
      })
      .filter((item) => item.coins > 0)
      .sort((a, b) => {
        if (b.level !== a.level) return b.level - a.level;
        if (b.coins !== a.coins) return b.coins - a.coins;
        return b.visitors - a.visitors;
      });
  }, [rooms, roomSupportStore, nowMs]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      className="fixed inset-0 z-[230] bg-[#0A1458] text-white flex flex-col overflow-hidden"
    >
      {/* Top Header */}
      <header className="shrink-0 bg-[#071048] border-b border-[#FFD700]/45 px-3 h-14 flex items-center justify-between shadow-lg">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-[#FFD700] cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-base sm:text-lg font-extrabold tracking-wide text-[#FFD700] drop-shadow-[0_1px_6px_rgba(255,215,0,0.4)] truncate">
            Room Support
          </h1>
          <p className="text-[10px] text-[#FFE999]/80 truncate">
            {myRoom.name} · ID:{myRoom.id}
          </p>
        </div>

        <div className="w-10 flex items-center justify-end">
          {onOpenRoomSettings && (
            <button
              type="button"
              onClick={onOpenRoomSettings}
              title="Room Settings · Add Partner"
              className="w-9 h-9 rounded-full bg-[#122078] border border-[#FFD700]/60 text-[#FFD700] flex items-center justify-center cursor-pointer hover:bg-[#192B96]"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Top Tabs: Room Support / Ranking */}
      <div className="shrink-0 px-3 pt-3 pb-2 bg-[#0A1458]">
        <div className="max-w-2xl mx-auto grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#070F42] border border-[#FFD700]/55 shadow-[0_4px_18px_rgba(0,0,0,0.35)]">
          <button
            type="button"
            onClick={() => setActiveTab('support')}
            className={`min-h-[40px] rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'support'
                ? 'bg-gradient-to-r from-[#FFE999] via-[#FFD700] to-[#D4AF37] text-[#0A1458] shadow-[0_0_14px_rgba(255,215,0,0.45)]'
                : 'text-[#FFE999]/80 hover:text-white'
            }`}
          >
            <Crown className="w-4 h-4" />
            <span>Room Support</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ranking')}
            className={`min-h-[40px] rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'ranking'
                ? 'bg-gradient-to-r from-[#FFE999] via-[#FFD700] to-[#D4AF37] text-[#0A1458] shadow-[0_0_14px_rgba(255,215,0,0.45)]'
                : 'text-[#FFE999]/80 hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Ranking</span>
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-3 pb-10 pt-1">
        <div className="max-w-2xl mx-auto space-y-4">
          {activeTab === 'support' ? (
            <>
              {/* 1. My Room Table */}
              <section className="rounded-2xl border-2 border-[#FFD700]/80 bg-[#0D1A6B] shadow-[0_10px_28px_rgba(0,0,0,0.45)] overflow-hidden">
                <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#1A2B8F] via-[#2439A8] to-[#1A2B8F] border-b border-[#FFD700]/65 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm">👑</span>
                    <h2 className="text-sm font-extrabold text-[#FFD700] tracking-wide truncate">
                      My Room
                    </h2>
                  </div>
                  <span className="text-[11px] font-bold text-[#FFE999] truncate">
                    Partners: {myRoomState.partners.length}/{thisWeekLevel?.noOfPartners ?? 0}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-center border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#09124E] text-[#FFD700] border-b border-[#FFD700]/45">
                        <th className="py-2 px-1.5 font-extrabold text-left pl-3">Period</th>
                        <th className="py-2 px-1.5 font-extrabold">Room Level</th>
                        <th className="py-2 px-1.5 font-extrabold">Reward Coins</th>
                        <th className="py-2 px-1.5 font-extrabold">Room Visitors</th>
                        <th className="py-2 px-1.5 font-extrabold">Room Coins</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#FFD700]/25">
                      <tr className="bg-[#122284]/70">
                        <td className="py-2.5 px-1.5 pl-3 text-left font-extrabold text-[#FFE999] whitespace-nowrap">
                          This Week
                        </td>
                        <td className="py-2.5 px-1.5 font-extrabold text-[#FFD700]">
                          {thisWeekLevel ? `Lv.${thisWeekLevel.level}` : '0'}
                        </td>
                        <td className="py-2.5 px-1.5 font-mono font-bold text-[#FFE999]">
                          {thisWeekLevel ? thisWeekLevel.totalCoinsLabel : '0'}
                        </td>
                        <td className="py-2.5 px-1.5 font-mono font-bold text-white">
                          {thisWeekVisitors.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-1.5 font-mono font-bold text-white">
                          {formatCompactSupportCoins(thisWeekCoins)}
                        </td>
                      </tr>
                      <tr className="bg-[#0B165C]/80">
                        <td className="py-2.5 px-1.5 pl-3 text-left font-bold text-white/85 whitespace-nowrap">
                          Last Week
                        </td>
                        <td className="py-2.5 px-1.5 font-bold text-[#FFD700]">
                          {lastWeekLevel ? `Lv.${lastWeekLevel.level}` : '0'}
                        </td>
                        <td className="py-2.5 px-1.5 font-mono font-bold text-[#FFE999]">
                          {lastWeekLevel ? lastWeekLevel.totalCoinsLabel : '0'}
                        </td>
                        <td className="py-2.5 px-1.5 font-mono font-bold text-white/90">
                          {lastWeekVisitors.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-1.5 font-mono font-bold text-white/90">
                          {formatCompactSupportCoins(lastWeekCoins)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* 2. Reward Send Time Box */}
              <section className="rounded-2xl border-2 border-[#FFD700]/80 bg-[#0D1A6B] shadow-[0_8px_24px_rgba(0,0,0,0.4)] overflow-hidden">
                <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#2A1D06] via-[#543B0B] to-[#2A1D06] border-b border-[#FFD700]/75 text-center">
                  <p className="text-xs sm:text-sm font-extrabold text-[#FFD700] tracking-wide font-mono">
                    Reward Send Time : {utcInfo.rewardSendTimeText}
                  </p>
                </div>
                <div className="px-4 py-3 text-center">
                  <p className="text-xs sm:text-[13px] text-[#E6ECFF] leading-relaxed font-medium">
                    If you achieve Room Support Owner and multiple Room Partner reward then you will get only one of the highest reward
                  </p>
                </div>
              </section>

              {/* 3. Target & Reward Table (26 Levels) */}
              <section className="rounded-2xl border-2 border-[#FFD700]/80 bg-[#0D1A6B] shadow-[0_10px_28px_rgba(0,0,0,0.45)] overflow-hidden">
                <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#1A2B8F] via-[#2439A8] to-[#1A2B8F] border-b border-[#FFD700]/65 flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#FFD700] tracking-wide">
                    Target &amp; Reward
                  </h2>
                  <span className="text-[11px] font-bold text-[#FFE999]">
                    {currentHighlightLevelNum > 0
                      ? `Current Level: Lv.${currentHighlightLevelNum}`
                      : 'Current Level: Lv.0'}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-center border-collapse text-[11px] sm:text-xs">
                    <thead>
                      <tr className="bg-[#081047] text-[#FFD700] border-b border-[#FFD700]/55">
                        <th className="py-2 px-1 font-extrabold whitespace-nowrap">Lv.</th>
                        <th className="py-2 px-1 font-extrabold whitespace-nowrap">Room Visitors</th>
                        <th className="py-2 px-1 font-extrabold whitespace-nowrap">Room Coins</th>
                        <th className="py-2 px-1 font-extrabold whitespace-nowrap">Total Coins</th>
                        <th className="py-2 px-1 font-extrabold whitespace-nowrap">Owner Coins</th>
                        <th className="py-2 px-1 font-extrabold whitespace-nowrap">Partner Coins</th>
                        <th className="py-2 px-1 font-extrabold whitespace-nowrap">No. Of Partners</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#FFD700]/20">
                      {ROOM_SUPPORT_LEVELS.map((row, idx) => {
                        const isCurrent = row.level === currentHighlightLevelNum;
                        return (
                          <tr
                            key={row.level}
                            className={
                              isCurrent
                                ? 'bg-gradient-to-r from-[#D4AF37]/45 via-[#FFD700]/35 to-[#D4AF37]/45 text-white ring-1 ring-inset ring-[#FFD700]'
                                : idx % 2 === 0
                                ? 'bg-[#0C1863]'
                                : 'bg-[#101F78]'
                            }
                          >
                            <td className="py-2 px-1 font-extrabold text-[#FFD700] whitespace-nowrap">
                              {isCurrent ? `★ ${row.level}` : row.level}
                            </td>
                            <td className="py-2 px-1 font-mono font-bold text-white">
                              {row.visitors}
                            </td>
                            <td className="py-2 px-1 font-mono font-bold text-[#FFE999]">
                              {row.roomCoinsLabel}
                            </td>
                            <td className="py-2 px-1 font-mono font-bold text-[#FFD700]">
                              {row.totalCoinsLabel}
                            </td>
                            <td className="py-2 px-1 font-mono font-semibold text-white">
                              {row.ownerCoinsLabel}
                            </td>
                            <td className="py-2 px-1 font-mono font-semibold text-[#A5F3FC]">
                              {row.partnerCoinsLabel}
                            </td>
                            <td className="py-2 px-1 font-mono font-bold text-white">
                              {row.noOfPartners}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* 4. Countdown Box */}
              <section className="rounded-2xl border-2 border-[#FFD700]/80 bg-[#0D1A6B] shadow-[0_8px_24px_rgba(0,0,0,0.4)] overflow-hidden">
                <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#2A1D06] via-[#543B0B] to-[#2A1D06] border-b border-[#FFD700]/75 text-center">
                  <p className="text-xs sm:text-sm font-extrabold text-[#FFD700] tracking-wide font-mono">
                    Countdown : {utcInfo.partnerCountdownText}
                  </p>
                </div>
                <div className="px-4 py-3 space-y-2 text-center">
                  <p className="text-xs sm:text-[13px] text-[#E6ECFF] leading-relaxed">
                    Room Partners for the previous week can be filled in every Tuesday 00:00 to Sunday 24:00 (UTC +5:30), and rewards will be sent out every Monday
                  </p>
                  <div className="rounded-xl bg-[#081149] border border-[#FFD700]/45 px-3 py-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                    <p className="text-xs font-bold text-[#FFD700]">
                      Note: Add your room partner in Room Settings to receive the reward.
                    </p>
                    {onOpenRoomSettings && (
                      <button
                        type="button"
                        onClick={onOpenRoomSettings}
                        className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FFE999] to-[#D4AF37] text-[#0A1458] text-[11px] font-extrabold shrink-0 cursor-pointer hover:brightness-105"
                      >
                        Room Settings ›
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {/* 5. Rules Box */}
              <section className="rounded-2xl border-2 border-[#FFD700]/80 bg-[#0D1A6B] shadow-[0_8px_24px_rgba(0,0,0,0.4)] overflow-hidden">
                <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#1A2B8F] via-[#2439A8] to-[#1A2B8F] border-b border-[#FFD700]/65 flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#FFD700]" />
                  <h2 className="text-sm font-extrabold text-[#FFD700] tracking-wide">
                    Rules
                  </h2>
                </div>
                <ol className="p-4 space-y-2 text-xs sm:text-[13px] text-[#E6ECFF] leading-relaxed">
                  {ROOM_SUPPORT_RULES.map((rule, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-extrabold text-[#FFD700] shrink-0">
                        {i + 1}.
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </>
          ) : (
            /* Ranking Tab */
            <section className="rounded-2xl border-2 border-[#FFD700]/80 bg-[#0D1A6B] shadow-[0_10px_28px_rgba(0,0,0,0.45)] overflow-hidden">
              <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#1A2B8F] via-[#2439A8] to-[#1A2B8F] border-b border-[#FFD700]/65 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#FFD700]" />
                  <h2 className="text-sm font-extrabold text-[#FFD700]">
                    Weekly Room Support Ranking
                  </h2>
                </div>
                <span className="text-[10px] font-mono text-[#FFE999]">
                  UTC +5:30
                </span>
              </div>

              <div className="divide-y divide-[#FFD700]/20">
                {rankedRooms.length === 0 ? (
                  <div className="px-4 py-12 text-center space-y-2">
                    <Trophy className="w-8 h-8 text-[#FFD700]/50 mx-auto" />
                    <p className="text-sm font-bold text-[#FFE999]">
                      No Room Support Ranking Yet
                    </p>
                    <p className="text-xs text-white/60">
                      Rooms will appear here automatically once users send gifts and support.
                    </p>
                  </div>
                ) : (
                rankedRooms.map((item, idx) => {
                  const isMine = item.room.id === myRoom.id;
                  return (
                    <div
                      key={item.room.id}
                      className={`px-3.5 py-3 flex items-center justify-between gap-3 ${
                        isMine
                          ? 'bg-gradient-to-r from-[#D4AF37]/30 via-[#FFD700]/20 to-[#D4AF37]/30'
                          : idx % 2 === 0
                          ? 'bg-[#0C1863]'
                          : 'bg-[#101F78]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 border ${
                            idx === 0
                              ? 'bg-[#FFD700] text-[#0A1458] border-[#FFF3B0]'
                              : idx === 1
                              ? 'bg-slate-200 text-slate-900 border-white'
                              : idx === 2
                              ? 'bg-amber-600 text-white border-amber-300'
                              : 'bg-[#081047] text-[#FFD700] border-[#FFD700]/45'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <img
                          src={item.room.coverImage}
                          alt={item.room.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-xl object-cover border border-[#FFD700]/60 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-extrabold text-white truncate flex items-center gap-1.5">
                            <span>{item.room.name}</span>
                            {isMine && (
                              <span className="px-1.5 py-0.5 rounded bg-[#FFD700] text-[#0A1458] text-[9px] font-black shrink-0">
                                MY ROOM
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-[#FFE999]/80 font-mono truncate">
                            ID: {item.room.id} · Owner: {item.room.host}
                          </p>
                          <p className="text-[10px] text-white/80 flex items-center gap-2 mt-0.5">
                            <span className="inline-flex items-center gap-0.5">
                              <Users className="w-3 h-3 text-[#FFD700]" />
                              {item.visitors}
                            </span>
                            <span>·</span>
                            <span className="font-mono text-[#FFE999]">
                              {formatCompactSupportCoins(item.coins)} Coins
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs font-extrabold text-[#FFD700]">
                          {item.level > 0 ? `Lv.${item.level}` : 'Lv.0'}
                        </p>
                        <p className="text-[10px] font-mono text-[#FFE999]">
                          {item.rewardLabel}
                        </p>
                      </div>
                    </div>
                  );
                })
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </motion.div>
  );
}
