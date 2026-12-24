import React from 'react';
import { MedalColorTheme, MedalDefinitionItem } from '../data/medalData';

export function MedalColorFilterDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      className="pointer-events-none fixed opacity-0 -z-50"
    >
      <defs>
        {/* 1. Royal Pink & 24K Gold (Love Palace, Wedding, Rose Rings, Cupid, Waltz) */}
        <filter id="medal-tone-royal-pink" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.18 0.72 0.94 1.00 1.00" />
            <feFuncG type="table" tableValues="0.03 0.11 0.44 0.80 0.98" />
            <feFuncB type="table" tableValues="0.16 0.38 0.68 0.38 0.99" />
          </feComponentTransfer>
        </filter>

        {/* 2. Amethyst Violet & 24K Gold (Perfume, Fireworks, Floats, PK Star) */}
        <filter id="medal-tone-amethyst-gold" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.14 0.56 0.82 1.00 0.99" />
            <feFuncG type="table" tableValues="0.04 0.18 0.44 0.82 0.97" />
            <feFuncB type="table" tableValues="0.28 0.88 0.96 0.38 1.00" />
          </feComponentTransfer>
        </filter>

        {/* 3. Ice vs Fire High-Contrast Metallic + Obsidian Jewel */}
        <filter id="medal-tone-ice-fire" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.08 0.28 0.84 1.00 1.00" />
            <feFuncG type="table" tableValues="0.12 0.40 0.68 0.86 1.00" />
            <feFuncB type="table" tableValues="0.24 0.64 0.56 0.48 1.00" />
          </feComponentTransfer>
        </filter>

        {/* 4. Royal Sapphire Blue & 24K Gold (Piano, Love Penguin, Golden Hammer, Cricket) */}
        <filter id="medal-tone-sapphire-gold" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.04 0.12 0.28 1.00 0.98" />
            <feFuncG type="table" tableValues="0.10 0.34 0.72 0.84 0.99" />
            <feFuncB type="table" tableValues="0.28 0.88 0.96 0.36 1.00" />
          </feComponentTransfer>
        </filter>

        {/* 5. Emerald Jade & 24K Gold (Oil Tycoon, Wealthy, Iraq, Cricket) */}
        <filter id="medal-tone-emerald-crimson" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.03 0.08 0.74 1.00 1.00" />
            <feFuncG type="table" tableValues="0.16 0.58 0.68 0.85 1.00" />
            <feFuncB type="table" tableValues="0.10 0.36 0.28 0.34 0.98" />
          </feComponentTransfer>
        </filter>

        {/* 6. Ruby Crimson & 24K Gold (Wealth Club, Bahrain, Lucky777, Greedy #2/#3) */}
        <filter id="medal-tone-ruby-gold" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.22 0.76 0.94 1.00 1.00" />
            <feFuncG type="table" tableValues="0.04 0.14 0.56 0.84 0.99" />
            <feFuncB type="table" tableValues="0.07 0.20 0.20 0.34 0.95" />
          </feComponentTransfer>
        </filter>

        {/* 7. Platinum Cyan & Diamond Sapphire (Charm Celebrity) */}
        <filter id="medal-tone-platinum-cyan" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.05 0.14 0.32 0.88 0.98" />
            <feFuncG type="table" tableValues="0.14 0.44 0.78 0.92 0.99" />
            <feFuncB type="table" tableValues="0.34 0.92 0.98 0.98 1.00" />
          </feComponentTransfer>
        </filter>
      </defs>
    </svg>
  );
}

export interface MedalColorSpec {
  filterId: string;
  spatialOverlay: string;
  overlayOpacity: number;
}

