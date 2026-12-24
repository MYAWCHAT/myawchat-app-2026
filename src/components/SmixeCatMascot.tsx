import React from 'react';
import { motion } from 'motion/react';

export type SmixeCatVariant = 'default' | 'happy' | 'love' | 'gift' | 'crown' | 'wink' | 'cheer';

interface SmixeCatProps {
  size?: number;
  jumping?: boolean;
  variant?: SmixeCatVariant;
  showPlatform?: boolean;
  className?: string;
}

/**
 * SMIXE Cat Mascot
 * Palette: Dark teal #003B3F, Gold #D4AF37, Teal #00C2A8
 * White cute cat with golden crown, teal ears, teal bow, golden tail, sitting on teal-gold platform.
 * Exact same face geometry everywhere.
 */
export function SmixeCat({
  size = 120,
  jumping = false,
  variant = 'default',
  showPlatform = true,
  className = '',
}: SmixeCatProps) {
  return (
    <motion.div
      animate={
        jumping
          ? {
              y: [0, -24, 0, -16, 0],
              scale: [1, 1.08, 0.96, 1.05, 1],
            }
          : { y: 0, scale: 1 }
      }
      transition={{ duration: 0.75, ease: 'easeInOut' }}
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center select-none shrink-0 ${className}`}
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_8px_18px_rgba(0,194,168,0.28)]"
        aria-label="SMIXE Cat Mascot"
      >
        <defs>
          <linearGradient id="smixeGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE999" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#A67C1E" />
          </linearGradient>
          <linearGradient id="smixeTeal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00E0C2" />
            <stop offset="100%" stopColor="#00C2A8" />
          </linearGradient>
          <linearGradient id="smixePlatform" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00555A" />
            <stop offset="100%" stopColor="#003B3F" />
          </linearGradient>
          <linearGradient id="smixeFur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EFF7F7" />
          </linearGradient>
        </defs>

        {/* Teal-Gold Platform */}
        {showPlatform && (
          <g>
            <ellipse cx="100" cy="178" rx="64" ry="15" fill="#002629" opacity="0.55" />
            <path
              d="M38 164 C38 154 162 154 162 164 L162 174 C162 184 38 184 38 174 Z"
              fill="url(#smixePlatform)"
              stroke="url(#smixeGold)"
              strokeWidth="3"
            />
            <ellipse
              cx="100"
              cy="163"
              rx="62"
              ry="13"
              fill="#004C52"
              stroke="url(#smixeGold)"
              strokeWidth="2.5"
            />
            <ellipse cx="100" cy="163" rx="48" ry="8" fill="#00C2A8" opacity="0.22" />
          </g>
        )}

        {/* Golden Curved Tail */}
        <path
          d="M128 148 C156 146 168 122 158 106 C151 96 142 103 147 113 C152 123 144 136 126 138"
          stroke="url(#smixeGold)"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="154" cy="105" r="5" fill="#FFE999" />

        {/* White Sitting Body */}
        <ellipse
          cx="100"
          cy="141"
          rx="32"
          ry="26"
          fill="url(#smixeFur)"
          stroke="#003B3F"
          strokeWidth="2.5"
        />
        {/* Cute Front Paws */}
        <ellipse cx="86" cy="161" rx="9" ry="6" fill="#FFFFFF" stroke="#003B3F" strokeWidth="2" />
        <ellipse cx="114" cy="161" rx="9" ry="6" fill="#FFFFFF" stroke="#003B3F" strokeWidth="2" />

        {/* Teal Ears (Outer + Inner Teal Accent) */}
        <path
          d="M60 76 L52 38 C51 33 56 30 61 33 L86 52 Z"
          fill="#00C2A8"
          stroke="#003B3F"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M62 68 L57 44 L78 55 Z" fill="#003B3F" />

        <path
          d="M140 76 L148 38 C149 33 144 30 139 33 L114 52 Z"
          fill="#00C2A8"
          stroke="#003B3F"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M138 68 L143 44 L122 55 Z" fill="#003B3F" />

        {/* White Head (Same Face Everywhere) */}
        <ellipse
          cx="100"
          cy="86"
          rx="46"
          ry="38"
          fill="url(#smixeFur)"
          stroke="#003B3F"
          strokeWidth="2.8"
        />

        {/* Golden Crown */}
        <g transform="translate(0,-2)">
          <path
            d="M78 51 L74 30 L89 40 L100 22 L111 40 L126 30 L122 51 Z"
            fill="url(#smixeGold)"
            stroke="#003B3F"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="77" y="48" width="46" height="6" rx="3" fill="#D4AF37" stroke="#003B3F" strokeWidth="1.8" />
          <circle cx="100" cy="22" r="3.2" fill="#00C2A8" stroke="#003B3F" strokeWidth="1.2" />
          <circle cx="74" cy="30" r="2.6" fill="#FFE999" />
          <circle cx="126" cy="30" r="2.6" fill="#FFE999" />
        </g>

        {/* Exact Same Cat Face Features */}
        {/* Eyes */}
        <ellipse cx="81" cy="84" rx="6.8" ry="8.2" fill="#003B3F" />
        <ellipse cx="119" cy="84" rx="6.8" ry="8.2" fill="#003B3F" />
        <circle cx="83.5" cy="81" r="2.6" fill="#FFFFFF" />
        <circle cx="121.5" cy="81" r="2.6" fill="#FFFFFF" />
        <circle cx="79" cy="87" r="1.2" fill="#00C2A8" />
        <circle cx="117" cy="87" r="1.2" fill="#00C2A8" />

        {/* Rosy Cheeks */}
        <ellipse cx="67" cy="95" rx="6" ry="3.4" fill="#00C2A8" opacity="0.35" />
        <ellipse cx="133" cy="95" rx="6" ry="3.4" fill="#00C2A8" opacity="0.35" />

        {/* Cute Nose & Mouth */}
        <polygon points="97,92 103,92 100,96" fill="#D4AF37" />
        <path
          d="M92 99 Q96 104 100 98 Q104 104 108 99"
          stroke="#003B3F"
          strokeWidth="2.3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Whiskers */}
        <path d="M58 88 L46 85 M58 94 L46 95" stroke="#003B3F" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        <path d="M142 88 L154 85 M142 94 L154 95" stroke="#003B3F" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />

        {/* Teal Bow at Collar */}
        <g transform="translate(100,122)">
          <path
            d="M0 0 L-18 -9 C-21 -4 -21 4 -18 9 Z"
            fill="url(#smixeTeal)"
            stroke="#003B3F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M0 0 L18 -9 C21 -4 21 4 18 9 Z"
            fill="url(#smixeTeal)"
            stroke="#003B3F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="0" r="5.5" fill="url(#smixeGold)" stroke="#003B3F" strokeWidth="2" />
        </g>

        {/* Sticker / Pose Floating Accents (never alters the cat's face) */}
        {variant === 'love' && (
          <g>
            <path d="M158 56 C158 50 166 48 168 54 C170 48 178 50 178 56 C178 63 168 69 168 69 C168 69 158 63 158 56 Z" fill="#00C2A8" stroke="#D4AF37" strokeWidth="1.5" />
            <path d="M26 62 C26 57 32 56 34 60 C36 56 42 57 42 62 C42 67 34 72 34 72 C34 72 26 67 26 62 Z" fill="#D4AF37" />
          </g>
        )}
        {variant === 'gift' && (
          <g transform="translate(148,118)">
            <rect x="0" y="6" width="26" height="22" rx="4" fill="#00C2A8" stroke="#D4AF37" strokeWidth="2" />
            <rect x="-2" y="2" width="30" height="7" rx="2" fill="#D4AF37" />
            <rect x="10" y="2" width="6" height="26" fill="#D4AF37" />
          </g>
        )}
        {variant === 'happy' && (
          <g>
            <path d="M36 44 L39 51 L46 54 L39 57 L36 64 L33 57 L26 54 L33 51 Z" fill="#D4AF37" />
            <path d="M164 42 L166 47 L171 49 L166 51 L164 56 L162 51 L157 49 L162 47 Z" fill="#00C2A8" />
          </g>
        )}
        {variant === 'crown' && (
          <g>
            <circle cx="34" cy="52" r="12" fill="#003B3F" stroke="#D4AF37" strokeWidth="2" />
            <text x="34" y="56" textAnchor="middle" fill="#D4AF37" fontSize="10" fontWeight="bold">VIP</text>
          </g>
        )}
        {variant === 'cheer' && (
          <g>
            <circle cx="32" cy="52" r="4" fill="#D4AF37" />
            <circle cx="168" cy="48" r="5" fill="#00C2A8" />
            <circle cx="172" cy="70" r="3" fill="#D4AF37" />
          </g>
        )}
        {variant === 'wink' && (
          <g>
            <text x="155" y="54" fill="#D4AF37" fontSize="16" fontWeight="bold">✨</text>
          </g>
        )}
      </svg>
    </motion.div>
  );
}

export const OFFICIAL_MASCOT_IMAGE = '/assets/aistudio/IMG-20261218-WA0000_3d56865b.jpg';

/**
 * Compact App Icon featuring the official MYAW CHAT Cat Mascot emblem
 */
export function SmixeAppIcon({ size = 34 }: { size?: number }) {
  const [imgFailed, setImgFailed] = React.useState(false);

  return (
    <div
      style={{ width: size, height: size }}
      className="app-logo rounded-xl bg-gradient-to-br from-[#FF7B54] to-[#7B2CBF] border border-[#D4AF37]/75 flex items-center justify-center overflow-hidden shadow-md shrink-0"
    >
      {imgFailed ? (
        <SmixeCat size={size * 0.94} showPlatform={false} />
      ) : (
        <img
          src={OFFICIAL_MASCOT_IMAGE}
          alt="MYAW CHAT Mascot"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center scale-[1.18]"
        />
      )}
    </div>
  );
}

/**
 * SVIP Emoji: Green Lion + Golden Crown
 */
export function SvipLionBadge({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block shrink-0"
      aria-label="SVIP Green Lion Crown"
    >
      {/* Golden Crown */}
      <path
        d="M20 15 L18 6 L26 11 L32 3 L38 11 L46 6 L44 15 Z"
        fill="#D4AF37"
        stroke="#003B3F"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Green Lion Mane */}
      <circle cx="32" cy="36" r="20" fill="#007A68" stroke="#D4AF37" strokeWidth="2.2" />
      <circle cx="32" cy="36" r="14" fill="#00C2A8" />
      {/* Lion Ears */}
      <circle cx="20" cy="24" r="4.5" fill="#00C2A8" stroke="#003B3F" strokeWidth="1.5" />
      <circle cx="44" cy="24" r="4.5" fill="#00C2A8" stroke="#003B3F" strokeWidth="1.5" />
      {/* Eyes & Snout */}
      <circle cx="27" cy="34" r="2.2" fill="#003B3F" />
      <circle cx="37" cy="34" r="2.2" fill="#003B3F" />
      <ellipse cx="32" cy="40" rx="6" ry="4.5" fill="#E6FFFA" />
      <polygon points="29.5,38 34.5,38 32,41" fill="#D4AF37" />
      <path d="M29 43 Q32 45.5 35 43" stroke="#003B3F" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Official MYAW CHAT Cat Mascot Avatar
 * Includes resilient fallback to SmixeCat SVG if image fails to load.
 */
export function SmixeRealCat({
  size = 76,
  jumping = false,
  className = '',
}: {
  size?: number;
  jumping?: boolean;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = React.useState(false);

  if (imgFailed) {
    return <SmixeCat size={size} jumping={jumping} variant="crown" className={className} />;
  }

  return (
    <motion.div
      animate={
        jumping
          ? { y: [0, -20, 0, -12, 0], scale: [1, 1.08, 0.96, 1.05, 1] }
          : { y: 0, scale: 1 }
      }
      transition={{ duration: 0.75, ease: 'easeInOut' }}
      style={{ width: size, height: size }}
      className={`temima relative rounded-full p-[3px] bg-gradient-to-tr from-[#B7841E] via-[#FFF3A0] to-[#FFD700] shadow-[0_0_24px_rgba(255,215,0,0.45)] shrink-0 overflow-hidden ${className}`}
    >
      <div className="w-full h-full rounded-full overflow-hidden bg-[#FF8A5B]">
        <img
          src={OFFICIAL_MASCOT_IMAGE}
          alt="MYAW CHAT Mascot"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center scale-[1.18]"
        />
      </div>
    </motion.div>
  );
}

/**
 * Branded MYAW CHAT Splash Screen featuring ONLY the mascot in a circle (no stuck text)
 */
export function SmixeSplashScreen({ onSkip }: { onSkip: () => void }) {
  const [imgFailed, setImgFailed] = React.useState(false);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onSkip}
      className="fixed inset-0 z-[300] bg-[#0B2E2A] flex flex-col items-center justify-center p-6 text-center cursor-pointer select-none"
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center"
      >
        {imgFailed ? (
          <div className="w-44 h-44 rounded-full bg-[#FFC107] border-4 border-white shadow-[0_0_32px_rgba(255,193,7,0.75)] flex items-center justify-center">
            <SmixeCat size={136} variant="crown" showPlatform={false} />
          </div>
        ) : (
          <div className="temima relative w-44 h-44 rounded-full overflow-hidden border-[5px] border-[#FFE999] shadow-[0_0_36px_rgba(255,193,7,0.78)] bg-[#FF8A5B]">
            <img
              src={OFFICIAL_MASCOT_IMAGE}
              alt="MYAW CHAT Official Mascot"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center scale-[1.18]"
            />
          </div>
        )}

        <h2 className="mt-7 font-display text-3xl font-extrabold tracking-[0.14em] text-[#FFC107] drop-shadow-[0_2px_10px_rgba(255,193,7,0.35)]">
          MYAW CHAT
        </h2>
      </motion.div>
    </motion.div>
  );
}

