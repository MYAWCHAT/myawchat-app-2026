import React, { useId } from 'react';
import { motion } from 'motion/react';

export interface VipFramePalette {
  // Sweeping outer metallic armor wings & bezel (Silver for VIP1/VIP2, Gold for VIP3/4/6/7, Rose Gold for VIP5)
  metalHighlight: string;
  metalRim: string;
  metalMid: string;
  metalDeep: string;
  // Secondary gold filigree trim & 3D badge text
  goldHighlight: string;
  goldMid: string;
  goldDeep: string;
  // Jewel / Crown dome / Crystal feathers / Banner glow color
  primary: string;
  secondary: string;
  highlight: string;
  rim: string;
  deep: string;
  plaque: string;
  gem: string;
  gemLight: string;
  glow: string;
  textGlow: string;
  hasDiamonds?: boolean;
  isRainbow?: boolean;
}

const VIP_FRAME_PALETTES: Record<number, VipFramePalette> = {
  // VIP1 — Wolf (#00C853 Emerald Green)
  1: {
    metalHighlight: '#E8F5E9',
    metalRim: '#69F0AE',
    metalMid: '#00C853',
    metalDeep: '#1B5E20',
    goldHighlight: '#FFF7AE',
    goldMid: '#F59E0B',
    goldDeep: '#78350F',
    primary: '#00C853',
    secondary: '#009624',
    highlight: '#B9F6CA',
    rim: '#00E676',
    deep: '#052E16',
    plaque: '#063B1D',
    gem: '#00E676',
    gemLight: '#E8F5E9',
    glow: 'rgba(0, 200, 83, 0.78)',
    textGlow: 'rgba(0, 200, 83, 0.92)',
  },
  // VIP2 — Eagle (#2196F3 Royal Blue)
  2: {
    metalHighlight: '#E3F2FD',
    metalRim: '#64B5F6',
    metalMid: '#2196F3',
    metalDeep: '#0D47A1',
    goldHighlight: '#FEF08A',
    goldMid: '#FACC15',
    goldDeep: '#713F12',
    primary: '#2196F3',
    secondary: '#1565C0',
    highlight: '#BBDEFB',
    rim: '#42A5F5',
    deep: '#071B3B',
    plaque: '#0A2552',
    gem: '#40C4FF',
    gemLight: '#E3F2FD',
    glow: 'rgba(33, 150, 243, 0.80)',
    textGlow: 'rgba(33, 150, 243, 0.94)',
  },
  // VIP3 — Tiger (#9C27B0 Purple)
  3: {
    metalHighlight: '#F3E5F5',
    metalRim: '#CE93D8',
    metalMid: '#9C27B0',
    metalDeep: '#4A148C',
    goldHighlight: '#FEF08A',
    goldMid: '#CA8A04',
    goldDeep: '#713F12',
    primary: '#9C27B0',
    secondary: '#7B1FA2',
    highlight: '#E1BEE7',
    rim: '#BA68C8',
    deep: '#24083B',
    plaque: '#320C52',
    gem: '#E040FB',
    gemLight: '#F3E5F5',
    glow: 'rgba(156, 39, 176, 0.80)',
    textGlow: 'rgba(186, 104, 200, 0.94)',
  },
  // VIP4 — Fire Tiger (#E91E63 Crimson Pink)
  4: {
    metalHighlight: '#FCE4EC',
    metalRim: '#F48FB1',
    metalMid: '#E91E63',
    metalDeep: '#880E4F',
    goldHighlight: '#FFF3B0',
    goldMid: '#F59E0B',
    goldDeep: '#78350F',
    primary: '#E91E63',
    secondary: '#C2185B',
    highlight: '#F8BBD0',
    rim: '#F06292',
    deep: '#3B061B',
    plaque: '#4E0925',
    gem: '#FF4081',
    gemLight: '#FCE4EC',
    glow: 'rgba(233, 30, 99, 0.82)',
    textGlow: 'rgba(233, 30, 99, 0.95)',
    hasDiamonds: true,
  },
  // VIP5 — Lion (#00BCD4 Cyan)
  5: {
    metalHighlight: '#E0F7FA',
    metalRim: '#4DD0E1',
    metalMid: '#00BCD4',
    metalDeep: '#006064',
    goldHighlight: '#FFF6B3',
    goldMid: '#EAB308',
    goldDeep: '#713F12',
    primary: '#00BCD4',
    secondary: '#0097A7',
    highlight: '#B2EBF2',
    rim: '#26C6DA',
    deep: '#032930',
    plaque: '#053A42',
    gem: '#18FFFF',
    gemLight: '#E0F7FA',
    glow: 'rgba(0, 188, 212, 0.82)',
    textGlow: 'rgba(0, 188, 212, 0.95)',
    hasDiamonds: true,
  },
  // VIP6 — Dragon (#FF80AB Soft Pink)
  6: {
    metalHighlight: '#FFF0F5',
    metalRim: '#FFB2CE',
    metalMid: '#FF80AB',
    metalDeep: '#AD1457',
    goldHighlight: '#FFF6B3',
    goldMid: '#EAB308',
    goldDeep: '#713F12',
    primary: '#FF80AB',
    secondary: '#EC407A',
    highlight: '#FFD1E1',
    rim: '#FF9EC1',
    deep: '#400D22',
    plaque: '#591230',
    gem: '#FF80AB',
    gemLight: '#FFF0F5',
    glow: 'rgba(255, 128, 171, 0.84)',
    textGlow: 'rgba(255, 128, 171, 0.96)',
    hasDiamonds: true,
  },
  // VIP7 — Awesome Dragon (#000000 Black & #FFD700 Gold)
  7: {
    metalHighlight: '#FFF9C4',
    metalRim: '#FFD700',
    metalMid: '#B8860B',
    metalDeep: '#121214',
    goldHighlight: '#FFE97D',
    goldMid: '#FFD700',
    goldDeep: '#3F2D04',
    primary: '#000000',
    secondary: '#1C1917',
    highlight: '#FFF3B0',
    rim: '#FFD700',
    deep: '#000000',
    plaque: '#0A0A0A',
    gem: '#FFD700',
    gemLight: '#FFFDE7',
    glow: 'rgba(255, 215, 0, 0.88)',
    textGlow: 'rgba(255, 215, 0, 0.98)',
    hasDiamonds: true,
  },
};

