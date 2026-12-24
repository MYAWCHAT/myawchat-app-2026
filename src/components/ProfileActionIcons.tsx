import React from 'react';

export type ProfileActionIconId =
  | 'wallet'
  | 'invite'
  | 'level'
  | 'cp'
  | 'club'
  | 'store'
  | 'backpack'
  | 'svip'
  | 'vip'
  | 'medal';

interface ProfileActionIconProps {
  id: ProfileActionIconId;
  size?: number;
}

export function ProfileActionIcon({ id, size = 44 }: ProfileActionIconProps) {
  switch (id) {
    case 'wallet':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wal-gold" x1="8" y1="20" x2="54" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFE566" />
              <stop offset="55%" stopColor="#F5A623" />
              <stop offset="100%" stopColor="#C9710A" />
            </linearGradient>
            <linearGradient id="wal-flap" x1="12" y1="16" x2="50" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF099" />
              <stop offset="100%" stopColor="#F39C12" />
            </linearGradient>
            <linearGradient id="wal-bill1" x1="16" y1="8" x2="48" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
            <linearGradient id="wal-bill2" x1="22" y1="12" x2="52" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="20" ry="3.5" fill="rgba(15,23,42,0.12)" />
          {/* Money banknotes peeking out */}
          <rect
            x="16"
            y="10"
            width="30"
            height="19"
            rx="3"
            transform="rotate(-11 16 10)"
            fill="url(#wal-bill1)"
            stroke="#14532D"
            strokeWidth="1"
          />
          <circle cx="31" cy="17" r="4" fill="#BBF7D0" opacity="0.7" />
          <rect
            x="22"
            y="13"
            width="28"
            height="18"
            rx="3"
            transform="rotate(-4 22 13)"
            fill="url(#wal-bill2)"
            stroke="#166534"
            strokeWidth="1"
          />
          <text x="33" y="24" fontSize="9" fontWeight="900" fill="#14532D" fontFamily="sans-serif">
            $
          </text>
          {/* Wallet main body */}
          <rect x="9" y="21" width="44" height="33" rx="7" fill="url(#wal-gold)" stroke="#A15C07" strokeWidth="1.2" />
          {/* Subtle top leather highlight */}
          <path d="M10 26C10 23 12 21 15 21H48C51 21 53 23 53 26V29H10V26Z" fill="url(#wal-flap)" opacity="0.9" />
          {/* Stitching line */}
          <rect
            x="12.5"
            y="24.5"
            width="37"
            height="26"
            rx="4.5"
            stroke="#FFF4B8"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
            opacity="0.75"
          />
          {/* Right buckle strap */}
          <rect x="41" y="32" width="15" height="12" rx="5.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1.2" />
          <circle cx="47" cy="38" r="3" fill="#FFFBEB" stroke="#B45309" strokeWidth="1" />
        </svg>
      );

    case 'invite':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="inv-back" x1="12" y1="14" x2="52" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id="inv-card" x1="20" y1="10" x2="44" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <linearGradient id="inv-front" x1="10" y1="26" x2="54" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="55%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="56.5" rx="20" ry="3.5" fill="rgba(15,23,42,0.12)" />
          {/* Opened top flap */}
          <path d="M11 26L30.2 12.2C31.3 11.4 32.7 11.4 33.8 12.2L53 26H11Z" fill="url(#inv-back)" stroke="#C2410C" strokeWidth="1.2" />
          {/* Inner card peeking out */}
          <rect x="17" y="16" width="30" height="22" rx="3" fill="url(#inv-card)" stroke="#F59E0B" strokeWidth="1" />
          <line x1="23" y1="22" x2="41" y2="22" stroke="#F97316" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="23" y1="27.5" x2="36" y2="27.5" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" />
          {/* Envelope pocket front */}
          <rect x="10" y="25" width="44" height="28" rx="5" fill="url(#inv-front)" stroke="#9A3412" strokeWidth="1.2" />
          {/* Fold seams */}
          <path d="M11 27L30.5 41.2C31.4 41.8 32.6 41.8 33.5 41.2L53 27" stroke="#FFEDD5" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
          <path d="M12 51.5L25 38" stroke="#9A3412" strokeWidth="1.2" opacity="0.45" />
          <path d="M52 51.5L39 38" stroke="#9A3412" strokeWidth="1.2" opacity="0.45" />
          {/* Small golden seal badge */}
          <circle cx="43" cy="21" r="4.5" fill="#FACC15" stroke="#B45309" strokeWidth="1" />
          <path d="M43 18.6V23.4M40.6 21H45.4" stroke="#92400E" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'level':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="tr-gold" x1="18" y1="10" x2="46" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF7AE" />
              <stop offset="40%" stopColor="#FFD700" />
              <stop offset="80%" stopColor="#E69500" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="tr-base" x1="20" y1="45" x2="44" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#92400E" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="17" ry="3.2" fill="rgba(15,23,42,0.14)" />
          {/* Handles */}
          <path d="M20 15H12.5C10.5 15 9.5 17 10 20C10.8 25 14 29 20 30" stroke="#F59E0B" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M44 15H51.5C53.5 15 54.5 17 54 20C53.2 25 50 29 44 30" stroke="#D97706" strokeWidth="3.6" strokeLinecap="round" />
          {/* Cup body */}
          <path
            d="M19 11H45L43 26C42 33 37.5 37.5 32 38C26.5 37.5 22 33 21 26L19 11Z"
            fill="url(#tr-gold)"
            stroke="#B45309"
            strokeWidth="1.2"
          />
          {/* Rim */}
          <rect x="17" y="9" width="30" height="4.5" rx="2.2" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1" />
          {/* Glossy shine streak */}
          <path d="M23 15L24.5 27C25 30 26.5 32.5 28 33.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
          {/* Star emblem on cup */}
          <path
            d="M32 17L33.9 20.9L38.2 21.5L35.1 24.5L35.8 28.8L32 26.8L28.2 28.8L28.9 24.5L25.8 21.5L30.1 20.9L32 17Z"
            fill="#FFFBEB"
            stroke="#B45309"
            strokeWidth="0.8"
          />
          {/* Stem */}
          <rect x="28.5" y="37" width="7" height="9" fill="url(#tr-gold)" />
          <ellipse cx="32" cy="45.5" rx="8.5" ry="2.5" fill="#FACC15" stroke="#B45309" strokeWidth="1" />
          {/* Pedestal */}
          <path d="M21 47H43L45 55H19L21 47Z" fill="url(#tr-base)" stroke="#78350F" strokeWidth="1" />
          <rect x="25" y="49.5" width="14" height="3" rx="1" fill="#FDE047" />
        </svg>
      );

    case 'cp':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="cp-wing-l" x1="4" y1="16" x2="26" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="65%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="cp-wing-r" x1="60" y1="16" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="65%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="cp-heart" x1="20" y1="16" x2="44" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF7EB6" />
              <stop offset="45%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#BE185D" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="54" rx="18" ry="3.2" fill="rgba(236,72,153,0.14)" />
          {/* Left wing */}
          <path
            d="M25 27C18 18 9 14 5 17C8 21 12 23 15 24C10 24 7 25 6 28C10 29 14 29 16 29C12 31 10 33 10 35C14 36 20 34 25 32Z"
            fill="url(#cp-wing-l)"
            stroke="#D97706"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Right wing */}
          <path
            d="M39 27C46 18 55 14 59 17C56 21 52 23 49 24C54 24 57 25 58 28C54 29 50 29 48 29C52 31 54 33 54 35C50 36 44 34 39 32Z"
            fill="url(#cp-wing-r)"
            stroke="#D97706"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Plump Pink Heart */}
          <path
            d="M32 49C32 49 16 38.5 16 26.5C16 21.2 20.2 17 25.2 17C28.3 17 30.8 18.6 32 20.8C33.2 18.6 35.7 17 38.8 17C43.8 17 48 21.2 48 26.5C48 38.5 32 49 32 49Z"
            fill="url(#cp-heart)"
            stroke="#9D174D"
            strokeWidth="1.2"
          />
          {/* Heart glossy highlight */}
          <path
            d="M20.5 25.5C20.5 22.5 22.5 20.5 25 20.5"
            stroke="#FCE7F3"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <circle cx="38" cy="24" r="2" fill="#FFF" opacity="0.45" />
        </svg>
      );

    case 'club':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="clb-roof" x1="12" y1="10" x2="52" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="clb-wall" x1="14" y1="26" x2="50" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="56.5" rx="22" ry="3.2" fill="rgba(15,23,42,0.13)" />
          {/* Dome & roof */}
          <path d="M21 20C21 13.5 26 9.5 32 9.5C38 9.5 43 13.5 43 20H21Z" fill="url(#clb-roof)" stroke="#92400E" strokeWidth="1" />
          <polygon points="10,26 32,14 54,26" fill="url(#clb-roof)" stroke="#92400E" strokeWidth="1.2" strokeLinejoin="round" />
          {/* Building body */}
          <rect x="13" y="26" width="38" height="25" rx="2" fill="url(#clb-wall)" stroke="#B45309" strokeWidth="1.1" />
          {/* Columns */}
          <rect x="16" y="29" width="4.5" height="20" rx="1" fill="#FFFBEB" stroke="#D97706" strokeWidth="0.8" />
          <rect x="43.5" y="29" width="4.5" height="20" rx="1" fill="#FFFBEB" stroke="#D97706" strokeWidth="0.8" />
          {/* Arch Doorway */}
          <path d="M26 51V39C26 35.7 28.7 33 32 33C35.3 33 38 35.7 38 39V51H26Z" fill="#7C2D12" stroke="#D97706" strokeWidth="1" />
          {/* Steps */}
          <rect x="10" y="51" width="44" height="4" rx="1.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1" />
          {/* CLUB Marquee plaque */}
          <rect x="19" y="20.5" width="26" height="9" rx="2.5" fill="#15803D" stroke="#FEF08A" strokeWidth="1.2" />
          <text x="32" y="27" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#FEF08A" fontFamily="sans-serif">
            CLUB
          </text>
        </svg>
      );

    case 'store':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="st-wall" x1="14" y1="24" x2="50" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="56.5" rx="21" ry="3.2" fill="rgba(15,23,42,0.13)" />
          {/* Top Mall Sign */}
          <rect x="20" y="9" width="24" height="10" rx="2.5" fill="#16A34A" stroke="#14532D" strokeWidth="1.1" />
          <text x="32" y="16" textAnchor="middle" fontSize="7" fontWeight="900" fill="#FFFFFF" fontFamily="sans-serif">
            Mall
          </text>
          {/* Shop main body */}
          <rect x="13" y="23" width="38" height="30" rx="3" fill="url(#st-wall)" stroke="#CA8A04" strokeWidth="1.2" />
          {/* Striped green & cream awning */}
          <path d="M10 22H54L56 30C56 31.5 54.5 32.5 53 32.5H11C9.5 32.5 8 31.5 8 30L10 22Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.1" />
          <rect x="16" y="22.5" width="6" height="9.5" rx="1" fill="#FFFBEB" />
          <rect x="29" y="22.5" width="6" height="9.5" rx="1" fill="#FFFBEB" />
          <rect x="42" y="22.5" width="6" height="9.5" rx="1" fill="#FFFBEB" />
          {/* Shop Glass Window + Door */}
          <rect x="17" y="36" width="16" height="12" rx="2" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.1" />
          <line x1="19" y1="45" x2="29" y2="38" stroke="#E0F2FE" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="37" y="36" width="10" height="17" rx="1.5" fill="#F97316" stroke="#9A3412" strokeWidth="1.1" />
          <circle cx="39.5" cy="44.5" r="1.1" fill="#FEF08A" />
          {/* Curb */}
          <rect x="10" y="52.5" width="44" height="3" rx="1.5" fill="#D97706" />
        </svg>
      );

    case 'backpack':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="bp-main" x1="16" y1="14" x2="48" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E40AF" />
            </linearGradient>
            <linearGradient id="bp-pocket" x1="20" y1="32" x2="44" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="56.5" rx="18" ry="3.2" fill="rgba(15,23,42,0.14)" />
          {/* Side pockets */}
          <rect x="11" y="32" width="7" height="16" rx="3" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1" />
          <rect x="46" y="32" width="7" height="16" rx="3" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1" />
          {/* Top carry handle */}
          <path d="M25 16V12.5C25 10 27.5 8.5 32 8.5C36.5 8.5 39 10 39 12.5V16" stroke="#1E3A8A" strokeWidth="3.2" strokeLinecap="round" />
          {/* Main backpack body */}
          <rect x="16" y="15" width="32" height="39" rx="11" fill="url(#bp-main)" stroke="#1E3A8A" strokeWidth="1.3" />
          {/* Top dome seam & zipper */}
          <path d="M18 27C22 23 42 23 46 27" stroke="#DBEAFE" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="30" y="21.5" width="4" height="4.5" rx="1" fill="#FACC15" stroke="#B45309" strokeWidth="0.8" />
          {/* Straps */}
          <rect x="22" y="17" width="3.5" height="17" rx="1.5" fill="#F59E0B" />
          <rect x="38.5" y="17" width="3.5" height="17" rx="1.5" fill="#F59E0B" />
          {/* Front pocket */}
          <rect x="20" y="33" width="24" height="17" rx="6" fill="url(#bp-pocket)" stroke="#1E3A8A" strokeWidth="1.1" />
          <path d="M23 39H41" stroke="#EFF6FF" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="30.5" y="38.5" width="3" height="4" rx="1" fill="#FACC15" />
        </svg>
      );

    case 'svip':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="sv-gold" x1="16" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
            <linearGradient id="sv-dark" x1="20" y1="16" x2="44" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="18" ry="3.2" fill="rgba(15,23,42,0.18)" />
          {/* Top golden crown crest */}
          <path d="M24 15L27 9L32 13L37 9L40 15H24Z" fill="url(#sv-gold)" stroke="#78350F" strokeWidth="1" />
          {/* High ornate gold backrest frame */}
          <path d="M18 22C18 16 24 13 32 13C40 13 46 16 46 22V41H18V22Z" fill="url(#sv-gold)" stroke="#78350F" strokeWidth="1.2" />
          {/* Black tufted leather backrest */}
          <path d="M21.5 23C21.5 18.5 26 16.5 32 16.5C38 16.5 42.5 18.5 42.5 23V37H21.5V23Z" fill="url(#sv-dark)" />
          {/* Tufting buttons */}
          <circle cx="28" cy="24" r="1.2" fill="#FACC15" />
          <circle cx="36" cy="24" r="1.2" fill="#FACC15" />
          <circle cx="32" cy="29" r="1.2" fill="#FACC15" />
          {/* Gold armrests */}
          <path d="M14 34C14 32 15.5 30.5 17.5 30.5H20V44H15V37C14.3 36.5 14 35.5 14 34Z" fill="url(#sv-gold)" stroke="#78350F" strokeWidth="1" />
          <path d="M50 34C50 32 48.5 30.5 46.5 30.5H44V44H49V37C49.7 36.5 50 35.5 50 34Z" fill="url(#sv-gold)" stroke="#78350F" strokeWidth="1" />
          {/* Seat cushion */}
          <rect x="17" y="36" width="30" height="8" rx="3" fill="url(#sv-dark)" stroke="#F59E0B" strokeWidth="1.4" />
          {/* Throne legs */}
          <rect x="18" y="44" width="4.5" height="10" rx="1.5" fill="url(#sv-gold)" stroke="#78350F" strokeWidth="1" />
          <rect x="41.5" y="44" width="4.5" height="10" rx="1.5" fill="url(#sv-gold)" stroke="#78350F" strokeWidth="1" />
          <rect x="21" y="47" width="22" height="3.5" fill="#B45309" />
          {/* Gold sparkle */}
          <path d="M51 14L52.2 17L55 18.2L52.2 19.4L51 22.4L49.8 19.4L47 18.2L49.8 17L51 14Z" fill="#FACC15" />
        </svg>
      );

    case 'vip':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="vip-red" x1="16" y1="16" x2="48" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="50%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
            <linearGradient id="vip-gold" x1="10" y1="14" x2="54" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="54" rx="20" ry="3.2" fill="rgba(15,23,42,0.14)" />
          {/* Red royal velvet cap inside crown */}
          <path d="M16 41C16 26 22 18 32 18C42 18 48 26 48 41H16Z" fill="url(#vip-red)" stroke="#7F1D1D" strokeWidth="1.1" />
          {/* Crown gold points & arches */}
          <path
            d="M12 42L9 23L21 31L32 17L43 31L55 23L52 42H12Z"
            fill="url(#vip-gold)"
            stroke="#92400E"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Top orb + cross */}
          <circle cx="32" cy="14" r="3.5" fill="#FACC15" stroke="#92400E" strokeWidth="1" />
          <circle cx="9" cy="22" r="2.6" fill="#FEF08A" stroke="#B45309" strokeWidth="0.9" />
          <circle cx="55" cy="22" r="2.6" fill="#FEF08A" stroke="#B45309" strokeWidth="0.9" />
          {/* Golden base band */}
          <rect x="11" y="40" width="42" height="9" rx="3" fill="url(#vip-gold)" stroke="#92400E" strokeWidth="1.2" />
          {/* Jewels on band */}
          <circle cx="21" cy="44.5" r="2.5" fill="#38BDF8" stroke="#FFF" strokeWidth="0.7" />
          <circle cx="32" cy="44.5" r="3" fill="#EF4444" stroke="#FEF08A" strokeWidth="0.9" />
          <circle cx="43" cy="44.5" r="2.5" fill="#22C55E" stroke="#FFF" strokeWidth="0.7" />
        </svg>
      );

    case 'medal':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="md-ribbon-l" x1="18" y1="8" x2="32" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
            <linearGradient id="md-ribbon-r" x1="46" y1="8" x2="32" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
            <linearGradient id="md-gold" x1="18" y1="22" x2="46" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF7AE" />
              <stop offset="40%" stopColor="#FFD700" />
              <stop offset="80%" stopColor="#E69500" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="md-inner" x1="22" y1="26" x2="42" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="16" ry="3" fill="rgba(15,23,42,0.14)" />
          {/* Red & Blue top V-ribbon */}
          <path
            d="M17 9H27.5L32 23.5H23.5L17 9Z"
            fill="url(#md-ribbon-l)"
            stroke="#991B1B"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M47 9H36.5L32 23.5H40.5L47 9Z"
            fill="url(#md-ribbon-r)"
            stroke="#1E40AF"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M21 9.5L26.5 22.5" stroke="#FECACA" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          <path d="M43 9.5L37.5 22.5" stroke="#DBEAFE" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          {/* Gold clasp ring */}
          <rect x="27" y="21" width="10" height="4" rx="2" fill="#FACC15" stroke="#92400E" strokeWidth="1.1" />
          {/* Gold medal outer disc */}
          <circle cx="32" cy="39" r="15.5" fill="url(#md-gold)" stroke="#92400E" strokeWidth="1.3" />
          {/* Inner recessed medal disc */}
          <circle cx="32" cy="39" r="11.5" fill="url(#md-inner)" stroke="#FEF08A" strokeWidth="1.1" />
          {/* Glossy shine arc */}
          <path
            d="M23.5 34C24.8 30.2 28.2 28 32 28"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Center 5-point star */}
          <path
            d="M32 30.8L34.3 35.5L39.5 36.3L35.7 39.9L36.6 45.1L32 42.7L27.4 45.1L28.3 39.9L24.5 36.3L29.7 35.5L32 30.8Z"
            fill="#FFFBEB"
            stroke="#92400E"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
