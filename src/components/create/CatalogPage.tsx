import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { LETTER_TYPES, type LetterTypeItem } from '../../data/categories';
import type { CategorySlug } from '../../data/uz';
import { useLanguage } from '../../lib/i18n';
import { Button } from '../ui/Button';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

interface CatalogPageProps {
  initialCategory: string | null;
  onSelectType: (typeId: string) => void;
}

export function CatalogPage({ initialCategory, onSelectType }: CatalogPageProps) {
  const { dict, localizeType } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const validInitial = dict.categories.items.some((c) => c.slug === initialCategory)
    ? (initialCategory as CategorySlug)
    : 'all';

  const [selectedCategory, setSelectedCategory] = useState<'all' | CategorySlug>(
    validInitial
  );
  const [query, setQuery] = useState('');

  const filteredTypes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LETTER_TYPES.map((raw) => localizeType(raw)).filter((item) => {
      const matchesCat =
        selectedCategory === 'all' || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query, localizeType]);

  const handleReset = () => {
    setSelectedCategory('all');
    setQuery('');
  };

  return (
    <section className="relative z-10 px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-wide text-[#FFC857] sm:text-sm">
            {dict.catalog.kicker}
          </p>
          <h1 className="font-display mt-2 text-balance text-3xl leading-tight text-[#FFF5F8] sm:text-5xl">
            {dict.catalog.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#DCC7D4]">
            {dict.catalog.subtitle}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label={dict.nav.categories}
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`min-h-[44px] cursor-pointer whitespace-nowrap rounded-2xl px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] ${
                selectedCategory === 'all'
                  ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                  : 'border border-[#FFF5F8]/14 bg-[#25122C] text-[#DCC7D4] hover:border-[#FFF5F8]/28 hover:text-[#FFF5F8]'
              }`}
            >
              {dict.catalog.allFilter}
            </button>

            {dict.categories.items.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`min-h-[44px] cursor-pointer whitespace-nowrap rounded-2xl px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] ${
                    active
                      ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                      : 'border border-[#FFF5F8]/14 bg-[#25122C] text-[#DCC7D4] hover:border-[#FFF5F8]/28 hover:text-[#FFF5F8]'
                  }`}
                >
                  {cat.title}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <label htmlFor="catalog-search" className="sr-only">
              {dict.catalog.searchLabel}
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DCC7D4]"
            />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.catalog.searchPlaceholder}
              className="min-h-[44px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#25122C] pl-10 pr-11 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/65 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/35"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={dict.catalog.clearSearch}
                className="absolute right-0 top-0 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-2xl text-[#DCC7D4] hover:text-[#FFF5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <p className="mt-5 text-xs font-bold tabular-nums text-[#DCC7D4]">
          {dict.catalog.resultsCount(filteredTypes.length)}
        </p>

        {filteredTypes.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C]/90 px-6 py-12 text-center">
            <p className="text-4xl" aria-hidden="true">
              🔍
            </p>
            <h2 className="mt-3 text-xl font-extrabold text-[#FFF5F8]">
              {dict.catalog.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#DCC7D4]">
              {dict.catalog.emptyDescription}
            </p>
            <Button
              variant="secondary"
              size="md"
              onClick={handleReset}
              className="mt-6"
            >
              {dict.catalog.resetFilters}
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTypes.map((item: LetterTypeItem) => {
              const cat = dict.categories.items.find((c) => c.slug === item.category);
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectType(item.id)}
                  whileHover={reducedMotion ? undefined : { y: -3 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                  transition={{ duration: 0.16 }}
                  className="group flex min-h-[156px] w-full cursor-pointer flex-col justify-between rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C]/92 p-5 text-left transition-[border-color,background-color] duration-200 hover:border-[#FFF5F8]/26 hover:bg-[#2C1535] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
                >
                  <div className="flex w-full items-start justify-between gap-3">
                    <span className="text-3xl leading-none" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <ArrowUpRight
                      className="h-5 w-5 shrink-0 text-[#DCC7D4] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FFF5F8]"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="mt-4">
                    <h2 className="text-lg font-extrabold text-[#FFF5F8]">
                      {item.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#DCC7D4]">
                      {item.shortDescription}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-[#DCC7D4]/90">
                      <span style={{ color: cat?.accent || '#FF4D8D' }}>
                        {cat?.title}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.formats.map((f) => dict.formats[f]).join(' / ')}
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
