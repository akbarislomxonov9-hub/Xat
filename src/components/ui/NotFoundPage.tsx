import { Home } from 'lucide-react';
import { useLanguage } from '../../lib/i18n';
import { Button } from './Button';

interface NotFoundPageProps {
  onGoHome: () => void;
}

export function NotFoundPage({ onGoHome }: NotFoundPageProps) {
  const { dict } = useLanguage();
  return (
    <section className="relative z-10 px-4 py-20 text-center sm:px-6">
      <div className="mx-auto max-w-md rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
        <p className="font-display text-6xl tabular-nums text-[#FFC857]">404</p>
        <h1 className="font-display mt-3 text-3xl text-[#FFF5F8]">
          {dict.notFound.title}
        </h1>
        <p className="mt-3 text-sm text-[#DCC7D4]">
          {dict.notFound.description}
        </p>
        <Button variant="primary" size="lg" onClick={onGoHome} className="mt-7">
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>{dict.notFound.homeCta}</span>
        </Button>
      </div>
    </section>
  );
}
