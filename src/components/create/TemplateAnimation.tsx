import { motion } from 'framer-motion';
import type {
  CoreAnimationType,
  ParticleType,
} from '../../data/templates';

interface TemplateAnimationProps {
  animation: CoreAnimationType;
  particleType: ParticleType;
  primaryColor: string;
  secondaryColor: string;
  reducedMotion?: boolean;
  active?: boolean;
  compact?: boolean;
}

const PARTICLE_SEEDS = [
  { id: 0, x: -94, y: -68, delay: 0.0, size: 13, rotate: -26, dur: 2.3 },
  { id: 1, x: 88, y: -76, delay: 0.14, size: 15, rotate: 24, dur: 2.1 },
  { id: 2, x: -48, y: -102, delay: 0.28, size: 11, rotate: 16, dur: 2.5 },
  { id: 3, x: 46, y: -96, delay: 0.08, size: 12, rotate: -18, dur: 2.2 },
  { id: 4, x: -112, y: -24, delay: 0.36, size: 10, rotate: -34, dur: 2.6 },
  { id: 5, x: 108, y: -32, delay: 0.22, size: 13, rotate: 32, dur: 2.4 },
  { id: 6, x: 0, y: -110, delay: 0.18, size: 14, rotate: 8, dur: 2.2 },
  { id: 7, x: -64, y: -42, delay: 0.42, size: 9, rotate: -14, dur: 2.0 },
  { id: 8, x: 66, y: -44, delay: 0.32, size: 10, rotate: 20, dur: 2.1 },
  { id: 9, x: -84, y: 18, delay: 0.5, size: 9, rotate: -42, dur: 2.4 },
  { id: 10, x: 84, y: 16, delay: 0.46, size: 10, rotate: 40, dur: 2.5 },
  { id: 11, x: -24, y: -78, delay: 0.62, size: 8, rotate: 12, dur: 1.9 },
  { id: 12, x: 26, y: -74, delay: 0.56, size: 9, rotate: -10, dur: 2.0 },
  { id: 13, x: -120, y: -56, delay: 0.7, size: 8, rotate: -20, dur: 2.7 },
  { id: 14, x: 118, y: -58, delay: 0.66, size: 8, rotate: 22, dur: 2.6 },
];

const TWINKLE_SEEDS = [
  { id: 0, x: -76, y: -48, delay: 0.0, size: 10 },
  { id: 1, x: 78, y: -52, delay: 0.5, size: 11 },
  { id: 2, x: -58, y: 24, delay: 0.9, size: 8 },
  { id: 3, x: 62, y: 28, delay: 0.3, size: 9 },
  { id: 4, x: 0, y: -74, delay: 0.7, size: 9 },
];

function ParticleGlyph({
  type,
  color,
  size,
}: {
  type: ParticleType;
  color: string;
  size: number;
}) {
  if (type === 'yurak') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }
  if (type === 'yulduz') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <path d="M12 1.8l2.7 6.3 6.8.6-5.2 4.5 1.6 6.7L12 16.4 6.1 19.9l1.6-6.7-5.2-4.5 6.8-.6L12 1.8z" />
      </svg>
    );
  }
  if (type === 'gulbarg') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <path d="M12 2C6.8 5.4 3.8 10.6 6.4 16.2c2.1 4.6 8.8 6 11.3 1.3C20.6 12 17.2 5.5 12 2z" />
      </svg>
    );
  }
  return (
    <span
      className="block rounded-[3px] shadow-sm"
      style={{
        width: `${size}px`,
        height: `${Math.max(5, Math.round(size * 0.5))}px`,
        backgroundColor: color,
      }}
    />
  );
}

function SparkleStar({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 0L14.4 9.6L24 12L14.4 14.4L12 24L9.6 14.4L0 12L9.6 9.6L12 0Z" />
    </svg>
  );
}

