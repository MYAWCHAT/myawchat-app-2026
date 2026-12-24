import { motion } from 'motion/react';

interface CrystalGem3DProps {
  variant: 'wealth' | 'charm';
  size?: number;
}

export function CrystalGem3D({ variant, size = 104 }: CrystalGem3DProps) {
  const isWealth = variant === 'wealth';

  return (
    <div
      className="relative flex items-center justify-center select-none shrink-0"
      style={{ width: size, height: size, perspective: 720 }}
      aria-hidden="true"
    >
      {/* Ambient crystal halo */}
      <motion.div
        animate={{ opacity: [0.45, 0.8, 0.45], scale: [0.94, 1.06, 0.94] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute inset-2 rounded-full blur-xl ${
          isWealth
            ? 'bg-radial from-[#38BDF8]/45 via-[#2563EB]/25 to-transparent'
            : 'bg-radial from-[#F472B6]/45 via-[#A855F7]/25 to-transparent'
        }`}
      />

      {/* 3D Rotating Faceted Gem */}
      <motion.div
        animate={{
          rotateY: [-14, 16, -14],
          rotateX: [6, -8, 6],
          y: [-3, 3, -3],
        }}
        transition={{
          duration: 5.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative w-full h-full flex items-center justify-center"
      >
        <svg
          viewBox="0 0 120 120"
          className="w-[88%] h-[88%] drop-shadow-[0_12px_20px_rgba(0,0,0,0.55)]"
        >
          <defs>
            {isWealth ? (
              <>
                <linearGradient id="gemOuterTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E0F2FE" />
                  <stop offset="45%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
                <linearGradient id="gemLeftFacet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7DD3FC" />
                  <stop offset="100%" stopColor="#1E40AF" />
                </linearGradient>
                <linearGradient id="gemRightFacet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0284C7" />
                  <stop offset="100%" stopColor="#172554" />
                </linearGradient>
                <linearGradient id="gemCore" x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stopColor="#BAE6FD" />
                  <stop offset="50%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#1E3A8A" />
                </linearGradient>
                <linearGradient id="gemBezel" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF6D1" />
                  <stop offset="50%" stopColor="#D4AF37" />
                  <stop offset="100%" stopColor="#926A18" />
                </linearGradient>
              </>
            ) : (
              <>
                <linearGradient id="gemOuterTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FCE7F3" />
                  <stop offset="45%" stopColor="#F472B6" />
                  <stop offset="100%" stopColor="#7E22CE" />
                </linearGradient>
                <linearGradient id="gemLeftFacet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FBCFE8" />
                  <stop offset="100%" stopColor="#9333EA" />
                </linearGradient>
                <linearGradient id="gemRightFacet" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#DB2777" />
                  <stop offset="100%" stopColor="#4C1D95" />
                </linearGradient>
                <linearGradient id="gemCore" x1="20%" y1="0%" x2="80%" y2="100%">
                  <stop offset="0%" stopColor="#FDF2F8" />
                  <stop offset="50%" stopColor="#EC4899" />
                  <stop offset="100%" stopColor="#6B21A8" />
                </linearGradient>
                <linearGradient id="gemBezel" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFE4F3" />
                  <stop offset="50%" stopColor="#F472B6" />
                  <stop offset="100%" stopColor="#A855F7" />
                </linearGradient>
              </>
            )}
          </defs>

          {/* Subtle octagonal metallic halo rim */}
          <polygon
            points="60,6 96,24 112,60 96,96 60,114 24,96 8,60 24,24"
            fill="none"
            stroke="url(#gemBezel)"
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />

          {/* Main Crystal Outer Silhouette (Octagonal Diamond Cut) */}
          <polygon
            points="60,12 96,34 102,68 60,108 18,68 24,34"
            fill="url(#gemOuterTop)"
          />

          {/* Left upper & lower facets */}
          <polygon points="60,12 24,34 42,46" fill="#FFFFFF" fillOpacity="0.45" />
          <polygon points="24,34 18,68 42,46" fill="url(#gemLeftFacet)" />
          <polygon points="18,68 60,108 42,74" fill="url(#gemRightFacet)" fillOpacity="0.85" />
          <polygon points="18,68 42,46 42,74" fill="url(#gemLeftFacet)" fillOpacity="0.9" />

          {/* Right upper & lower facets */}
          <polygon points="60,12 96,34 78,46" fill="url(#gemLeftFacet)" fillOpacity="0.85" />
          <polygon points="96,34 102,68 78,46" fill="url(#gemRightFacet)" />
          <polygon points="102,68 60,108 78,74" fill="url(#gemRightFacet)" />
          <polygon points="102,68 78,46 78,74" fill="url(#gemCore)" fillOpacity="0.88" />

          {/* Center Table Facet */}
          <polygon
            points="60,26 78,46 78,74 60,92 42,74 42,46"
            fill="url(#gemCore)"
            stroke="#FFFFFF"
            strokeOpacity="0.55"
            strokeWidth="0.9"
          />

          {/* Internal Specular Triangle Prism */}
          <polygon points="60,26 78,46 42,46" fill="#FFFFFF" fillOpacity="0.35" />
          <polygon points="42,74 78,74 60,92" fill="#000000" fillOpacity="0.22" />
          <polygon points="60,12 78,46 60,26 42,46" fill="#FFFFFF" fillOpacity="0.3" />

          {/* Crisp facet lines */}
          <g stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="0.65">
            <line x1="60" y1="12" x2="60" y2="26" />
            <line x1="60" y1="92" x2="60" y2="108" />
            <line x1="24" y1="34" x2="42" y2="46" />
            <line x1="96" y1="34" x2="78" y2="46" />
            <line x1="18" y1="68" x2="42" y2="74" />
            <line x1="102" y1="68" x2="78" y2="74" />
          </g>
        </svg>

        {/* Sweeping specular shine */}
        <motion.div
          animate={{ x: ['-120%', '140%'], opacity: [0, 0.75, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
        >
          <div className="h-full w-8 bg-gradient-to-r from-transparent via-white/55 to-transparent -skew-x-20" />
        </motion.div>
      </motion.div>

      {/* Subtle twinkling star glints around gem */}
      <motion.svg
        viewBox="0 0 24 24"
        animate={{ scale: [0.6, 1.15, 0.6], opacity: [0.35, 1, 0.35], rotate: [0, 45, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-2 right-2 w-4 h-4 text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
      >
        <path
          fill="currentColor"
          d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
        />
      </motion.svg>

      <motion.svg
        viewBox="0 0 24 24"
        animate={{ scale: [0.5, 1, 0.5], opacity: [0.25, 0.9, 0.25] }}
        transition={{ duration: 2.8, delay: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute bottom-3 left-2 w-3 h-3 ${
          isWealth ? 'text-[#BAE6FD]' : 'text-[#FBCFE8]'
        }`}
      >
        <path
          fill="currentColor"
          d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
        />
      </motion.svg>
    </div>
  );
}
