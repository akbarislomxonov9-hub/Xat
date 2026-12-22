import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { uz } from '../../data/uz';
import { BunnySvg, type BunnyPhase } from './BunnySvg';
import { Button } from '../ui/Button';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

interface IntroOverlayProps {
  isOpen: boolean;
  shortened: boolean;
  onComplete: () => void;
}

export function IntroOverlay({
  isOpen,
  shortened,
  onComplete,
}: IntroOverlayProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<BunnyPhase>('jump');

  useEffect(() => {
    if (!isOpen) return;

    if (reducedMotion) {
      setPhase('envelope');
      const timer = window.setTimeout(onComplete, 480);
      return () => window.clearTimeout(timer);
    }

    if (shortened) {
      setPhase('wave');
      const t1 = window.setTimeout(() => setPhase('envelope'), 360);
      const t2 = window.setTimeout(onComplete, 1100);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    setPhase('jump');
    const tWave = window.setTimeout(() => setPhase('wave'), 800);
    const tEnvelope = window.setTimeout(() => setPhase('envelope'), 1800);
    const tDone = window.setTimeout(onComplete, 3100);

    return () => {
      window.clearTimeout(tWave);
      window.clearTimeout(tEnvelope);
      window.clearTimeout(tDone);
    };
  }, [isOpen, shortened, reducedMotion, onComplete]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onComplete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onComplete]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={uz.intro.greeting}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1A0B1F] px-6 py-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(255,77,141,0.22),rgba(123,63,228,0.12)_38%,transparent_68%)]"
          />

          <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
            <Button
              variant="ghost"
              size="md"
              onClick={onComplete}
              aria-label={uz.intro.skipAria}
              autoFocus
            >
              {uz.intro.skip}
            </Button>
          </div>

          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.div
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { y: -220, scale: 0.36, opacity: 0 }
              }
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mb-3"
            >
              <BunnySvg
                phase={phase}
                reducedMotion={reducedMotion}
                className="h-52 w-52 sm:h-64 sm:w-64"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: reducedMotion ? 0 : 0.2 }}
              className="font-display text-3xl text-[#FFF5F8] sm:text-4xl"
            >
              {uz.intro.greeting}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: reducedMotion ? 0 : 0.4 }}
              className="mt-2 text-sm font-semibold text-[#DCC7D4] sm:text-base"
            >
              {uz.intro.subtitle}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
