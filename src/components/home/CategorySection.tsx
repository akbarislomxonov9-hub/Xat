import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Gift,
  Heart,
  Home,
  Sparkles,
  Users,
} from 'lucide-react';
import type { CategoryItem, CategorySlug } from '../../data/uz';
import { useLanguage } from '../../lib/i18n';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

interface CategorySectionProps {
  onSelectCategory: (slug: CategorySlug) => void;
}

function CategoryGlyph({ slug, color }: { slug: CategorySlug; color: string }) {
  const iconProps = { className: 'h-6 w-6', color, strokeWidth: 2, 'aria-hidden': true as const };

  switch (slug) {
    case 'sevgi':
      return <Heart {...iconProps} fill={`${color}26`} />;
    case 'dostlik':
      return <Users {...iconProps} />;
    case 'oila':
      return <Home {...iconProps} />;
    case 'bayramlar':
      return <Gift {...iconProps} />;
    case 'hayot-voqealari':
      return <Sparkles {...iconProps} />;
  }
}

export function CategorySection({ onSelectCategory }: CategorySectionProps) {
  const { dict } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();

  const getSpanClass = (index: number) => {
    if (index < 3) return 'md:col-span-1 lg:col-span-2';
    return index === 4
      ? 'md:col-span-2 lg:col-span-3'
      : 'md:col-span-1 lg:col-span-3';
  };

  return (
    <section
      id="bolimlar"
      aria-labelledby="bolimlar-heading"
      className="relative z-10 scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 max-w-2xl sm:mb-10">
          <h2
            id="bolimlar-heading"
            className="font-display text-balance text-3xl leading-tight text-[#FFF5F8] sm:text-4xl"
          >
            {dict.categories.heading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#DCC7D4]">
            {dict.categories.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          {dict.categories.items.map((item: CategoryItem, index: number) => (
            <motion.button
              key={item.slug}
              type="button"
              onClick={() => onSelectCategory(item.slug)}
              whileHover={reducedMotion ? undefined : { y: -4 }}
              whileTap={reducedMotion ? undefined : { scale: 0.99 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`group flex min-h-[188px] w-full cursor-pointer flex-col justify-between rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C]/92 p-6 text-left transition-[border-color,background-color] duration-200 hover:border-[#FFF5F8]/26 hover:bg-[#2C1535] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A0B1F] ${getSpanClass(index)}`}
              style={{
                backgroundImage: `radial-gradient(circle at 92% 10%, ${item.softGlow}, transparent 54%)`,
              }}
            >
              <div className="flex w-full items-start justify-between gap-4">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#FFF5F8]/12"
                  style={{ backgroundColor: item.softGlow }}
                >
                  <CategoryGlyph slug={item.slug} color={item.accent} />
                </div>

                <ArrowUpRight
                  className="h-5 w-5 shrink-0 text-[#DCC7D4] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FFF5F8]"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-6">
                <h3 className="text-xl font-extrabold text-[#FFF5F8]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#DCC7D4]">
                  {item.description}
                </p>
                <div className="mt-4 flex items-center gap-2 text-xs font-bold tabular-nums text-[#DCC7D4]/90">
                  <span style={{ color: item.accent }}>{item.countLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{dict.categories.templateNote}</span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
