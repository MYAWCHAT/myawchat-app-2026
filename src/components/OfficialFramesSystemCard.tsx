import React, { useEffect, useState } from 'react';
import { Crown, Send, Sparkles, Trash2, CheckCircle2, Clock } from 'lucide-react';
import {
  CUSTOM_FRAMES,
  CUSTOM_FRAME_ORDER,
  CUSTOM_FRAMES_UPDATED_EVENT,
  CustomFrameKey,
  GrantedFrameRecord,
  formatFrameExpiryLabel,
  getActiveGrantedFrames,
  grantUserFrame,
  revokeUserFrame,
} from '../data/customFramesData';
import { ManagedUserRecord, OfficialRoleKey, RoleEntryKey } from '../data/officialPanelData';
import { SculptedBackpackFrame } from './BackpackArtwork';

const FALLBACK_AVATAR = '/src/assets/images/vip_user_avatar_1796472708211.jpg';

export interface OfficialFramesSystemCardProps {
  users: ManagedUserRecord[];
  onToggleRole?: (
    userId: string,
    role: OfficialRoleKey,
    grant: boolean
  ) => ManagedUserRecord | null;
  onPreviewRoleEntry?: (entryRole: RoleEntryKey) => void;
  onShowToast: (msg: string) => void;
}

export function OfficialFramesSystemCard({
  users,
  onToggleRole,
  onPreviewRoleEntry,
  onShowToast,
}: OfficialFramesSystemCardProps) {
  const [userId, setUserId] = useState<string>('');
  const [specialId, setSpecialId] = useState<string>('');
  const [selectedFrame, setSelectedFrame] = useState<CustomFrameKey>('coinsaller');
  const [daysInput, setDaysInput] = useState<string>('15');
  const [activeRecords, setActiveRecords] = useState<GrantedFrameRecord[]>(() =>
    getActiveGrantedFrames()
  );

  useEffect(() => {
    const sync = () => setActiveRecords(getActiveGrantedFrames());
    window.addEventListener(CUSTOM_FRAMES_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CUSTOM_FRAMES_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const handleSelectFrame = (key: CustomFrameKey) => {
    setSelectedFrame(key);
    setDaysInput(key === 'coinsaller' ? '15' : '0');
  };

  const handleGrant = () => {
    const cleanId = userId.trim();
    if (!cleanId) {
      onShowToast('دخل الآيدي');
      return;
    }
    const parsedDays = parseInt(daysInput, 10);
    const safeDays = Number.isFinite(parsedDays) && parsedDays > 0 ? parsedDays : 0;
    const record = grantUserFrame({
      id: cleanId,
      frame: selectedFrame,
      special: specialId,
      days: safeDays,
    });

    const spec = CUSTOM_FRAMES[selectedFrame];
    // Sync matching role inside the app if the user exists in managed users
    if (spec.mappedRoleKey && onToggleRole) {
      try {
        onToggleRole(cleanId, spec.mappedRoleKey, true);
      } catch {
        // Non-blocking if user ID isn't in seeded list
      }
    }

    setActiveRecords(getActiveGrantedFrames());
    setUserId('');
    setSpecialId('');
    const durationText = record.expires === null ? 'دائم' : `${selectedFrame === 'coinsaller' && safeDays === 0 ? 15 : safeDays} يوم`;
    onShowToast(`تم: إطار ${spec.label} (${durationText}) + دخولية${record.special ? ` + آيدي مميز ${record.special}` : ''}`);
  };

  const handleRevoke = (id: string) => {
    revokeUserFrame(id);
    setActiveRecords(getActiveGrantedFrames());
    onShowToast(`تم إزالة الإطار من المستخدم ID: ${id}`);
  };

  const resolveAvatar = (id: string): string => {
    const match = users.find((u) => u.id === id);
    return match?.avatar || FALLBACK_AVATAR;
  };

  const resolveName = (id: string): string => {
    const match = users.find((u) => u.id === id);
    return match?.name || `User ${id}`;
  };

  const currentSpec = CUSTOM_FRAMES[selectedFrame];
  const previewAvatar = userId.trim() ? resolveAvatar(userId.trim()) : FALLBACK_AVATAR;

  return (
    <div dir="rtl" className="space-y-4">
      {/* Header & Grant Form */}
      <div className="rounded-3xl bg-[#071D18] border-2 border-[#D4AF37]/50 p-4 space-y-3.5 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-[#FFD700]" />
            <h2 className="text-sm sm:text-base font-extrabold text-[#FFE999]">
              👑 لوحة الأوفيسيال - إطارات + دخولية + آيدي مميز
            </h2>
          </div>
          {currentSpec.entryRole && onPreviewRoleEntry && (
            <button
              type="button"
              onClick={() => onPreviewRoleEntry(currentSpec.entryRole!)}
              className="px-2.5 py-1 rounded-xl bg-black/50 border border-[#D4AF37]/40 text-[11px] font-bold text-[#FFE999] hover:border-[#FFD700] cursor-pointer active:scale-95 transition-transform flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>معاينة الدخولية</span>
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="آيدي المستخدم"
            className="w-full px-3.5 py-3 rounded-xl bg-[#0B2922] border border-[#D4AF37]/35 text-white placeholder:text-white/45 text-sm font-bold focus:outline-none focus:border-[#FFD700]"
          />
          <input
            type="text"
            value={specialId}
            onChange={(e) => setSpecialId(e.target.value)}
            placeholder="آيدي مميز (اختياري)"
            className="w-full px-3.5 py-3 rounded-xl bg-[#0B2922] border border-[#D4AF37]/35 text-white placeholder:text-white/45 text-sm font-bold focus:outline-none focus:border-[#FFD700]"
          />
          <div className="space-y-1">
            <input
              type="number"
              min={0}
              value={daysInput}
              onChange={(e) => setDaysInput(e.target.value)}
              placeholder="المدة بالأيام - 0 = دائم"
              className="w-full px-3.5 py-3 rounded-xl bg-[#0B2922] border border-[#D4AF37]/35 text-white placeholder:text-white/45 text-sm font-bold focus:outline-none focus:border-[#FFD700]"
            />
            <p className="text-[11px] text-[#6EE7B7] px-1">
              المدة بالأيام — 0 = دائم (إطار coinsaller يتفعل تلقائياً 15 يوم إذا تُرك 0)
            </p>
          </div>
        </div>

        {/* 5 Frames Selector Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {CUSTOM_FRAME_ORDER.map((key) => {
            const spec = CUSTOM_FRAMES[key];
            const isActive = selectedFrame === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectFrame(key)}
                className={`px-3 py-3 rounded-xl border-2 text-center font-extrabold text-xs sm:text-sm transition-all cursor-pointer active:scale-95 ${
                  key === 'bd_admin' ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isActive
                    ? 'border-[#F5C518] bg-[#164236] text-[#FFE999] shadow-[0_0_16px_rgba(245,197,24,0.3)]'
                    : 'border-white/10 bg-[#0B2922]/80 text-white/85 hover:border-[#D4AF37]/50'
                }`}
              >
                {spec.buttonLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleGrant}
          className="w-full min-h-[50px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#F5C518] via-[#FFD700] to-[#D4AF37] text-[#051B14] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(245,197,24,0.35)] cursor-pointer active:scale-95 transition-transform"
        >
          <Send className="w-4 h-4 shrink-0" />
          <span>إرسال الإطار + الدخولية + الآيدي المميز</span>
        </button>
      </div>

      {/* Live Frame Preview */}
      <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 text-center space-y-2.5 shadow-lg">
        <h3 className="text-sm font-extrabold text-[#FFE999]">معاينة الإطار</h3>
        <div className="flex flex-col items-center justify-center py-2">
          <div className="relative flex items-center justify-center">
            <SculptedBackpackFrame
              variant={currentSpec.visualVariant}
              videoUrl={currentSpec.asset}
              chromaMode="flood_black"
              size={168}
            >
              <img
                src={previewAvatar}
                alt={currentSpec.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </SculptedBackpackFrame>
          </div>
          <p className="mt-2 text-sm font-black tracking-wide text-[#FFD700]">
            {currentSpec.label}
          </p>
          {specialId.trim() && (
            <span className="mt-1 inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37]/25 to-[#F59E0B]/25 border border-[#FFD700]/60 text-[11px] font-mono font-extrabold text-[#FFE999]">
              <Sparkles className="w-3 h-3 text-[#FFD700]" />
              Special ID: {specialId.trim()}
            </span>
          )}
        </div>
      </div>

      {/* Active Granted Users List */}
      <div className="rounded-3xl bg-[#071D18] border border-[#D4AF37]/40 p-4 space-y-3 shadow-lg">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
          <h3 className="text-sm font-extrabold text-[#FFE999] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
            <span>المستخدمين اللي عندهم إطار</span>
          </h3>
          <span className="text-[11px] font-mono text-white/65">
            {activeRecords.length} مستخدم
          </span>
        </div>

        {activeRecords.length === 0 ? (
          <p className="text-xs text-white/55 text-center py-4">
            حتى واحد ماعندو إطار دابا
          </p>
        ) : (
          <div className="space-y-2.5">
            {activeRecords.map((rec) => {
              const spec = CUSTOM_FRAMES[rec.frame];
              return (
                <div
                  key={`${rec.id}-${rec.entry}`}
                  className="rounded-2xl bg-[#0B2922] border border-[#D4AF37]/25 p-2.5 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SculptedBackpackFrame
                      variant={spec.visualVariant}
                      videoUrl={spec.asset}
                      chromaMode="flood_black"
                      size={64}
                    >
                      <img
                        src={resolveAvatar(rec.id)}
                        alt={resolveName(rec.id)}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </SculptedBackpackFrame>

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-extrabold text-white truncate">
                          {resolveName(rec.id)}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-[#6EE7B7]">
                          ID: {rec.id}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-extrabold text-[#FFD700] bg-black/40 px-2 py-0.5 rounded-full border border-[#D4AF37]/40">
                          {spec.label}
                        </span>
                        {rec.special && (
                          <span className="text-[10px] font-mono font-extrabold text-amber-200 bg-amber-900/40 px-2 py-0.5 rounded-full border border-amber-400/50">
                            ★ {rec.special}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-white/65 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#6EE7B7]" />
                        <span>{formatFrameExpiryLabel(rec.expires)}</span>
                        <span className="text-white/35">·</span>
                        <span className="font-mono text-white/50 truncate">{rec.entry}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRevoke(rec.id)}
                    aria-label="إزالة الإطار"
                    className="shrink-0 min-h-[38px] px-2.5 rounded-xl bg-rose-900/50 hover:bg-rose-800/70 border border-rose-400/40 text-rose-100 text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>إزالة</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