const MEDAL_ID_SPECS: Record<string, MedalColorSpec> = {
  'gift-ice-fire': {
    filterId: 'medal-tone-ice-fire',
    spatialOverlay:
      'linear-gradient(90deg, rgba(14,165,233,0.95) 0%, rgba(56,189,248,0.88) 42%, rgba(251,146,60,0.85) 56%, rgba(239,68,68,0.95) 100%)',
    overlayOpacity: 0.86,
  },
  'gift-perfume': {
    filterId: 'medal-tone-amethyst-gold',
    spatialOverlay:
      'radial-gradient(circle at 50% 45%, rgba(232,121,249,0.9) 0%, rgba(168,85,247,0.8) 42%, rgba(250,204,21,0.75) 78%, rgba(244,114,182,0.85) 100%)',
    overlayOpacity: 0.72,
  },
  'gift-love-palace': {
    filterId: 'medal-tone-royal-pink',
    spatialOverlay:
      'linear-gradient(180deg, rgba(168,85,247,0.8) 0%, rgba(244,114,182,0.9) 48%, rgba(250,204,21,0.75) 75%, rgba(225,29,72,0.9) 100%)',
    overlayOpacity: 0.68,
  },
  'gift-wedding': {
    filterId: 'medal-tone-royal-pink',
    spatialOverlay:
      'radial-gradient(circle at 50% 42%, rgba(251,191,36,0.75) 0%, rgba(244,114,182,0.88) 52%, rgba(225,29,72,0.9) 100%)',
    overlayOpacity: 0.65,
  },
  'gift-rose-rings': {
    filterId: 'medal-tone-royal-pink',
    spatialOverlay:
      'radial-gradient(circle at 50% 48%, rgba(251,113,133,0.95) 0%, rgba(244,63,94,0.88) 52%, rgba(250,204,21,0.82) 100%)',
    overlayOpacity: 0.7,
  },
  'gift-waltz': {
    filterId: 'medal-tone-royal-pink',
    spatialOverlay:
      'linear-gradient(135deg, rgba(236,72,153,0.9) 0%, rgba(168,85,247,0.82) 52%, rgba(250,204,21,0.82) 100%)',
    overlayOpacity: 0.7,
  },
  'gift-bear-bouquet': {
    filterId: 'medal-tone-royal-pink',
    spatialOverlay:
      'radial-gradient(circle at 50% 44%, rgba(245,158,11,0.82) 0%, rgba(244,114,182,0.9) 55%, rgba(225,29,72,0.88) 100%)',
    overlayOpacity: 0.66,
  },
  'gift-piano-music': {
    filterId: 'medal-tone-sapphire-gold',
    spatialOverlay:
      'linear-gradient(135deg, rgba(139,92,246,0.88) 0%, rgba(37,99,235,0.85) 52%, rgba(250,204,21,0.85) 100%)',
    overlayOpacity: 0.74,
  },
  'gift-love-penguin': {
    filterId: 'medal-tone-sapphire-gold',
    spatialOverlay:
      'radial-gradient(circle at 38% 52%, rgba(244,114,182,0.88) 0%, rgba(56,189,248,0.9) 48%, rgba(37,99,235,0.86) 100%)',
    overlayOpacity: 0.72,
  },
  'gift-floats': {
    filterId: 'medal-tone-amethyst-gold',
    spatialOverlay:
      'linear-gradient(135deg, rgba(20,184,166,0.88) 0%, rgba(251,113,133,0.9) 55%, rgba(250,204,21,0.85) 100%)',
    overlayOpacity: 0.74,
  },
  'gift-fireworks': {
    filterId: 'medal-tone-amethyst-gold',
    spatialOverlay:
      'conic-gradient(from 45deg at 50% 45%, rgba(236,72,153,0.92), rgba(56,189,248,0.92), rgba(250,204,21,0.9), rgba(168,85,247,0.92), rgba(236,72,153,0.92))',
    overlayOpacity: 0.78,
  },
  'gift-golden-hammer': {
    filterId: 'medal-tone-sapphire-gold',
    spatialOverlay:
      'radial-gradient(circle at 50% 46%, rgba(250,204,21,0.95) 0%, rgba(245,158,11,0.82) 38%, rgba(37,99,235,0.88) 76%, rgba(220,38,38,0.85) 100%)',
    overlayOpacity: 0.74,
  },
  'gift-wealthy': {
    filterId: 'medal-tone-emerald-crimson',
    spatialOverlay:
      'radial-gradient(circle at 50% 44%, rgba(250,204,21,0.88) 0%, rgba(16,185,129,0.86) 54%, rgba(30,64,175,0.85) 100%)',
    overlayOpacity: 0.7,
  },
  'gift-wealth-club': {
    filterId: 'medal-tone-ruby-gold',
    spatialOverlay:
      'linear-gradient(120deg, rgba(37,99,235,0.86) 0%, rgba(250,204,21,0.84) 48%, rgba(225,29,72,0.9) 100%)',
    overlayOpacity: 0.72,
  },
  'gift-oil-tycoon': {
    filterId: 'medal-tone-emerald-crimson',
    spatialOverlay:
      'linear-gradient(160deg, rgba(250,204,21,0.88) 0%, rgba(16,185,129,0.88) 54%, rgba(217,119,6,0.88) 100%)',
    overlayOpacity: 0.7,
  },
  'gift-iraq': {
    filterId: 'medal-tone-emerald-crimson',
    spatialOverlay:
      'linear-gradient(135deg, rgba(220,38,38,0.88) 0%, rgba(250,204,21,0.82) 48%, rgba(16,185,129,0.92) 100%)',
    overlayOpacity: 0.76,
  },
  'gift-bahrain': {
    filterId: 'medal-tone-ruby-gold',
    spatialOverlay:
      'linear-gradient(135deg, rgba(220,38,38,0.92) 0%, rgba(250,204,21,0.86) 60%, rgba(185,28,28,0.92) 100%)',
    overlayOpacity: 0.74,
  },
  'charm-celebrity': {
    filterId: 'medal-tone-platinum-cyan',
    spatialOverlay:
      'radial-gradient(circle at 50% 48%, rgba(236,72,153,0.88) 0%, rgba(56,189,248,0.92) 45%, rgba(99,102,241,0.88) 100%)',
    overlayOpacity: 0.76,
  },
  'billionaire-cricket': {
    filterId: 'medal-tone-sapphire-gold',
    spatialOverlay:
      'linear-gradient(180deg, rgba(37,99,235,0.9) 0%, rgba(16,185,129,0.9) 62%, rgba(250,204,21,0.88) 100%)',
    overlayOpacity: 0.76,
  },
  'lucky-777': {
    filterId: 'medal-tone-ruby-gold',
    spatialOverlay:
      'linear-gradient(135deg, rgba(220,38,38,0.92) 0%, rgba(250,204,21,0.88) 50%, rgba(16,185,129,0.9) 100%)',
    overlayOpacity: 0.76,
  },
  'fighting-star': {
    filterId: 'medal-tone-ice-fire',
    spatialOverlay:
      'linear-gradient(135deg, rgba(37,99,235,0.92) 0%, rgba(249,115,22,0.9) 65%, rgba(250,204,21,0.88) 100%)',
    overlayOpacity: 0.76,
  },
  'pk-star': {
    filterId: 'medal-tone-amethyst-gold',
    spatialOverlay:
      'linear-gradient(90deg, rgba(168,85,247,0.92) 0%, rgba(250,204,21,0.82) 50%, rgba(239,68,68,0.92) 100%)',
    overlayOpacity: 0.8,
  },
  'act-cupid-5': {
    filterId: 'medal-tone-royal-pink',
    spatialOverlay:
      'radial-gradient(circle at 50% 42%, rgba(244,114,182,0.92) 0%, rgba(250,204,21,0.84) 55%, rgba(56,189,248,0.85) 100%)',
    overlayOpacity: 0.72,
  },
  'act-cupid-4': {
    filterId: 'medal-tone-royal-pink',
    spatialOverlay:
      'linear-gradient(135deg, rgba(236,72,153,0.9) 0%, rgba(168,85,247,0.85) 55%, rgba(250,204,21,0.85) 100%)',
    overlayOpacity: 0.72,
  },
  'act-cupid-3': {
    filterId: 'medal-tone-royal-pink',
    spatialOverlay:
      'linear-gradient(135deg, rgba(251,113,133,0.92) 0%, rgba(56,189,248,0.85) 60%, rgba(250,204,21,0.85) 100%)',
    overlayOpacity: 0.72,
  },
  'act-greedy-2': {
    filterId: 'medal-tone-ruby-gold',
    spatialOverlay:
      'linear-gradient(180deg, rgba(250,204,21,0.9) 0%, rgba(220,38,38,0.9) 55%, rgba(37,99,235,0.88) 100%)',
    overlayOpacity: 0.72,
  },
  'act-greedy-3': {
    filterId: 'medal-tone-ruby-gold',
    spatialOverlay:
      'linear-gradient(180deg, rgba(16,185,129,0.88) 0%, rgba(250,204,21,0.88) 55%, rgba(220,38,38,0.88) 100%)',
    overlayOpacity: 0.72,
  },
};

