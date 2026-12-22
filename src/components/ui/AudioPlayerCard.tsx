import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, Volume2 } from 'lucide-react';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

interface AudioPlayerCardProps {
  src: string;
  label?: string;
  accentColor?: string;
  compact?: boolean;
  onPlayStart?: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const WAVE_BARS = [0.35, 0.72, 0.5, 0.92, 0.62, 1, 0.48, 0.85, 0.55, 0.78, 0.42, 0.68];

export function AudioPlayerCard({
  src,
  label = 'Ovozli xabar',
  accentColor = '#FF4D8D',
  compact = false,
  onPlayStart,
}: AudioPlayerCardProps) {
  const reducedMotion = usePrefersReducedMotion();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setLoadError(false);
  }, [src]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onLoaded = () => {
      if (Number.isFinite(el.duration)) setDuration(el.duration);
    };
    const onTime = () => setCurrentTime(el.currentTime || 0);
    const onEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
    };
    const onError = () => {
      setPlaying(false);
      setLoadError(true);
    };

    el.addEventListener('loadedmetadata', onLoaded);
    el.addEventListener('durationchange', onLoaded);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', onError);

    return () => {
      el.removeEventListener('loadedmetadata', onLoaded);
      el.removeEventListener('durationchange', onLoaded);
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', onError);
      el.pause();
    };
  }, [src]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el || loadError) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }
    try {
      onPlayStart?.();
      await el.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className={`w-full rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/70 backdrop-blur-sm ${
        compact ? 'px-3 py-2.5' : 'px-4 py-3.5'
      }`}
    >
      <audio ref={audioRef} src={src} preload="metadata" />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => void togglePlay()}
          disabled={loadError}
          aria-label={playing ? 'Pauza' : 'Tinglash'}
          className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full text-[#1A0B1F] shadow-lg transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] disabled:opacity-50 ${
            compact ? 'h-11 w-11' : 'h-12 w-12'
          }`}
          style={{ backgroundColor: accentColor }}
        >
          {playing ? (
            <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-xs font-extrabold text-[#FFF5F8]">
              <Volume2 className="h-3.5 w-3.5 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
              <span className="truncate">{label}</span>
            </span>
            <span className="shrink-0 text-[11px] font-bold tabular-nums text-[#DCC7D4]">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          {/* Animated waveform bars */}
          <div className="mt-2 flex h-5 items-center gap-1" aria-hidden="true">
            {WAVE_BARS.map((heightRatio, idx) => {
              const barPct = ((idx + 1) / WAVE_BARS.length) * 100;
              const filled = progress >= barPct;
              return (
                <motion.span
                  key={idx}
                  className="flex-1 rounded-full"
                  style={{
                    backgroundColor: filled || playing ? accentColor : 'rgba(255,245,248,0.22)',
                    height: `${Math.round(heightRatio * 100)}%`,
                    opacity: filled ? 1 : playing ? 0.8 : 0.55,
                  }}
                  animate={
                    playing && !reducedMotion
                      ? {
                          scaleY: [
                            0.45 + (idx % 3) * 0.15,
                            1.05,
                            0.4 + ((idx + 1) % 3) * 0.18,
                          ],
                        }
                      : { scaleY: 1 }
                  }
                  transition={
                    playing && !reducedMotion
                      ? {
                          duration: 0.65 + (idx % 4) * 0.12,
                          repeat: Infinity,
                          repeatType: 'reverse',
                          ease: 'easeInOut',
                        }
                      : { duration: 0.2 }
                  }
                />
              );
            })}
          </div>

          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            aria-label={label}
            disabled={loadError || duration <= 0}
            onChange={(e) => {
              const next = Number(e.target.value);
              setCurrentTime(next);
              if (audioRef.current) audioRef.current.currentTime = next;
            }}
            className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#FF4D8D]"
          />
        </div>
      </div>

      {loadError && (
        <p className="mt-2 text-xs font-bold text-[#FF8A8A]">
          Audio faylni ijro etib bo‘lmadi.
        </p>
      )}
    </div>
  );
}
