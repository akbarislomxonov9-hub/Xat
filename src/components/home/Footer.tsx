import { useLanguage } from '../../lib/i18n';

interface FooterProps {
  onReplayIntro: () => void;
  onNavigate: (path: string) => void;
}

export function Footer({ onReplayIntro, onNavigate }: FooterProps) {
  const { dict } = useLanguage();
  return (
    <footer className="relative z-10 mt-10 border-t border-[#FFF5F8]/10 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-[#DCC7D4] md:justify-start">
          <span className="font-display text-lg text-[#FFF5F8]">
            {dict.brand.name}
          </span>
          <span aria-hidden="true">·</span>
          <span>{dict.footer.tagline}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{dict.footer.copyright}</span>
        </div>

        <nav
          aria-label="Huquqiy va yordamchi havolalar"
          className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1"
        >
          <button
            type="button"
            onClick={() => onNavigate('/privacy')}
            className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-[#DCC7D4] transition-colors duration-200 hover:text-[#FFF5F8] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
          >
            {dict.footer.privacy}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/terms')}
            className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-[#DCC7D4] transition-colors duration-200 hover:text-[#FFF5F8] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
          >
            {dict.footer.terms}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-[#DCC7D4] transition-colors duration-200 hover:text-[#FFF5F8] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
          >
            {dict.footer.admin}
          </button>
          <button
            type="button"
            onClick={onReplayIntro}
            className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-[#DCC7D4] transition-colors duration-200 hover:text-[#FFF5F8] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
          >
            {dict.footer.replayIntro}
          </button>
        </nav>
      </div>
    </footer>
  );
}