const THEME_FALLBACK_SPECS: Record<MedalColorTheme, MedalColorSpec> = {
  'royal-pink': {
    filterId: 'medal-tone-royal-pink',
    spatialOverlay: 'linear-gradient(135deg, rgba(244,114,182,0.88), rgba(250,204,21,0.82))',
    overlayOpacity: 0.68,
  },
  'royal-gold': {
    filterId: 'medal-tone-ruby-gold',
    spatialOverlay: 'linear-gradient(135deg, rgba(220,38,38,0.84), rgba(250,204,21,0.88))',
    overlayOpacity: 0.68,
  },
  'ice-fire': {
    filterId: 'medal-tone-ice-fire',
    spatialOverlay: 'linear-gradient(90deg, rgba(14,165,233,0.92), rgba(239,68,68,0.92))',
    overlayOpacity: 0.82,
  },
  'sapphire-gold': {
    filterId: 'medal-tone-sapphire-gold',
    spatialOverlay: 'linear-gradient(135deg, rgba(56,189,248,0.88), rgba(250,204,21,0.85))',
    overlayOpacity: 0.72,
  },
  'amethyst-gold': {
    filterId: 'medal-tone-amethyst-gold',
    spatialOverlay: 'linear-gradient(135deg, rgba(168,85,247,0.88), rgba(250,204,21,0.84))',
    overlayOpacity: 0.72,
  },
  'emerald-crimson': {
    filterId: 'medal-tone-emerald-crimson',
    spatialOverlay: 'linear-gradient(135deg, rgba(16,185,129,0.9), rgba(220,38,38,0.88))',
    overlayOpacity: 0.74,
  },
};

export function getMedalColorSpec(def: MedalDefinitionItem): MedalColorSpec {
  return (
    MEDAL_ID_SPECS[def.id] ??
    THEME_FALLBACK_SPECS[def.colorTheme ?? 'royal-gold']
  );
}
