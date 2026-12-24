import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Crown } from 'lucide-react';
import {
  REWARDS_POLICY_TIERS,
  ROLE_FRAME_CONFIGS,
  RoleEntryKey,
} from '../data/officialPanelData';
import { SculptedBackpackFrame } from './BackpackArtwork';

export interface RoleEntryPayload {
  id: number;
  roleTitle: string;
  videoUrl: string;
  userName?: string;
  userAvatar?: string;
  durationMs?: number;
  forceMuted?: boolean;
}

export function RoleEntryOverlay({
  entry,
  onClose,
}: {
  entry: RoleEntryPayload | null;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!entry) return;
    const timer = window.setTimeout(() => {
      onClose();
    }, entry.durationMs ?? 5200);
    return () => window.clearTimeout(timer);
  }, [entry, onClose]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!entry || !vid) return;
    vid.currentTime = 0;
    const startMuted = Boolean(entry.forceMuted);
    vid.muted = startMuted;
    vid.volume = 1;
    void vid.play().catch(() => {
      vid.muted = true;
      void vid.play().catch(() => {});
    });
  }, [entry]);

  return (
    <AnimatePresence>
      {entry && (
        <motion.div
          key={entry.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          id="entry-screen"
          className="fixed inset-0 z-[999] bg-black flex items-center justify-center overflow-hidden select-none"
        >
          <video
            ref={videoRef}
            id="entry-video"
            src={entry.videoUrl}
            autoPlay
            loop
            playsInline
            preload="auto"
            className="w-full h-full object-cover"
          />

          {/* Bottom Gradient Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
          />

          {/* Single glowing gold role title at bottom (Skip, Speaker & duplicate small name pill removed) */}
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.94 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-[60px] inset-x-0 z-20 flex items-center justify-center px-4 text-center pointer-events-none"
          >
            <h2
              id="entry-name"
              style={{
                fontWeight: 900,
                fontSize: '34px',
                letterSpacing: '2px',
                color: '#ffd83d',
                textShadow: '0 0 20px #ffaa00, 0 4px 10px #000',
              }}
              className="uppercase leading-tight"
            >
              {entry.roleTitle}
            </h2>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function RewardsPolicySection({
  avatarUrl = '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg',
  onPreviewEntry,
}: {
  avatarUrl?: string;
  onPreviewEntry?: (entryRole: RoleEntryKey) => void;
}) {
  return (
    <div className="rewards-policy rounded-2xl bg-[#111111] border border-[#FFD700]/45 p-4 text-white space-y-2.5 shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Crown className="w-4 h-4 text-[#FFD700]" />
          <h3 className="text-sm sm:text-base font-black tracking-wider text-[#FFE999]">
            REWARDS POLICY
          </h3>
        </div>
        <span className="text-[10px] font-bold text-white/60">Monthly Target</span>
      </div>

      <div className="space-y-2.5">
        {REWARDS_POLICY_TIERS.map((tier) => {
          const cfg = ROLE_FRAME_CONFIGS[tier.roleKey];
          return (
            <div
              key={tier.title}
              className="reward-row flex items-center justify-between gap-3 bg-[#1E1E1E] border border-white/10 rounded-xl p-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <SculptedBackpackFrame
                  variant={cfg.visualVariant}
                  videoUrl={cfg.videoUrl}
                  chromaMode={cfg.chromaMode}
                  frameLabel={cfg.frameLabel}
                  frameLabelBottomPct={cfg.labelBottomPct}
                  size={74}
                >
                  <img
                    src={avatarUrl}
                    alt={tier.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </SculptedBackpackFrame>

                <div className="min-w-0">
                  <b className="block text-sm font-black text-[#FFD700] tracking-wide">
                    {tier.title}
                  </b>
                  <span className="text-xs font-semibold text-white/90 block">
                    {tier.rewardText}
                  </span>
                </div>
              </div>

              {onPreviewEntry && (
                <button
                  type="button"
                  onClick={() => onPreviewEntry(tier.entryRole)}
                  className="shrink-0 min-h-[34px] px-3 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#FFE999] text-[#003B3F] text-[11px] font-black flex items-center gap-1 cursor-pointer active:scale-95 transition-transform shadow"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Entry</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
