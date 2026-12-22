import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import {
  TEMPLATE_STYLE_MAP,
  type LetterTemplate,
} from '../../data/templates';
import { uz } from '../../data/uz';
import { TemplateAnimation } from './TemplateAnimation';
import { CosmicEnvelopeIntro } from '../recipient/CosmicEnvelopeIntro';
import { AudioPlayerCard } from '../ui/AudioPlayerCard';
import { Button } from '../ui/Button';
import { useLanguage } from '../../lib/i18n';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';
import { playMusicPreview, stopMusicPreview } from '../../lib/music';

type PreviewStage = 'cosmic' | 'text';

interface LivePreviewCardProps {
  template: LetterTemplate;
  from: string;
  to: string;
  message: string;
  images: string[];
  accentColor?: string;
  musicId?: string;
  audioUrl?: string;
  autoPlay?: boolean;
}

export function LivePreviewCard({
  template,
  from,
  to,
  message,
  images,
  accentColor,
  musicId = 'none',
  audioUrl,
  autoPlay = true,
}: LivePreviewCardProps) {
  const { dict, lang } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const [stage, setStage] = useState<PreviewStage>(
    reducedMotion ? 'text' : autoPlay ? 'cosmic' : 'text'
  );
  const [runId, setRunId] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  const primary = accentColor || template.primaryColor;
  const displayFrom = from.trim() || uz.livePreview.defaultFrom;
  const displayTo = to.trim() || uz.livePreview.defaultTo;
  const displayMessage = message.trim() || uz.livePreview.defaultMessage;
  const fontStyle = TEMPLATE_STYLE_MAP[template.font];

  const cosmicTabLabel =
    lang === 'ru' ? 'Открытие' : lang === 'en' ? 'Opening' : 'Ochilish';
  const letterTabLabel =
    lang === 'ru' ? 'Текст' : lang === 'en' ? 'Letter' : 'Xat matni';

  useEffect(() => {
    return () => {
      stopMusicPreview();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setStage('text');
      setTypedCount(displayMessage.length);
    }
  }, [reducedMotion, displayMessage.length]);

  useEffect(() => {
    if (stage !== 'text') return;
    if (reducedMotion) {
      setTypedCount(displayMessage.length);
      return;
    }
    if (typedCount >= displayMessage.length) return;

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => Math.min(prev + 2, displayMessage.length));
    }, 24);
    return () => window.clearTimeout(timer);
  }, [stage, typedCount, displayMessage, reducedMotion]);

  const handleReplay = () => {
    setTypedCount(0);
    setStage(reducedMotion ? 'text' : 'cosmic');
    setRunId((n) => n + 1);
  };

  const toggleMusic = () => {
    if (isPlayingMusic) {
      stopMusicPreview();
      setIsPlayingMusic(false);
    } else {
      const started = playMusicPreview(musicId);
      setIsPlayingMusic(started);
    }
  };

  const visibleText =
    reducedMotion || stage === 'text'
      ? displayMessage.slice(0, typedCount || (reducedMotion ? displayMessage.length : 0))
      : '';

  return (
    <div
      className="flex flex-col overflow-hidden rounded-3xl border border-[#FFF5F8]/14 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)]"
      style={{ background: template.backgroundGradient }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FFF5F8]/10 px-4 py-3">
        <div className="inline-flex rounded-xl border border-[#FFF5F8]/12 bg-[#1A0B1F]/45 p-0.5">
          <button
            type="button"
            onClick={() => {
              setStage('cosmic');
              setRunId((n) => n + 1);
            }}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${
              stage === 'cosmic'
                ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                : 'text-[#DCC7D4] hover:text-[#FFF5F8]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cosmicTabLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTypedCount(0);
              setStage('text');
            }}
            className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-lg px-3 text-xs font-bold transition-colors ${
              stage === 'text'
                ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                : 'text-[#DCC7D4] hover:text-[#FFF5F8]'
            }`}
          >
            {letterTabLabel}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {musicId !== 'none' && (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isPlayingMusic ? uz.editor.stopMusic : uz.editor.playMusic}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-[#FFF5F8] transition-colors hover:bg-[#FFF5F8]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
            >
              {isPlayingMusic ? (
                <Volume2 className="h-4 w-4 text-[#FFC857]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#DCC7D4]" />
              )}
            </button>
          )}

          <Button
            variant="ghost"
            size="md"
            onClick={handleReplay}
            className="px-3 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uz.livePreview.replay}</span>
          </Button>
        </div>
      </div>

      <div
        className={`relative flex min-h-[380px] flex-col items-center justify-center text-center sm:min-h-[430px] ${
          stage === 'cosmic' ? 'p-3' : 'p-5 sm:p-7'
        }`}
      >
        <AnimatePresence mode="wait">
          {stage === 'cosmic' && (
            <motion.div
              key={`cosmic-${runId}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <CosmicEnvelopeIntro
                recipientName={displayTo}
                senderName={displayFrom}
                animation={template.openingAnimation}
                primaryColor={primary}
                secondaryColor={template.secondaryColor}
                compact
                autoStart={autoPlay}
                onComplete={() => {
                  setTypedCount(0);
                  setStage('text');
                }}
              />
            </motion.div>
          )}

          {stage === 'text' && (
            <motion.div
              key="text"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex w-full flex-col items-center text-center"
            >
              <div className="mb-3 w-full max-w-[200px]">
                <TemplateAnimation
                  animation={template.openingAnimation}
                  particleType={template.particleType}
                  primaryColor={primary}
                  secondaryColor={template.secondaryColor}
                  reducedMotion={reducedMotion}
                  active={!reducedMotion}
                  compact
                />
              </div>

              <p className="text-xs font-bold text-[#FFC857]">
                {uz.livePreview.toPrefix} {displayTo}
              </p>

              <p
                className="mt-3 max-w-md whitespace-pre-wrap text-base leading-relaxed sm:text-lg"
                style={{ ...fontStyle, color: template.textColor }}
              >
                {visibleText}
                {typedCount < displayMessage.length && !reducedMotion && (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-4 w-0.5 align-middle"
                    style={{ backgroundColor: primary }}
                  />
                )}
              </p>

              {images.length > 0 && (
                <div className="mt-5 grid w-full max-w-sm grid-cols-3 gap-2">
                  {images.slice(0, 5).map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl.slice(0, 24)}-${idx}`}
                      className="aspect-square overflow-hidden rounded-xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/40"
                    >
                      <img
                        src={imgUrl}
                        alt={`Biriktirilgan rasm ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {audioUrl && (
                <div className="mt-5 w-full max-w-sm text-left">
                  <AudioPlayerCard
                    src={audioUrl}
                    label={dict.audio.previewLabel}
                    accentColor={primary}
                    compact
                    onPlayStart={() => {
                      stopMusicPreview();
                      setIsPlayingMusic(false);
                    }}
                  />
                </div>
              )}

              <p className="mt-5 text-sm font-bold text-[#DCC7D4]">
                {uz.livePreview.fromPrefix}{' '}
                <span style={{ color: primary }}>{displayFrom}</span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
