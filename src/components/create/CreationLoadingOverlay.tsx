import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../lib/i18n';
import { Button } from '../ui/Button';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

interface CreationLoadingOverlayProps {
  isOpen: boolean;
  error: string | null;
  onRetry: () => void;
  onCancel: () => void;
}

const MESSAGES = {
  uz: [
    'Sizning xatingiz tayyorlanmoqda...',
    'Yurakchalar va sehr joylanmoqda...',
    'Deyarli tayyor!',
  ],
  ru: [
    'Ваше письмо готовится...',
    'Добавляем тепло и сердечки...',
    'Почти готово!',
  ],
  en: [
    'Crafting your letter...',
    'Adding hearts and stardust...',
    'Almost ready!',
  ],
};

const SUBTITLES = {
  uz: 'Iltimos, sahifani yopmang — noyob havola tayyorlanmoqda',
  ru: 'Пожалуйста, не закрывайте страницу — создаём ссылку',
  en: 'Please keep this page open — creating your unique link',
};

const FLOAT_HEARTS = [
  { id: 0, x: -34, y: -12, delay: 0.0, size: 1.1, color: '#FF4D8D' },
  { id: 1, x: 4, y: -28, delay: 0.45, size: 1.35, color: '#FFC857' },
  { id: 2, x: 40, y: -10, delay: 0.85, size: 0.95, color: '#FF7AA8' },
  { id: 3, x: -16, y: -40, delay: 1.25, size: 0.9, color: '#C084FC' },
  { id: 4, x: 22, y: -36, delay: 1.65, size: 0.85, color: '#FFE0EC' },
];

const SKY_LANTERNS = [
  { id: 'l1', x: 58, y: 120, scale: 0.85, dur: 7.5, delay: 0 },
  { id: 'l2', x: 118, y: 90, scale: 0.58, dur: 8.8, delay: 1.4 },
  { id: 'l3', x: 304, y: 108, scale: 0.72, dur: 7.9, delay: 0.8 },
  { id: 'l4', x: 378, y: 132, scale: 0.62, dur: 9.2, delay: 2.1 },
  { id: 'l5', x: 248, y: 74, scale: 0.48, dur: 10.2, delay: 2.8 },
];

const STARS = [
  { x: 34, y: 28, r: 1.8, d: 0 },
  { x: 88, y: 46, r: 1.3, d: 0.4 },
  { x: 146, y: 24, r: 2.1, d: 0.8 },
  { x: 204, y: 48, r: 1.4, d: 1.2 },
  { x: 266, y: 30, r: 1.9, d: 0.5 },
  { x: 318, y: 62, r: 1.2, d: 1.1 },
  { x: 392, y: 36, r: 1.7, d: 0.3 },
  { x: 178, y: 68, r: 1.1, d: 1.5 },
  { x: 22, y: 82, r: 1.3, d: 0.9 },
  { x: 356, y: 86, r: 1.5, d: 0.7 },
];

