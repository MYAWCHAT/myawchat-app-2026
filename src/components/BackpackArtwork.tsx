import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { BackpackCategoryId, BackpackItem } from '../data/backpackData';

const DEFAULT_AVATAR = '/src/assets/images/vip_user_avatar_1796472708211.jpg';

/**
 * Circular golden-ringed thumbnail for Left Vertical Sidebar Categories
 */
export function BackpackCategoryCircleIcon({
  category,
  size = 48,
}: {
  category: BackpackCategoryId;
  size?: number;
}) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative rounded-full p-[2px] bg-gradient-to-b from-[#FFF3B0] via-[#D4AF37] to-[#8C6214] shadow-[0_2px_10px_rgba(0,0,0,0.45)] shrink-0 overflow-hidden"
    >
      <div className="w-full h-full rounded-full bg-[#0D3822] flex items-center justify-center overflow-hidden relative">
        {category === 'car' && (
          <img
            src="/src/assets/images/backpack_gold_lambo_1796642657648.jpg"
            alt="Car"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-110"
          />
        )}

        {category === 'frame' && (
          <img
            src="/assets/frames/frame_golden_lion.png"
            alt="Profile photo frame"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain scale-105"
          />
        )}

        {category === 'ring' && (
          <svg viewBox="0 0 64 64" className="w-full h-full p-1.5">
            <defs>
              <linearGradient id="sb-rng" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F5D0FE" />
                <stop offset="50%" stopColor="#C084FC" />
                <stop offset="100%" stopColor="#6366F1" />
              </linearGradient>
            </defs>
            <ellipse cx="32" cy="40" rx="16" ry="12" fill="none" stroke="#E2E8F0" strokeWidth="4" />
            <polygon points="32,10 44,24 32,34 20,24" fill="url(#sb-rng)" stroke="#FFF" strokeWidth="1" />
            <path d="M12 24 C16 18, 22 20, 24 28 Z" fill="#F9A8D4" />
            <path d="M52 24 C48 18, 42 20, 40 28 Z" fill="#F9A8D4" />
            <circle cx="32" cy="20" r="3" fill="#FFF" />
          </svg>
        )}

        {category === 'background' && (
          <div className="relative w-full h-full">
            <img
              src="/src/assets/images/charm_velvet_banner_1796472709000.jpg"
              alt="Background"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-1 top-1 h-3 rounded-t-md bg-gradient-to-r from-[#B8860B] via-[#FFE999] to-[#B8860B] opacity-95" />
          </div>
        )}

        {category === 'entrance' && (
          <svg viewBox="0 0 64 64" className="w-full h-full">
            <defs>
              <linearGradient id="sb-ent-beam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="50%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#FACC15" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="64" height="64" fill="#0B3B28" />
            <rect x="14" y="24" width="46" height="16" rx="8" fill="url(#sb-ent-beam)" opacity="0.95" />
            <circle cx="19" cy="32" r="11" fill="#1E293B" stroke="#FDE047" strokeWidth="2.5" />
            <polygon points="19,24 22,30 16,30" fill="#FDE047" />
            <path d="M40 25 L48 32 L40 39" fill="none" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}

        {category === 'title' && (
          <svg viewBox="0 0 64 64" className="w-full h-full">
            <defs>
              <linearGradient id="sb-ttl-ribbon" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="50%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="64" height="64" fill="#0D3822" />
            <path d="M4 32 L16 20 L16 44 Z" fill="#FDE047" />
            <path d="M60 32 L48 20 L48 44 Z" fill="#FDE047" />
            <rect x="10" y="23" width="44" height="18" rx="9" fill="url(#sb-ttl-ribbon)" stroke="#FFF3B0" strokeWidth="2" />
            <polygon points="26,23 32,13 38,23" fill="#FACC15" />
            <circle cx="32" cy="32" r="4" fill="#FFF" />
          </svg>
        )}

        {category === 'bubble' && (
          <svg viewBox="0 0 64 64" className="w-full h-full p-1.5">
            <defs>
              <linearGradient id="sb-bub" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FACC15" />
                <stop offset="50%" stopColor="#EA580C" />
                <stop offset="100%" stopColor="#991B1B" />
              </linearGradient>
            </defs>
            <rect x="10" y="17" width="44" height="30" rx="8" fill="#1E4D36" stroke="url(#sb-bub)" strokeWidth="3.5" />
            <circle cx="14" cy="19" r="4" fill="#EF4444" stroke="#FDE047" strokeWidth="1.5" />
            <circle cx="50" cy="43" r="4.5" fill="#FACC15" stroke="#EF4444" strokeWidth="1.5" />
            <path d="M22 30 H42 M22 36 H34" stroke="#FFF3B0" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </div>
  );
}

/**
 * 3D Sculpted Profile Photo Frame SVG — works standalone in Backpack cards or wrapped around a live avatar
 */
const FRAME_IMAGE_BY_VARIANT: Record<string, string> = {
  golden_lion: '/assets/frames/frame_golden_lion.png',
  amethyst_wing: '/assets/frames/frame_amethyst_wing.png',
  archangel_sapphire: '/assets/frames/frame_archangel_sapphire.png',
  sovereign_eagle: '/assets/frames/frame_sovereign_eagle.png',
  ice_phoenix: '/assets/frames/frame_ice_phoenix.png',
  crimson_ruby: '/assets/frames/frame_crimson_ruby.png',
};

const LEGACY_FRAME_IMAGE_REMAP: Record<string, string> = {
  '/src/assets/images/frame_golden_lion_1796646950182.jpg': '/assets/frames/frame_golden_lion.png',
  '/src/assets/images/frame_amethyst_wing_1796646950534.jpg': '/assets/frames/frame_amethyst_wing.png',
  '/src/assets/images/frame_archangel_sapphire_1796646950492.jpg': '/assets/frames/frame_archangel_sapphire.png',
  '/src/assets/images/frame_sovereign_eagle_1796646950925.jpg': '/assets/frames/frame_sovereign_eagle.png',
  '/src/assets/images/frame_ice_phoenix_1796646951561.jpg': '/assets/frames/frame_ice_phoenix.png',
  '/src/assets/images/frame_crimson_ruby_1796646953579.jpg': '/assets/frames/frame_crimson_ruby.png',
};

const FRAME_VIDEO_BY_VARIANT: Record<string, string> = {
  video_ice_blossom: '/assets/aistudio/lv_0_20261214001229_08c3156f.mp4',
  video_royal_crown: '/assets/aistudio/VID-20261214-WA0027_b9ed2a6e.mp4',
  video_valkyrie_wings: '/assets/aistudio/VID-20261214-WA0002_e4d9c00c.mp4',
  video_blazing_ring: '/assets/aistudio/VID-20261214-WA0001_9d468ba3.mp4',
  role_official: '/assets/aistudio/VID-20261222-WA0000_2__be4ad3db.mp4',
  role_super_admin: '/assets/aistudio/VID-20261222-WA0002_14f9dc7f.mp4',
  role_admin: '/assets/aistudio/VID-20261222-WA0003_6e2f49ae.mp4',
  role_coinsaller: '/assets/aistudio/VID-20261222-WA0001_e878b741.mp4',
  role_bd_admin: '/assets/aistudio/VID-20261222-WA0004_5da15f8b.mp4',
  daily_day5_frame: '/assets/aistudio/VID-20261222-WA0011_8ff5bc92.mp4',
};

const FRAME_CHROMA_BY_VARIANT: Record<string, 'dark' | 'blue' | 'green' | 'flood_black'> = {
  role_official: 'flood_black',
  role_super_admin: 'flood_black',
  role_admin: 'flood_black',
  role_coinsaller: 'flood_black',
  role_bd_admin: 'flood_black',
  daily_day5_frame: 'flood_black',
};

const FRAME_LABEL_BY_VARIANT: Record<string, string> = {
  role_official: 'Official',
  role_bd_admin: 'BD-ADMIN',
  role_admin: 'ADMIN',
  role_super_admin: 'SUPER ADMIN',
  role_coinsaller: 'coinsaller',
};

const FRAME_LABEL_BOTTOM_BY_VARIANT: Record<string, string> = {
  role_official: '12%',
  role_bd_admin: '13%',
  role_admin: '11%',
  role_super_admin: '12.5%',
  role_coinsaller: '12%',
};

const FRAME_VIDEO_LOOP_END: Record<string, number> = {
  video_ice_blossom: 4.5,
};

interface PooledChromaEntry {
  key: string;
  video: HTMLVideoElement;
  workCanvas: HTMLCanvasElement;
  workCtx: CanvasRenderingContext2D;
  cleanCanvas: HTMLCanvasElement;
  cleanCtx: CanvasRenderingContext2D;
  hasValidFrame: boolean;
  refCount: number;
  lastProcessMs: number;
  rafId: number;
  cleanupTimer: number | null;
  subscribers: Set<() => void>;
}

const pooledChromaMap = new Map<string, PooledChromaEntry>();
let offscreenVideoHost: HTMLDivElement | null = null;

function getOffscreenVideoHost(): HTMLDivElement | null {
  if (typeof document === 'undefined') return null;
  if (!offscreenVideoHost || !document.body.contains(offscreenVideoHost)) {
    offscreenVideoHost = document.createElement('div');
    offscreenVideoHost.setAttribute('aria-hidden', 'true');
    offscreenVideoHost.style.cssText =
      'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0.01;overflow:hidden;pointer-events:none;z-index:-1;';
    document.body.appendChild(offscreenVideoHost);
  }
  return offscreenVideoHost;
}

function acquirePooledChroma(
  videoUrl: string,
  chromaMode: 'dark' | 'blue' | 'green' | 'flood_black',
  videoLoopEnd?: number
): PooledChromaEntry | null {
  if (typeof document === 'undefined') return null;
  const key = `${videoUrl}::${chromaMode}::${videoLoopEnd ?? 'full'}`;
  const existing = pooledChromaMap.get(key);
  if (existing) {
    if (existing.cleanupTimer !== null) {
      window.clearTimeout(existing.cleanupTimer);
      existing.cleanupTimer = null;
    }
    existing.refCount += 1;
    existing.video.play().catch(() => {});
    return existing;
  }

  const DIM = 180;
  const workCanvas = document.createElement('canvas');
  workCanvas.width = DIM;
  workCanvas.height = DIM;
  const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  const cleanCanvas = document.createElement('canvas');
  cleanCanvas.width = DIM;
  cleanCanvas.height = DIM;
  const cleanCtx = cleanCanvas.getContext('2d');
  if (!workCtx || !cleanCtx) return null;

  const video = document.createElement('video');
  video.src = videoUrl;
  video.muted = true;
  video.loop = true;
  video.autoplay = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  video.style.cssText = 'width:2px;height:2px;opacity:0.01;pointer-events:none;';
  const host = getOffscreenVideoHost();
  if (host) {
    host.appendChild(video);
  }

  const entry: PooledChromaEntry = {
    key,
    video,
    workCanvas,
    workCtx,
    cleanCanvas,
    cleanCtx,
    hasValidFrame: false,
    refCount: 1,
    lastProcessMs: 0,
    rafId: 0,
    cleanupTimer: null,
    subscribers: new Set(),
  };

  const tryPlay = () => {
    video.play().catch(() => {});
  };
  video.addEventListener('loadeddata', tryPlay);
  video.addEventListener('canplay', tryPlay);
  video.addEventListener('playing', tryPlay);
  tryPlay();

  const tick = (now: number) => {
    if (entry.refCount <= 0 && entry.cleanupTimer !== null) {
      entry.rafId = 0;
      return;
    }

    if (videoLoopEnd && video.currentTime >= videoLoopEnd) {
      video.currentTime = 0;
    }

    if (
      now - entry.lastProcessMs >= 52 &&
      video.readyState >= 2 &&
      video.videoWidth > 0 &&
      video.videoHeight > 0
    ) {
      entry.lastProcessMs = now;
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const scale = Math.min(DIM / vw, DIM / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      const dx = (DIM - dw) / 2;
      const dy = (DIM - dh) / 2;

      try {
        workCtx.clearRect(0, 0, DIM, DIM);
        workCtx.drawImage(video, dx, dy, dw, dh);
        const frame = workCtx.getImageData(0, 0, DIM, DIM);
        const data = frame.data;

        // Guard against corrupted all-white, all-black, or empty YUV frames on mobile WebViews
        let sampled = 0;
        let nearWhite = 0;
        let nearBlack = 0;
        let nonZeroAlpha = 0;
        for (let p = 0; p < data.length; p += 160) {
          sampled += 1;
          if (data[p + 3] > 20) nonZeroAlpha += 1;
          if (data[p] > 242 && data[p + 1] > 242 && data[p + 2] > 242) nearWhite += 1;
          if (data[p] < 16 && data[p + 1] < 16 && data[p + 2] < 16) nearBlack += 1;
        }
        const looksCorruptedWhite =
          sampled > 0 && (nonZeroAlpha === 0 || nearWhite / sampled > 0.92);
        const looksCorruptedBlack =
          sampled > 0 &&
          chromaMode !== 'dark' &&
          chromaMode !== 'flood_black' &&
          nearBlack / sampled > 0.72;

        if (!looksCorruptedWhite && !looksCorruptedBlack) {
          if (chromaMode === 'flood_black') {
            // 2-seed BFS flood fill removes ONLY outer pure-black backdrop and inner avatar hole,
            // preserving dark plaques, black eagle feathers, and embedded dark text (e.g. coinsaller / BD-ADMIN).
            const total = DIM * DIM;
            const visited = new Uint8Array(total);
            const queue = new Int32Array(total);
            let head = 0;
            let tail = 0;
            const THRESH = 24;

            const isBgBlack = (idx: number) => {
              const p = idx * 4;
              const r = data[p];
              const g = data[p + 1];
              const b = data[p + 2];
              return r <= THRESH && g <= THRESH && b <= THRESH;
            };

            const enqueue = (idx: number) => {
              if (idx < 0 || idx >= total || visited[idx]) return;
              if (!isBgBlack(idx)) return;
              visited[idx] = 1;
              queue[tail++] = idx;
            };

            // Seed all 4 border edges
            for (let x = 0; x < DIM; x++) {
              enqueue(x);
              enqueue((DIM - 1) * DIM + x);
            }
            for (let y = 1; y < DIM - 1; y++) {
              enqueue(y * DIM);
              enqueue(y * DIM + (DIM - 1));
            }
            // Seed center avatar hole (small cross so slight off-center rings are caught)
            const cx = Math.floor(DIM / 2);
            const cy = Math.floor(DIM / 2);
            for (let dy = -6; dy <= 6; dy += 3) {
              for (let dx = -6; dx <= 6; dx += 3) {
                enqueue((cy + dy) * DIM + (cx + dx));
              }
            }

            while (head < tail) {
              const idx = queue[head++];
              const x = idx % DIM;
              const y = (idx - x) / DIM;
              data[idx * 4 + 3] = 0;
              if (x > 0) enqueue(idx - 1);
              if (x < DIM - 1) enqueue(idx + 1);
              if (y > 0) enqueue(idx - DIM);
              if (y < DIM - 1) enqueue(idx + DIM);
            }

            // Soft 1px edge feathering to remove dark halo on anti-aliased rims
            for (let y = 1; y < DIM - 1; y++) {
              for (let x = 1; x < DIM - 1; x++) {
                const idx = y * DIM + x;
                if (visited[idx]) continue;
                if (
                  visited[idx - 1] ||
                  visited[idx + 1] ||
                  visited[idx - DIM] ||
                  visited[idx + DIM]
                ) {
                  const p = idx * 4;
                  const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
                  if (maxC < 56) {
                    const alphaScale = Math.max(0, (maxC - 16) / 40);
                    data[p + 3] = Math.round(data[p + 3] * alphaScale);
                  }
                }
              }
            }
          } else if (chromaMode === 'blue') {
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              const maxRG = r > g ? r : g;
              const diff = b - maxRG;
              if (b > 82 && diff > 16) {
                if (diff >= 46) {
                  data[i + 3] = 0;
                } else {
                  const t = (46 - diff) / 30;
                  data[i + 3] = Math.round(data[i + 3] * t * t);
                  data[i + 2] = Math.min(b, maxRG + 4);
                }
              }
            }
          } else if (chromaMode === 'green') {
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              const maxRB = r > b ? r : b;
              const diff = g - maxRB;
              if (g > 60 && diff > 15) {
                if (diff >= 38) {
                  data[i + 3] = 0;
                } else {
                  const t = (38 - diff) / 23;
                  data[i + 3] = Math.round(data[i + 3] * t * t);
                  data[i + 1] = Math.min(g, maxRB + 4);
                }
              }
            }
          } else {
            for (let i = 0; i < data.length; i += 4) {
              if (data[i] < 40 && data[i + 1] < 40 && data[i + 2] < 40) {
                data[i + 3] = 0;
              }
            }
          }

          cleanCtx.clearRect(0, 0, DIM, DIM);
          cleanCtx.putImageData(frame, 0, 0);
          entry.hasValidFrame = true;
          entry.subscribers.forEach((cb) => cb());
        }
      } catch {
        // Ignore transient canvas frame read errors
      }
    }

    entry.rafId = requestAnimationFrame(tick);
  };

  entry.rafId = requestAnimationFrame(tick);
  pooledChromaMap.set(key, entry);
  return entry;
}

function releasePooledChroma(entry: PooledChromaEntry) {
  entry.refCount = Math.max(0, entry.refCount - 1);
  if (entry.refCount === 0) {
    entry.cleanupTimer = window.setTimeout(() => {
      if (entry.refCount > 0) return;
      if (entry.rafId) cancelAnimationFrame(entry.rafId);
      entry.video.pause();
      entry.video.removeAttribute('src');
      entry.video.load();
      entry.video.remove();
      pooledChromaMap.delete(entry.key);
    }, 2000);
  }
}

export function ChromaKeyFrameCanvas({
  videoUrl,
  videoLoopEnd,
  chromaMode = 'dark',
  canvasSize = 180,
}: {
  videoUrl: string;
  videoLoopEnd?: number;
  chromaMode?: 'dark' | 'blue' | 'green' | 'flood_black';
  canvasSize?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clampedSize = Math.min(180, Math.max(96, canvasSize));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const entry = acquirePooledChroma(videoUrl, chromaMode, videoLoopEnd);
    if (!entry) return;

    const paint = () => {
      if (!entry.hasValidFrame) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(entry.cleanCanvas, 0, 0, canvas.width, canvas.height);
    };

    entry.subscribers.add(paint);
    if (entry.hasValidFrame) {
      paint();
    }

    return () => {
      entry.subscribers.delete(paint);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      releasePooledChroma(entry);
    };
  }, [videoUrl, videoLoopEnd, chromaMode, clampedSize]);

  return (
    <canvas
      ref={canvasRef}
      width={clampedSize}
      height={clampedSize}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 2,
        pointerEvents: 'none',
        background: 'transparent',
      }}
    />
  );
}

