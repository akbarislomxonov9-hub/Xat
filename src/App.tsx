import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionShell } from './components/ui/MotionShell';
import { IntroOverlay } from './components/intro/IntroOverlay';
import { HeaderBar } from './components/home/HeaderBar';
import { HeroSection } from './components/home/HeroSection';
import { CategorySection } from './components/home/CategorySection';
import { HowItWorksSection } from './components/home/HowItWorksSection';
import { Footer } from './components/home/Footer';
import { CatalogPage } from './components/create/CatalogPage';
import { TemplatePickerPage } from './components/create/TemplatePickerPage';
import { LetterEditorPage } from './components/create/LetterEditorPage';
import { PreviewPage } from './components/create/PreviewPage';
import { ReadyPage } from './components/ready/ReadyPage';
import { RecipientPage } from './components/recipient/RecipientPage';
import { ManagePage } from './components/manage/ManagePage';
import { AdminPage } from './components/admin/AdminPage';
import { AuthPage } from './components/profile/AuthPage';
import { ProfilePage } from './components/profile/ProfilePage';
import { LegalPage } from './components/legal/LegalPage';
import { NotFoundPage } from './components/ui/NotFoundPage';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { AuthProvider } from './lib/auth';
import { fetchSiteConfig } from './lib/api';
import { LanguageProvider } from './lib/i18n';
import { hasVisitedBefore, markIntroVisited } from './lib/visit';
import { useAppRoute } from './lib/navigation';
import type { CategorySlug } from './data/uz';

const FloatingHearts = lazy(() => import('./components/ui/FloatingHearts'));

export default function App() {
  const { route, navigate } = useAppRoute();
  const [showIntro, setShowIntro] = useState<boolean>(route.kind === 'home');
  const [shortenedIntro, setShortenedIntro] = useState<boolean>(false);
  const [mountDecorations, setMountDecorations] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<string>('');

  useEffect(() => {
    setShortenedIntro(hasVisitedBefore());
    const timer = window.setTimeout(() => setMountDecorations(true), 120);
    void fetchSiteConfig().then((cfg) => {
      if (cfg.announcement) setAnnouncement(cfg.announcement);
    });
    return () => window.clearTimeout(timer);
  }, []);

  // Secret Admin shortcut: Ctrl + Shift + A (or Cmd + Shift + A on macOS)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isCombo =
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        (e.code === 'KeyA' || e.key.toLowerCase() === 'a');
      if (isCombo) {
        e.preventDefault();
        navigate('/admin');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const handleIntroComplete = useCallback(() => {
    markIntroVisited();
    setShowIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setShortenedIntro(false);
    setShowIntro(true);
  }, []);

  const handleSelectCategory = useCallback(
    (slug: CategorySlug) => {
      navigate(`/create?category=${slug}`);
    },
    [navigate]
  );

  const handleSelectType = useCallback(
    (typeId: string) => {
      navigate(`/create/${encodeURIComponent(typeId)}`);
    },
    [navigate]
  );

  const handleOpenEditor = useCallback(
    (typeId: string) => {
      navigate(`/create/${encodeURIComponent(typeId)}/edit`);
    },
    [navigate]
  );

  const hideShellChrome = route.kind === 'recipient';

  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <MotionShell>
            <div className="relative flex min-h-svh flex-col bg-transparent text-[#FFF5F8]">
              {mountDecorations && !hideShellChrome && (
                <Suspense fallback={null}>
                  <FloatingHearts />
                </Suspense>
              )}

              <IntroOverlay
                isOpen={showIntro && route.kind === 'home'}
                shortened={shortenedIntro}
                onComplete={handleIntroComplete}
              />

              {!hideShellChrome && announcement && (
                <div className="relative z-30 border-b border-[#FFC857]/25 bg-[#FFC857]/12 px-4 py-2 text-center text-xs font-bold text-[#FFE59E]">
                  {announcement}
                </div>
              )}

              {!hideShellChrome && (
                <HeaderBar currentPath={route.pathname} onNavigate={navigate} />
              )}

              <main className="relative z-10 flex-1">
                {route.kind === 'recipient' && route.slug && (
                  <RecipientPage
                    slug={route.slug}
                    onCreateOwn={() => navigate('/create')}
                  />
                )}

                {route.kind === 'manage' && route.manageToken && (
                  <ManagePage
                    token={route.manageToken}
                    onOpenLetter={(path) => navigate(path)}
                    onGoHome={() => navigate('/')}
                  />
                )}

                {route.kind === 'admin' && (
                  <AdminPage
                    onGoHome={() => navigate('/')}
                    onOpenRoute={(path) => navigate(path)}
                  />
                )}

                {route.kind === 'auth' && (
                  <AuthPage
                    onSuccess={() => navigate('/profile')}
                    onGoHome={() => navigate('/')}
                  />
                )}

                {route.kind === 'profile' && (
                  <ProfilePage onNavigate={navigate} />
                )}

                {route.kind === 'privacy' && (
                  <LegalPage kind="privacy" onGoHome={() => navigate('/')} />
                )}

                {route.kind === 'terms' && (
                  <LegalPage kind="terms" onGoHome={() => navigate('/')} />
                )}

              {route.kind === 'not_found' && (
                <NotFoundPage onGoHome={() => navigate('/')} />
              )}

              {route.kind === 'catalog' && (
                <CatalogPage
                  initialCategory={route.category}
                  onSelectType={handleSelectType}
                />
              )}

              {route.kind === 'picker' && route.typeId && (
                <TemplatePickerPage
                  typeId={route.typeId}
                  onBack={() => navigate('/create')}
                  onContinue={handleOpenEditor}
                />
              )}

              {route.kind === 'ready' && route.manageToken && (
                <ReadyPage
                  token={route.manageToken}
                  onOpenRoute={(path) => navigate(path)}
                  onGoHome={() => navigate('/')}
                />
              )}

              {route.kind === 'editor' && route.typeId && (
                <LetterEditorPage
                  typeId={route.typeId}
                  onBackToTemplates={handleSelectType}
                  onBackToCatalog={() => navigate('/create')}
                  onSubmitSuccess={(manageToken) =>
                    navigate(`/ready/${encodeURIComponent(manageToken)}`)
                  }
                />
              )}

              {route.kind === 'preview' && (
                <PreviewPage
                  onEdit={handleOpenEditor}
                  onChooseAnother={() => navigate('/create')}
                  onHome={() => navigate('/')}
                  onOpenRoute={(path) => navigate(path)}
                />
              )}

              {route.kind === 'home' && (
                <>
                  <HeroSection
                    onCreateClick={() => navigate('/create')}
                    onReplayIntro={handleReplayIntro}
                  />
                  <CategorySection onSelectCategory={handleSelectCategory} />
                  <HowItWorksSection />
                </>
              )}
            </main>

            {!hideShellChrome && (
              <Footer onReplayIntro={handleReplayIntro} onNavigate={navigate} />
            )}
          </div>
          </MotionShell>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
