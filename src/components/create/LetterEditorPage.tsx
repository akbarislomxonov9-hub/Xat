import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  Eye,
  ImagePlus,
  Loader2,
  Play,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  getLetterTypeById,
  getTemplatesForType,
  type LetterFormat,
} from '../../data/categories';
import { ACCENT_SWATCHES } from '../../data/templates';
import type { QuestionDraft } from '../../data/quizPresets';
import { useLanguage } from '../../lib/i18n';
import {
  compressImageFile,
  loadDraft,
  saveDraft,
  validateDraft,
  type DraftValidationErrors,
} from '../../lib/draft';
import { useAuth } from '../../lib/auth';
import { createLetterRequest } from '../../lib/api';
import {
  getMusicVolume,
  playMusicPreview,
  setMusicVolume,
  stopMusicPreview,
} from '../../lib/music';
import { AudioRecorderField } from './AudioRecorderField';
import { LivePreviewCard } from './LivePreviewCard';
import { QuizBuilder } from './QuizBuilder';
import { CreationLoadingOverlay } from './CreationLoadingOverlay';
import { Button } from '../ui/Button';

interface LetterEditorPageProps {
  typeId: string;
  onBackToTemplates: (typeId: string) => void;
  onBackToCatalog: () => void;
  onSubmitSuccess: (manageToken: string) => void;
}

