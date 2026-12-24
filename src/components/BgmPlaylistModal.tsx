import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, Music2, Search, Trash2, Volume2 } from 'lucide-react';

export interface BgmTrack {
  id: string;
  name: string;
  file: File;
  objectUrl: string;
}

export interface BgmPlaylistModalProps {
  open: boolean;
  tracks: BgmTrack[];
  activeTrackId: string | null;
  isPlaying: boolean;
  volume: number;
  onClose: () => void;
  onAddFiles: (files: FileList) => void;
  onPlayTrack: (track: BgmTrack) => void;
  onStopMusic: () => void;
  onDeleteTrack: (trackId: string) => void;
  onDeleteAll: () => void;
  onVolumeChange: (vol: number) => void;
}

export function BgmPlaylistModal({
  open,
  tracks,
  activeTrackId,
  isPlaying,
  volume,
  onClose,
  onAddFiles,
  onPlayTrack,
  onStopMusic,
  onDeleteTrack,
  onDeleteAll,
  onVolumeChange,
}: BgmPlaylistModalProps) {
  const [search, setSearch] = useState('');
  const [deleteMode, setDeleteMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredTracks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tracks;
    return tracks.filter((t) => t.name.toLowerCase().includes(q));
  }, [tracks, search]);

  const activeTrack = useMemo(
    () => tracks.find((t) => t.id === activeTrackId) ?? null,
    [tracks, activeTrackId]
  );

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="bgm-playlist-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[190] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center"
        >
          <motion.div
            key="bgm-playlist-sheet"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-[84vh] sm:h-[78vh] rounded-t-[26px] sm:rounded-[26px] bg-[#14161E] border-t-2 sm:border-2 border-[#FFD700]/45 flex flex-col overflow-hidden text-white shadow-2xl"
          >
            {/* Header matching reference playlist screen */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 shrink-0">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h3 className="text-base font-black tracking-wide">playlist</h3>
              <button
                type="button"
                onClick={() => {
                  if (deleteMode && tracks.length > 0) {
                    onDeleteAll();
                    setDeleteMode(false);
                  } else {
                    setDeleteMode((v) => !v);
                  }
                }}
                className={`text-xs font-extrabold px-2.5 py-1.5 rounded-full cursor-pointer transition-colors ${
                  deleteMode
                    ? 'bg-rose-600 text-white'
                    : 'text-white/80 hover:bg-white/10'
                }`}
              >
                {deleteMode ? 'Clear All' : 'Delete'}
              </button>
            </div>

            {/* Search bar */}
            <div className="px-4 pt-3 pb-2 shrink-0">
              <div className="flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3.5 py-2.5">
                <Search className="w-4 h-4 text-white/50 shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="search for music"
                  className="w-full bg-transparent outline-none text-xs sm:text-sm text-white placeholder:text-white/45"
                />
              </div>
            </div>

            {/* Active now-playing indicator */}
            {activeTrack && isPlaying && (
              <div
                dir="rtl"
                className="mx-4 mb-2 rounded-2xl bg-gradient-to-l from-[#7C3AED]/30 via-[#9333EA]/20 to-[#1E1B2E] border border-[#A855F7]/60 px-3.5 py-2 flex items-center justify-between gap-2 shrink-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#9333EA] flex items-center justify-center shrink-0 animate-pulse">
                    <Music2 className="w-4 h-4 text-white" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-purple-200">🎵 كتشغل دابا</p>
                    <p className="text-xs font-black text-white truncate">{activeTrack.name}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-black text-[#FFD700] shrink-0">
                  {volume}%
                </span>
              </div>
            )}

            {/* Playlist Track List */}
            <div className="flex-1 overflow-y-auto px-4 py-1 divide-y divide-white/8">
              {filteredTracks.length === 0 ? (
                <div
                  dir="rtl"
                  className="h-full flex flex-col items-center justify-center text-center gap-2 py-10 text-white/55"
                >
                  <Music2 className="w-10 h-10 text-purple-400/70" />
                  <p className="text-sm font-bold text-white/80">
                    {tracks.length === 0
                      ? 'ما كاينة حتى أغنية دابا'
                      : 'ما تلقات حتى أغنية بهاد الاسم'}
                  </p>
                  <p className="text-xs text-white/50">
                    برك على «📱 إضافة موسيقى من التيليفون» باش تزيد أغنية
                  </p>
                </div>
              ) : (
                filteredTracks.map((track) => {
                  const isActive = track.id === activeTrackId && isPlaying;
                  return (
                    <div
                      key={track.id}
                      className={`flex items-center justify-between gap-2.5 py-3 transition-colors ${
                        isActive ? 'text-[#FFD700]' : 'text-white/90'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onPlayTrack(track)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-right cursor-pointer"
                      >
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            isActive
                              ? 'bg-[#9333EA] text-white shadow-[0_0_12px_rgba(147,51,234,0.65)]'
                              : 'bg-white/10 text-white/70'
                          }`}
                        >
                          <Music2 className="w-4 h-4" />
                        </span>
                        <span className="text-xs sm:text-sm font-bold truncate flex-1 text-left">
                          {track.name}
                        </span>
                      </button>

                      {deleteMode ? (
                        <button
                          type="button"
                          onClick={() => onDeleteTrack(track.id)}
                          aria-label="Delete track"
                          className="w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : isActive ? (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#9333EA]/30 text-purple-200 border border-purple-400/50 shrink-0">
                          ON
                        </span>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Controls: Volume 0–100 (default 50%) + Add from phone + Stop */}
            <div dir="rtl" className="px-4 pt-3 pb-5 border-t border-white/10 bg-[#101219] space-y-3 shrink-0">
              {/* Volume 0–100 Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-white/85">
                    <Volume2 className="w-4 h-4 text-[#FFD700]" />
                    <span>صوت الموسيقى</span>
                  </span>
                  <span className="font-mono text-[#FFD700]">{volume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={volume}
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  className="w-full accent-[#A855F7] cursor-pointer"
                />
              </div>

              {/* Hidden native phone audio picker */}
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    onAddFiles(e.target.files);
                  }
                  e.currentTarget.value = '';
                }}
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 bg-gradient-to-l from-[#9333EA] to-[#7C3AED] hover:from-[#A855F7] hover:to-[#8B5CF6] text-white font-black text-xs sm:text-sm py-3 px-3 rounded-full shadow-[0_6px_18px_rgba(147,51,234,0.45)] cursor-pointer active:scale-[0.98] transition-transform"
                >
                  📱 إضافة موسيقى من التيليفون
                </button>
                <button
                  type="button"
                  onClick={onStopMusic}
                  disabled={!isPlaying}
                  className={`font-black text-xs sm:text-sm py-3 px-3.5 rounded-full shrink-0 transition-all ${
                    isPlaying
                      ? 'bg-[#EF4444] hover:bg-red-500 text-white cursor-pointer active:scale-[0.98]'
                      : 'bg-white/10 text-white/35 cursor-not-allowed'
                  }`}
                >
                  ⏹️ حبس الموسيقى
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
