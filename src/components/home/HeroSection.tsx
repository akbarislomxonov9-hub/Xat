import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../lib/i18n';
import { BunnySvg } from '../intro/BunnySvg';
import { Button } from '../ui/Button';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

interface HeroSectionProps {
  onCreateClick: () => void;
  onReplayIntro: () => void;
}

export function HeroSection({ onCreateClick, onReplayIntro }: HeroSectionProps) {
  const { dict } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const [burstActive, setBurstActive] = useState(false);

  const triggerBunnyWave = () => {
    setBurstActive(false);
    window.requestAnimationFrame(() => {
      setBurstActive(true);
    });
    window.setTimeout(() => {
      setBurstActive(false);
    }, 1250);
  };

  return (
    <section className="relative z-10 px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8 lg:pb-28 lg:pt-16">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.button
          type="button"
          onClick={triggerBunnyWave}
          aria-label={dict.hero.bunnyTapHint}
          title={dict.hero.bunnyTapHint}
          whileHover={reducedMotion ? undefined : { scale: 1.07, y: -4 }}
          whileTap={reducedMotion ? undefined : { scale: 0.95 }}
          className="group relative mb-5 flex min-h-[128px] min-w-[128px] cursor-pointer items-center justify-center rounded-full border border-[#FF7AA8]/25 bg-[#25122C]/78 p-2 shadow-[0_18px_54px_-16px_rgba(255,77,141,0.58)] transition-colors duration-200 hover:border-[#FFC857]/55 hover:bg-[#2E1736] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] focus-visible:ring-offset-4 focus-visible:ring-offset-[#1A0B1F] sm:mb-6 sm:min-h-[150px] sm:min-w-[150px]"
        >
          {!reducedMotion && (
            <motion.span
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute -inset-2.5 rounded-full border border-dashed border-[#FFC857]/28"
            >
              <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#FFC857] shadow-[0_0_12px_#FFC857]" />
              <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#FF4D8D] shadow-[0_0_12px_#FF4D8D]" />
            </motion.span>
          )}
          <BunnySvg
            phase={burstActive ? 'wave' : 'idle'}
            reducedMotion={reducedMotion}
            showHeartsBurst={burstActive}
            className="h-28 w-28 sm:h-32 sm:w-32"
          />
        </motion.button>

        <p className="mb-3 text-xs font-bold tracking-wide text-[#FFC857] sm:text-sm">
          {burstActive ? dict.hero.bunnyTapped : dict.hero.kicker}
        </p>

        <h1 className="font-display max-w-3xl text-balance text-[clamp(2.4rem,7vw,4.35rem)] leading-[1.16] text-[#FFF5F8]">
          {dict.hero.title}
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-[#DCC7D4] sm:mt-6 sm:text-lg">
          {dict.hero.subtitle}
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:gap-4">
          <Button
            variant="primary"
            size="lg"
            onClick={onCreateClick}
            className="w-full sm:w-auto sm:min-w-[230px]"
          >
            <span>{dict.hero.primaryCta}</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>

          <Button
            variant="ghost"
            size="md"
            onClick={onReplayIntro}
            className="w-full sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{dict.hero.replayIntro}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
