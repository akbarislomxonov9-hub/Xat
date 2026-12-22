import { motion } from 'framer-motion';
import { uz } from '../../data/uz';

export type BunnyPhase = 'jump' | 'wave' | 'envelope' | 'idle';

interface BunnySvgProps {
  phase: BunnyPhase;
  className?: string;
  reducedMotion?: boolean;
  showHeartsBurst?: boolean;
}

const BURST_HEARTS = [
  { id: 'h1', x: -40, y: -68, scale: 0.96, rotate: -18, delay: 0.04, color: '#FF4D8D' },
  { id: 'h2', x: 34, y: -78, scale: 1.12, rotate: 16, delay: 0.14, color: '#FFC857' },
  { id: 'h3', x: -6, y: -96, scale: 0.85, rotate: -6, delay: 0.24, color: '#FF7AA8' },
  { id: 'h4', x: 54, y: -50, scale: 0.78, rotate: 24, delay: 0.32, color: '#C084FC' },
  { id: 'h5', x: -54, y: -46, scale: 0.72, rotate: -26, delay: 0.38, color: '#FFC857' },
  { id: 'h6', x: 18, y: -102, scale: 0.65, rotate: 14, delay: 0.44, color: '#FFE4F0' },
];

export function BunnySvg({
  phase,
  className = 'w-44 h-44',
  reducedMotion = false,
  showHeartsBurst = false,
}: BunnySvgProps) {
  const isWaving = phase === 'wave';
  const isPresentingEnvelope = phase === 'envelope' || phase === 'idle';
  const heartsVisible = (phase === 'envelope' || showHeartsBurst) && !reducedMotion;

  return (
    <motion.svg
      viewBox="0 0 220 220"
      role="img"
      aria-label={uz.intro.bunnyAria}
      className={className}
      initial={false}
      animate={
        reducedMotion
          ? { y: 0, scaleY: 1, scaleX: 1 }
          : phase === 'jump'
            ? {
                y: [115, -24, 4, 0],
                scaleX: [0.88, 0.94, 1.07, 1],
                scaleY: [1.14, 1.09, 0.92, 1],
              }
            : phase === 'wave'
              ? { y: [0, -10, 0, -5, 0], scaleX: [1, 1.03, 1], scaleY: [1, 0.97, 1] }
              : phase === 'envelope'
                ? { y: [0, -6, 0], scaleX: 1, scaleY: 1 }
                : { y: [0, -3.5, 0], scaleY: [1, 1.022, 1], scaleX: [1, 0.988, 1] }
      }
      transition={
        phase === 'jump'
          ? { duration: 0.82, times: [0, 0.56, 0.82, 1], ease: [0.22, 1, 0.36, 1] }
          : phase === 'idle'
            ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.68, ease: [0.22, 1, 0.36, 1] }
      }
    >
      <defs>
        <radialGradient id="xat-fur-head" cx="45%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#FFF5FA" />
          <stop offset="100%" stopColor="#E9D6F0" />
        </radialGradient>
        <radialGradient id="xat-fur-body" cx="50%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="78%" stopColor="#FFF1F7" />
          <stop offset="100%" stopColor="#E3CCE8" />
        </radialGradient>
        <linearGradient id="xat-ear-inner" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FF9EC4" />
          <stop offset="100%" stopColor="#FF5796" />
        </linearGradient>
        <linearGradient id="xat-envelope-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF9F4" />
          <stop offset="100%" stopColor="#FFE1EC" />
        </linearGradient>
        <linearGradient id="xat-envelope-flap" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFD2E3" />
          <stop offset="100%" stopColor="#FFB8D2" />
        </linearGradient>
        <radialGradient id="xat-env-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFC857" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#FF4D8D" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FF4D8D" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Dynamic soft floor shadow */}
      <motion.ellipse
        cx="110"
        cy="199"
        rx="50"
        ry="9"
        fill="#0D0411"
        opacity="0.45"
        animate={
          reducedMotion
            ? { rx: 50, opacity: 0.45 }
            : phase === 'jump'
              ? { rx: [32, 26, 54, 50], opacity: [0.22, 0.16, 0.5, 0.45] }
              : phase === 'idle'
                ? { rx: [50, 45, 50], opacity: [0.46, 0.34, 0.46] }
                : { rx: 50, opacity: 0.45 }
        }
        transition={
          phase === 'idle'
            ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.7 }
        }
      />

      {/* Springy animated ears */}
      <g>
        <motion.g
          style={{ originX: '84px', originY: '82px' }}
          animate={
            reducedMotion
              ? { rotate: -6 }
              : isWaving
                ? { rotate: [-14, 0, -16, -6] }
                : phase === 'idle'
                  ? { rotate: [-6, -12, -5, -6] }
                  : isPresentingEnvelope
                    ? { rotate: [-9, -4, -6] }
                    : { rotate: [-20, -4, -6] }
          }
          transition={
            phase === 'idle'
              ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.1 }
              : { duration: 0.72, ease: 'easeInOut' }
          }
        >
          <ellipse cx="78" cy="48" rx="18" ry="38" fill="url(#xat-fur-head)" />
          <ellipse cx="78" cy="50" rx="9.5" ry="26" fill="url(#xat-ear-inner)" />
        </motion.g>

        <motion.g
          style={{ originX: '136px', originY: '82px' }}
          animate={
            reducedMotion
              ? { rotate: 6 }
              : isWaving
                ? { rotate: [15, -1, 13, 6] }
                : phase === 'idle'
                  ? { rotate: [6, 13, 5, 6] }
                  : isPresentingEnvelope
                    ? { rotate: [10, 5, 8] }
                    : { rotate: [20, 4, 6] }
          }
          transition={
            phase === 'idle'
              ? { duration: 3.1, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.7 }
              : { duration: 0.72, ease: 'easeInOut' }
          }
        >
          <ellipse cx="142" cy="48" rx="18" ry="38" fill="url(#xat-fur-head)" />
          <ellipse cx="142" cy="50" rx="9.5" ry="26" fill="url(#xat-ear-inner)" />
        </motion.g>
      </g>

      {/* Body & cute feet */}
      <ellipse cx="110" cy="158" rx="44" ry="38" fill="url(#xat-fur-body)" />
      <ellipse cx="86" cy="191" rx="15" ry="9.5" fill="url(#xat-fur-head)" />
      <ellipse cx="134" cy="191" rx="15" ry="9.5" fill="url(#xat-fur-head)" />
      <ellipse cx="110" cy="161" rx="26" ry="22" fill="#FFFFFF" opacity="0.82" />

      {/* Left arm */}
      <motion.g
        style={{ originX: '72px', originY: '148px' }}
        animate={
          reducedMotion
            ? { rotate: 16 }
            : isPresentingEnvelope
              ? { rotate: phase === 'idle' ? [26, 31, 26] : 28, y: -2 }
              : { rotate: 12, y: 0 }
        }
        transition={
          phase === 'idle'
            ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <ellipse cx="64" cy="154" rx="13" ry="18" fill="url(#xat-fur-head)" />
        <ellipse cx="63" cy="161" rx="5.5" ry="4.5" fill="#FFB3CE" opacity="0.72" />
      </motion.g>

      {/* Right waving arm */}
      <motion.g
        style={{ originX: '148px', originY: '146px' }}
        animate={
          reducedMotion
            ? { rotate: -18 }
            : isWaving
              ? { rotate: [-42, -102, -30, -96, -42], y: -7 }
              : isPresentingEnvelope
                ? { rotate: phase === 'idle' ? [-26, -32, -26] : -28, y: -2 }
                : { rotate: -14, y: 0 }
        }
        transition={
          isWaving
            ? { duration: 1.0, ease: 'easeInOut' }
            : phase === 'idle'
              ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <ellipse cx="158" cy="148" rx="13" ry="18" fill="url(#xat-fur-head)" />
        <ellipse cx="159" cy="140" rx="5.5" ry="4.5" fill="#FFB3CE" opacity="0.78" />
      </motion.g>

      {/* Round bunny head */}
      <ellipse cx="110" cy="106" rx="52" ry="44" fill="url(#xat-fur-head)" />

      {/* Warm rosy cheeks with gentle idle glow */}
      <motion.ellipse
        cx="76"
        cy="116"
        rx="11"
        ry="6.8"
        fill="#FF6E9F"
        animate={
          reducedMotion
            ? { opacity: 0.42 }
            : { opacity: isWaving || showHeartsBurst ? [0.55, 0.72, 0.55] : [0.36, 0.5, 0.36] }
        }
        transition={{ duration: 2.2, repeat: Infinity }}
      />
      <motion.ellipse
        cx="144"
        cy="116"
        rx="11"
        ry="6.8"
        fill="#FF6E9F"
        animate={
          reducedMotion
            ? { opacity: 0.42 }
            : { opacity: isWaving || showHeartsBurst ? [0.55, 0.72, 0.55] : [0.36, 0.5, 0.36] }
        }
        transition={{ duration: 2.2, repeat: Infinity }}
      />

      {/* Left eye with natural periodic blink */}
      <motion.g
        style={{ originX: '91px', originY: '104px' }}
        animate={
          reducedMotion
            ? { scaleY: 1 }
            : { scaleY: [1, 1, 1, 0.12, 1, 1] }
        }
        transition={{ duration: 4.2, times: [0, 0.44, 0.47, 0.5, 0.53, 1], repeat: Infinity }}
      >
        <circle cx="91" cy="104" r="7.5" fill="#2A1230" />
        <circle cx="88.5" cy="101.2" r="2.7" fill="#FFFFFF" />
        <circle cx="93.5" cy="106.5" r="1.3" fill="#FFFFFF" opacity="0.82" />
      </motion.g>

      {/* Right eye (blinks naturally OR winks joyfully!) */}
      <motion.g
        animate={
          isWaving || showHeartsBurst
            ? { opacity: 0, scaleY: 0.2 }
            : reducedMotion
              ? { opacity: 1, scaleY: 1 }
              : { opacity: 1, scaleY: [1, 1, 1, 0.12, 1, 1] }
        }
        style={{ originX: '129px', originY: '104px' }}
        transition={
          isWaving || showHeartsBurst
            ? { duration: 0.14 }
            : { duration: 4.2, times: [0, 0.44, 0.47, 0.5, 0.53, 1], repeat: Infinity }
        }
      >
        <circle cx="129" cy="104" r="7.5" fill="#2A1230" />
        <circle cx="126.5" cy="101.2" r="2.7" fill="#FFFFFF" />
        <circle cx="131.5" cy="106.5" r="1.3" fill="#FFFFFF" opacity="0.82" />
      </motion.g>

      {/* Happy wink arc */}
      <motion.path
        d="M 121 106 Q 129 96 137 106"
        fill="none"
        stroke="#2A1230"
        strokeWidth="4.2"
        strokeLinecap="round"
        initial={false}
        animate={
          isWaving || showHeartsBurst
            ? { opacity: 1, pathLength: 1 }
            : { opacity: 0, pathLength: 0.3 }
        }
        transition={{ duration: 0.18 }}
      />

      {/* Cute nose & mouth */}
      <path
        d="M 105.5 113 Q 110 110 114.5 113 Q 112 117.5 110 117.5 Q 108 117.5 105.5 113 Z"
        fill="#FF5C93"
      />
      <path
        d="M 101 122.5 Q 105.5 127 110 121.5 Q 114.5 127 119 122.5"
        fill="none"
        stroke="#3A1A42"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Envelope with shimmering halo */}
      <motion.g
        style={{ originX: '110px', originY: '160px' }}
        initial={false}
        animate={
          isPresentingEnvelope
            ? {
                opacity: 1,
                scale: phase === 'envelope' ? [0.65, 1.1, 1] : 1,
                y: phase === 'envelope' ? [16, -8, -4] : 0,
              }
            : { opacity: 0, scale: 0.5, y: 20 }
        }
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        {!reducedMotion && isPresentingEnvelope && (
          <motion.circle
            cx="110"
            cy="161"
            r="46"
            fill="url(#xat-env-halo)"
            animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.6, 0.95, 0.6] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '110px', originY: '161px' }}
          />
        )}
        <rect
          x="74"
          y="138"
          width="72"
          height="46"
          rx="9"
          fill="url(#xat-envelope-body)"
          stroke="#F4B2CC"
          strokeWidth="2"
        />
        <path
          d="M 78 142 L 110 165 L 142 142"
          fill="url(#xat-envelope-flap)"
          stroke="#F4B2CC"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <motion.path
          d="M110 170.5l-1.15-1.05C104.8 165.8 102 163.3 102 160.2c0-2.5 1.9-4.4 4.4-4.4 1.4 0 2.7.65 3.6 1.7.9-1.05 2.2-1.7 3.6-1.7 2.5 0 4.4 1.9 4.4 4.4 0 3.1-2.8 5.6-6.85 9.25L110 170.5z"
          fill="#FF4D8D"
          animate={
            reducedMotion
              ? { scale: 1 }
              : { scale: [1, 1.2, 1] }
          }
          style={{ originX: '110px', originY: '162px' }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.g>

      {/* Joyful hearts & sparkles burst */}
      {heartsVisible &&
        BURST_HEARTS.map((heart) => (
          <motion.g
            key={`${heart.id}-${phase}-${showHeartsBurst ? 'burst' : 'intro'}`}
            initial={{ opacity: 0, x: 110, y: 146, scale: 0.2, rotate: 0 }}
            animate={{
              opacity: [0, 1, 0.92, 0],
              x: 110 + heart.x,
              y: 146 + heart.y,
              scale: heart.scale,
              rotate: heart.rotate,
            }}
            transition={{
              duration: 1.15,
              delay: heart.delay,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <path
              d="M0 9.5L-1.2 8.4C-5.5 4.5 -8.3 1.9 -8.3 -1.2C-8.3 -3.8 -6.3 -5.8 -3.7 -5.8C-2.2 -5.8 -0.8 -5.1 0 -4C0.8 -5.1 2.2 -5.8 3.7 -5.8C6.3 -5.8 8.3 -3.8 8.3 -1.2C8.3 1.9 5.5 4.5 1.2 8.4L0 9.5Z"
              fill={heart.color}
            />
          </motion.g>
        ))}
    </motion.svg>
  );
}
