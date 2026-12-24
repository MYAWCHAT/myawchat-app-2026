import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { getVipFramePalette } from './VipOrnateFrame';
import { getVipTierConfig } from './VipCenterView';
import { getSvipTierConfig, getSvipRoomCardTheme } from './SvipClubView';

const WINGS_SILVER_4K = '/src/assets/images/vip_wings_silver_4k_1796671542509.jpg';
const WINGS_GOLD_4K = '/src/assets/images/vip_wings_gold_4k_1796671543222.jpg';
const VB_EMBLEM_4K = '/src/assets/images/vip_vb_emblem_4k_1796671543743.jpg';

const transparentPngCache = new Map<string, string>();

/**
 * Converts pitch-black (#000000) background of same-origin 4K metallic assets into true alpha
 * transparency so animated rotating/fluttering wings never show black bounding boxes.
 */
function useTransparentBlackKey(src: string): string | null {
  const [resolved, setResolved] = useState<string | null>(() => transparentPngCache.get(src) ?? null);

  useEffect(() => {
    const cached = transparentPngCache.get(src);
    if (cached) {
      setResolved(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 680;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || maxDim, img.naturalHeight || maxDim));
        const w = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
        const h = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
          if (maxC <= 12) {
            data[i + 3] = 0;
          } else if (maxC < 44) {
            const alpha = Math.round(((maxC - 12) / 32) * 255);
            data[i + 3] = alpha;
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        transparentPngCache.set(src, dataUrl);
        if (!cancelled) {
          setResolved(dataUrl);
        }
      } catch {
        // Fallback: keep null if canvas access fails
      }
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  return resolved;
}

interface VipWingedAccountPanelProps {
  tierLevel: number;
  svipLevel?: number;
  useSvipRoomCard?: boolean;
  avatarNode: React.ReactNode;
  onAvatarClick?: () => void;
  children: React.ReactNode;
}

interface TierPanelVisualTheme {
  bgGradient: string;
  borderGradient: string;
  glossHighlight: string;
  borderGlow: string;
  wingSrc: string;
  wingFilter: string;
}

function getTierPanelTheme(level: number): TierPanelVisualTheme {
  const tier = getVipTierConfig(level);
  const p = getVipFramePalette(level);

  switch (Math.min(7, Math.max(1, level))) {
    case 1: // Wolf — #00C853
      return {
        bgGradient: 'linear-gradient(180deg, #00A846 0%, #00C853 24%, #064E23 72%, #031F0E 100%)',
        borderGradient: 'linear-gradient(180deg, #E8F5E9 0%, #00E676 35%, #00C853 75%, #FDE047 100%)',
        glossHighlight: 'rgba(185, 246, 202, 0.36)',
        borderGlow: 'rgba(0, 200, 83, 0.78)',
        wingSrc: WINGS_GOLD_4K,
        wingFilter: 'hue-rotate(85deg) saturate(1.2) brightness(1.1)',
      };
    case 2: // Eagle — #2196F3
      return {
        bgGradient: 'linear-gradient(180deg, #1976D2 0%, #2196F3 26%, #0D47A1 74%, #061A3A 100%)',
        borderGradient: 'linear-gradient(180deg, #E3F2FD 0%, #64B5F6 35%, #2196F3 75%, #BBDEFB 100%)',
        glossHighlight: 'rgba(187, 222, 251, 0.40)',
        borderGlow: 'rgba(33, 150, 243, 0.80)',
        wingSrc: WINGS_SILVER_4K,
        wingFilter: 'hue-rotate(8deg) saturate(1.2) brightness(1.14)',
      };
    case 3: // Tiger — #9C27B0
      return {
        bgGradient: 'linear-gradient(180deg, #7B1FA2 0%, #9C27B0 28%, #4A148C 74%, #1A0633 100%)',
        borderGradient: 'linear-gradient(180deg, #F3E5F5 0%, #CE93D8 35%, #9C27B0 75%, #FDE047 100%)',
        glossHighlight: 'rgba(225, 190, 231, 0.38)',
        borderGlow: 'rgba(156, 39, 176, 0.80)',
        wingSrc: WINGS_SILVER_4K,
        wingFilter: 'hue-rotate(68deg) saturate(1.32) brightness(1.12)',
      };
    case 4: // Fire Tiger — #E91E63
      return {
        bgGradient: 'linear-gradient(180deg, #C2185B 0%, #E91E63 26%, #6A0B33 74%, #240412 100%)',
        borderGradient: 'linear-gradient(180deg, #FCE4EC 0%, #F48FB1 35%, #E91E63 75%, #FFD700 100%)',
        glossHighlight: 'rgba(248, 187, 208, 0.38)',
        borderGlow: 'rgba(233, 30, 99, 0.82)',
        wingSrc: WINGS_SILVER_4K,
        wingFilter: 'hue-rotate(122deg) saturate(1.32) brightness(1.12)',
      };
    case 5: // Lion — #00BCD4
      return {
        bgGradient: 'linear-gradient(180deg, #0097A7 0%, #00BCD4 26%, #004D56 74%, #021E22 100%)',
        borderGradient: 'linear-gradient(180deg, #E0F7FA 0%, #4DD0E1 35%, #00BCD4 75%, #FDE047 100%)',
        glossHighlight: 'rgba(178, 235, 242, 0.38)',
        borderGlow: 'rgba(0, 188, 212, 0.82)',
        wingSrc: WINGS_SILVER_4K,
        wingFilter: 'hue-rotate(-22deg) saturate(1.25) brightness(1.12)',
      };
    case 6: // Dragon — #FF80AB
      return {
        bgGradient: 'linear-gradient(180deg, #EC407A 0%, #FF80AB 26%, #7D1B44 74%, #2B0818 100%)',
        borderGradient: 'linear-gradient(180deg, #FFF0F5 0%, #FF80AB 35%, #F06292 75%, #FFE4EC 100%)',
        glossHighlight: 'rgba(255, 209, 225, 0.42)',
        borderGlow: 'rgba(255, 128, 171, 0.84)',
        wingSrc: WINGS_SILVER_4K,
        wingFilter: 'hue-rotate(112deg) saturate(1.18) brightness(1.16)',
      };
    case 7: // Awesome Dragon — #000000 & #FFD700
      return {
        bgGradient: 'linear-gradient(180deg, #2A2108 0%, #171306 28%, #0A0A0A 72%, #000000 100%)',
        borderGradient: 'linear-gradient(180deg, #FFF9C4 0%, #FFD700 35%, #B8860B 72%, #FFE97D 100%)',
        glossHighlight: 'rgba(255, 215, 0, 0.34)',
        borderGlow: 'rgba(255, 215, 0, 0.88)',
        wingSrc: WINGS_GOLD_4K,
        wingFilter: 'brightness(1.16) contrast(1.12) saturate(1.22)',
      };
    default:
      return {
        bgGradient: `linear-gradient(180deg, ${tier.curtainMid} 0%, ${p.primary}66 36%, ${tier.curtainDark} 100%)`,
        borderGradient: `linear-gradient(180deg, ${p.metalHighlight}, ${p.metalRim}, ${p.primary})`,
        glossHighlight: 'rgba(255,255,255,0.28)',
        borderGlow: p.glow,
        wingSrc: WINGS_SILVER_4K,
        wingFilter: 'brightness(1.08)',
      };
  }
}

/**
 * Clean, Real-4K Winged Account Panel
 * - Supports both VIP1–VIP7 winged metallic panels AND SVIP1–SVIP9 Room Info Card panels
 * - Left & right 4K feathered metallic wings flutter beside the top avatar
 * - In SVIP Room Info Card mode: displays the dual-guardian arch crest & glowing tier top
 *   transitioning smoothly into a luminous silk-pearl card body
 */
export function VipWingedAccountPanel({
  tierLevel,
  svipLevel = 0,
  useSvipRoomCard = false,
  avatarNode,
  onAvatarClick,
  children,
}: VipWingedAccountPanelProps) {
  const isSvipMode = Boolean(useSvipRoomCard && svipLevel >= 1);
  const svipCfg = getSvipTierConfig(svipLevel || 1);
  const svipTheme = getSvipRoomCardTheme(svipLevel || 1);

  const effectiveTier = tierLevel >= 1 ? Math.min(7, tierLevel) : 1;
  const isVip = tierLevel >= 1;
  const p = getVipFramePalette(effectiveTier);
  const tier = getVipTierConfig(effectiveTier);
  const theme = getTierPanelTheme(effectiveTier);

  const activeWingSrc = isSvipMode
    ? svipTheme.wingUseGold
      ? WINGS_GOLD_4K
      : WINGS_SILVER_4K
    : theme.wingSrc;
  const activeWingFilter = isSvipMode ? svipTheme.wingFilter : theme.wingFilter;

  const transparentWings = useTransparentBlackKey(activeWingSrc);
  const transparentVbEmblem = useTransparentBlackKey(VB_EMBLEM_4K);

  if (isSvipMode) {
    return (
      <div className="relative w-full max-w-md pt-14 pb-2 select-none pointer-events-none">
        {/* ==================== TRUE-ALPHA 4K FLUTTERING GUARDIAN WINGS ==================== */}
        {transparentWings && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[110%] h-40 z-30 overflow-visible"
          >
            {/* Left Wing */}
            <motion.div
              animate={{
                rotate: [0, -7.5, 2.5, -4.5, 0],
                scaleY: [1, 0.88, 1.04, 0.93, 1],
                y: [0, -2.5, 1.5, -1, 0],
              }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                transformOrigin: '48% 58%',
                clipPath: 'inset(0 50% 0 0)',
              }}
              className="absolute inset-0"
            >
              <img
                src={transparentWings}
                alt="Left SVIP Wing"
                className="w-full h-full object-contain"
                style={{ filter: activeWingFilter }}
              />
            </motion.div>

            {/* Right Wing */}
            <motion.div
              animate={{
                rotate: [0, 7.5, -2.5, 4.5, 0],
                scaleY: [1, 0.88, 1.04, 0.93, 1],
                y: [0, -2.5, 1.5, -1, 0],
              }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                transformOrigin: '52% 58%',
                clipPath: 'inset(0 0 0 50%)',
              }}
              className="absolute inset-0"
            >
              <img
                src={transparentWings}
                alt="Right SVIP Wing"
                className="w-full h-full object-contain"
                style={{ filter: activeWingFilter }}
              />
            </motion.div>
          </div>
        )}

        {/* ==================== SVIP DUAL-GUARDIAN CROWNED ARCH OVERLAY ==================== */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 w-[98%] h-44 z-30 overflow-hidden"
        >
          <img
            src={svipCfg.roomCardImage}
            alt={`${svipCfg.code} Room Info Card Arch`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top brightness-110 contrast-105"
            style={{
              // Mask out center placeholder penguin & cleanly feather bottom edge into panel gradient
              WebkitMaskImage:
                'radial-gradient(circle at 50% 34%, transparent 0%, transparent 14%, black 19%), linear-gradient(180deg, black 0%, black 48%, transparent 88%)',
              maskImage:
                'radial-gradient(circle at 50% 34%, transparent 0%, transparent 14%, black 19%), linear-gradient(180deg, black 0%, black 48%, transparent 88%)',
              WebkitMaskComposite: 'source-in',
              maskComposite: 'intersect',
              filter: `drop-shadow(0 0 12px ${svipCfg.accentGlow})`,
            }}
          />
        </div>

        {/* ==================== TOP FLOATING USER AVATAR ==================== */}
        <div className="relative z-40 mx-auto -mb-12 flex items-center justify-center pointer-events-none">
          <div
            className={`pointer-events-auto ${onAvatarClick ? 'cursor-pointer' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onAvatarClick?.();
            }}
          >
            {avatarNode}
          </div>
        </div>

        {/* ==================== GLOSSY SVIP ROOM INFO CARD BODY ==================== */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative rounded-[26px] p-[2.5px] pointer-events-auto"
          style={{
            background: svipTheme.borderGradient,
            boxShadow: `0 0 32px ${svipCfg.accentGlow}, 0 22px 55px rgba(0,0,0,0.85)`,
          }}
        >
          <div
            className="relative rounded-[24px] overflow-hidden pt-14 px-4 pb-5 text-slate-900"
            style={{
              background: svipTheme.bodyGradient,
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.75)',
            }}
          >
            {/* Specular Glass Highlight at Top Arch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-44"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.12) 48%, transparent 100%)',
              }}
            />

            {/* Subtle Filigree Watermark Crest inside Luminous Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-14 flex items-center justify-center overflow-hidden opacity-[0.06]"
            >
              <img
                src={svipCfg.badgeImage}
                alt=""
                className="w-64 h-64 object-contain grayscale contrast-125"
              />
            </div>

            {/* Animated Gloss Sweep */}
            <span className="animate-shimmer pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />

            {/* Panel Content */}
            <div className="relative z-10 space-y-3">{children}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-md pt-12 pb-2 select-none pointer-events-none">
      {/* ==================== TRUE-ALPHA 4K FLUTTERING BIRD WINGS BESIDE AVATAR ==================== */}
      {!isVip || effectiveTier !== 7 ? (
        transparentWings && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[108%] h-36 z-30 overflow-visible"
          >
            {/* Left Wing */}
            <motion.div
              animate={{
                rotate: [0, -7.5, 2.5, -4.5, 0],
                scaleY: [1, 0.88, 1.04, 0.93, 1],
                y: [0, -2.5, 1.5, -1, 0],
              }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                transformOrigin: '48% 58%',
                clipPath: 'inset(0 50% 0 0)',
              }}
              className="absolute inset-0"
            >
              <img
                src={transparentWings}
                alt="Left VIP Wing"
                className="w-full h-full object-contain"
                style={{ filter: activeWingFilter }}
              />
            </motion.div>

            {/* Right Wing */}
            <motion.div
              animate={{
                rotate: [0, 7.5, -2.5, 4.5, 0],
                scaleY: [1, 0.88, 1.04, 0.93, 1],
                y: [0, -2.5, 1.5, -1, 0],
              }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                transformOrigin: '52% 58%',
                clipPath: 'inset(0 0 0 50%)',
              }}
              className="absolute inset-0"
            >
              <img
                src={transparentWings}
                alt="Right VIP Wing"
                className="w-full h-full object-contain"
                style={{ filter: activeWingFilter }}
              />
            </motion.div>
          </div>
        )
      ) : null}

      {/* ==================== TOP FLOATING USER AVATAR ==================== */}
      <div
        className={`relative z-40 mx-auto flex items-center justify-center pointer-events-none ${
          isVip && effectiveTier === 7 ? '-mb-[58px] translate-y-[12px]' : '-mb-12'
        }`}
      >
        <div
          className={`pointer-events-auto ${onAvatarClick ? 'cursor-pointer' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onAvatarClick?.();
          }}
        >
          {avatarNode}
        </div>
      </div>

      {/* ==================== SLEEK GLOSSY VIP PANEL WITH REAL PLAQUE ARTWORK ==================== */}
      {isVip && effectiveTier === 7 ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full pointer-events-auto"
        >
          {/* Exact VIP7 plaque image (/assets/vip/card_7.png) */}
          <img
            src={tier.profileCardBackground}
            alt="VIP7 Royal Plaque"
            referrerPolicy="no-referrer"
            aria-hidden="true"
            className="pointer-events-none select-none absolute -top-[88px] inset-x-0 w-full h-[calc(100%+92px)] object-fill z-0 drop-shadow-[0_18px_42px_rgba(0,0,0,0.85)]"
          />
          <div className="relative z-10 pt-16 px-10 pb-8 text-white space-y-2.5">
            {children}
          </div>
        </div>
      ) : (
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative rounded-[26px] p-[2.5px] shadow-[0_22px_55px_rgba(0,0,0,0.88)] pointer-events-auto"
          style={{
            background: isVip
              ? theme.borderGradient
              : 'linear-gradient(180deg, #E2E8F0 0%, #64748B 100%)',
            boxShadow: `0 0 28px ${theme.borderGlow}, 0 22px 55px rgba(0,0,0,0.88)`,
          }}
        >
          <div
            className="relative rounded-[24px] overflow-hidden pt-14 px-4 pb-5 text-white"
            style={{
              background: isVip
                ? theme.bgGradient
                : 'linear-gradient(180deg, #334155 0%, #1E293B 45%, #0F172A 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45)',
            }}
          >
            {/* Exact VIP plaque artwork backdrop when active */}
            {isVip && tier.profileCardBackground && (
              <img
                src={tier.profileCardBackground}
                alt={`${tier.code} Plaque`}
                referrerPolicy="no-referrer"
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-55"
              />
            )}

            {/* Specular Top Glass Gloss Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-52"
              style={{
                background: `radial-gradient(ellipse at 50% 0%, ${theme.glossHighlight} 0%, rgba(255,255,255,0.08) 48%, transparent 100%)`,
              }}
            />

            {/* True-Alpha 3D V-B Logo Watermark Backdrop */}
            {transparentVbEmblem && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
              >
                <img
                  src={transparentVbEmblem}
                  alt="V-B Logo"
                  className="w-72 h-72 object-contain opacity-[0.22] scale-110"
                  style={{ filter: activeWingFilter }}
                />
              </div>
            )}

            {/* Animated Gloss Sweep */}
            <span className="animate-shimmer pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent" />

            {/* Panel Content */}
            <div className="relative z-10 space-y-3">{children}</div>
          </div>
        </div>
      )}
    </div>
  );
}
