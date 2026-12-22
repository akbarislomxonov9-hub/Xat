import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

interface HeartSeed {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: string;
  tilt: string;
  color: string;
  bottom: string;
}

const HEART_COLORS = ['#FF4D8D', '#FF7AA8', '#7B3FE4', '#FFC857'];

export default function FloatingHearts() {
  const reducedMotion = usePrefersReducedMotion();

  const hearts = useMemo<HeartSeed[]>(() => {
    const presets = [
      { left: '6%', size: 14, duration: 21, delay: -2, opacity: 0.28, drift: 22, tilt: 14, color: 0, bottom: '-6%' },
      { left: '16%', size: 10, duration: 25, delay: -11, opacity: 0.22, drift: -18, tilt: -12, color: 2, bottom: '-8%' },
      { left: '28%', size: 18, duration: 28, delay: -7, opacity: 0.19, drift: 26, tilt: 16, color: 1, bottom: '-10%' },
      { left: '42%', size: 11, duration: 23, delay: -16, opacity: 0.22, drift: -14, tilt: -10, color: 3, bottom: '-5%' },
      { left: '57%', size: 15, duration: 26, delay: -4, opacity: 0.24, drift: 20, tilt: 12, color: 0, bottom: '-9%' },
      { left: '70%', size: 12, duration: 22, delay: -14, opacity: 0.22, drift: -24, tilt: -16, color: 2, bottom: '-7%' },
      { left: '83%', size: 17, duration: 29, delay: -9, opacity: 0.2, drift: 16, tilt: 10, color: 1, bottom: '-11%' },
      { left: '93%', size: 11, duration: 24, delay: -18, opacity: 0.26, drift: -16, tilt: -14, color: 3, bottom: '-6%' },
      { left: '22%', size: 13, duration: 27, delay: -21, opacity: 0.18, drift: 14, tilt: 10, color: 0, bottom: '-10%' },
      { left: '63%', size: 10, duration: 24, delay: -19, opacity: 0.2, drift: -20, tilt: -12, color: 3, bottom: '-8%' },
    ];

    return presets.map((preset, index) => ({
      id: index,
      left: preset.left,
      size: preset.size,
      duration: preset.duration,
      delay: preset.delay,
      opacity: preset.opacity,
      drift: `${preset.drift}px`,
      tilt: `${preset.tilt}deg`,
      color: HEART_COLORS[preset.color],
      bottom: reducedMotion ? `${14 + (index % 5) * 18}%` : preset.bottom,
    }));
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {hearts.map((heart) => {
        const style: CSSProperties & Record<string, string | number> = {
          left: heart.left,
          bottom: heart.bottom,
          width: `${heart.size}px`,
          height: `${heart.size}px`,
          animationDuration: `${heart.duration}s`,
          animationDelay: `${heart.delay}s`,
          '--heart-opacity': heart.opacity,
          '--heart-drift': heart.drift,
          '--heart-tilt': heart.tilt,
          opacity: reducedMotion ? 0.14 : 0,
        };

        return (
          <svg
            key={heart.id}
            viewBox="0 0 24 24"
            fill={heart.color}
            style={style}
            className={reducedMotion ? 'absolute' : 'xat-floating-heart absolute'}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        );
      })}
    </div>
  );
}