export function TemplateAnimation({
  animation,
  particleType,
  primaryColor,
  secondaryColor,
  reducedMotion = false,
  active = true,
  compact = false,
}: TemplateAnimationProps) {
  const scaleFactor = compact ? 0.58 : 1;
  const uid = `${animation}-${particleType}-${primaryColor.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center overflow-hidden ${
        compact ? 'h-32 w-full' : 'h-52 w-full'
      }`}
    >
      {/* Soft breathing ambient aura */}
      <motion.div
        className="pointer-events-none absolute rounded-full blur-2xl"
        style={{
          width: compact ? '120px' : '210px',
          height: compact ? '120px' : '210px',
          background: `radial-gradient(circle, ${primaryColor}55 0%, ${secondaryColor}28 45%, transparent 72%)`,
        }}
        animate={
          reducedMotion || !active
            ? { opacity: 0.45, scale: 1 }
            : { opacity: [0.38, 0.78, 0.42], scale: [0.88, 1.18, 0.92] }
        }
        transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Secondary faint halo ring */}
      {active && !reducedMotion && (
        <motion.span
          className="pointer-events-none absolute rounded-full border"
          style={{
            width: compact ? '86px' : '142px',
            height: compact ? '86px' : '142px',
            borderColor: `${secondaryColor}44`,
          }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: [0, 0.65, 0], scale: [0.6, 1.38, 1.6] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
        />
      )}

      {/* Twinkling 4-point sparkles */}
      {active &&
        TWINKLE_SEEDS.map((s, idx) => (
          <motion.span
            key={`tw-${s.id}`}
            className="pointer-events-none absolute"
            style={{
              transform: `translate(${s.x * scaleFactor}px, ${s.y * scaleFactor}px)`,
            }}
            animate={
              reducedMotion
                ? { opacity: 0.65 }
                : { opacity: [0, 1, 0], scale: [0.3, 1.25, 0.3], rotate: [0, 45, 90] }
            }
            transition={{
              duration: 1.8,
              delay: s.delay,
              repeat: reducedMotion ? 0 : Infinity,
              repeatDelay: 0.9,
              ease: 'easeInOut',
            }}
          >
            <SparkleStar
              size={Math.round(s.size * (compact ? 0.8 : 1.15))}
              color={idx % 2 === 0 ? '#FFF5F8' : secondaryColor}
            />
          </motion.span>
        ))}

      {/* Layered particle fountain */}
      {active &&
        PARTICLE_SEEDS.map((p, idx) => (
          <motion.span
            key={`${particleType}-${p.id}`}
            className="pointer-events-none absolute"
            initial={
              reducedMotion
                ? {
                    opacity: 0.72,
                    x: p.x * scaleFactor,
                    y: p.y * 0.45 * scaleFactor,
                    rotate: p.rotate,
                  }
                : { opacity: 0, x: 0, y: 14, scale: 0.25, rotate: 0 }
            }
            animate={
              reducedMotion
                ? { opacity: 0.72 }
                : {
                    opacity: [0, 1, 0.9, 0],
                    x: [0, p.x * 0.55 * scaleFactor, p.x * scaleFactor],
                    y: [16, p.y * 0.75 * scaleFactor, p.y * scaleFactor],
                    scale: [0.25, 1.15, 0.78],
                    rotate: [0, p.rotate * 0.6, p.rotate],
                  }
            }
            transition={{
              duration: p.dur,
              delay: p.delay,
              repeat: reducedMotion ? 0 : Infinity,
              repeatDelay: 0.45,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <ParticleGlyph
              type={particleType}
              color={
                idx % 3 === 0
                  ? primaryColor
                  : idx % 3 === 1
                    ? secondaryColor
                    : '#FFF5F8'
              }
              size={Math.max(8, Math.round(p.size * (compact ? 0.8 : 1.12)))}
            />
          </motion.span>
        ))}

      {/* Detailed multi-layer centerpiece artwork */}
      <div
        className="relative z-10 flex items-center justify-center"
        style={{ transform: `scale(${compact ? 0.68 : 1.05})` }}
      >
        {animation === 'konvert' && (
          <motion.svg
            width="136"
            height="120"
            viewBox="0 0 136 120"
            animate={
              reducedMotion || !active
                ? undefined
                : { y: [0, -6, 0], rotate: [-1.5, 1.5, -1.5] }
            }
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <defs>
              <linearGradient id={`envBody-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF9FB" />
                <stop offset="100%" stopColor="#F5DCE8" />
              </linearGradient>
              <linearGradient id={`envSeal-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={primaryColor} />
                <stop offset="100%" stopColor={secondaryColor} />
              </linearGradient>
            </defs>

            {/* Shadow */}
            <ellipse cx="68" cy="108" rx="46" ry="7" fill="#0B030F" opacity="0.38" />

            {/* Rising inner letter card */}
            <motion.g
              animate={
                reducedMotion || !active ? undefined : { y: [10, -24, 10] }
              }
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect
                x="28"
                y="34"
                width="80"
                height="58"
                rx="8"
                fill="#FFFFFF"
                stroke={secondaryColor}
                strokeWidth="1.5"
              />
              <rect x="40" y="46" width="38" height="4" rx="2" fill={primaryColor} opacity="0.55" />
              <rect x="40" y="55" width="56" height="3.5" rx="1.7" fill="#D5B8C8" />
              <rect x="40" y="63" width="48" height="3.5" rx="1.7" fill="#E3CDD9" />
              <circle cx="96" cy="48" r="4" fill={secondaryColor} opacity="0.7" />
            </motion.g>

            {/* Envelope back & flap */}
            <rect
              x="14"
              y="44"
              width="108"
              height="62"
              rx="12"
              fill={`url(#envBody-${uid})`}
              stroke={primaryColor}
              strokeWidth="2.2"
            />

            {/* Side fold triangles */}
            <path d="M16 47 L64 78 L16 103 Z" fill="#F0D4E3" opacity="0.65" />
            <path d="M120 47 L72 78 L120 103 Z" fill="#EBD0DF" opacity="0.65" />

            {/* Animated opening flap */}
            <motion.path
              d="M16 47 L68 82 L120 47"
              fill={`url(#envSeal-${uid})`}
              fillOpacity="0.28"
              stroke={primaryColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
              animate={
                reducedMotion || !active
                  ? undefined
                  : {
                      d: [
                        'M16 47 L68 82 L120 47',
                        'M16 47 L68 8 L120 47',
                        'M16 47 L68 82 L120 47',
                      ],
                    }
              }
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Glowing wax heart seal */}
            <motion.g
              animate={
                reducedMotion || !active ? undefined : { scale: [1, 1.12, 1] }
              }
              style={{ originX: '68px', originY: '78px' }}
              transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
            >
              <circle cx="68" cy="78" r="13" fill={`url(#envSeal-${uid})`} />
              <circle cx="68" cy="78" r="10.5" fill="none" stroke="#FFF5F8" strokeOpacity="0.45" strokeWidth="1" />
              <path
                d="M68 83.2l-1-0.9C63.5 79.1 61.5 77.2 61.5 75c0-1.9 1.5-3.3 3.3-3.3 1.1 0 2.1.5 3.2 1.4 1.1-.9 2.1-1.4 3.2-1.4 1.8 0 3.3 1.4 3.3 3.3 0 2.2-2 4.1-5.5 7.3L68 83.2z"
                fill="#FFF5F8"
              />
            </motion.g>
          </motion.svg>
        )}

        {animation === 'atirgul' && (
          <motion.svg
            width="124"
            height="128"
            viewBox="0 0 124 128"
            animate={
              reducedMotion || !active
                ? undefined
                : { rotate: [-4, 4, -4], scale: [0.96, 1.05, 0.96] }
            }
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <defs>
              <radialGradient id={`roseOuter-${uid}`} cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor={secondaryColor} />
                <stop offset="100%" stopColor={primaryColor} />
              </radialGradient>
              <linearGradient id={`roseStem-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>

            {/* Stem & shaded leaves */}
            <path d="M62 66 Q58 92 62 118" stroke={`url(#roseStem-${uid})`} strokeWidth="5" strokeLinecap="round" fill="none" />
            <motion.path
              d="M60 88 Q36 74 28 92 Q45 104 60 92"
              fill="#10B981"
              animate={reducedMotion || !active ? undefined : { rotate: [-3, 3, -3] }}
              style={{ originX: '60px', originY: '90px' }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M61 82 Q86 68 96 86 Q78 98 61 86"
              fill="#34D399"
              animate={reducedMotion || !active ? undefined : { rotate: [3, -3, 3] }}
              style={{ originX: '61px', originY: '84px' }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Sepals */}
            <path d="M44 62 Q62 76 80 62 Q62 68 44 62 Z" fill="#059669" />

            {/* Outer blooming petals */}
            <motion.g
              animate={reducedMotion || !active ? undefined : { scale: [0.92, 1.07, 0.92] }}
              style={{ originX: '62px', originY: '42px' }}
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
            >
              {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
                <ellipse
                  key={deg}
                  cx="62"
                  cy="28"
                  rx="16"
                  ry="20"
                  fill={`url(#roseOuter-${uid})`}
                  opacity={idx % 2 === 0 ? 0.92 : 0.78}
                  transform={`rotate(${deg} 62 44)`}
                />
              ))}
            </motion.g>

            {/* Inner swirl core */}
            <circle cx="62" cy="44" r="19" fill={primaryColor} />
            <path
              d="M49 44 C49 34 73 32 74 44 C75 54 56 58 52 48 C50 42 62 36 66 43 C68 47 60 50 58 46"
              stroke="#FFF5F8"
              strokeOpacity="0.65"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Dewdrop glint */}
            <circle cx="72" cy="36" r="3.2" fill="#FFF5F8" opacity="0.88" />
          </motion.svg>
        )}

        {animation === 'mushakbozlik' && (
          <motion.svg width="136" height="128" viewBox="0 0 136 128">
            {/* Primary grand burst */}
            <motion.g
              style={{ originX: '68px', originY: '64px' }}
              animate={
                reducedMotion || !active
                  ? { scale: 1, opacity: 1 }
                  : { scale: [0.35, 1.15, 0.96], opacity: [0.2, 1, 0] }
              }
              transition={{ duration: 2.1, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
            >
              {Array.from({ length: 12 }).map((_, idx) => {
                const angle = (idx * 30 * Math.PI) / 180;
                const rInner = idx % 2 === 0 ? 18 : 12;
                const rOuter = idx % 2 === 0 ? 52 : 36;
                return (
                  <g key={idx}>
                    <line
                      x1={68 + Math.cos(angle) * rInner}
                      y1={64 + Math.sin(angle) * rInner}
                      x2={68 + Math.cos(angle) * rOuter}
                      y2={64 + Math.sin(angle) * rOuter}
                      stroke={idx % 2 === 0 ? primaryColor : secondaryColor}
                      strokeWidth={idx % 2 === 0 ? 4.5 : 3.2}
                      strokeLinecap="round"
                    />
                    <circle
                      cx={68 + Math.cos(angle) * (rOuter + 5)}
                      cy={64 + Math.sin(angle) * (rOuter + 5)}
                      r={idx % 2 === 0 ? 3.8 : 2.8}
                      fill="#FFF5F8"
                    />
                  </g>
                );
              })}
            </motion.g>

            {/* Secondary delayed burst */}
            <motion.g
              style={{ originX: '34px', originY: '36px' }}
              animate={
                reducedMotion || !active
                  ? { scale: 0.7, opacity: 0.7 }
                  : { scale: [0.2, 1.05, 0.8], opacity: [0, 1, 0] }
              }
              transition={{ duration: 1.9, delay: 0.7, repeat: Infinity, ease: 'easeOut' }}
            >
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const a = (deg * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={34 + Math.cos(a) * 6}
                    y1={36 + Math.sin(a) * 6}
                    x2={34 + Math.cos(a) * 20}
                    y2={36 + Math.sin(a) * 20}
                    stroke={secondaryColor}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                );
              })}
            </motion.g>

            <motion.g
              style={{ originX: '104px', originY: '42px' }}
              animate={
                reducedMotion || !active
                  ? { scale: 0.65, opacity: 0.7 }
                  : { scale: [0.2, 1.05, 0.8], opacity: [0, 1, 0] }
              }
              transition={{ duration: 2.0, delay: 1.15, repeat: Infinity, ease: 'easeOut' }}
            >
              {[0, 60, 120, 180, 240, 300].map((deg) => {
                const a = (deg * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={104 + Math.cos(a) * 5}
                    y1={42 + Math.sin(a) * 5}
                    x2={104 + Math.cos(a) * 18}
                    y2={42 + Math.sin(a) * 18}
                    stroke={primaryColor}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                );
              })}
            </motion.g>

            <motion.circle
              cx="68"
              cy="64"
              r="11"
              fill={secondaryColor}
              animate={reducedMotion || !active ? undefined : { scale: [0.75, 1.25, 0.85] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <circle cx="68" cy="64" r="5.5" fill="#FFF5F8" />
          </motion.svg>
        )}

        {animation === 'yulduzlar' && (
          <motion.svg width="138" height="122" viewBox="0 0 138 122">
            <defs>
              <linearGradient id={`starGrad-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF5F8" />
                <stop offset="45%" stopColor={secondaryColor} />
                <stop offset="100%" stopColor={primaryColor} />
              </linearGradient>
            </defs>

            {/* Constellation connecting arcs */}
            <path
              d="M22 30 L52 18 L92 32 L116 74 L74 96 L32 82 Z"
              fill="none"
              stroke={secondaryColor}
              strokeOpacity="0.32"
              strokeDasharray="4 5"
              strokeWidth="1.5"
            />

            {/* Shooting star streak */}
            {active && !reducedMotion && (
              <motion.g
                initial={{ opacity: 0, x: -30, y: -20 }}
                animate={{ opacity: [0, 1, 0], x: [-24, 52], y: [-14, 24] }}
                transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.4, ease: 'easeOut' }}
              >
                <line x1="16" y1="22" x2="48" y2="38" stroke="#FFF5F8" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
                <circle cx="48" cy="38" r="3.2" fill="#FFF5F8" />
              </motion.g>
            )}

            {/* Central rotating radiant star */}
            <motion.g
              style={{ originX: '69px', originY: '60px' }}
              animate={
                reducedMotion || !active
                  ? undefined
                  : { rotate: [-10, 10, -10], scale: [0.92, 1.1, 0.92] }
              }
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M69 12 L81 42 L113 44 L88 64 L96 96 L69 78 L42 96 L50 64 L25 44 L57 42 Z"
                fill={`url(#starGrad-${uid})`}
                stroke="#FFF5F8"
                strokeOpacity="0.6"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="69" cy="58" r="10" fill="#FFF5F8" opacity="0.5" />
            </motion.g>

            {/* Orbiting constellation stars */}
            {[
              { cx: 22, cy: 30, r: 4.5, c: primaryColor },
              { cx: 52, cy: 18, r: 3.2, c: '#FFF5F8' },
              { cx: 116, cy: 74, r: 4.8, c: secondaryColor },
              { cx: 32, cy: 82, r: 3.8, c: secondaryColor },
              { cx: 92, cy: 32, r: 3.5, c: '#FFF5F8' },
            ].map((st, idx) => (
              <motion.circle
                key={idx}
                cx={st.cx}
                cy={st.cy}
                r={st.r}
                fill={st.c}
                animate={
                  reducedMotion || !active
                    ? undefined
                    : { opacity: [0.4, 1, 0.4], scale: [0.75, 1.35, 0.75] }
                }
                transition={{ duration: 1.9, delay: idx * 0.25, repeat: Infinity }}
              />
            ))}
          </motion.svg>
        )}

        {animation === 'sovga-qutisi' && (
          <motion.svg
            width="132"
            height="128"
            viewBox="0 0 132 128"
            animate={
              reducedMotion || !active
                ? undefined
                : { y: [0, -4, 0] }
            }
            transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <defs>
              <linearGradient id={`boxBeam-${uid}`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.8" />
                <stop offset="100%" stopColor="#FFF5F8" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`boxBody-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={primaryColor} />
                <stop offset="100%" stopColor="#4A1235" />
              </linearGradient>
            </defs>

            {/* Light beam shooting upward when lid opens */}
            <motion.polygon
              points="36,56 96,56 118,8 14,8"
              fill={`url(#boxBeam-${uid})`}
              animate={
                reducedMotion || !active
                  ? { opacity: 0.25 }
                  : { opacity: [0.05, 0.68, 0.05] }
              }
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Floating mini heart popping out */}
            <motion.path
              d="M66 54l-1.2-1.1C60.5 49 58 46.8 58 44c0-2.2 1.8-4 4-4 1.3 0 2.6.6 4 1.8 1.4-1.2 2.7-1.8 4-1.8 2.2 0 4 1.8 4 4 0 2.8-2.5 5-6.8 8.9L66 54z"
              fill="#FFF5F8"
              animate={
                reducedMotion || !active
                  ? undefined
                  : { y: [8, -28, -36], opacity: [0, 1, 0], scale: [0.6, 1.2, 0.8] }
              }
              style={{ originX: '66px', originY: '48px' }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut' }}
            />

            {/* Shadow */}
            <ellipse cx="66" cy="116" rx="40" ry="6" fill="#0B030F" opacity="0.4" />

            {/* Box base */}
            <rect x="28" y="58" width="76" height="54" rx="10" fill={`url(#boxBody-${uid})`} stroke="#FFF5F8" strokeOpacity="0.2" strokeWidth="1.5" />
            <rect x="60" y="58" width="12" height="54" fill={secondaryColor} />
            <rect x="28" y="80" width="76" height="9" fill={secondaryColor} opacity="0.82" />

            {/* Popping lid + bow */}
            <motion.g
              animate={
                reducedMotion || !active
                  ? undefined
                  : { y: [0, -16, 0], rotate: [0, -8, 0] }
              }
              style={{ originX: '66px', originY: '46px' }}
              transition={{ duration: 2.5, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
            >
              <rect x="22" y="42" width="88" height="20" rx="7" fill={primaryColor} stroke="#FFF5F8" strokeOpacity="0.22" strokeWidth="1.5" />
              <rect x="60" y="42" width="12" height="20" fill={secondaryColor} />
              <ellipse cx="52" cy="31" rx="15" ry="10" fill={secondaryColor} transform="rotate(-14 52 31)" />
              <ellipse cx="80" cy="31" rx="15" ry="10" fill={secondaryColor} transform="rotate(14 80 31)" />
              <circle cx="66" cy="34" r="6.8" fill="#FFF5F8" />
            </motion.g>
          </motion.svg>
        )}

        {animation === 'gulbarglar' && (
          <motion.svg
            width="134"
            height="122"
            viewBox="0 0 134 122"
            animate={
              reducedMotion || !active
                ? undefined
                : { rotate: [0, 12, -12, 0], scale: [0.94, 1.07, 0.94] }
            }
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <defs>
              <radialGradient id={`petalGrad-${uid}`} cx="50%" cy="20%" r="85%">
                <stop offset="0%" stopColor="#FFF5F8" stopOpacity="0.95" />
                <stop offset="45%" stopColor={primaryColor} />
                <stop offset="100%" stopColor={secondaryColor} />
              </radialGradient>
            </defs>

            {/* Outer blossom ring */}
            <g>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
                <ellipse
                  key={deg}
                  cx="67"
                  cy="29"
                  rx="13"
                  ry="25"
                  fill={idx % 2 === 0 ? `url(#petalGrad-${uid})` : secondaryColor}
                  opacity={idx % 2 === 0 ? 0.9 : 0.72}
                  transform={`rotate(${deg} 67 61)`}
                />
              ))}
            </g>

            {/* Inner blooming ring */}
            <motion.g
              style={{ originX: '67px', originY: '61px' }}
              animate={reducedMotion || !active ? undefined : { rotate: [0, -18, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              {[22, 94, 166, 238, 310].map((deg) => (
                <ellipse
                  key={deg}
                  cx="67"
                  cy="41"
                  rx="10"
                  ry="16"
                  fill="#FFF5F8"
                  fillOpacity="0.52"
                  transform={`rotate(${deg} 67 61)`}
                />
              ))}
            </motion.g>

            {/* Golden heart/stamen center */}
            <circle cx="67" cy="61" r="13" fill={secondaryColor} />
            <circle cx="67" cy="61" r="8" fill="#FFF5F8" />
          </motion.svg>
        )}
      </div>
    </div>
  );
}
