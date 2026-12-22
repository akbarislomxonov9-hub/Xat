import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  getLetterTypeById,
  getTemplatesForType,
  type LetterFormat,
} from '../../data/categories';
import { TEMPLATE_STYLE_MAP, type LetterTemplate } from '../../data/templates';
import { useLanguage } from '../../lib/i18n';
import { loadDraft, saveDraft } from '../../lib/draft';
import { TemplateAnimation } from './TemplateAnimation';
import { Button } from '../ui/Button';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

interface TemplatePickerPageProps {
  typeId: string;
  onBack: () => void;
  onContinue: (typeId: string) => void;
}

export function TemplatePickerPage({
  typeId,
  onBack,
  onContinue,
}: TemplatePickerPageProps) {
  const { dict, localizeType } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const rawLetterType = getLetterTypeById(typeId);
  const letterType = rawLetterType ? localizeType(rawLetterType) : undefined;
  const templates = letterType ? getTemplatesForType(letterType.id) : [];

  const [selectedFormat, setSelectedFormat] = useState<LetterFormat>(() => {
    const existing = loadDraft();
    if (
      letterType &&
      existing &&
      existing.typeId === letterType.id &&
      letterType.formats.includes(existing.format)
    ) {
      return existing.format;
    }
    return letterType?.defaultFormat || 'xat';
  });

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    const existing = loadDraft();
    if (
      existing &&
      templates.some((t) => t.id === existing.templateId)
    ) {
      return existing.templateId;
    }
    return templates[0]?.id || '';
  });

  useEffect(() => {
    if (!letterType || templates.length === 0) return;
    if (!templates.some((t) => t.id === selectedTemplateId)) {
      setSelectedTemplateId(templates[0].id);
    }
    if (!letterType.formats.includes(selectedFormat)) {
      setSelectedFormat(letterType.defaultFormat);
    }
  }, [letterType, templates, selectedTemplateId, selectedFormat]);

  if (!letterType) {
    return (
      <section className="relative z-10 px-4 py-16 text-center sm:px-6">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
          <h1 className="font-display text-3xl text-[#FFF5F8]">
            {dict.picker.notFoundTitle}
          </h1>
          <p className="mt-3 text-sm text-[#DCC7D4]">
            {dict.picker.notFoundDesc}
          </p>
          <Button variant="primary" size="md" onClick={onBack} className="mt-6">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dict.picker.backToCatalog}</span>
          </Button>
        </div>
      </section>
    );
  }

  const handleProceed = () => {
    const chosenTemplate =
      templates.find((t) => t.id === selectedTemplateId) || templates[0];
    const existing = loadDraft();
    saveDraft({
      typeId: letterType.id,
      format: selectedFormat,
      templateId: chosenTemplate.id,
      from: existing?.typeId === letterType.id ? existing.from : existing?.from || '',
      to: existing?.typeId === letterType.id ? existing.to : '',
      message:
        existing?.typeId === letterType.id && existing.message.trim()
          ? existing.message
          : letterType.sampleText,
      images: existing?.typeId === letterType.id ? existing.images : [],
      musicId: existing?.musicId || 'piano',
      accentColor: chosenTemplate.primaryColor,
      updatedAt: new Date().toISOString(),
    });
    onContinue(letterType.id);
  };

  return (
    <section className="relative z-10 px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-bold text-[#DCC7D4] transition-colors hover:text-[#FFF5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.picker.backToCatalog}</span>
        </button>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <span className="text-4xl sm:text-5xl" aria-hidden="true">
            {letterType.emoji}
          </span>
          <div>
            <h1 className="font-display text-3xl text-[#FFF5F8] sm:text-4xl">
              {letterType.name}
            </h1>
            <p className="mt-1 text-sm text-[#DCC7D4] sm:text-base">
              {letterType.shortDescription}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-base font-extrabold text-[#FFF5F8]">
            {dict.picker.formatHeading}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {letterType.formats.map((format) => {
              const active = selectedFormat === format;
              return (
                <button
                  key={format}
                  type="button"
                  onClick={() => setSelectedFormat(format)}
                  className={`min-h-[44px] cursor-pointer rounded-2xl px-5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] ${
                    active
                      ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                      : 'border border-[#FFF5F8]/16 bg-[#25122C] text-[#DCC7D4] hover:border-[#FFF5F8]/32 hover:text-[#FFF5F8]'
                  }`}
                >
                  {dict.formats[format]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#FFF5F8]">
                {dict.picker.templateHeading}
              </h2>
              <p className="mt-1 text-sm text-[#DCC7D4]">
                {dict.picker.templateSubheading}
              </p>
            </div>
            <span className="text-xs font-extrabold text-[#FFC857]">
              {templates.length} ta jonli GIF shablon
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {templates.map((tpl: LetterTemplate, idx) => {
              const active = tpl.id === selectedTemplateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`group flex w-full cursor-pointer flex-col overflow-hidden rounded-3xl border text-left transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] ${
                    active
                      ? 'border-[#FFC857] shadow-[0_18px_42px_-16px_rgba(255,200,87,0.55)] ring-1 ring-[#FFC857]/40'
                      : 'border-[#FFF5F8]/12 hover:border-[#FFF5F8]/32'
                  }`}
                  style={{ background: tpl.backgroundGradient }}
                >
                  <div className="relative px-2 pt-2">
                    <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-full bg-[#1A0B1F]/70 px-2 py-0.5 text-[10px] font-extrabold text-[#FFC857] backdrop-blur-sm">
                      #{idx + 1}
                    </span>
                    <TemplateAnimation
                      animation={tpl.openingAnimation}
                      particleType={tpl.particleType}
                      primaryColor={tpl.primaryColor}
                      secondaryColor={tpl.secondaryColor}
                      reducedMotion={reducedMotion}
                      active
                      compact
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3 pt-1.5 sm:p-3.5">
                    <div className="flex items-start justify-between gap-1.5">
                      <h3
                        className="line-clamp-1 text-base text-[#FFF5F8] sm:text-lg"
                        style={TEMPLATE_STYLE_MAP[tpl.font]}
                      >
                        {tpl.name}
                      </h3>
                      {active && (
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC857]"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold text-[#DCC7D4]/90">
                      <span>{dict.animations[tpl.openingAnimation]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{dict.particles[tpl.particleType]}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-9 flex flex-col gap-3 border-t border-[#FFF5F8]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-lg text-sm text-[#DCC7D4]">
            <span className="font-bold text-[#FFF5F8]">
              {dict.picker.sampleHeading}:{' '}
            </span>
            <span className="line-clamp-1">{letterType.sampleText}</span>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={handleProceed}
            className="w-full sm:w-auto"
          >
            <span>{dict.picker.continueCta}</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
