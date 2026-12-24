import React from 'react';
import { UserGender } from '../data/officialPanelData';

interface GenderCircleBadgeProps {
  gender: UserGender;
}

export function GenderCircleBadge({ gender }: GenderCircleBadgeProps) {
  const isMale = gender === 'male';
  return (
    <span
      title={isMale ? 'Male' : 'Female'}
      aria-label={isMale ? 'Male' : 'Female'}
      className="profile-gender-gloss inline-flex items-center justify-center shrink-0 select-none"
      style={{
        width: '22px',
        height: '22px',
        background: isMale
          ? 'linear-gradient(180deg, #67d4ff 0%, #2563eb 100%)'
          : 'linear-gradient(180deg, #ff9ed2 0%, #db2777 100%)',
        boxShadow: isMale
          ? '0 0 8px rgba(59,130,246,0.65), inset 0 1px 0 rgba(255,255,255,0.85)'
          : '0 0 8px rgba(236,72,153,0.65), inset 0 1px 0 rgba(255,255,255,0.85)',
      }}
    >
      {isMale ? (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          shapeRendering="geometricPrecision"
          className="relative z-10"
          style={{ filter: 'drop-shadow(0 1px 1px rgba(15,23,42,0.45))' }}
          aria-hidden="true"
        >
          <circle cx="10" cy="14" r="5" stroke="#FFFFFF" strokeWidth="2.8" />
          <path
            d="M13.8 10.2L19.2 4.8M19.2 4.8H14.8M19.2 4.8V9.2"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          shapeRendering="geometricPrecision"
          className="relative z-10"
          style={{ filter: 'drop-shadow(0 1px 1px rgba(80,7,36,0.45))' }}
          aria-hidden="true"
        >
          <circle cx="12" cy="9.5" r="5" stroke="#FFFFFF" strokeWidth="2.8" />
          <path
            d="M12 14.5V20.5M9.2 18H14.8"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
}

type LevelColorRange = readonly [min: number, max: number, gradient: string];

export const SUPPORT_LEVEL_GRADIENTS: readonly LevelColorRange[] = [
  [1, 19, 'linear-gradient(90deg,#ffb400,#ff5a8c)'],
  [20, 27, 'linear-gradient(90deg,#7a5aff,#b400ff)'],
  [28, 35, 'linear-gradient(90deg,#006bff,#b400ff)'],
  [36, 42, 'linear-gradient(90deg,#ff00c8,#ff5a8c)'],
  [43, 49, 'linear-gradient(90deg,#ffb400,#ff8c00)'],
  [50, 59, 'linear-gradient(90deg,#b400ff,#ff00c8)'],
  [60, 69, 'linear-gradient(90deg,#ff1400,#ff8c00)'],
  [70, 79, 'linear-gradient(90deg,#b400ff,#ff00c8)'],
  [80, 91, 'linear-gradient(90deg,#ff5a8c,#00aaff)'],
  [92, 99, 'linear-gradient(90deg,#00e68c,#00c8b4)'],
  [100, 109, 'linear-gradient(90deg,#141414,#463200)'],
  [110, 119, 'linear-gradient(90deg,#f5f5f5,#b4c8dc)'],
  [120, 129, 'linear-gradient(90deg,#ff0028,#ff5a00)'],
  [130, 139, 'linear-gradient(90deg,#00c8ff,#00ffdc)'],
  [140, 149, 'linear-gradient(90deg,#ffb400,#ffd200)'],
  [150, 159, 'linear-gradient(90deg,#b400ff,#ff00c8)'],
  [160, 169, 'linear-gradient(90deg,#0050dc,#00b4ff)'],
  [170, 179, 'linear-gradient(90deg,#8c5a00,#503200)'],
  [180, 189, 'linear-gradient(90deg,#ff50b4,#ffc8c8)'],
  [190, 199, 'linear-gradient(90deg,#dcc8ff,#ffffff)'],
  [200, 200, 'linear-gradient(90deg,#ffd700,#ff0080)'],
];

export const CHARM_LEVEL_GRADIENTS: readonly LevelColorRange[] = [
  [1, 9, 'linear-gradient(90deg,#ff468c,#ff8c00)'],
  [10, 19, 'linear-gradient(90deg,#8c00ff,#4600c8)'],
  [20, 29, 'linear-gradient(90deg,#00aaff,#0046ff)'],
  [30, 39, 'linear-gradient(90deg,#ff0096,#c800ff)'],
  [40, 49, 'linear-gradient(90deg,#ff8c00,#ffd200)'],
  [50, 59, 'linear-gradient(90deg,#00c8b4,#008cff)'],
  [60, 69, 'linear-gradient(90deg,#ff3c00,#ff8c00)'],
  [70, 79, 'linear-gradient(90deg,#ff003c,#ff3c8c)'],
  [80, 89, 'linear-gradient(90deg,#00dcff,#ff508c)'],
  [90, 99, 'linear-gradient(90deg,#00dc8c,#00b464)'],
  [100, 109, 'linear-gradient(90deg,#141414,#463200)'],
  [110, 119, 'linear-gradient(90deg,#f5f5f5,#b4c8dc)'],
  [120, 129, 'linear-gradient(90deg,#ff0028,#aa0014)'],
  [130, 139, 'linear-gradient(90deg,#00c8ff,#00ffdc)'],
  [140, 149, 'linear-gradient(90deg,#b4ff00,#00c850)'],
  [150, 159, 'linear-gradient(90deg,#5a00dc,#ff00aa)'],
  [160, 169, 'linear-gradient(90deg,#0050dc,#00b4ff)'],
  [170, 179, 'linear-gradient(90deg,#8c5a00,#503200)'],
  [180, 189, 'linear-gradient(90deg,#ff50b4,#ffc8c8)'],
  [190, 199, 'linear-gradient(90deg,#dcc8ff,#ffffff)'],
  [200, 200, 'linear-gradient(90deg,#ffd700,#ff0080)'],
];

function getLevelGradient(lv: number, table: readonly LevelColorRange[]): string {
  const safeLv = Math.max(1, Math.min(200, Math.round(lv || 1)));
  for (const [min, max, gradient] of table) {
    if (safeLv >= min && safeLv <= max) return gradient;
  }
  return table[0][2];
}

function getLevelTone(lv: number, kind: 'support' | 'charm'): {
  textColor: string;
  borderColor: string;
  textShadow: string;
} {
  const safeLv = Math.max(1, Math.min(200, Math.round(lv || 1)));
  if (safeLv >= 100 && safeLv <= 109) {
    return {
      textColor: '#ffd700',
      borderColor: '#ffd700',
      textShadow: '0 1px 2px rgba(0,0,0,0.8)',
    };
  }
  const isLight =
    (safeLv >= 110 && safeLv <= 119) ||
    (kind === 'charm' && safeLv >= 140 && safeLv <= 149) ||
    (kind === 'support' && safeLv >= 140 && safeLv <= 149) ||
    (safeLv >= 190 && safeLv <= 199);
  if (isLight) {
    return {
      textColor: '#000000',
      borderColor: '#dddddd',
      textShadow: '0 1px 0 rgba(255,255,255,0.45)',
    };
  }
  return {
    textColor: '#ffffff',
    borderColor: '#ffffff',
    textShadow: '0 1px 2px rgba(0,0,0,0.55)',
  };
}

interface LevelRocketBadgeProps {
  level: number;
  onClick?: () => void;
}

export function SupportLevelRocketBadge({ level, onClick }: LevelRocketBadgeProps) {
  const safeLv = Math.max(1, Math.min(200, Math.round(level || 1)));
  const background = getLevelGradient(safeLv, SUPPORT_LEVEL_GRADIENTS);
  const { textColor, borderColor, textShadow } = getLevelTone(safeLv, 'support');

  return (
    <button
      type="button"
      onClick={onClick}
      data-level={safeLv}
      title={`ليفل الدعم (Support Level): ${safeLv}`}
      className="relative inline-flex items-center justify-center gap-1 select-none cursor-pointer active:scale-95 transition-transform shrink-0 overflow-hidden"
      style={{
        height: '24px',
        minWidth: '58px',
        padding: '0 8px',
        borderRadius: '999px',
        background,
        color: textColor,
        border: `1.5px solid ${borderColor}`,
        fontWeight: 900,
        fontSize: '12.5px',
        boxShadow:
          'inset 0 5px 6px rgba(255,255,255,0.45), inset 0 -5px 6px rgba(0,0,0,0.25), 0 2px 6px rgba(0,0,0,0.4)',
      }}
    >
      <span
        aria-hidden="true"
        className="relative z-10 text-[12px] leading-none shrink-0"
        style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.35))' }}
      >
        👑
      </span>
      <span
        className="relative z-10 tabular-nums leading-none"
        style={{ textShadow }}
      >
        {safeLv}
      </span>
    </button>
  );
}

export function ReceivingLevelRocketBadge({ level, onClick }: LevelRocketBadgeProps) {
  const safeLv = Math.max(1, Math.min(200, Math.round(level || 1)));
  const background = getLevelGradient(safeLv, CHARM_LEVEL_GRADIENTS);
  const { textColor, borderColor, textShadow } = getLevelTone(safeLv, 'charm');

  return (
    <button
      type="button"
      onClick={onClick}
      data-level={safeLv}
      title={`ليفل الشارم (Charm Level): ${safeLv}`}
      className="relative inline-flex items-center justify-center gap-1 select-none cursor-pointer active:scale-95 transition-transform shrink-0 overflow-hidden"
      style={{
        height: '24px',
        minWidth: '58px',
        padding: '0 8px',
        borderRadius: '999px',
        background,
        color: textColor,
        border: `1.5px solid ${borderColor}`,
        fontWeight: 900,
        fontSize: '12.5px',
        boxShadow:
          'inset 0 5px 6px rgba(255,255,255,0.45), inset 0 -5px 6px rgba(0,0,0,0.25), 0 2px 6px rgba(0,0,0,0.4)',
      }}
    >
      <span
        className="relative z-10 tabular-nums leading-none"
        style={{ textShadow }}
      >
        {safeLv}
      </span>
      <span
        aria-hidden="true"
        className="relative z-10 text-[11px] leading-none shrink-0"
        style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.35))' }}
      >
        ❤️
      </span>
    </button>
  );
}