/**
 * 3D Sculpted Animated Profile Photo Frame — renders 4K winged/crowned metallic artwork
 * or animated MP4 video frames cleanly around avatars or standalone inside Shop & Backpack cards.
 */
export function SculptedBackpackFrame({
  variant,
  image,
  videoUrl,
  videoLoopEnd,
  chromaMode,
  frameLabel,
  frameLabelBottomPct,
  disableVideoCanvas = false,
  size = 96,
  children,
}: {
  variant: string;
  image?: string;
  videoUrl?: string;
  videoLoopEnd?: number;
  chromaMode?: 'dark' | 'blue' | 'green' | 'flood_black';
  frameLabel?: string;
  frameLabelBottomPct?: string;
  disableVideoCanvas?: boolean;
  size?: number;
  children?: React.ReactNode;
}) {
  const paletteMap: Record<
    string,
    { c1: string; c2: string; c3: string; gem: string; wing: string; wingAlt: string; glow: string }
  > = {
    golden_lion: {
      c1: '#FFF7CC',
      c2: '#FACC15',
      c3: '#1D4ED8',
      gem: '#38BDF8',
      wing: '#FDE047',
      wingAlt: '#1E40AF',
      glow: 'rgba(250, 204, 21, 0.55)',
    },
    amethyst_wing: {
      c1: '#FAE8FF',
      c2: '#E879F9',
      c3: '#7E22CE',
      gem: '#D946EF',
      wing: '#F0ABFC',
      wingAlt: '#6B21A8',
      glow: 'rgba(217, 70, 239, 0.55)',
    },
    archangel_sapphire: {
      c1: '#FFFBEB',
      c2: '#FBBF24',
      c3: '#0284C7',
      gem: '#38BDF8',
      wing: '#F8FAFC',
      wingAlt: '#1E3A8A',
      glow: 'rgba(56, 189, 248, 0.55)',
    },
    sovereign_eagle: {
      c1: '#FEF3C7',
      c2: '#F59E0B',
      c3: '#475569',
      gem: '#EF4444',
      wing: '#E2E8F0',
      wingAlt: '#B45309',
      glow: 'rgba(245, 158, 11, 0.55)',
    },
    ice_phoenix: {
      c1: '#ECFEFF',
      c2: '#67E8F9',
      c3: '#0369A1',
      gem: '#22D3EE',
      wing: '#E0F2FE',
      wingAlt: '#0284C7',
      glow: 'rgba(34, 211, 238, 0.6)',
    },
    crimson_ruby: {
      c1: '#FFE4E6',
      c2: '#F43F5E',
      c3: '#B45309',
      gem: '#E11D48',
      wing: '#FDA4AF',
      wingAlt: '#CA8A04',
      glow: 'rgba(244, 63, 94, 0.55)',
    },
    imperial_crimson: {
      c1: '#FEF3C7',
      c2: '#D97706',
      c3: '#991B1B',
      gem: '#EF4444',
      wing: '#F8FAFC',
      wingAlt: '#DC2626',
      glow: 'rgba(239, 68, 68, 0.6)',
    },
    gold_pink_heart: {
      c1: '#FFFBEB',
      c2: '#FACC15',
      c3: '#92400E',
      gem: '#F472B6',
      wing: '#FDE047',
      wingAlt: '#FB7185',
      glow: 'rgba(250, 204, 21, 0.6)',
    },
    video_ice_blossom: {
      c1: '#F0F9FF',
      c2: '#7DD3FC',
      c3: '#0284C7',
      gem: '#E0F2FE',
      wing: '#BAE6FD',
      wingAlt: '#0369A1',
      glow: 'rgba(125, 211, 252, 0.55)',
    },
    video_royal_crown: {
      c1: '#FEF9C3',
      c2: '#FACC15',
      c3: '#7E22CE',
      gem: '#A855F7',
      wing: '#FDE047',
      wingAlt: '#6B21A8',
      glow: 'rgba(250, 204, 21, 0.6)',
    },
    video_valkyrie_wings: {
      c1: '#FDF4FF',
      c2: '#E879F9',
      c3: '#6B21A8',
      gem: '#F472B6',
      wing: '#F5D0FE',
      wingAlt: '#581C87',
      glow: 'rgba(232, 121, 249, 0.58)',
    },
    video_blazing_ring: {
      c1: '#FEF3C7',
      c2: '#F59E0B',
      c3: '#B91C1C',
      gem: '#EF4444',
      wing: '#FDE047',
      wingAlt: '#991B1B',
      glow: 'rgba(239, 68, 68, 0.62)',
    },
    role_bd_admin: {
      c1: '#FFFBEB',
      c2: '#38BDF8',
      c3: '#B8860B',
      gem: '#0EA5E9',
      wing: '#BAE6FD',
      wingAlt: '#0369A1',
      glow: 'rgba(56, 189, 248, 0.6)',
    },
    role_admin: {
      c1: '#FEF3C7',
      c2: '#FFD700',
      c3: '#991B1B',
      gem: '#EF4444',
      wing: '#FCA5A5',
      wingAlt: '#7F1D1D',
      glow: 'rgba(239, 68, 68, 0.65)',
    },
    role_super_admin: {
      c1: '#FFF6B7',
      c2: '#FFD700',
      c3: '#1D4ED8',
      gem: '#3B82F6',
      wing: '#FDE047',
      wingAlt: '#1E3A8A',
      glow: 'rgba(255, 215, 0, 0.72)',
    },
    role_official: {
      c1: '#FFF6B7',
      c2: '#A855F7',
      c3: '#3B0764',
      gem: '#C084FC',
      wing: '#FDE047',
      wingAlt: '#581C87',
      glow: 'rgba(168, 85, 247, 0.72)',
    },
    role_coinsaller: {
      c1: '#FEF08A',
      c2: '#F59E0B',
      c3: '#7E22CE',
      gem: '#C084FC',
      wing: '#FDE047',
      wingAlt: '#9333EA',
      glow: 'rgba(245, 158, 11, 0.75)',
    },
    daily_day5_frame: {
      c1: '#FFF6B7',
      c2: '#F5C518',
      c3: '#9333EA',
      gem: '#C084FC',
      wing: '#FDE047',
      wingAlt: '#7E22CE',
      glow: 'rgba(192, 132, 252, 0.8)',
    },
  };

  const p = paletteMap[variant] ?? paletteMap.golden_lion;
  const rawImage = image ?? FRAME_IMAGE_BY_VARIANT[variant];
  const resolvedImage = rawImage ? LEGACY_FRAME_IMAGE_REMAP[rawImage] ?? rawImage : undefined;
  const resolvedVideo = videoUrl ?? FRAME_VIDEO_BY_VARIANT[variant];
  const resolvedLoopEnd = videoLoopEnd ?? FRAME_VIDEO_LOOP_END[variant];
  const resolvedChromaMode = chromaMode ?? FRAME_CHROMA_BY_VARIANT[variant] ?? 'dark';
  const resolvedLabel = frameLabel ?? FRAME_LABEL_BY_VARIANT[variant];
  const resolvedLabelBottom =
    frameLabelBottomPct ?? FRAME_LABEL_BOTTOM_BY_VARIANT[variant] ?? '9%';
  const uid = `bpf-${variant}-${size}`;

  const sparkles = [
    { top: '8%', left: '20%', delay: 0 },
    { top: '10%', right: '18%', delay: 0.6 },
    { bottom: '18%', left: '10%', delay: 1.1 },
    { bottom: '18%', right: '10%', delay: 1.6 },
  ];

  if (variant === 'role_official' && !disableVideoCanvas) {
    return (
      <div
        className="official-box"
        style={{
          position: 'relative',
          width: `${size}px`,
          height: `${size}px`,
          background: 'transparent',
          flexShrink: 0,
          userSelect: 'none',
          display: 'inline-block',
          overflow: 'visible',
        }}
      >
        {children && (
          <div
            className="my-photo"
            style={{
              width: '55.45%',
              height: '55.45%',
              borderRadius: '50%',
              overflow: 'hidden',
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -48%)',
              zIndex: 1,
            }}
          >
            {children}
          </div>
        )}
        <img
          src="/assets/frames/role_official_anim.webp"
          alt="Official"
          aria-hidden="true"
          className="frame-video pointer-events-none select-none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            zIndex: 2,
            pointerEvents: 'none',
            background: 'transparent',
          }}
        />
      </div>
    );
  }

  if (resolvedVideo && !disableVideoCanvas) {
    const isEmbeddedNameplate = resolvedChromaMode === 'flood_black';
    const isRoleLabeled = Boolean(resolvedLabel) && !isEmbeddedNameplate;
    const clipInset = isEmbeddedNameplate
      ? Math.max(8, Math.round(size * 0.185))
      : isRoleLabeled
        ? Math.max(7, Math.round(size * 0.14))
        : Math.max(5, Math.round(size * 0.1));
    const canvasDim = Math.min(180, Math.max(96, size * 2));
    const labelFontSize = resolvedLabel
      ? resolvedLabel.length > 8
        ? Math.max(6, Number((size * 0.088).toFixed(1)))
        : Math.max(7, Number((size * 0.1).toFixed(1)))
      : 10;
    const isSuperAdminLabel = resolvedLabel?.toUpperCase().includes('SUPER') ?? false;
    const ringBorderWidth = Math.max(2.5, Math.round(size * 0.04));

    return (
      <div
        className="frame-wrap"
        style={{
          position: 'relative',
          width: `${size}px`,
          height: `${size}px`,
          background: 'transparent',
          flexShrink: 0,
          userSelect: 'none',
          display: 'inline-block',
          overflow: 'visible',
        }}
      >
        {/* Soft aura behind embedded-nameplate role frames (never blocks video art) */}
        {isEmbeddedNameplate && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '12%',
              borderRadius: '50%',
              boxShadow: `0 0 ${Math.max(10, Math.round(size * 0.18))}px ${p.glow}`,
              zIndex: 0,
              pointerEvents: 'none',
            }}
          />
        )}
        {/* Always-visible ornate metallic ring fallback only for legacy chroma frames */}
        {isRoleLabeled && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: `${Math.max(2, clipInset - ringBorderWidth - 2)}px`,
              borderRadius: '50%',
              background: isSuperAdminLabel
                ? 'conic-gradient(from 0deg, #FFD700, #B91C1C, #FDE68A, #991B1B, #FFD700)'
                : `conic-gradient(from 0deg, ${p.c2}, ${p.c3}, ${p.c1}, ${p.c2})`,
              boxShadow: isSuperAdminLabel
                ? '0 0 14px rgba(255,215,0,0.65), 0 0 22px rgba(220,38,38,0.4), inset 0 0 6px rgba(255,255,255,0.45)'
                : `0 0 12px ${p.glow}`,
              zIndex: 0,
            }}
          />
        )}
        {children && (
          <div
            style={{
              position: 'absolute',
              inset: `${clipInset}px`,
              borderRadius: '50%',
              overflow: 'hidden',
              zIndex: 1,
              border: isRoleLabeled ? '1.5px solid rgba(255,233,153,0.9)' : undefined,
            }}
          >
            {children}
          </div>
        )}
        {(() => {
          const rolePngMap: Record<string, string> = {
            role_official: '/assets/frames/role_official.png',
            role_coinsaller: '/assets/frames/role_coinsaller.png',
            role_super_admin: '/assets/frames/role_super_admin.png',
            role_admin: '/assets/frames/role_admin.png',
            role_bd_admin: '/assets/frames/role_bd_admin.png',
            daily_day5_frame: '/assets/frames/daily_day5_frame.png',
          };
          const transparentPngSrc = rolePngMap[variant];
          return (
            <>
              {transparentPngSrc && (
                <img
                  src={transparentPngSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none select-none"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    background: 'transparent',
                    zIndex: 2,
                  }}
                />
              )}
              <ChromaKeyFrameCanvas
                videoUrl={resolvedVideo}
                videoLoopEnd={resolvedLoopEnd}
                chromaMode={resolvedChromaMode}
                canvasSize={canvasDim}
              />
            </>
          );
        })()}
        {resolvedLabel && !isEmbeddedNameplate && (
          <span
            className="frame-name gold pointer-events-none select-none"
            style={{
              position: 'absolute',
              bottom: isRoleLabeled ? '2px' : resolvedLabelBottom,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 4,
              padding: `${Math.max(2, Math.round(size * 0.025))}px ${Math.max(6, Math.round(size * 0.085))}px`,
              borderRadius: '9999px',
              background: isSuperAdminLabel
                ? 'linear-gradient(90deg, #7F1D1D 0%, #B91C1C 50%, #7F1D1D 100%)'
                : 'linear-gradient(90deg, #0F172A 0%, #1E293B 50%, #0F172A 100%)',
              border: '1px solid rgba(253,230,138,0.9)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.65), 0 0 8px rgba(255,215,0,0.35)',
              textAlign: 'center',
              fontWeight: 900,
              fontSize: `${labelFontSize}px`,
              lineHeight: 1.1,
              whiteSpace: 'nowrap',
              color: '#FFE999',
              textShadow: '0 1px 2px rgba(0,0,0,0.95)',
              letterSpacing: '0.06em',
            }}
          >
            {resolvedLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center shrink-0 select-none"
    >
      {/* Pulsing Aura Glow Ring */}
      <motion.div
        animate={{ scale: [0.94, 1.06, 0.94], opacity: [0.45, 0.85, 0.45] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-1 rounded-full"
        style={{
          background: `radial-gradient(circle, transparent 42%, ${p.glow} 72%, transparent 94%)`,
        }}
      />

      {/* Rotating Metallic Light Sweep Halo */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute inset-[12%] rounded-full opacity-55"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, ${p.c1} 36deg, transparent 88deg, ${p.gem} 210deg, transparent 275deg)`,
          WebkitMaskImage:
            'radial-gradient(circle, transparent 58%, black 66%, black 78%, transparent 86%)',
          maskImage:
            'radial-gradient(circle, transparent 58%, black 66%, black 78%, transparent 86%)',
        }}
      />

      {/* Inner Live Avatar Slot */}
      {children && (
        <div
          style={{
            width: Math.round(size * 0.60),
            height: Math.round(size * 0.60),
          }}
          className="relative z-10 rounded-full overflow-hidden bg-transparent shadow-inner"
        >
          {children}
        </div>
      )}

      {/* Breathing 4K Frame Artwork Layer */}
      <motion.div
        animate={{ scale: [1, 1.03, 1], y: [0, -1, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      >
        {resolvedImage ? (
          <img
            src={resolvedImage}
            alt={variant}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain scale-[1.08] drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
          />
        ) : (
          /* High-Detail Multi-Layered 3D Metallic Sculpted Eagle & Gem Frame (#7 Imperial Crimson / #8 24K Gold Pink Diamond) */
          <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]">
            <defs>
              <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFBEB" />
                <stop offset="35%" stopColor={p.c2} />
                <stop offset="70%" stopColor="#FDE047" />
                <stop offset="100%" stopColor={p.c3} />
              </linearGradient>
              <linearGradient id={`${uid}-feather`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="48%" stopColor={p.wing} />
                <stop offset="100%" stopColor={p.wingAlt} />
              </linearGradient>
              <linearGradient id={`${uid}-gem`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="40%" stopColor={p.gem} />
                <stop offset="100%" stopColor={p.c3} />
              </linearGradient>
            </defs>

            {/* Layered Sweeping Outer Feathers (Left & Right) */}
            <path
              d="M32 96 C8 78, 6 42, 22 18 C18 36, 23 50, 32 58 C17 56, 15 74, 30 88 Z"
              fill={`url(#${uid}-feather)`}
              stroke={p.c1}
              strokeWidth="1.2"
            />
            <path
              d="M108 96 C132 78, 134 42, 118 18 C122 36, 117 50, 108 58 C123 56, 125 74, 110 88 Z"
              fill={`url(#${uid}-feather)`}
              stroke={p.c1}
              strokeWidth="1.2"
            />
            <path
              d="M25 84 C12 66, 14 40, 28 28 C23 42, 24 58, 34 68 Z"
              fill={`url(#${uid}-gold)`}
            />
            <path
              d="M115 84 C128 66, 126 40, 112 28 C117 42, 116 58, 106 68 Z"
              fill={`url(#${uid}-gold)`}
            />
            <path
              d="M36 108 C22 104, 14 96, 12 86 C20 92, 29 94, 42 98 Z"
              fill={`url(#${uid}-feather)`}
            />
            <path
              d="M104 108 C118 104, 126 96, 128 86 C120 92, 111 94, 98 98 Z"
              fill={`url(#${uid}-feather)`}
            />

            {/* Beveled Double Metallic Ring */}
            <circle cx="70" cy="70" r="42" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="9" />
            <circle cx="70" cy="70" r="42" fill="none" stroke={p.wingAlt} strokeWidth="4" strokeOpacity="0.7" />
            <circle cx="70" cy="70" r="37.5" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.8" />
            <circle cx="70" cy="70" r="46" fill="none" stroke="#FFFBEB" strokeWidth="1" strokeOpacity="0.65" />

            {/* Top Crown / Star Medallion Crest */}
            <path
              d="M50 31 L56 16 L64 23 L70 11 L76 23 L84 16 L90 31 Z"
              fill={`url(#${uid}-gold)`}
              stroke="#FFFBEB"
              strokeWidth="1.2"
            />
            <polygon
              points="70,17 79,27 70,38 61,27"
              fill={`url(#${uid}-gem)`}
              stroke="#FFFBEB"
              strokeWidth="1.5"
            />

            {/* Bottom Giant Faceted Ruby / Pink Diamond Heart & Gold Wings */}
            <path d="M38 110 C48 122, 92 122, 102 110 L86 104 H54 Z" fill={`url(#${uid}-gold)`} />
            <path
              d="M70 100 C63 92, 52 96, 54 107 C56 116, 70 126, 70 126 C70 126, 84 116, 86 107 C88 96, 77 92, 70 100 Z"
              fill={`url(#${uid}-gem)`}
              stroke="#FFFBEB"
              strokeWidth="1.8"
            />
            <polygon points="70,104 75,110 70,118 65,110" fill="#FFFFFF" fillOpacity="0.4" />
          </svg>
        )}
      </motion.div>

      {/* 4 Twinkling Diamond Sparkles */}
      {sparkles.map((pos, idx) => (
        <motion.div
          key={idx}
          animate={{ scale: [0.3, 1.15, 0.3], opacity: [0.2, 1, 0.2] }}
          transition={{
            duration: 1.9,
            delay: pos.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            top: pos.top,
            left: pos.left,
            right: pos.right,
            bottom: pos.bottom,
          }}
          className="pointer-events-none absolute z-30 w-3 h-3"
        >
          <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow-[0_0_6px_#FFF]">
            <polygon
              points="12,1 14.8,9.2 23,12 14.8,14.8 12,23 9.2,14.8 1,12 9.2,9.2"
              fill="#FFFFFF"
            />
          </svg>
        </motion.div>
      ))}

      {resolvedLabel && (
        <span
          className="frame-name gold pointer-events-none select-none"
          style={{
            position: 'absolute',
            bottom: resolvedLabelBottom,
            left: 0,
            right: 0,
            zIndex: 35,
            textAlign: 'center',
            fontWeight: 900,
            fontSize: `${
              resolvedLabel.length > 8
                ? Math.max(5.5, Number((size * 0.068).toFixed(1)))
                : Math.max(6.5, Number((size * 0.082).toFixed(1)))
            }px`,
            lineHeight: 1,
            whiteSpace: 'nowrap',
            background: 'linear-gradient(180deg, #fff6b7 0%, #ffd700 55%, #b8860b 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter: 'drop-shadow(0 0 6px rgba(255,215,0,0.85)) drop-shadow(0 1px 2px rgba(0,0,0,0.95))',
            letterSpacing: '0.07em',
          }}
        >
          {resolvedLabel}
        </span>
      )}
    </div>
  );
}

/**
 * 3D Faceted Jewelry Ring Visual
 */
function RingVisual({ item, size }: { item: BackpackItem; size: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center"
    >
      <div
        className="absolute inset-2 rounded-full blur-md opacity-60"
        style={{ background: `radial-gradient(circle, ${item.accentFrom}, transparent 70%)` }}
      />
      <svg viewBox="0 0 110 110" className="relative z-10 w-full h-full">
        <defs>
          <linearGradient id={`rng-band-${item.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <linearGradient id={`rng-gem-${item.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor={item.accentFrom} />
            <stop offset="100%" stopColor={item.accentTo} />
          </linearGradient>
        </defs>
        {/* Angel wings behind ring */}
        <path
          d="M15 56 C18 32, 32 28, 42 46 C30 48, 25 56, 28 66 Z"
          fill={item.accentFrom}
          opacity="0.85"
        />
        <path
          d="M95 56 C92 32, 78 28, 68 46 C80 48, 85 56, 82 66 Z"
          fill={item.accentFrom}
          opacity="0.85"
        />
        {/* Platinum Ring Band */}
        <ellipse
          cx="55"
          cy="72"
          rx="27"
          ry="18"
          fill="none"
          stroke={`url(#rng-band-${item.id})`}
          strokeWidth="7.5"
        />
        <ellipse
          cx="55"
          cy="70"
          rx="25"
          ry="16"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeOpacity="0.8"
        />
        {/* Crown / Jewel Setting */}
        <polygon
          points="55,14 74,36 55,54 36,36"
          fill={`url(#rng-gem-${item.id})`}
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        <polygon points="55,18 65,36 55,48 45,36" fill="#FFFFFF" fillOpacity="0.35" />
        <circle cx="34" cy="24" r="2.2" fill="#FFF" />
        <circle cx="78" cy="24" r="2.2" fill="#FFF" />
        <circle cx="55" cy="28" r="2.5" fill="#FFF" />
      </svg>
    </div>
  );
}

/**
 * 3D Ornate Profile Card Background Visual (Matches Screenshot 11-05-48)
 */
function CardBackgroundVisual({ item }: { item: BackpackItem }) {
  const isSvipRoomCard = item.id === 'svip-pack-bg';
  const isVipCard = item.id === 'vip-pack-bg' || item.image?.startsWith('/assets/vip/card_');

  if (isVipCard && item.image) {
    return (
      <div
        className="relative w-full h-24 sm:h-28 rounded-xl overflow-hidden flex items-center justify-center p-1"
        style={{
          background: 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.06), rgba(0,0,0,0.5))',
        }}
      >
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain drop-shadow"
        />
      </div>
    );
  }

  if (isSvipRoomCard) {
    return (
      <div
        className="relative w-full h-24 sm:h-28 rounded-xl overflow-hidden border shadow-lg"
        style={{
          borderColor: item.accentFrom,
          background: `linear-gradient(180deg, ${item.accentFrom}F0 0%, #FFF7EA 52%, #FFFFFF 100%)`,
          boxShadow: `0 0 16px ${item.glowColor}`,
        }}
      >
        {item.image && (
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain object-top scale-105"
          />
        )}
        <div className="animate-shimmer pointer-events-none absolute inset-0" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-24 sm:h-28 rounded-xl overflow-hidden border border-white/25 shadow-lg">
      {item.image ? (
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className="w-full h-full"
          style={{
            background: `linear-gradient(135deg, ${item.accentFrom}, ${item.accentTo})`,
          }}
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(0,0,0,0.08) 0%, ${item.accentTo}CC 100%)`,
        }}
      />
      {/* Top Ornate Winged Arch */}
      <svg
        viewBox="0 0 180 42"
        className="pointer-events-none absolute top-0 inset-x-0 w-full h-7"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={`bg-arch-${item.id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={item.accentTo} />
            <stop offset="50%" stopColor="#FFF3B0" />
            <stop offset="100%" stopColor={item.accentTo} />
          </linearGradient>
        </defs>
        <path
          d="M0 0 H180 V12 L135 20 L90 7 L45 20 L0 12 Z"
          fill={`url(#bg-arch-${item.id})`}
        />
        <polygon points="78,4 90,22 102,4" fill="#FFF" fillOpacity="0.9" />
        <circle cx="90" cy="11" r="4.5" fill={item.accentFrom} stroke="#FFF" strokeWidth="1.2" />
      </svg>
      <div className="animate-shimmer pointer-events-none absolute inset-0" />
    </div>
  );
}

/**
 * Horizontal Sliding Entrance Show Banner (Matches IMG-20261207-WA0022)
 */
export function EntranceShowRibbon({
  item,
  avatarUrl = DEFAULT_AVATAR,
  userName,
  compact = false,
}: {
  item: BackpackItem;
  avatarUrl?: string;
  userName?: string;
  compact?: boolean;
}) {
  const isVipEntranceAsset = Boolean(item.image?.startsWith('/assets/vip/entrance_'));
  if (isVipEntranceAsset && item.image) {
    return (
      <div className="relative w-full flex items-center justify-center overflow-hidden rounded-xl bg-black/90 px-1 py-1">
        <img
          src={item.image}
          alt={userName ?? item.name}
          referrerPolicy="no-referrer"
          className={`w-full object-contain ${compact ? 'h-12' : 'h-20'}`}
          style={{ mixBlendMode: 'screen' }}
        />
        {userName && (
          <div className="pointer-events-none absolute inset-y-0 left-[30%] right-[14%] flex items-center gap-1.5 min-w-0">
            <img
              src={avatarUrl}
              alt={userName}
              referrerPolicy="no-referrer"
              className={`${compact ? 'w-5 h-5' : 'w-8 h-8'} rounded-full object-cover border border-white/75 shrink-0`}
            />
            <span
              className={`${compact ? 'text-[10px]' : 'text-xs'} font-black truncate drop-shadow`}
              style={{ color: item.accentFrom || '#FFFFFF' }}
            >
              {userName}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-full border border-white/40 flex items-center gap-2 ${
        compact ? 'px-1.5 py-1' : 'px-2.5 py-1.5'
      }`}
      style={{
        background: `linear-gradient(90deg, ${item.accentFrom}F0 0%, ${item.accentTo}D8 65%, transparent 100%)`,
        boxShadow: `0 0 18px ${item.glowColor}`,
      }}
    >
      <div
        className={`rounded-full border-2 border-[#FFF3B0] overflow-hidden shrink-0 shadow ${
          compact ? 'w-7 h-7' : 'w-10 h-10'
        }`}
      >
        <img
          src={avatarUrl}
          alt={userName ?? item.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="min-w-0 flex-1">
        {userName ? (
          <p className="text-[11px] font-black text-white truncate drop-shadow">
            {userName} · {item.name}
          </p>
        ) : (
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 flex-1 rounded-full bg-white/40" />
            <span className="text-[10px] font-black text-[#FFF3B0]">»»»</span>
          </div>
        )}
      </div>

      {/* Sparkling Trail Dots */}
      <span className="text-[11px] text-[#FFF3B0] pr-1 shrink-0">✦</span>
      <div className="animate-shimmer pointer-events-none absolute inset-0" />
    </div>
  );
}

/**
 * Ornate Winged 3D Event Title Banner
 */
export function EventTitleCrest({
  item,
  compact = false,
}: {
  item: BackpackItem;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full border-2 border-[#FFF3B0] font-black text-white shadow-lg overflow-hidden ${
        compact ? 'px-2.5 py-0.5 text-[10px] gap-1' : 'px-4 py-1.5 text-xs gap-1.5'
      }`}
      style={{
        background: `linear-gradient(90deg, ${item.accentTo}, ${item.accentFrom}, ${item.accentTo})`,
        boxShadow: `0 0 18px ${item.glowColor}`,
      }}
    >
      {item.image ? (
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} object-contain shrink-0 drop-shadow`}
        />
      ) : (
        <svg viewBox="0 0 24 24" className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'}>
          <polygon points="3,17 6,7 12,13 18,7 21,17" fill="#FFFBEB" />
        </svg>
      )}
      <span className="tracking-wide drop-shadow whitespace-nowrap">{item.name}</span>
      <div className="animate-shimmer pointer-events-none absolute inset-0" />
    </div>
  );
}

/**
 * Glowing Chat Bubble Preview & Live Chat Wrapper (Matches Screenshot 11-05-57)
 */
export function BackpackChatBubbleBox({
  item,
  children,
  previewMode = false,
}: {
  item: BackpackItem;
  children?: React.ReactNode;
  previewMode?: boolean;
}) {
  return (
    <div
      className={`relative rounded-2xl border-2 overflow-hidden transition-all ${
        previewMode ? 'w-full h-16 flex items-center justify-center px-3' : 'px-3.5 py-2'
      }`}
      style={{
        background: `linear-gradient(135deg, ${item.accentFrom}D9, ${item.accentTo}EE)`,
        borderColor: item.accentFrom,
        boxShadow: `0 0 18px ${item.glowColor}, inset 0 1px 0 rgba(255,255,255,0.45)`,
        color: item.textColor ?? '#FFFFFF',
      }}
    >
      {/* Top & Corner Decorative 3D Ornaments */}
      <svg
        viewBox="0 0 160 64"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
        preserveAspectRatio="none"
      >
        <path
          d="M12 6 Q24 2 36 6"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="144" cy="14" r="5" fill="#FFF3B0" opacity="0.85" />
        <circle cx="132" cy="10" r="2.5" fill="#FFFFFF" opacity="0.9" />
        <path
          d="M132 48 L142 54 L152 44"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>

      <div className="relative z-10 w-full">
        {previewMode ? (
          <div className="text-center">
            <p className="text-[11px] font-extrabold text-white drop-shadow truncate">
              {item.name}
            </p>
            <p className="text-[9px] text-white/85 truncate">SMIXE VIP Chat</p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

/**
 * Unified Item Card Visual Renderer across all 7 Categories
 */
export function BackpackItemVisual({
  item,
  avatarUrl = DEFAULT_AVATAR,
  compact = false,
}: {
  item: BackpackItem;
  avatarUrl?: string;
  compact?: boolean;
}) {
  if (item.category === 'car') {
    return (
      <div className="relative w-full h-24 sm:h-28 rounded-xl overflow-hidden bg-[#113322] border border-white/15">
        {item.videoUrl ? (
          <video
            src={item.videoUrl}
            poster={item.image}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover pointer-events-none"
          />
        ) : (
          item.image && (
            <img
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 90%, ${item.glowColor}, transparent 68%)`,
          }}
        />
        <div className="animate-shimmer pointer-events-none absolute inset-0" />
      </div>
    );
  }

  if (item.category === 'frame') {
    if (item.visualVariant === 'role_official') {
      return (
        <div className="relative w-full h-28 sm:h-32 rounded-xl bg-[#0D3822]/90 flex items-center justify-center overflow-hidden">
          <div className="official-box relative w-[108px] h-[108px] sm:w-[120px] sm:h-[120px]">
            <img
              src={avatarUrl}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="my-photo rounded-full object-cover"
              style={{
                width: '55.45%',
                height: '55.45%',
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -48%)',
                zIndex: 1,
              }}
            />
            <img
              src="/assets/frames/role_official_anim.webp"
              alt={item.name}
              referrerPolicy="no-referrer"
              className="frame-video pointer-events-none select-none"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                zIndex: 2,
              }}
            />
          </div>
        </div>
      );
    }
    if (item.videoUrl && item.chromaMode === 'flood_black') {
      const rolePngMap: Record<string, string> = {
        role_official: '/assets/frames/role_official.png',
        role_coinsaller: '/assets/frames/role_coinsaller.png',
        role_super_admin: '/assets/frames/role_super_admin.png',
        role_admin: '/assets/frames/role_admin.png',
        role_bd_admin: '/assets/frames/role_bd_admin.png',
        daily_day5_frame: '/assets/frames/daily_day5_frame.png',
      };
      const pngSrc = rolePngMap[item.visualVariant];
      return (
        <div className="relative w-full h-28 sm:h-32 rounded-xl bg-[#0D3822]/90 flex items-center justify-center overflow-hidden">
          <div className="relative w-[108px] h-[108px] sm:w-[120px] sm:h-[120px] flex items-center justify-center">
            <img
              src={avatarUrl}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="absolute w-[62%] h-[62%] rounded-full object-cover z-0"
            />
            {pngSrc && (
              <img
                src={pngSrc}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="relative w-full h-full object-contain pointer-events-none z-10"
              />
            )}
          </div>
        </div>
      );
    }
    if (item.videoUrl && (!item.chromaMode || item.chromaMode === 'dark')) {
      return (
        <div className="w-full h-28 sm:h-32 rounded-xl bg-black flex items-center justify-center overflow-hidden">
          <video
            src={item.videoUrl}
            autoPlay
            loop
            muted
            playsInline
            onTimeUpdate={
              item.videoLoopEnd
                ? (e) => {
                    if (e.currentTarget.currentTime >= item.videoLoopEnd!) {
                      e.currentTarget.currentTime = 0;
                    }
                  }
                : undefined
            }
            className="w-[104px] h-[104px] sm:w-[120px] sm:h-[120px] object-contain pointer-events-none"
          />
        </div>
      );
    }
    return (
      <div className="w-full h-28 sm:h-32 flex items-center justify-center">
        <SculptedBackpackFrame
          variant={item.visualVariant}
          image={item.image}
          videoUrl={item.videoUrl}
          videoLoopEnd={item.videoLoopEnd}
          chromaMode={item.chromaMode}
          frameLabel={item.frameLabel}
          frameLabelBottomPct={item.frameLabelBottomPct}
          size={compact ? 88 : 112}
        >
          {item.frameLabel && (
            <img
              src={avatarUrl}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
        </SculptedBackpackFrame>
      </div>
    );
  }

  if (item.category === 'ring') {
    return (
      <div className="w-full h-24 sm:h-28 flex items-center justify-center">
        <RingVisual item={item} size={compact ? 76 : 92} />
      </div>
    );
  }

  if (item.category === 'background') {
    return <CardBackgroundVisual item={item} />;
  }

  if (item.category === 'entrance') {
    if (item.videoUrl) {
      return (
        <div className="relative w-full h-24 sm:h-28 rounded-xl overflow-hidden bg-black border border-[#FFD700]/40 flex items-center justify-center">
          <video
            src={item.videoUrl}
            poster={item.image}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="w-full h-full object-cover pointer-events-none"
          />
          <span className="absolute bottom-1 inset-x-1 text-center text-[9px] font-black tracking-wider text-[#FFE999] bg-black/60 rounded px-1 py-0.5 truncate">
            {item.name.replace(' Entrance', '')}
          </span>
        </div>
      );
    }
    if (item.image?.startsWith('/assets/vip/entrance_')) {
      return (
        <div className="relative w-full h-24 sm:h-28 rounded-xl overflow-hidden bg-black flex items-center justify-center px-1">
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
      );
    }
    return (
      <div className="w-full h-24 sm:h-28 flex items-center justify-center px-1">
        <EntranceShowRibbon item={item} avatarUrl={avatarUrl} compact />
      </div>
    );
  }

  if (item.category === 'title') {
    return (
      <div className="w-full h-24 sm:h-28 flex items-center justify-center px-1">
        <EventTitleCrest item={item} compact />
      </div>
    );
  }

  // Bubble
  return (
    <div className="w-full h-24 sm:h-28 flex items-center justify-center px-1">
      <BackpackChatBubbleBox item={item} previewMode />
    </div>
  );
}

/**
 * Clean White 3D Open Jewelry Box Illustration for the exact Ring Empty State
 */
export function EmptyRingBoxIllustration({ size = 112 }: { size?: number }) {
  return (
    <motion.div
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      style={{ width: size, height: size }}
      className="mx-auto flex items-center justify-center"
    >
      <svg viewBox="0 0 128 128" className="w-full h-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]">
        <defs>
          <linearGradient id="rb-lid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="rb-base" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id="rb-velvet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>
        {/* Top Open Box Lid */}
        <path
          d="M28 54 L42 22 C44 18, 84 18, 86 22 L100 54 Z"
          fill="url(#rb-lid)"
          stroke="#CBD5E1"
          strokeWidth="2"
        />
        <path
          d="M36 52 L46 26 H82 L92 52 Z"
          fill="#F1F5F9"
          stroke="#E2E8F0"
          strokeWidth="1.5"
        />
        {/* Inner Velvet Slot (Empty Ring Cushion) */}
        <polygon points="24,60 104,60 94,76 34,76" fill="url(#rb-velvet)" />
        <ellipse cx="64" cy="67" rx="14" ry="4" fill="#0F172A" opacity="0.65" />
        {/* Lower White Box */}
        <path
          d="M22 60 L106 60 L100 100 C99 104, 29 104, 28 100 Z"
          fill="url(#rb-base)"
          stroke="#E2E8F0"
          strokeWidth="1.8"
        />
        {/* Gold Clasp */}
        <rect x="57" y="57" width="14" height="7" rx="2.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
        <circle cx="64" cy="60.5" r="1.5" fill="#64748B" />
      </svg>
    </motion.div>
  );
}