export function getVipFramePalette(tierLevel: number): VipFramePalette {
  const clamped = Math.min(7, Math.max(1, Math.round(tierLevel || 1)));
  return VIP_FRAME_PALETTES[clamped] ?? VIP_FRAME_PALETTES[1];
}

interface VipOrnateWingFrameProps {
  tierLevel: number;
  size?: number;
  label?: string;
  dimmed?: boolean;
  children: React.ReactNode;
}

/**
 * GPU-Safe Ornate 4K Sculpted Royal Crown & Sweeping Silver/Gold Wing VIP Frame
 * Note: Uses pure compositor-only transforms/opacity + clean radial gradients
 * (zero heavy SVG feDropShadow/mask/animateTransform or CSS blur filters that flicker on Mobile Chrome).
 */
export function VipOrnateWingFrame({
  tierLevel,
  size = 96,
  label,
  dimmed = false,
  children,
}: VipOrnateWingFrameProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9]/g, '');
  const p = getVipFramePalette(tierLevel);
  const badgeText = label ?? `VIP${tierLevel}`;

  const isHero = size >= 140;
  const innerSize = Math.round(size * 0.54);
  const innerTopPct = (118 / 240) * 100;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        dimmed ? 'grayscale opacity-55 brightness-75' : ''
      }`}
    >
      {/* Pure radial gradient ambient glow (zero blur filter) */}
      {!dimmed && (
        <motion.div
          animate={isHero ? { scale: [0.95, 1.07, 0.95], opacity: [0.55, 0.9, 0.55] } : undefined}
          transition={isHero ? { duration: 3.0, repeat: Infinity, ease: 'easeInOut' } : undefined}
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: p.isRainbow
              ? 'radial-gradient(circle, rgba(250,204,21,0.45) 0%, rgba(168,85,247,0.28) 42%, transparent 72%)'
              : `radial-gradient(circle, ${p.glow} 0%, transparent 70%)`,
          }}
        />
      )}

      {/* Rotating conic rim glow behind inner portrait (no drop-shadow filter) */}
      {!dimmed && isHero && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none opacity-85"
          style={{
            top: `${innerTopPct}%`,
            width: innerSize + 10,
            height: innerSize + 10,
            background: p.isRainbow
              ? 'conic-gradient(from 0deg, #ff4d8d, #facc15, #34d399, #38bdf8, #a855f7, #ffffff, #ff4d8d)'
              : `conic-gradient(from 0deg, ${p.metalHighlight}, ${p.rim}, transparent 38%, ${p.goldHighlight}, ${p.primary}, transparent 82%, ${p.metalHighlight})`,
          }}
        />
      )}

      {/* Inner Avatar / Living 4K Guardian Portrait */}
      <div
        style={{
          width: innerSize,
          height: innerSize,
          top: `${innerTopPct}%`,
          boxShadow: dimmed ? undefined : `0 0 14px ${p.glow}`,
        }}
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 rounded-full overflow-hidden bg-[#04120C] flex items-center justify-center"
      >
        {children}
      </div>

      {/* Ornate 3D Sculpted Silver + Gold + Jewel Crown & Sweeping Wings SVG (Filter-free for rock-solid 60fps) */}
      <motion.svg
        viewBox="0 0 240 240"
        className="absolute inset-0 w-full h-full z-20 pointer-events-none overflow-visible"
        fill="none"
        animate={!dimmed && isHero ? { scale: [1, 1.015, 1] } : undefined}
        transition={!dimmed && isHero ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } : undefined}
      >
        <defs>
          <linearGradient id={`wing-chrome-${uid}`} x1="20" y1="36" x2="220" y2="205" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={p.metalHighlight} />
            <stop offset="20%" stopColor={p.metalRim} />
            <stop offset="44%" stopColor={p.metalMid} />
            <stop offset="68%" stopColor={p.metalHighlight} />
            <stop offset="86%" stopColor={p.metalMid} />
            <stop offset="100%" stopColor={p.metalDeep} />
          </linearGradient>

          <linearGradient id={`gold-trim-${uid}`} x1="60" y1="12" x2="180" y2="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={p.goldHighlight} />
            <stop offset="35%" stopColor={p.goldMid} />
            <stop offset="62%" stopColor={p.goldHighlight} />
            <stop offset="100%" stopColor={p.goldDeep} />
          </linearGradient>

          {p.isRainbow ? (
            <linearGradient id={`crystal-plume-${uid}`} x1="15" y1="40" x2="225" y2="210" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF4D8D" />
              <stop offset="22%" stopColor="#FACC15" />
              <stop offset="46%" stopColor="#34D399" />
              <stop offset="70%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
          ) : (
            <linearGradient id={`crystal-plume-${uid}`} x1="120" y1="20" x2="120" y2="220" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={p.highlight} />
              <stop offset="30%" stopColor={p.rim} />
              <stop offset="65%" stopColor={p.primary} />
              <stop offset="100%" stopColor={p.deep} />
            </linearGradient>
          )}

          {p.isRainbow ? (
            <linearGradient id={`banner-bg-${uid}`} x1="56" y1="176" x2="184" y2="206" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9D174D" />
              <stop offset="30%" stopColor="#B45309" />
              <stop offset="55%" stopColor="#047857" />
              <stop offset="80%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#6B21A8" />
            </linearGradient>
          ) : (
            <linearGradient id={`banner-bg-${uid}`} x1="120" y1="172" x2="120" y2="208" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={p.rim} />
              <stop offset="25%" stopColor={p.primary} />
              <stop offset="75%" stopColor={p.secondary} />
              <stop offset="100%" stopColor={p.deep} />
            </linearGradient>
          )}
        </defs>

        {/* LAYER 1: RADIANT CRYSTAL FEATHERS & HANGING SWALLOWTAIL RIBBONS */}
        <g stroke={p.deep} strokeWidth="0.9" strokeLinejoin="round">
          <path
            d="M68 168 C48 168 28 156 16 138 C32 142 46 146 58 148 C40 154 26 164 19 178 C36 174 50 170 62 168 C42 178 30 190 25 204 C44 194 60 184 74 176 Z"
            fill={`url(#crystal-plume-${uid})`}
          />
          <path
            d="M172 168 C192 168 212 156 224 138 C208 142 194 146 182 148 C200 154 214 164 221 178 C204 174 190 170 178 168 C198 178 210 190 215 204 C196 194 180 184 166 176 Z"
            fill={`url(#crystal-plume-${uid})`}
          />

          <path
            d="M72 190 L52 214 L64 209 L68 225 L88 198 Z"
            fill={`url(#crystal-plume-${uid})`}
            stroke={`url(#wing-chrome-${uid})`}
            strokeWidth="1.6"
          />
          <path
            d="M168 190 L188 214 L176 209 L172 225 L152 198 Z"
            fill={`url(#crystal-plume-${uid})`}
            stroke={`url(#wing-chrome-${uid})`}
            strokeWidth="1.6"
          />
        </g>

        {/* LAYER 2: SWEEPING CURVED BRUSHED-SILVER / METALLIC ARMOR WINGS */}
        <g stroke={p.metalDeep} strokeWidth="1.15" strokeLinejoin="round">
          <path
            d="M66 175 C32 156 18 110 38 50 C34 80 40 108 54 130 C44 106 42 78 52 54 C52 84 58 110 70 134 C58 146 62 164 78 176 Z"
            fill={`url(#wing-chrome-${uid})`}
          />
          <path
            d="M60 158 C34 140 24 104 32 72 C34 98 42 122 58 140 C48 122 46 100 50 82 C54 108 62 130 74 148 Z"
            fill={`url(#wing-chrome-${uid})`}
          />
          <path
            d="M174 175 C208 156 222 110 202 50 C206 80 200 108 186 130 C196 106 198 78 188 54 C188 84 182 110 170 134 C182 146 178 164 162 176 Z"
            fill={`url(#wing-chrome-${uid})`}
          />
          <path
            d="M180 158 C206 140 216 104 208 72 C206 98 198 122 182 140 C192 122 194 100 190 82 C186 108 178 130 166 148 Z"
            fill={`url(#wing-chrome-${uid})`}
          />
        </g>

        {/* Gold Scrollwork Filigree Ribs */}
        <g stroke={`url(#gold-trim-${uid})`} strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M40 120 C40 148 54 170 76 180" />
          <path d="M200 120 C200 148 186 170 164 180" />
          <path d="M48 100 C43 116 46 134 55 148" />
          <path d="M192 100 C197 116 194 134 185 148" />
        </g>

        <g stroke={p.metalHighlight} strokeWidth="1" strokeLinecap="round" opacity="0.9">
          <path d="M35 66 C26 106 34 144 58 166" />
          <path d="M205 66 C214 106 206 144 182 166" />
        </g>

        {/* LAYER 3: SCULPTED DOUBLE METALLIC CIRCLE RING */}
        <circle cx="120" cy="118" r="68.5" stroke={p.metalDeep} strokeWidth="8.5" fill="none" />
        <circle cx="120" cy="118" r="68.5" stroke={`url(#wing-chrome-${uid})`} strokeWidth="6" fill="none" />
        <circle cx="120" cy="118" r="64.8" stroke={`url(#gold-trim-${uid})`} strokeWidth="2.4" fill="none" />
        <circle cx="120" cy="118" r="71.4" stroke={p.metalHighlight} strokeWidth="0.8" opacity="0.85" fill="none" />

        {/* Faceted Ring Jewels & VIP6/7 Diamonds */}
        <g>
          <rect
            x="47.5"
            y="113.5"
            width="8.5"
            height="8.5"
            rx="1.5"
            transform="rotate(45 51.7 117.7)"
            fill={`url(#crystal-plume-${uid})`}
            stroke={p.goldHighlight}
            strokeWidth="1.2"
          />
          <rect
            x="184"
            y="113.5"
            width="8.5"
            height="8.5"
            rx="1.5"
            transform="rotate(45 188.2 117.7)"
            fill={`url(#crystal-plume-${uid})`}
            stroke={p.goldHighlight}
            strokeWidth="1.2"
          />
          {p.hasDiamonds && (
            <g fill="#FFFFFF" stroke={p.metalDeep} strokeWidth="0.6">
              <rect x="66" y="72" width="5" height="5" transform="rotate(45 68.5 74.5)" />
              <rect x="169" y="72" width="5" height="5" transform="rotate(45 171.5 74.5)" />
              <rect x="66" y="158" width="5" height="5" transform="rotate(45 68.5 160.5)" />
              <rect x="169" y="158" width="5" height="5" transform="rotate(45 171.5 160.5)" />
            </g>
          )}
        </g>

        {/* LAYER 4: ROYAL 3-DOME JEWEL CROWN ON TOP */}
        <g>
          <path
            d="M89 48 C84 32 95 21 108 26 C113 28 116 36 116 46 Z"
            fill={`url(#crystal-plume-${uid})`}
            stroke={`url(#gold-trim-${uid})`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M151 48 C156 32 145 21 132 26 C127 28 124 36 124 46 Z"
            fill={`url(#crystal-plume-${uid})`}
            stroke={`url(#gold-trim-${uid})`}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M104 47 C101 26 110 15 120 15 C130 15 139 26 136 47 Z"
            fill={`url(#crystal-plume-${uid})`}
            stroke={`url(#gold-trim-${uid})`}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path
            d="M120 15 L120 46 M95 27 C104 34 112 40 120 46 M145 27 C136 34 128 40 120 46"
            stroke={`url(#gold-trim-${uid})`}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="120" cy="12.5" r="3.6" fill={`url(#gold-trim-${uid})`} stroke={p.goldHighlight} strokeWidth="0.9" />
          <path d="M120 6 V11 M117.5 8.5 H122.5" stroke={p.goldHighlight} strokeWidth="1.5" strokeLinecap="round" />

          <path
            d="M84 48 Q120 39 156 48 L153 56 Q120 47 87 56 Z"
            fill={`url(#gold-trim-${uid})`}
            stroke={p.goldDeep}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <rect
            x="116"
            y="43"
            width="8"
            height="8"
            rx="1.2"
            transform="rotate(45 120 47)"
            fill="#FFFFFF"
            stroke={p.goldDeep}
            strokeWidth="1"
          />
          <circle cx="101" cy="48" r="2.2" fill={p.highlight} />
          <circle cx="139" cy="48" r="2.2" fill={p.highlight} />
        </g>

        {/* LAYER 5: CURVED BOTTOM RIBBON BANNER + 3D GOLD VIP TEXT */}
        <g>
          <path
            d="M58 174 Q120 192 182 174 C188 180 186 196 176 202 Q120 220 64 202 C54 196 52 180 58 174 Z"
            fill={`url(#banner-bg-${uid})`}
            stroke={`url(#wing-chrome-${uid})`}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <path
            d="M62 178 Q120 195 178 178 C182 183 180 194 172 199 Q120 216 68 199 C60 194 58 183 62 178 Z"
            stroke={`url(#gold-trim-${uid})`}
            strokeWidth="1.5"
            fill="none"
          />
          <path d="M58 176 C48 172 46 184 55 188" stroke={`url(#wing-chrome-${uid})`} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M182 176 C192 172 194 184 185 188" stroke={`url(#wing-chrome-${uid})`} strokeWidth="2.6" strokeLinecap="round" fill="none" />

          <path
            d="M111 210 L120 222 L129 210 L120 204 Z"
            fill={`url(#gold-trim-${uid})`}
            stroke={p.goldHighlight}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <rect x="117" y="209" width="6" height="6" transform="rotate(45 120 212)" fill={p.gemLight} />

          <text
            x="120"
            y="200.5"
            textAnchor="middle"
            fill={`url(#gold-trim-${uid})`}
            stroke={p.goldDeep}
            strokeWidth="0.9"
            paintOrder="stroke"
            fontSize="20.5"
            fontWeight="900"
            letterSpacing="1.5"
            style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', sans-serif" }}
          >
            {badgeText}
          </text>
        </g>
      </motion.svg>

      {/* GPU-Safe Floating Particles & Twinkling Sparkles (only on hero/large frames or lightly on small ones) */}
      {!dimmed && (
        <div className="absolute inset-0 z-30 pointer-events-none">
          {isHero &&
            [
              { bottom: '18%', left: '8%', delay: 0, dur: 2.8, sizePx: 5 },
              { bottom: '24%', right: '7%', delay: 0.9, dur: 3.1, sizePx: 5 },
              { top: '34%', left: '4%', delay: 1.4, dur: 2.6, sizePx: 4 },
              { top: '32%', right: '5%', delay: 0.4, dur: 2.9, sizePx: 4 },
            ].map((orb, idx) => (
              <motion.span
                key={`orb-${idx}`}
                animate={{
                  y: [0, -14, -22],
                  opacity: [0, 0.9, 0],
                  scale: [0.65, 1.2, 0.5],
                }}
                transition={{ duration: orb.dur, delay: orb.delay, repeat: Infinity, ease: 'easeOut' }}
                style={{
                  top: orb.top,
                  bottom: orb.bottom,
                  left: orb.left,
                  right: orb.right,
                  width: orb.sizePx,
                  height: orb.sizePx,
                  backgroundColor: p.highlight,
                  boxShadow: `0 0 8px 2px ${p.glow}`,
                }}
                className="absolute rounded-full"
              />
            ))}

          {(isHero
            ? [
                { top: '8%', left: '16%', delay: 0, dur: 1.8, sizeClass: 'text-[11px]' },
                { top: '9%', right: '16%', delay: 0.5, dur: 2.0, sizeClass: 'text-[11px]' },
                { top: '42%', left: '3%', delay: 0.95, dur: 1.9, sizeClass: 'text-[10px]' },
                { top: '42%', right: '3%', delay: 0.25, dur: 2.1, sizeClass: 'text-[10px]' },
                { bottom: '13%', left: '12%', delay: 0.75, dur: 2.1, sizeClass: 'text-[10px]' },
                { bottom: '13%', right: '12%', delay: 1.25, dur: 1.9, sizeClass: 'text-[10px]' },
              ]
            : [
                { top: '10%', left: '14%', delay: 0.1, dur: 2.1, sizeClass: 'text-[9px]' },
                { bottom: '14%', right: '12%', delay: 0.9, dur: 2.2, sizeClass: 'text-[9px]' },
              ]
          ).map((star, idx) => (
            <motion.span
              key={`star-${idx}`}
              animate={{
                scale: [0.65, 1.3, 0.65],
                opacity: [0.4, 1, 0.4],
              }}
              transition={{ duration: star.dur, delay: star.delay, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                top: star.top,
                left: star.left,
                right: star.right,
                bottom: star.bottom,
                color: '#FFFFFF',
              }}
              className={`absolute leading-none font-bold ${star.sizeClass}`}
            >
              ✦
            </motion.span>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Miniature Ornate Winged Metallic Badge Frame for Noble Item Thumbnails
 */
export function VipOrnateItemFrame({
  tierLevel,
  dimmed = false,
  className = '',
  rounded = 'rounded-2xl',
  children,
}: {
  tierLevel: number;
  dimmed?: boolean;
  className?: string;
  rounded?: string;
  children: React.ReactNode;
}) {
  const p = getVipFramePalette(tierLevel);

  return (
    <div
      className={`relative p-[2.5px] ${rounded} overflow-visible ${
        dimmed ? 'grayscale opacity-55 brightness-75' : ''
      } ${className}`}
      style={{
        background: p.isRainbow
          ? 'linear-gradient(135deg, #ff4d8d, #facc15, #34d399, #38bdf8, #a855f7)'
          : `linear-gradient(135deg, ${p.metalHighlight} 0%, ${p.metalRim} 38%, ${p.goldHighlight} 68%, ${p.metalMid} 100%)`,
        boxShadow: dimmed ? undefined : `0 0 12px ${p.glow}`,
      }}
    >
      <span
        aria-hidden="true"
        className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 text-[10px] leading-none"
        style={{ color: p.goldHighlight }}
      >
        ♛
      </span>

      <svg
        viewBox="0 0 24 28"
        className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-6 z-20 pointer-events-none"
        fill="none"
      >
        <path
          d="M22 4 C10 6 4 12 6 20 C10 16 14 14 20 15 C14 18 10 21 8 25 C14 23 18 22 22 22 Z"
          fill={p.metalRim}
          stroke={p.metalDeep}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        viewBox="0 0 24 28"
        className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-6 z-20 pointer-events-none"
        fill="none"
      >
        <path
          d="M2 4 C14 6 20 12 18 20 C14 16 10 14 4 15 C10 18 14 21 16 25 C10 23 6 22 2 22 Z"
          fill={p.metalRim}
          stroke={p.metalDeep}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>

      <div
        className={`relative ${rounded} overflow-hidden w-full h-full flex items-center justify-center border`}
        style={{
          borderColor: `${p.goldMid}88`,
          background: `radial-gradient(circle at 50% 35%, ${p.primary}55 0%, ${p.plaque} 85%)`,
        }}
      >
        {children}

        {!dimmed && (
          <span className="animate-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-20" />
        )}
      </div>
    </div>
  );
}
