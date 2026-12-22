import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Flag,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getTemplateById } from '../../data/categories';
import { TEMPLATE_STYLE_MAP } from '../../data/templates';
import type { PublicQuestion } from '../../data/quizPresets';
import {
  fetchPublicLetter,
  markLetterOpened,
  submitLetterReport,
  submitLetterResponse,
  type PublicLetter,
  type SubmitResponseResult,
} from '../../lib/api';
import { useLanguage } from '../../lib/i18n';
import { playMusicPreview, stopMusicPreview } from '../../lib/music';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';
import { TemplateAnimation } from '../create/TemplateAnimation';
import { CosmicEnvelopeIntro } from './CosmicEnvelopeIntro';
import { AudioPlayerCard } from '../ui/AudioPlayerCard';
import { Button } from '../ui/Button';

interface RecipientPageProps {
  slug: string;
  onCreateOwn: () => void;
}

type ViewState = 'loading' | 'not_found' | 'deleted' | 'error' | 'ready';
type StepState = 'sealed' | 'reading' | 'quiz' | 'result';

export function RecipientPage({ slug, onCreateOwn }: RecipientPageProps) {
  const { dict } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const [viewState, setViewState] = useState<ViewState>('loading');
  const [letter, setLetter] = useState<PublicLetter | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);

  const [step, setStep] = useState<StepState>('sealed');
  const [musicOn, setMusicOn] = useState(false);
  const [typedCount, setTypedCount] = useState(0);

  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [noDodgeCount, setNoDodgeCount] = useState(0);
  const [noOffset, setNoOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const [replyOpen, setReplyOpen] = useState(false);
  const [respondentName, setRespondentName] = useState('');
  const [replyText, setReplyText] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResponseResult | null>(null);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Spam yoki bezovta qiluvchi');
  const [reportDetails, setReportDetails] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportDone, setReportDone] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setViewState('loading');
    fetchPublicLetter(slug).then((res) => {
      if (!active) return;
      if (res.status !== 'ok' || !res.letter) {
        setViewState(res.status === 'ok' ? 'error' : res.status);
        return;
      }
      setLetter(res.letter);
      setQuestions(res.questions || []);
      setViewState('ready');
    });
    return () => {
      active = false;
      stopMusicPreview();
    };
  }, [slug]);

  useEffect(() => {
    if (step !== 'reading' || !letter) return;
    if (reducedMotion) {
      setTypedCount(letter.matn.length);
      return;
    }
    if (typedCount >= letter.matn.length) return;
    const timer = window.setTimeout(() => {
      setTypedCount((prev) => Math.min(prev + 2, letter.matn.length));
    }, 26);
    return () => window.clearTimeout(timer);
  }, [step, typedCount, letter, reducedMotion]);

  const template = letter ? getTemplateById(letter.shablon) : undefined;
  const accent = letter?.rang || template?.primaryColor || '#FF4D8D';

  const handleCosmicOpenStart = () => {
    if (!letter) return;
    void markLetterOpened(letter.slug);
    if (letter.musiqa && letter.musiqa !== 'none') {
      const started = playMusicPreview(letter.musiqa);
      setMusicOn(started);
    }
  };

  const handleCosmicComplete = () => {
    if (!letter) return;
    setStep('reading');
    setTypedCount(reducedMotion ? letter.matn.length : 0);
  };

  const toggleMusic = () => {
    if (!letter || letter.musiqa === 'none') return;
    if (musicOn) {
      stopMusicPreview();
      setMusicOn(false);
    } else {
      const started = playMusicPreview(letter.musiqa);
      setMusicOn(started);
    }
  };

  const handleDodgeNo = (questionId: string) => {
    if (noDodgeCount < 3) {
      const nextCount = noDodgeCount + 1;
      setNoDodgeCount(nextCount);
      const offsets = [
        { x: 56, y: -22 },
        { x: -64, y: 20 },
        { x: 42, y: 26 },
      ];
      setNoOffset(offsets[nextCount - 1] || { x: 0, y: 0 });
      return;
    }
    setNoOffset({ x: 0, y: 0 });
    setAnswers((prev) => ({ ...prev, [questionId]: 'Yo‘q' }));
  };

  const handleSubmitAnswers = async (mode: 'quiz' | 'reply') => {
    if (!letter) return;
    const cleanName = respondentName.trim() || letter.kimga;
    if (mode === 'reply' && !replyText.trim() && questions.length === 0) {
      setSubmitError('Iltimos, javobingizni yozing.');
      return;
    }
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const res = await submitLetterResponse(letter.slug, {
        ism: cleanName,
        javoblar: questions.map((q) => ({
          questionId: q.id,
          answer: answers[q.id] || '',
        })),
        matnliJavob: replyText.trim() || undefined,
      });
      setResult(res);
      setStep('result');
      setReplyOpen(false);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Javobni yuborishda xatolik.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!letter) return;
    setReportError(null);
    setReportBusy(true);
    try {
      await submitLetterReport(
        letter.slug,
        reportReason,
        reportDetails.trim() || undefined
      );
      setReportDone(true);
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : 'Shikoyatni yuborib bo‘lmadi.'
      );
    } finally {
      setReportBusy(false);
    }
  };

  if (viewState === 'loading') {
    return (
      <section className="flex min-h-[65svh] flex-col items-center justify-center px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#FF4D8D]" />
        <p className="mt-3 text-sm font-bold text-[#DCC7D4]">
          Xat yuklanmoqda...
        </p>
      </section>
    );
  }

  if (viewState === 'not_found') {
    return (
      <section className="relative z-10 px-4 py-16 text-center">
        <div className="mx-auto max-w-md rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
          <p className="text-4xl" aria-hidden="true">
            📭
          </p>
          <h1 className="font-display mt-3 text-3xl text-[#FFF5F8]">
            Xat topilmadi
          </h1>
          <p className="mt-2 text-sm text-[#DCC7D4]">
            Havola noto‘g‘ri bo‘lishi yoki muddati tugagan bo‘lishi mumkin.
          </p>
          <Button variant="primary" size="md" onClick={onCreateOwn} className="mt-6">
            Men ham xat yarataman
          </Button>
        </div>
      </section>
    );
  }

  if (viewState === 'deleted') {
    return (
      <section className="relative z-10 px-4 py-16 text-center">
        <div className="mx-auto max-w-md rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
          <p className="text-4xl" aria-hidden="true">
            🗑️
          </p>
          <h1 className="font-display mt-3 text-3xl text-[#FFF5F8]">
            Bu xat o‘chirilgan
          </h1>
          <p className="mt-2 text-sm text-[#DCC7D4]">
            Muallif ushbu xatni o‘chirib yuborgan.
          </p>
          <Button variant="primary" size="md" onClick={onCreateOwn} className="mt-6">
            Men ham xat yarataman
          </Button>
        </div>
      </section>
    );
  }

  if (viewState === 'error' || !letter || !template) {
    return (
      <section className="relative z-10 px-4 py-16 text-center">
        <div className="mx-auto max-w-md rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
          <p className="text-4xl" aria-hidden="true">
            📡
          </p>
          <h1 className="font-display mt-3 text-3xl text-[#FFF5F8]">
            Internet xatosi
          </h1>
          <p className="mt-2 text-sm text-[#DCC7D4]">
            Ulanishni tekshirib, sahifani qayta ochib ko‘ring.
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={() => window.location.reload()}
            className="mt-6"
          >
            Qayta urinish
          </Button>
        </div>
      </section>
    );
  }

  const fontStyle = TEMPLATE_STYLE_MAP[template.font];
  const currentQ = questions[currentQIdx];
  const progressPct =
    questions.length > 0
      ? Math.round(((currentQIdx + 1) / questions.length) * 100)
      : 0;
  const visibleText = letter.matn.slice(0, typedCount);

  if (step === 'sealed') {
    return (
      <div className="fixed inset-0 z-40 overflow-y-auto bg-[#07020A]">
        <CosmicEnvelopeIntro
          recipientName={letter.kimga}
          senderName={letter.kimdan}
          animation={template.openingAnimation}
          primaryColor={accent}
          secondaryColor={template.secondaryColor}
          musicAvailable={letter.musiqa !== 'none'}
          musicOn={musicOn}
          onToggleMusic={toggleMusic}
          onOpenStart={handleCosmicOpenStart}
          onComplete={handleCosmicComplete}
        />
      </div>
    );
  }

  return (
    <section
      className="relative z-10 min-h-[calc(100svh-4rem)] px-4 py-8 sm:px-6 sm:py-12"
      style={{ background: template.backgroundGradient }}
    >
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#DCC7D4]">
            {letter.kimga}, sizga xat keldi
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep('sealed')}
              aria-label="Animatsiyani qayta ko‘rish"
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/60 px-3 text-xs font-bold text-[#DCC7D4] transition-colors hover:text-[#FFF5F8]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Qayta ko‘rish</span>
            </button>

            {letter.musiqa !== 'none' && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label={musicOn ? 'Ovozni o‘chirish' : 'Musiqani yoqish'}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/60 px-3 text-xs font-bold text-[#FFF5F8]"
              >
                {musicOn ? (
                  <Volume2 className="h-4 w-4 text-[#FFC857]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#DCC7D4]" />
                )}
                <span>{musicOn ? 'Ovoz' : 'Jim'}</span>
              </button>
            )}
          </div>
        </div>

        <AnimatePresence mode="wait">

          {step === 'reading' && (
            <motion.div
              key="reading"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="rounded-3xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/62 p-6 text-center backdrop-blur-sm sm:p-8"
            >
              <div className="mx-auto max-w-[240px]">
                <TemplateAnimation
                  animation={template.openingAnimation}
                  particleType={template.particleType}
                  primaryColor={accent}
                  secondaryColor={template.secondaryColor}
                  reducedMotion={reducedMotion}
                  active
                  compact
                />
              </div>

              <p className="mt-2 text-xs font-bold text-[#FFC857]">
                Aziz {letter.kimga}
              </p>

              <p
                className="mx-auto mt-4 max-w-xl whitespace-pre-wrap text-lg leading-relaxed sm:text-xl"
                style={{ ...fontStyle, color: template.textColor }}
              >
                {visibleText}
              </p>

              {typedCount < letter.matn.length && (
                <button
                  type="button"
                  onClick={() => setTypedCount(letter.matn.length)}
                  className="mt-4 min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold text-[#FFC857] hover:underline"
                >
                  Hammasini ko‘rsatish
                </button>
              )}

              {letter.rasmlar.length > 0 && (
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {letter.rasmlar.map((src, idx) => (
                    <div
                      key={`${src}-${idx}`}
                      className="aspect-square overflow-hidden rounded-2xl border border-[#FFF5F8]/14"
                    >
                      <img
                        src={src}
                        alt={`Rasm ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {letter.audio_url && (
                <div className="mx-auto mt-6 max-w-md text-left">
                  <AudioPlayerCard
                    src={letter.audio_url}
                    label={dict.audio.recipientLabel}
                    accentColor={accent}
                    onPlayStart={() => {
                      stopMusicPreview();
                      setMusicOn(false);
                    }}
                  />
                </div>
              )}

              <p className="mt-6 text-sm font-bold text-[#DCC7D4]">
                Mehr bilan,{' '}
                <span style={{ color: accent }}>{letter.kimdan}</span>
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                {questions.length > 0 && (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => {
                      setCurrentQIdx(0);
                      setNoDodgeCount(0);
                      setNoOffset({ x: 0, y: 0 });
                      setStep('quiz');
                    }}
                  >
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                    <span>Savollarga javob berish ({questions.length})</span>
                  </Button>
                )}

                <Button
                  variant={questions.length > 0 ? 'secondary' : 'primary'}
                  size="lg"
                  onClick={() => setReplyOpen((prev) => !prev)}
                >
                  Javob yozish
                </Button>

                <Button variant="ghost" size="lg" onClick={onCreateOwn}>
                  Men ham xat yarataman
                </Button>
              </div>

              {replyOpen && (
                <div className="mt-6 space-y-3 border-t border-[#FFF5F8]/12 pt-5 text-left">
                  <input
                    type="text"
                    maxLength={80}
                    value={respondentName}
                    onChange={(e) => setRespondentName(e.target.value)}
                    placeholder={`Ismingiz (${letter.kimga})`}
                    className="min-h-[44px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#25122C] px-4 text-sm font-semibold text-[#FFF5F8]"
                  />
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Muallifga iliq javobingizni yozing..."
                    className="w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#25122C] p-3.5 text-sm font-semibold text-[#FFF5F8]"
                  />
                  {submitError && (
                    <p role="alert" className="text-xs font-bold text-[#FF8A8A]">
                      {submitError}
                    </p>
                  )}
                  <Button
                    variant="primary"
                    size="md"
                    disabled={isSubmitting}
                    onClick={() => void handleSubmitAnswers('reply')}
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{isSubmitting ? 'Yuborilmoqda...' : 'Javobni yuborish'}</span>
                  </Button>
                </div>
              )}
            </motion.div>
          )}

          {step === 'quiz' && currentQ && (
            <motion.div
              key={`quiz-${currentQ.id}`}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="rounded-3xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/70 p-6 backdrop-blur-sm sm:p-8"
            >
              <div className="mb-3 flex items-center justify-between text-xs font-bold tabular-nums text-[#DCC7D4]">
                <span>
                  {currentQIdx + 1} / {questions.length}-savol
                </span>
                <span>{progressPct}%</span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-[#FFF5F8]/12">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%`, backgroundColor: accent }}
                />
              </div>

              <h2 className="mt-6 text-xl font-extrabold text-[#FFF5F8] sm:text-2xl">
                {currentQ.savol}
              </h2>

              {currentQ.turi === 'variant' && (
                <div className="mt-5 space-y-2.5">
                  {currentQ.variantlar.map((opt) => {
                    const selected = answers[currentQ.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: opt }))
                        }
                        className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-2xl border px-4 text-left text-sm font-bold transition-colors ${
                          selected
                            ? 'border-[#FFC857] bg-[#FFC857]/18 text-[#FFF5F8]'
                            : 'border-[#FFF5F8]/16 bg-[#25122C] text-[#DCC7D4] hover:text-[#FFF5F8]'
                        }`}
                      >
                        <span>{opt}</span>
                        {selected && (
                          <CheckCircle2 className="h-4 w-4 text-[#FFC857]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.turi === 'ha_yoq' && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                  <Button
                    variant={answers[currentQ.id] === 'Ha' ? 'primary' : 'secondary'}
                    size="lg"
                    onClick={() => {
                      setNoOffset({ x: 0, y: 0 });
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: 'Ha' }));
                    }}
                    className="min-w-[130px]"
                  >
                    Ha
                  </Button>

                  <motion.button
                    type="button"
                    animate={{ x: noOffset.x, y: noOffset.y }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                    onMouseEnter={() => {
                      if (noDodgeCount < 3) handleDodgeNo(currentQ.id);
                    }}
                    onClick={() => handleDodgeNo(currentQ.id)}
                    className={`min-h-[54px] min-w-[130px] cursor-pointer rounded-2xl border px-6 text-base font-extrabold transition-colors ${
                      answers[currentQ.id] === 'Yo‘q'
                        ? 'border-[#FF4D8D] bg-[#FF4D8D]/25 text-[#FFF5F8]'
                        : 'border-[#FFF5F8]/24 bg-[#25122C] text-[#DCC7D4]'
                    }`}
                  >
                    {noDodgeCount < 3 ? 'Yo‘q' : 'Yo‘q (mayli 🙂)'}
                  </motion.button>
                </div>
              )}

              {currentQ.turi === 'ochiq' && (
                <textarea
                  rows={4}
                  maxLength={500}
                  value={answers[currentQ.id] || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQ.id]: e.target.value,
                    }))
                  }
                  placeholder="O‘z javobingizni yozing..."
                  className="mt-5 w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#25122C] p-4 text-sm font-semibold text-[#FFF5F8]"
                />
              )}

              {currentQIdx === questions.length - 1 && (
                <div className="mt-6 space-y-3 border-t border-[#FFF5F8]/10 pt-5">
                  <input
                    type="text"
                    maxLength={80}
                    value={respondentName}
                    onChange={(e) => setRespondentName(e.target.value)}
                    placeholder={`Ismingiz (${letter.kimga})`}
                    className="min-h-[44px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#25122C] px-4 text-sm font-semibold text-[#FFF5F8]"
                  />
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Ixtiyoriy: muallifga qo‘shimcha izoh..."
                    className="w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#25122C] p-3 text-sm font-semibold text-[#FFF5F8]"
                  />
                </div>
              )}

              {submitError && (
                <p role="alert" className="mt-3 text-xs font-bold text-[#FF8A8A]">
                  {submitError}
                </p>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => {
                    if (currentQIdx === 0) {
                      setStep('reading');
                    } else {
                      setCurrentQIdx((n) => n - 1);
                      setNoDodgeCount(0);
                      setNoOffset({ x: 0, y: 0 });
                    }
                  }}
                >
                  Ortga
                </Button>

                {currentQIdx < questions.length - 1 ? (
                  <Button
                    variant="primary"
                    size="md"
                    disabled={!answers[currentQ.id]}
                    onClick={() => {
                      setCurrentQIdx((n) => n + 1);
                      setNoDodgeCount(0);
                      setNoOffset({ x: 0, y: 0 });
                    }}
                  >
                    Keyingi savol
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="md"
                    disabled={!answers[currentQ.id] || isSubmitting}
                    onClick={() => void handleSubmitAnswers('quiz')}
                  >
                    {isSubmitting ? 'Hisoblanmoqda...' : 'Natijani ko‘rish'}
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {step === 'result' && result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl border border-[#FFC857]/30 bg-[#1A0B1F]/75 p-7 text-center backdrop-blur-sm"
            >
              <TemplateAnimation
                animation="mushakbozlik"
                particleType="konfetti"
                primaryColor={accent}
                secondaryColor="#FFC857"
                reducedMotion={reducedMotion}
                active
                compact
              />

              {result.ball !== null ? (
                <>
                  <p className="font-display mt-2 text-5xl tabular-nums text-[#FFC857]">
                    {result.ball}%
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#FFF5F8]">
                    {result.togriSoni} / {result.jamiTekshiriladigan} to‘g‘ri javob
                  </p>
                </>
              ) : (
                <p className="font-display mt-2 text-3xl text-[#FFF5F8]">
                  Javobingiz yuborildi!
                </p>
              )}

              <p className="mt-3 text-sm text-[#DCC7D4]">
                Muallif sizning javobingizni boshqaruv sahifasida ko‘radi.
              </p>

              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button variant="primary" size="lg" onClick={onCreateOwn}>
                  Men ham xat yarataman
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep('reading')}
                >
                  Xatni qayta o‘qish
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setReportOpen(true);
              setReportError(null);
            }}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#DCC7D4]/80 transition-colors hover:text-[#FFF5F8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.report.button}</span>
          </button>
        </div>
      </div>

      {reportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.report.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0B1F]/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#FFF5F8]/14 bg-[#25122C] p-6">
            <h2 className="font-display text-2xl text-[#FFF5F8]">
              {dict.report.title}
            </h2>

            {reportDone ? (
              <div className="mt-4 space-y-4">
                <p className="text-sm font-semibold text-[#34D399]">
                  {dict.report.success}
                </p>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setReportOpen(false);
                    setReportDetails('');
                  }}
                >
                  OK
                </Button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleReportSubmit(e)} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="report-reason"
                    className="mb-1.5 block text-xs font-bold text-[#DCC7D4]"
                  >
                    {dict.report.reasonLabel}
                  </label>
                  <select
                    id="report-reason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="min-h-[44px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F] px-3 text-sm font-semibold text-[#FFF5F8]"
                  >
                    <option value="Spam yoki bezovta qiluvchi">
                      Spam yoki bezovta qiluvchi
                    </option>
                    <option value="Haqorat yoki noo‘rin matn">
                      Haqorat yoki noo‘rin matn
                    </option>
                    <option value="Firibgarlik yoki shubhali havola">
                      Firibgarlik yoki shubhali havola
                    </option>
                    <option value="Shaxsiy ma’lumotni o‘chirish so‘rovi">
                      Shaxsiy ma’lumotni o‘chirish so‘rovi
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="report-details"
                    className="mb-1.5 block text-xs font-bold text-[#DCC7D4]"
                  >
                    {dict.report.detailsLabel}
                  </label>
                  <textarea
                    id="report-details"
                    rows={3}
                    maxLength={400}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    className="w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F] p-3 text-sm font-semibold text-[#FFF5F8]"
                  />
                </div>

                {reportError && (
                  <p role="alert" className="text-xs font-bold text-[#FF8A8A]">
                    {reportError}
                  </p>
                )}

                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    onClick={() => setReportOpen(false)}
                  >
                    {dict.report.cancel}
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={reportBusy}
                  >
                    {reportBusy ? '...' : dict.report.submit}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