export function CreationLoadingOverlay({
  isOpen,
  error,
  onRetry,
  onCancel,
}: CreationLoadingOverlayProps) {
  const { lang } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const [msgIndex, setMsgIndex] = useState(0);
  const [progressPct, setProgressPct] = useState(14);

  const msgs = MESSAGES[lang] || MESSAGES.uz;
  const sub = SUBTITLES[lang] || SUBTITLES.uz;

  useEffect(() => {
    if (!isOpen || error) {
      setMsgIndex(0);
      setProgressPct(14);
      return;
    }

    const t1 = window.setTimeout(() => {
      setMsgIndex(1);
      setProgressPct(58);
    }, 1050);
    const t2 = window.setTimeout(() => {
      setMsgIndex(2);
      setProgressPct(92);
    }, 2150);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isOpen, error]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={msgs[0]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0E0414] px-5 py-8"
        >
          {/* Ambient romantic radial aura */}
          <motion.div
            aria-hidden="true"
            animate={
              reducedMotion || Boolean(error)
                ? undefined
                : { scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }
            }
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_40%,rgba(255,77,141,0.28),rgba(123,63,228,0.2)_42%,transparent_72%)]"
          />

          <div className="relative z-10 w-full max-w-xl text-center">
            <div className="relative mx-auto w-full max-w-[460px] overflow-hidden rounded-[2rem] border border-[#FFF5F8]/14 bg-[#190922]/90 p-2.5 shadow-[0_28px_80px_-24px_rgba(255,77,141,0.42)] backdrop-blur-md">
              <svg
                viewBox="0 0 420 272"
                className="h-auto w-full rounded-[1.4rem]"
                role="img"
                aria-label="Qo‘l ushlashib yurayotgan o‘g‘il va qiz"
              >
                <defs>
                  <linearGradient id="walk-sky-pro" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#0D061A" />
                    <stop offset="45%" stopColor="#261036" />
                    <stop offset="78%" stopColor="#4B1B46" />
                    <stop offset="100%" stopColor="#6B254A" />
                  </linearGradient>
                  <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.95" />
                    <stop offset="35%" stopColor="#FFC857" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#FF7AA8" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="lantern-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFE69B" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="#FF9B54" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#FF4D8D" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="walk-ground-pro" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#2C1236" />
                    <stop offset="100%" stopColor="#120618" />
                  </linearGradient>
                  <linearGradient id="path-shimmer" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FF4D8D" stopOpacity="0.05" />
                    <stop offset="50%" stopColor="#FFC857" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#FF4D8D" stopOpacity="0.05" />
                  </linearGradient>
                </defs>

                {/* Sky backdrop */}
                <rect x="0" y="0" width="420" height="272" fill="url(#walk-sky-pro)" />

                {/* Glowing crescent moon & halo */}
                <circle cx="332" cy="58" r="56" fill="url(#moon-glow)" />
                <circle cx="332" cy="58" r="18" fill="#FFF3C7" />
                <circle cx="340" cy="53" r="15" fill="#1A0B2B" />

                {/* Twinkling constellations */}
                {STARS.map((st, idx) => (
                  <motion.circle
                    key={idx}
                    cx={st.x}
                    cy={st.y}
                    r={st.r}
                    fill={idx % 3 === 0 ? '#FFE4A8' : '#FFF5F8'}
                    animate={
                      reducedMotion
                        ? { opacity: 0.7 }
                        : { opacity: [0.25, 0.95, 0.25], scale: [0.8, 1.25, 0.8] }
                    }
                    transition={{
                      duration: 2.2 + (idx % 3) * 0.6,
                      delay: st.d,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                ))}

                {/* Floating golden sky lanterns */}
                {!reducedMotion &&
                  !error &&
                  SKY_LANTERNS.map((l) => (
                    <motion.g
                      key={l.id}
                      initial={{ opacity: 0, x: l.x, y: l.y + 40, scale: l.scale }}
                      animate={{
                        opacity: [0, 0.9, 0.85, 0],
                        y: [l.y + 40, l.y - 68],
                        x: [l.x, l.x + 12, l.x - 6],
                      }}
                      transition={{
                        duration: l.dur,
                        delay: l.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    >
                      <circle cx="0" cy="0" r="16" fill="url(#lantern-glow)" />
                      <rect x="-5" y="-6.5" width="10" height="12" rx="3.5" fill="#FFE08A" />
                      <rect x="-3" y="-3" width="6" height="5" rx="1.5" fill="#FFF9E6" />
                    </motion.g>
                  ))}

                {/* Far parallax mountain range */}
                <motion.path
                  d="M -60 198 Q 30 144 120 176 T 300 164 T 480 182 T 660 170 L 660 228 L -60 228 Z"
                  fill="#240F32"
                  animate={reducedMotion || Boolean(error) ? undefined : { x: [0, -180] }}
                  transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                />

                {/* Mid parallax hills */}
                <motion.path
                  d="M -40 206 Q 60 168 156 196 T 356 188 T 556 202 L 556 232 L -40 232 Z"
                  fill="#31133B"
                  animate={reducedMotion || Boolean(error) ? undefined : { x: [0, -140] }}
                  transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                />

                {/* Passing warm bridge lamps */}
                <motion.g
                  animate={reducedMotion || Boolean(error) ? undefined : { x: [0, -210] }}
                  transition={{ duration: 4.4, repeat: Infinity, ease: 'linear' }}
                >
                  {[40, 145, 250, 355, 460, 565].map((lx) => (
                    <g key={lx}>
                      <rect x={lx} y="168" width="3" height="44" fill="#46204E" />
                      <circle cx={lx + 1.5} cy="166" r="14" fill="url(#lantern-glow)" />
                      <circle cx={lx + 1.5} cy="166" r="3.5" fill="#FFE8A6" />
                    </g>
                  ))}
                </motion.g>

                {/* Starlit walkway */}
                <rect x="0" y="210" width="420" height="62" fill="url(#walk-ground-pro)" />
                <rect x="0" y="210" width="420" height="2" fill="url(#path-shimmer)" />
                <motion.g
                  animate={reducedMotion || Boolean(error) ? undefined : { x: [0, -64] }}
                  transition={{ duration: 1.45, repeat: Infinity, ease: 'linear' }}
                >
                  {[0, 64, 128, 192, 256, 320, 384, 448].map((x) => (
                    <rect
                      key={x}
                      x={x}
                      y="230"
                      width="30"
                      height="4"
                      rx="2"
                      fill="#FF86BA"
                      opacity="0.24"
                    />
                  ))}
                </motion.g>

                {/* Soft ground shadow under couple */}
                <ellipse cx="212" cy="222" rx="74" ry="8.5" fill="#0A0310" opacity="0.62" />

                {/* Rising hearts between couple */}
                {!error &&
                  FLOAT_HEARTS.map((h) => (
                    <motion.g
                      key={h.id}
                      initial={{ opacity: 0, x: 212 + h.x, y: 122, scale: 0.35 }}
                      animate={
                        reducedMotion
                          ? { opacity: 0.72, x: 212 + h.x, y: 74, scale: h.size * 0.85 }
                          : {
                              opacity: [0, 1, 0.9, 0],
                              x: [212 + h.x, 212 + h.x + (h.id % 2 === 0 ? -8 : 8)],
                              y: [124, 34 + h.y],
                              scale: [0.35, h.size, h.size * 0.82],
                            }
                      }
                      transition={{
                        duration: 2.35,
                        delay: h.delay,
                        repeat: reducedMotion ? 0 : Infinity,
                        ease: 'easeOut',
                      }}
                    >
                      <path
                        d="M0 7L-0.9 6.2C-4 3.3 -6 1.4 -6 -0.9C-6 -2.7 -4.5 -4.2 -2.7 -4.2C-1.6 -4.2 -0.6 -3.7 0 -2.9C0.6 -3.7 1.6 -4.2 2.7 -4.2C4.5 -4.2 6 -2.7 6 -0.9C6 1.4 4 3.3 0.9 6.2L0 7Z"
                        fill={h.color}
                      />
                    </motion.g>
                  ))}

                {/* Original walking couple holding hands */}
                <motion.g
                  animate={
                    reducedMotion || Boolean(error)
                      ? undefined
                      : { y: [0, -4.5, 0, -4.5, 0] }
                  }
                  transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {/* Boy */}
                  <g transform="translate(172, 90)">
                    <motion.g
                      style={{ originX: '12px', originY: '76px' }}
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : { rotate: [-21, 21, -21] }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <rect x="7" y="76" width="11" height="46" rx="5.5" fill="#231B3A" />
                      <ellipse cx="15" cy="124" rx="10" ry="5" fill="#FFF5F8" />
                    </motion.g>
                    <motion.g
                      style={{ originX: '18px', originY: '76px' }}
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : { rotate: [21, -21, 21] }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <rect x="13" y="76" width="11" height="46" rx="5.5" fill="#342958" />
                      <ellipse cx="21" cy="124" rx="10" ry="5" fill="#FFE0EC" />
                    </motion.g>

                    {/* Swinging back arm */}
                    <motion.g
                      style={{ originX: '8px', originY: '38px' }}
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : { rotate: [17, -17, 17] }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <rect x="2" y="38" width="10" height="34" rx="5" fill="#6366F1" />
                      <circle cx="7" cy="74" r="5" fill="#FFD6BA" />
                    </motion.g>

                    {/* Coat & fluttering scarf */}
                    <rect x="2" y="32" width="28" height="48" rx="11" fill="#7B3FE4" />
                    <path d="M 8 34 L 24 34 L 16 48 Z" fill="#FFF5F8" opacity="0.22" />
                    <motion.path
                      d="M 10 34 Q -6 38 -18 46"
                      stroke="#FFC857"
                      strokeWidth="5"
                      strokeLinecap="round"
                      fill="none"
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : {
                              d: [
                                'M 10 34 Q -6 38 -18 46',
                                'M 10 34 Q -10 46 -24 36',
                                'M 10 34 Q -6 38 -18 46',
                              ],
                            }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    />

                    {/* Head */}
                    <circle cx="16" cy="14" r="15" fill="#FFD6BA" />
                    <path d="M 1 12 C 3 -6, 30 -6, 31 12 C 25 6, 12 4, 1 12 Z" fill="#231229" />
                    <circle cx="22" cy="14" r="2.1" fill="#231229" />
                    <path d="M 18 21 Q 22 24 25 20" stroke="#A65E6E" strokeWidth="1.8" fill="none" strokeLinecap="round" />

                    <motion.path
                      d="M 27 42 Q 36 58 41 70"
                      stroke="#7B3FE4"
                      strokeWidth="9"
                      strokeLinecap="round"
                      fill="none"
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : { d: ['M 27 42 Q 36 58 41 70', 'M 27 42 Q 38 56 42 66', 'M 27 42 Q 36 58 41 70'] }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </g>

                  {/* Girl */}
                  <g transform="translate(226, 94)">
                    <motion.g
                      style={{ originX: '14px', originY: '72px' }}
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : { rotate: [19, -19, 19] }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <rect x="8" y="72" width="10" height="44" rx="5" fill="#F6C8AD" />
                      <ellipse cx="15" cy="119" rx="9.5" ry="4.8" fill="#FF4D8D" />
                    </motion.g>
                    <motion.g
                      style={{ originX: '20px', originY: '72px' }}
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : { rotate: [-19, 19, -19] }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <rect x="15" y="72" width="10" height="44" rx="5" fill="#FFD6BA" />
                      <ellipse cx="22" cy="119" rx="9.5" ry="4.8" fill="#FFC857" />
                    </motion.g>

                    {/* Flowing hair */}
                    <motion.path
                      d="M 4 8 C -8 12 -18 28 -28 42 Q -10 52 2 34 Z"
                      fill="#2B142E"
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : {
                              d: [
                                'M 4 8 C -8 12 -18 28 -28 42 Q -10 52 2 34 Z',
                                'M 4 8 C -12 10 -26 22 -34 32 Q -14 48 2 34 Z',
                                'M 4 8 C -8 12 -18 28 -28 42 Q -10 52 2 34 Z',
                              ],
                            }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    />

                    {/* Swaying dress */}
                    <motion.path
                      d="M 16 28 L -3 82 L 35 82 Z"
                      fill="#FF4D8D"
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : {
                              d: [
                                'M 16 28 L -3 82 L 35 82 Z',
                                'M 16 28 L -8 82 L 37 82 Z',
                                'M 16 28 L -3 82 L 35 82 Z',
                              ],
                            }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    />

                    {/* Head */}
                    <circle cx="16" cy="12" r="14.5" fill="#FFD6BA" />
                    <path d="M 1 12 C 4 -7, 30 -6, 30 12 C 23 6, 12 4, 1 12 Z" fill="#2B142E" />
                    <circle cx="22" cy="12" r="2" fill="#231229" />
                    <circle cx="24" cy="16" r="3.2" fill="#FF6E9F" opacity="0.48" />
                    <path d="M 17 19 Q 21 22 24 18" stroke="#A65E6E" strokeWidth="1.8" fill="none" strokeLinecap="round" />

                    <motion.path
                      d="M 6 38 Q -4 54 -13 66"
                      stroke="#FF7AA8"
                      strokeWidth="8.5"
                      strokeLinecap="round"
                      fill="none"
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : { d: ['M 6 38 Q -4 54 -13 66', 'M 6 38 Q -6 52 -12 62', 'M 6 38 Q -4 54 -13 66'] }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    />

                    <motion.g
                      style={{ originX: '24px', originY: '36px' }}
                      animate={
                        reducedMotion || Boolean(error)
                          ? undefined
                          : { rotate: [-15, 15, -15] }
                      }
                      transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <rect x="20" y="36" width="9" height="32" rx="4.5" fill="#FF7AA8" />
                      <circle cx="24.5" cy="70" r="4.5" fill="#FFD6BA" />
                    </motion.g>
                  </g>

                  {/* Joined hands warm highlight */}
                  <motion.circle
                    cx="213"
                    cy="160"
                    r="5.5"
                    fill="#FFD6BA"
                    animate={
                      reducedMotion || Boolean(error)
                        ? undefined
                        : { cy: [160, 156, 160] }
                    }
                    transition={{ duration: 1.12, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  {!reducedMotion && !error && (
                    <motion.circle
                      cx="213"
                      cy="160"
                      r="11"
                      fill="none"
                      stroke="#FFC857"
                      strokeWidth="1.2"
                      animate={{ opacity: [0, 0.55, 0], scale: [0.6, 1.5, 0.6] }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                    />
                  )}
                </motion.g>
              </svg>
            </div>

            {error ? (
              <div className="mt-6 space-y-4">
                <div className="mx-auto flex max-w-md items-center justify-center gap-2 rounded-2xl border border-[#FF8A8A]/35 bg-[#FF4D8D]/14 px-4 py-3 text-sm font-bold text-[#FFD0D0]">
                  <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
                <p className="text-xs text-[#DCC7D4]">
                  Yozgan matningiz va rasmlaringiz saqlanib turibdi, hech narsa yo‘qolmadi.
                </p>
                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                  <Button variant="primary" size="md" onClick={onRetry}>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Qayta urinish</span>
                  </Button>
                  <Button variant="secondary" size="md" onClick={onCancel}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Tahrirlashga qaytish</span>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={msgIndex}
                    initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                    transition={{ duration: 0.35 }}
                    className="font-display text-2xl text-[#FFF5F8] sm:text-3xl"
                  >
                    {msgs[msgIndex]}
                  </motion.p>
                </AnimatePresence>

                {/* Luminous progress bar */}
                <div className="mx-auto mt-4 h-1.5 w-full max-w-[300px] overflow-hidden rounded-full bg-[#FFF5F8]/12">
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: '10%' }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      backgroundImage: 'linear-gradient(90deg, #FF4D8D, #FFC857, #FF7AA8)',
                    }}
                  />
                </div>

                <p className="mt-2.5 text-xs font-semibold text-[#DCC7D4]">
                  {sub}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
