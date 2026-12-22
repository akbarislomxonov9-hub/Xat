import { lazy, Suspense } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { getCategoryBySlug, uz } from '../../data/uz';
import { BunnySvg } from '../intro/BunnySvg';
import { Button } from '../ui/Button';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

const LottieSlot = lazy(() => import('../intro/LottieSlot'));

interface CreateComingSoonProps {
  categorySlug: string | null;
  onBackHome: () => void;
}

export function CreateComingSoon({
  categorySlug,
  onBackHome,
}: CreateComingSoonProps) {
  const reducedMotion = usePrefersReducedMotion();
  const selectedCategory = getCategoryBySlug(categorySlug);

  return (
    <section className="relative z-10 px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C]/92 p-6 text-center sm:p-10">
        <div className="mx-auto mb-3 flex w-fit items-center justify-center gap-2">
          <BunnySvg
            phase="envelope"
            reducedMotion={reducedMotion}
            className="h-32 w-32 sm:h-40 sm:w-40"
          />
          <Suspense fallback={null}>
            <LottieSlot className="h-12 w-12 sm:h-14 sm:w-14" />
          </Suspense>
        </div>

        <p className="text-xs font-bold tracking-wide text-[#FFC857] sm:text-sm">
          {uz.createPage.kicker}
        </p>

        <h1 className="font-display mx-auto mt-3 max-w-2xl text-balance text-3xl leading-snug text-[#FFF5F8] sm:text-5xl">
          {uz.createPage.title}
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#DCC7D4]">
          {uz.createPage.subtitle}
        </p>

        {selectedCategory && (
          <p className="mt-5 text-sm font-bold text-[#FFF5F8]">
            <span className="font-semibold text-[#DCC7D4]">
              {uz.createPage.selectedPrefix}{' '}
            </span>
            <span style={{ color: selectedCategory.accent }}>
              {selectedCategory.title}
            </span>
            <span aria-hidden="true" className="mx-2 text-[#DCC7D4]/60">
              ·
            </span>
            <span className="font-semibold tabular-nums text-[#DCC7D4]">
              {selectedCategory.countLabel}
            </span>
          </p>
        )}

        <div className="mx-auto mt-8 max-w-md border-t border-[#FFF5F8]/10 pt-6 text-left">
          <h2 className="text-sm font-extrabold text-[#FFF5F8]">
            {uz.createPage.nextFeaturesHeading}
          </h2>
          <ul className="mt-4 space-y-3">
            {uz.createPage.nextFeatures.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3 text-sm leading-relaxed text-[#DCC7D4]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D8D]"
                  aria-hidden="true"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-9 flex justify-center">
          <Button variant="primary" size="lg" onClick={onBackHome}>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>{uz.createPage.backHome}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
