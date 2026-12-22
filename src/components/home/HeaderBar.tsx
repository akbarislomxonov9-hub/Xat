import { User } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { useLanguage } from '../../lib/i18n';
import { Button } from '../ui/Button';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';

interface HeaderBarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function HeaderBar({ currentPath, onNavigate }: HeaderBarProps) {
  const { dict } = useLanguage();
  const { user } = useAuth();
  const isHome = currentPath === '/';

  const handleBrandClick = () => {
    onNavigate('/');
  };

  const handleSectionClick = (sectionId: string) => {
    if (!isHome) {
      onNavigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#FFF5F8]/8 bg-[#1A0B1F]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={handleBrandClick}
          aria-label={dict.brand.homeAria}
          className="font-display inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center whitespace-nowrap text-2xl text-[#FFF5F8] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A0B1F] rounded-lg px-1"
        >
          {dict.brand.name}
        </button>

        <nav
          aria-label="Asosiy menyu"
          className="hidden items-center gap-6 md:flex"
        >
          <button
            type="button"
            onClick={() => handleSectionClick('bolimlar')}
            className="min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap px-2 text-sm font-semibold text-[#DCC7D4] transition-colors duration-200 hover:text-[#FFF5F8] hover:underline hover:underline-offset-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] rounded-lg"
          >
            {dict.nav.categories}
          </button>
          <button
            type="button"
            onClick={() => handleSectionClick('qanday-ishlaydi')}
            className="min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap px-2 text-sm font-semibold text-[#DCC7D4] transition-colors duration-200 hover:text-[#FFF5F8] hover:underline hover:underline-offset-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] rounded-lg"
          >
            {dict.nav.howItWorks}
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <LanguageSwitcher />
          {user ? (
            <button
              type="button"
              onClick={() => onNavigate('/profile')}
              aria-label="Shaxsiy profil"
              className="inline-flex min-h-[42px] max-w-[140px] cursor-pointer items-center gap-2 rounded-2xl border border-[#FFC857]/35 bg-[#25122C] px-2.5 text-xs font-extrabold text-[#FFF5F8] transition-colors hover:border-[#FFC857]"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF4D8D] to-[#FFC857] text-[11px] font-extrabold text-[#1A0B1F]">
                {(user.name || 'X').slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden truncate sm:inline">{user.name}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('/auth')}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-2xl border border-[#FFF5F8]/16 bg-[#25122C]/80 px-3 text-xs font-bold text-[#DCC7D4] transition-colors hover:border-[#FFC857]/50 hover:text-[#FFF5F8]"
            >
              <User className="h-3.5 w-3.5 text-[#FFC857]" aria-hidden="true" />
              <span>Kirish</span>
            </button>
          )}
          <Button
            variant="primary"
            size="md"
            onClick={() => onNavigate('/create')}
            className="hidden sm:inline-flex"
          >
            {dict.nav.create}
          </Button>
        </div>
      </div>
    </header>
  );
}