interface GrantedRolePillsProps {
  isOfficial?: boolean;
  isSuperAdmin?: boolean;
  isAdmin?: boolean;
  isRechargeAgency?: boolean;
  isBD?: boolean;
  className?: string;
}

export function GrantedRolePills({
  isOfficial = false,
  isSuperAdmin = false,
  isAdmin = false,
  isRechargeAgency = false,
  isBD = false,
  className = '',
}: GrantedRolePillsProps) {
  const grantedBadges = [
    ...(isOfficial
      ? [
          {
            label: 'Official',
            bg: 'linear-gradient(180deg, #00C864 0%, #00A651 50%, #006B34 100%)',
            borderColor: '#69F0AE',
            textColor: '#FFFFFF',
            shadow:
              'inset 0 1px 1px rgba(255,255,255,0.75), inset 0 -1px 2px rgba(0,0,0,0.4), 0 0 14px rgba(0,166,81,0.7)',
          },
        ]
      : []),
    ...(isSuperAdmin
      ? [
          {
            label: 'Super Admin',
            bg: 'linear-gradient(180deg, #FFF59D 0%, #FFD700 50%, #C79100 100%)',
            borderColor: '#FFFDE7',
            textColor: '#1A1400',
            shadow:
              'inset 0 1px 1px rgba(255,255,255,0.9), inset 0 -1px 2px rgba(120,80,0,0.35), 0 0 14px rgba(255,215,0,0.8)',
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            label: 'Admin',
            bg: 'linear-gradient(180deg, #64B5F6 0%, #2196F3 50%, #1565C0 100%)',
            borderColor: '#BBDEFB',
            textColor: '#FFFFFF',
            shadow:
              'inset 0 1px 1px rgba(255,255,255,0.8), inset 0 -1px 2px rgba(0,0,0,0.45), 0 0 14px rgba(33,150,243,0.75)',
          },
        ]
      : []),
    ...(isBD
      ? [
          {
            label: 'BD Partner',
            bg: 'linear-gradient(180deg, #E53935 0%, #B71C1C 52%, #7F0000 100%)',
            borderColor: '#FF8A80',
            textColor: '#FFFFFF',
            shadow:
              'inset 0 1px 1px rgba(255,255,255,0.7), inset 0 -1px 2px rgba(0,0,0,0.5), 0 0 12px rgba(183,28,28,0.7)',
          },
        ]
      : []),
    ...(isRechargeAgency
      ? [
          {
            label: 'Recharge Agency',
            bg: 'linear-gradient(180deg, #FFE082 0%, #FFC107 52%, #FF8F00 100%)',
            borderColor: '#FFF8E1',
            textColor: '#2B1B00',
            shadow:
              'inset 0 1px 1px rgba(255,255,255,0.85), inset 0 -1px 2px rgba(120,70,0,0.35), 0 0 14px rgba(255,193,7,0.75)',
          },
        ]
      : []),
  ];

  if (grantedBadges.length === 0) return null;

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-1.5 w-full max-w-[330px] mx-auto ${className}`}
    >
      {grantedBadges.map((badge, idx) => (
        <span
          key={badge.label}
          className="relative h-[22px] min-w-[58px] px-2 rounded-full border overflow-hidden select-none flex items-center justify-center text-center"
          style={{
            background: badge.bg,
            borderColor: badge.borderColor,
            boxShadow: badge.shadow,
          }}
        >
          <span className="pointer-events-none absolute inset-x-1 top-[1px] h-[52%] rounded-full bg-gradient-to-b from-white/75 via-white/25 to-transparent" />
          <span className="pointer-events-none absolute -top-1 left-2 w-4 h-2 rounded-full bg-white/70 blur-[2px]" />
          <span
            className="relative z-10 text-[8.5px] sm:text-[9px] font-extrabold leading-none tracking-tight whitespace-nowrap"
            style={{
              color: badge.textColor,
              textShadow: '0 1px 2px rgba(0,0,0,0.85), 0 0 6px rgba(255,255,255,0.35)',
            }}
          >
            {badge.label}
          </span>
          <span
            className="animate-badge-shine pointer-events-none absolute inset-y-0 w-3/4 bg-gradient-to-r from-transparent via-white/85 to-transparent"
            style={{ animationDelay: `${idx * 0.25}s` }}
          />
        </span>
      ))}
    </div>
  );
}