export function LetterEditorPage({
  typeId,
  onBackToTemplates,
  onBackToCatalog,
  onSubmitSuccess,
}: LetterEditorPageProps) {
  const { dict, localizeType } = useLanguage();
  const { authToken } = useAuth();
  const rawLetterType = getLetterTypeById(typeId);
  const letterType = rawLetterType ? localizeType(rawLetterType) : undefined;
  const templates = letterType ? getTemplatesForType(letterType.id) : [];

  const initialDraft = loadDraft();
  const sameType = initialDraft?.typeId === typeId;

  const [format] = useState<LetterFormat>(
    sameType && letterType?.formats.includes(initialDraft.format)
      ? initialDraft.format
      : letterType?.defaultFormat || 'xat'
  );
  const [templateId, setTemplateId] = useState<string>(
    sameType && templates.some((t) => t.id === initialDraft.templateId)
      ? initialDraft.templateId
      : templates[0]?.id || ''
  );
  const [from, setFrom] = useState<string>(initialDraft?.from || '');
  const [to, setTo] = useState<string>(sameType ? initialDraft.to : '');
  const [message, setMessage] = useState<string>(
    sameType && initialDraft.message
      ? initialDraft.message
      : letterType?.sampleText || ''
  );
  const [images, setImages] = useState<string[]>(
    sameType ? initialDraft.images : []
  );
  const [questions, setQuestions] = useState<QuestionDraft[]>(
    sameType && Array.isArray(initialDraft?.questions)
      ? initialDraft.questions
      : []
  );
  const [musicId, setMusicId] = useState<string>(
    initialDraft?.musicId || 'piano'
  );
  const [musicVolume, setMusicVolumeState] = useState<number>(() =>
    getMusicVolume()
  );
  const [audioUrl, setAudioUrl] = useState<string | undefined>(
    sameType ? initialDraft?.audioUrl : undefined
  );
  const [accentColor, setAccentColor] = useState<string>(
    sameType
      ? initialDraft.accentColor
      : templates[0]?.primaryColor || '#FF4D8D'
  );
  const [errors, setErrors] = useState<DraftValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingOpen, setLoadingOpen] = useState(false);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTemplate =
    templates.find((t) => t.id === templateId) || templates[0];

  useEffect(() => {
    return () => {
      stopMusicPreview();
    };
  }, []);

  useEffect(() => {
    if (!letterType || !activeTemplate) return;
    saveDraft({
      typeId: letterType.id,
      format,
      templateId: activeTemplate.id,
      from,
      to,
      message,
      images,
      questions,
      musicId,
      audioUrl,
      accentColor,
      lastPublished: initialDraft?.lastPublished,
      updatedAt: new Date().toISOString(),
    });
  }, [
    letterType,
    activeTemplate,
    format,
    from,
    to,
    message,
    images,
    questions,
    musicId,
    audioUrl,
    accentColor,
  ]);

  if (!letterType || !activeTemplate) {
    return (
      <section className="relative z-10 px-4 py-16 text-center sm:px-6">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
          <h1 className="font-display text-3xl text-[#FFF5F8]">
            {dict.picker.notFoundTitle}
          </h1>
          <Button
            variant="primary"
            size="md"
            onClick={onBackToCatalog}
            className="mt-6"
          >
            {dict.picker.backToCatalog}
          </Button>
        </div>
      </section>
    );
  }

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    const remaining = 5 - images.length;
    if (remaining <= 0) {
      setErrors((prev) => ({
        ...prev,
        images: dict.editor.validation.maxImages,
      }));
      event.target.value = '';
      return;
    }

    const toProcess = files.slice(0, remaining);
    const compressedList: string[] = [];

    try {
      for (const file of toProcess) {
        if (file.size > 5 * 1024 * 1024) {
          setErrors((prev) => ({
            ...prev,
            images: 'Har bir rasm hajmi 5 MB dan oshmasligi kerak.',
          }));
          continue;
        }
        const compressed = await compressImageFile(file);
        compressedList.push(compressed);
      }
      if (compressedList.length > 0) {
        setImages((prev) => [...prev, ...compressedList].slice(0, 5));
      }
      if (files.length > remaining) {
        setErrors((prev) => ({
          ...prev,
          images: dict.editor.validation.maxImages,
        }));
      }
    } catch {
      setErrors((prev) => ({
        ...prev,
        images: dict.editor.validation.imageReadError,
      }));
    }

    event.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setErrors((prev) => ({ ...prev, images: undefined }));
  };

  const handleToggleMusicTrack = (trackId: string) => {
    if (playingTrackId === trackId) {
      stopMusicPreview();
      setPlayingTrackId(null);
      return;
    }
    const ok = playMusicPreview(trackId);
    setPlayingTrackId(ok ? trackId : null);
  };

  const handleSubmit = async () => {
    const nextErrors = validateDraft({ from, to, message, images, questions });
    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) return;

    stopMusicPreview();
    setIsSubmitting(true);
    setLoadingOpen(true);
    const startedAt = Date.now();

    try {
      const published = await createLetterRequest(
        {
          tur: letterType.id,
          format,
          shablon: activeTemplate.id,
          kimdan: from.trim(),
          kimga: to.trim(),
          matn: message.trim(),
          rasmlar: images,
          musiqa: musicId,
          audioUrl,
          rang: accentColor,
          savollar: questions.map((q) => ({
            ...q,
            savol: q.savol.trim(),
            variantlar:
              q.turi === 'variant'
                ? q.variantlar.map((v) => v.trim()).filter(Boolean)
                : q.turi === 'ha_yoq'
                  ? ['Ha', 'Yo‘q']
                  : [],
            togri_javob: q.togri_javob.trim(),
          })),
        },
        authToken
      );

      saveDraft({
        typeId: letterType.id,
        format,
        templateId: activeTemplate.id,
        from: from.trim(),
        to: to.trim(),
        message: message.trim(),
        images,
        questions,
        musicId,
        audioUrl,
        accentColor,
        lastPublished: published,
        updatedAt: new Date().toISOString(),
      });

      const elapsed = Date.now() - startedAt;
      const waitMs = Math.max(0, 3000 - elapsed);
      if (waitMs > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, waitMs));
      }

      setLoadingOpen(false);
      onSubmitSuccess(published.manageToken);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Xatni yuborishda xatolik yuz berdi.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative z-10 px-4 pb-24 pt-6 sm:px-6 sm:pt-10 lg:px-8 lg:pb-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onBackToTemplates(letterType.id)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-bold text-[#DCC7D4] transition-colors hover:text-[#FFF5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dict.editor.backToTemplates}</span>
          </button>

          <span className="text-xs font-bold text-[#DCC7D4]">
            {dict.editor.draftSaved}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-3xl sm:text-4xl" aria-hidden="true">
            {letterType.emoji}
          </span>
          <div>
            <h1 className="font-display text-2xl text-[#FFF5F8] sm:text-4xl">
              {dict.editor.title}
            </h1>
            <p className="mt-0.5 text-sm font-semibold text-[#DCC7D4]">
              {letterType.name} · {dict.formats[format]} · {activeTemplate.name}
            </p>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <form
            className="space-y-6 rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C]/92 p-5 sm:p-7 lg:col-span-7"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmit();
            }}
            noValidate
          >
            <div className="flex flex-wrap gap-2">
              {templates.map((tpl) => {
                const active = tpl.id === activeTemplate.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setTemplateId(tpl.id);
                      setAccentColor(tpl.primaryColor);
                    }}
                    className={`min-h-[44px] cursor-pointer rounded-2xl px-4 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] ${
                      active
                        ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                        : 'border border-[#FFF5F8]/14 bg-[#1A0B1F]/50 text-[#DCC7D4] hover:text-[#FFF5F8]'
                    }`}
                  >
                    {tpl.name}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="xat-from"
                  className="mb-1.5 block text-sm font-bold text-[#FFF5F8]"
                >
                  {dict.editor.fromLabel}
                </label>
                <input
                  id="xat-from"
                  type="text"
                  maxLength={80}
                  value={from}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    if (errors.from) {
                      setErrors((prev) => ({ ...prev, from: undefined }));
                    }
                  }}
                  placeholder={dict.editor.fromPlaceholder}
                  className="min-h-[48px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/70 px-4 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/55 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/35"
                />
                {errors.from && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-[#FF8A8A]">
                    {errors.from}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="xat-to"
                  className="mb-1.5 block text-sm font-bold text-[#FFF5F8]"
                >
                  {dict.editor.toLabel}
                </label>
                <input
                  id="xat-to"
                  type="text"
                  maxLength={80}
                  value={to}
                  onChange={(e) => {
                    setTo(e.target.value);
                    if (errors.to) {
                      setErrors((prev) => ({ ...prev, to: undefined }));
                    }
                  }}
                  placeholder={dict.editor.toPlaceholder}
                  className="min-h-[48px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/70 px-4 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/55 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/35"
                />
                {errors.to && (
                  <p role="alert" className="mt-1.5 text-xs font-bold text-[#FF8A8A]">
                    {errors.to}
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="xat-message"
                  className="text-sm font-bold text-[#FFF5F8]"
                >
                  {dict.editor.messageLabel}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMessage(letterType.sampleText);
                    setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  className="min-h-[44px] cursor-pointer rounded-xl px-2 text-xs font-bold text-[#FFC857] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
                >
                  {dict.editor.insertSample}
                </button>
              </div>
              <textarea
                id="xat-message"
                rows={5}
                maxLength={dict.editor.charLimit}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) {
                    setErrors((prev) => ({ ...prev, message: undefined }));
                  }
                }}
                placeholder={dict.editor.messagePlaceholder}
                className="w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/70 p-4 text-sm font-semibold leading-relaxed text-[#FFF5F8] placeholder:text-[#DCC7D4]/55 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/35"
              />
              <div className="mt-1.5 flex items-center justify-between gap-3">
                {errors.message ? (
                  <p role="alert" className="text-xs font-bold text-[#FF8A8A]">
                    {errors.message}
                  </p>
                ) : (
                  <span />
                )}
                <span className="text-xs font-bold tabular-nums text-[#DCC7D4]">
                  {message.length} / {dict.editor.charLimit}
                </span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#FFF5F8]">
                  {dict.editor.imagesLabel}
                </span>
                <span className="text-xs font-semibold tabular-nums text-[#DCC7D4]">
                  {images.length} / 5
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />

              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                {images.map((src, index) => (
                  <div
                    key={`${src.slice(0, 20)}-${index}`}
                    className="relative aspect-square overflow-hidden rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]"
                  >
                    <img
                      src={src}
                      alt={`Rasm ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      aria-label={dict.editor.removeImageAria}
                      className="absolute right-1 top-1 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#1A0B1F]/80 text-[#FFF5F8] hover:bg-[#FF4D8D] hover:text-[#1A0B1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}

                {images.length < 5 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex aspect-square min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-[#FFF5F8]/26 bg-[#1A0B1F]/45 px-2 text-center text-xs font-bold text-[#DCC7D4] transition-colors hover:border-[#FF4D8D] hover:text-[#FFF5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
                  >
                    <ImagePlus className="h-5 w-5" aria-hidden="true" />
                    <span>{dict.editor.uploadImages}</span>
                  </button>
                )}
              </div>

              <p className="mt-2 text-xs text-[#DCC7D4]/80">
                {dict.editor.imagesHint} · 5 MB gacha
              </p>
              {errors.images && (
                <p role="alert" className="mt-1.5 text-xs font-bold text-[#FF8A8A]">
                  {errors.images}
                </p>
              )}
            </div>

            <QuizBuilder
              typeId={letterType.id}
              questions={questions}
              onChange={(next) => {
                setQuestions(next);
                if (errors.questions) {
                  setErrors((prev) => ({ ...prev, questions: undefined }));
                }
              }}
              error={errors.questions}
            />

            <div>
              <span className="block text-sm font-bold text-[#FFF5F8]">
                {dict.editor.musicLabel}
              </span>
              <p className="mt-0.5 text-xs text-[#DCC7D4]/80">
                {dict.editor.musicNote}
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {dict.musicTracks.map((track) => {
                  const selected = musicId === track.id;
                  const playing = playingTrackId === track.id;
                  return (
                    <div
                      key={track.id}
                      className={`flex min-h-[52px] items-center justify-between gap-2 rounded-2xl border px-3 py-2 transition-colors ${
                        selected
                          ? 'border-[#FFC857] bg-[#1A0B1F]/80'
                          : 'border-[#FFF5F8]/12 bg-[#1A0B1F]/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setMusicId(track.id)}
                        className="flex min-h-[44px] flex-1 cursor-pointer flex-col items-start justify-center rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
                      >
                        <span className="text-sm font-bold text-[#FFF5F8]">
                          {track.title}
                        </span>
                        <span className="text-xs text-[#DCC7D4]">
                          {track.description}
                        </span>
                      </button>

                      {track.id !== 'none' && (
                        <button
                          type="button"
                          onClick={() => handleToggleMusicTrack(track.id)}
                          aria-label={
                            playing ? dict.editor.stopMusic : dict.editor.playMusic
                          }
                          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#2E1736] text-[#FFF5F8] hover:bg-[#FF4D8D] hover:text-[#1A0B1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
                        >
                          {playing ? (
                            <Square className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Play className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {musicId !== 'none' && (
                <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[#FFF5F8]/10 bg-[#1A0B1F]/40 px-4 py-2.5">
                  <label
                    htmlFor="music-volume"
                    className="shrink-0 text-xs font-bold text-[#DCC7D4]"
                  >
                    {dict.audio.volumeLabel}
                  </label>
                  <input
                    id="music-volume"
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={musicVolume}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setMusicVolumeState(next);
                      setMusicVolume(next);
                    }}
                    className="h-1.5 flex-1 cursor-pointer accent-[#FF4D8D]"
                  />
                  <span className="w-10 text-right text-xs font-bold tabular-nums text-[#FFF5F8]">
                    {Math.round(musicVolume * 100)}%
                  </span>
                </div>
              )}
            </div>

            <AudioRecorderField
              audioUrl={audioUrl}
              accentColor={accentColor}
              error={errors.audio}
              onChange={(next) => setAudioUrl(next)}
              onError={(msg) => setErrors((prev) => ({ ...prev, audio: msg }))}
              onPlayStart={() => {
                stopMusicPreview();
                setPlayingTrackId(null);
              }}
            />

            <div>
              <span className="mb-2 block text-sm font-bold text-[#FFF5F8]">
                {dict.editor.colorLabel}
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {ACCENT_SWATCHES.map((hex) => {
                  const active =
                    accentColor.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setAccentColor(hex)}
                      aria-label={hex}
                      className={`h-11 w-11 cursor-pointer rounded-2xl border-2 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] ${
                        active ? 'scale-105 border-[#FFF5F8]' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
                <label className="relative inline-flex h-11 min-w-[44px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-[#FFF5F8]/24 px-3 text-xs font-bold text-[#DCC7D4]">
                  <span>{dict.editor.customColorLabel}</span>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    aria-label={dict.editor.customColorLabel}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </label>
              </div>
            </div>

            {submitError && (
              <p
                role="alert"
                className="rounded-2xl border border-[#FF8A8A]/40 bg-[#FF4D8D]/12 px-4 py-3 text-sm font-bold text-[#FFB4B4]"
              >
                {submitError}
              </p>
            )}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => setMobilePreviewOpen(true)}
                className="w-full lg:hidden"
              >
                <Eye className="h-5 w-5" aria-hidden="true" />
                <span>{dict.editor.previewButtonMobile}</span>
              </Button>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="w-full"
              >
                {isSubmitting && (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {isSubmitting ? 'Saqlanmoqda...' : dict.editor.submitCta}
                </span>
              </Button>
            </div>
          </form>

          <aside className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
            <p className="mb-3 text-sm font-bold text-[#DCC7D4]">
              {dict.editor.livePreviewHeading}
            </p>
            <LivePreviewCard
              template={activeTemplate}
              from={from}
              to={to}
              message={message}
              images={images}
              accentColor={accentColor}
              musicId={musicId}
              audioUrl={audioUrl}
            />
          </aside>
        </div>
      </div>

      {mobilePreviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.editor.livePreviewHeading}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#1A0B1F]/95 p-4 backdrop-blur-md lg:hidden"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-base font-extrabold text-[#FFF5F8]">
              {dict.editor.livePreviewHeading}
            </span>
            <Button
              variant="ghost"
              size="md"
              onClick={() => setMobilePreviewOpen(false)}
            >
              <X className="h-5 w-5" aria-hidden="true" />
              <span>{dict.editor.closePreview}</span>
            </Button>
          </div>
          <div className="mx-auto w-full max-w-md">
            <LivePreviewCard
              template={activeTemplate}
              from={from}
              to={to}
              message={message}
              images={images}
              accentColor={accentColor}
              musicId={musicId}
              audioUrl={audioUrl}
            />
          </div>
        </div>
      )}

      <CreationLoadingOverlay
        isOpen={loadingOpen}
        error={submitError}
        onRetry={() => void handleSubmit()}
        onCancel={() => {
          setLoadingOpen(false);
          setSubmitError(null);
        }}
      />
    </section>
  );
}
