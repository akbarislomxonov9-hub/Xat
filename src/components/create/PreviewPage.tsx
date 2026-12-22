import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Home,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { getLetterTypeById, getTemplateById } from '../../data/categories';
import { useLanguage } from '../../lib/i18n';
import { loadDraft } from '../../lib/draft';
import { LivePreviewCard } from './LivePreviewCard';
import { Button } from '../ui/Button';

interface PreviewPageProps {
  onEdit: (typeId: string) => void;
  onChooseAnother: () => void;
  onHome: () => void;
  onOpenRoute: (path: string) => void;
}

export function PreviewPage({
  onEdit,
  onChooseAnother,
  onHome,
  onOpenRoute,
}: PreviewPageProps) {
  const { dict } = useLanguage();
  const draft = loadDraft();
  const letterType = draft ? getLetterTypeById(draft.typeId) : undefined;
  const template = draft ? getTemplateById(draft.templateId) : undefined;
  const [copiedKey, setCopiedKey] = useState<'letter' | 'manage' | null>(null);

  if (!draft || !letterType || !template) {
    return (
      <section className="relative z-10 px-4 py-16 text-center sm:px-6">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
          <h1 className="font-display text-3xl text-[#FFF5F8]">
            {dict.previewPage.emptyTitle}
          </h1>
          <p className="mt-3 text-sm text-[#DCC7D4]">
            {dict.previewPage.emptyDesc}
          </p>
          <Button
            variant="primary"
            size="lg"
            onClick={onChooseAnother}
            className="mt-6"
          >
            {dict.previewPage.startCreate}
          </Button>
        </div>
      </section>
    );
  }

  const origin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const published = draft.lastPublished;
  const fullLetterUrl = published ? `${origin}${published.letterUrl}` : '';
  const fullManageUrl = published ? `${origin}${published.manageUrl}` : '';

  const handleCopy = async (text: string, key: 'letter' | 'manage') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  return (
    <section className="relative z-10 px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-xs font-bold tracking-wide text-[#FFC857] sm:text-sm">
            {dict.previewPage.kicker}
          </p>
          <h1 className="font-display mt-2 text-3xl text-[#FFF5F8] sm:text-5xl">
            {dict.previewPage.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#DCC7D4] sm:text-base">
            Quyidagi havolani yaqiningizga yuboring. Boshqaruv havolasini esa o‘zingizda saqlang.
          </p>
        </div>

        {published && (
          <div className="mt-7 space-y-4 rounded-3xl border border-[#FFC857]/28 bg-[#25122C]/92 p-5 sm:p-6">
            <div>
              <p className="text-xs font-bold text-[#FFC857]">
                Qabul qiluvchi uchun havola
              </p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  readOnly
                  value={fullLetterUrl}
                  aria-label="Qabul qiluvchi havolasi"
                  className="min-h-[44px] flex-1 rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/70 px-3.5 text-xs font-semibold text-[#FFF5F8]"
                />
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => void handleCopy(fullLetterUrl, 'letter')}
                  >
                    {copiedKey === 'letter' ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'letter' ? 'Nusxalandi' : 'Nusxalash'}</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => onOpenRoute(published.letterUrl)}
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>Ochish</span>
                  </Button>
                </div>
              </div>
            </div>

            <div className="border-t border-[#FFF5F8]/10 pt-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#DCC7D4]">
                <ShieldCheck className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                <span>Muallif boshqaruv havolasi (faqat siz uchun)</span>
              </div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  readOnly
                  value={fullManageUrl}
                  aria-label="Boshqaruv havolasi"
                  className="min-h-[44px] flex-1 rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/70 px-3.5 text-xs font-semibold text-[#DCC7D4]"
                />
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => void handleCopy(fullManageUrl, 'manage')}
                  >
                    {copiedKey === 'manage' ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'manage' ? 'Nusxalandi' : 'Nusxalash'}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => onOpenRoute(published.manageUrl)}
                  >
                    <span>Boshqarish</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8">
          <LivePreviewCard
            template={template}
            from={draft.from}
            to={draft.to}
            message={draft.message}
            images={draft.images}
            accentColor={draft.accentColor}
            musicId={draft.musicId}
            audioUrl={draft.audioUrl}
          />
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            variant="primary"
            size="lg"
            onClick={() => onEdit(draft.typeId)}
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>{dict.previewPage.editAgain}</span>
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={onChooseAnother}
            className="w-full sm:w-auto"
          >
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span>{dict.previewPage.chooseAnother}</span>
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={onHome}
            className="w-full sm:w-auto"
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>{dict.previewPage.goHome}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
