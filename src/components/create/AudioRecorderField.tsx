import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Mic,
  MicOff,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AudioPlayerCard } from '../ui/AudioPlayerCard';
import { useLanguage } from '../../lib/i18n';

interface AudioRecorderFieldProps {
  audioUrl?: string;
  accentColor: string;
  error?: string;
  onChange: (nextAudioUrl: string | undefined) => void;
  onError: (message: string | undefined) => void;
  onPlayStart?: () => void;
}

type MicPermState = 'unknown' | 'prompt' | 'granted' | 'denied';

const MAX_AUDIO_BYTES = 5 * 1024 * 1024;
const MAX_RECORD_SECONDS = 120;
const METER_BARS = 28;

export function AudioRecorderField({
  audioUrl,
  accentColor,
  error,
  onChange,
  onError,
  onPlayStart,
}: AudioRecorderFieldProps) {
  const { dict } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const discardOnStopRef = useRef(false);

  const [permState, setPermState] = useState<MicPermState>('unknown');
  const [showPermPrompt, setShowPermPrompt] = useState(false);
  const [isRequestingPerm, setIsRequestingPerm] = useState(false);
  const [permDeniedHint, setPermDeniedHint] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(() =>
    Array.from({ length: METER_BARS }, () => 0.12)
  );

  // Check current microphone permission status silently on mount
  useEffect(() => {
    let active = true;
    const checkPerm = async () => {
      if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
        return;
      }
      try {
        const status = await navigator.permissions.query({
          name: 'microphone' as PermissionName,
        });
        if (!active) return;
        setPermState(status.state);
        status.onchange = () => {
          if (!active) return;
          setPermState(status.state);
          if (status.state === 'granted') {
            setPermDeniedHint(false);
          }
        };
      } catch {
        // Safari/Firefox may not support querying 'microphone'
      }
    };
    void checkPerm();
    return () => {
      active = false;
    };
  }, []);

  const stopAnalyser = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    analyserRef.current = null;
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const stopStream = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    stopAnalyser();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      discardOnStopRef.current = true;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      stopStream();
    };
  }, []);

  const startMeterLoop = (stream: MediaStream, pausedCheck: () => boolean) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!analyserRef.current) return;
        if (pausedCheck()) {
          setLevels(Array.from({ length: METER_BARS }, () => 0.1));
        } else {
          analyserRef.current.getByteFrequencyData(data);
          const next = Array.from({ length: METER_BARS }, (_, i) => {
            const mirrorIdx = Math.abs(i - (METER_BARS - 1) / 2);
            const bin = Math.min(data.length - 1, Math.floor((mirrorIdx / (METER_BARS / 2)) * (data.length * 0.75)));
            const v = (data[bin] || 0) / 255;
            return Math.max(0.12, Math.min(1, v * 1.15));
          });
          setLevels(next);
        }
        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
    } catch {
      // Visual meter is progressive enhancement only
    }
  };

  const blobToDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('read_failed'));
      reader.onerror = () => reject(new Error('read_failed'));
      reader.readAsDataURL(blob);
    });

  const startTimer = (recorder: MediaRecorder) => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      if (recorder.state !== 'recording') return;
      setRecordSeconds((prev) => {
        const next = prev + 1;
        if (next >= MAX_RECORD_SECONDS && recorder.state !== 'inactive') {
          discardOnStopRef.current = false;
          recorder.stop();
        }
        return next;
      });
    }, 1000);
  };

  const requestMicAndRecord = async () => {
    onError(undefined);
    setPermDeniedHint(false);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      onError(dict.audio.unsupportedMic);
      setShowPermPrompt(false);
      return;
    }

    onPlayStart?.();
    setIsRequestingPerm(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      setPermState('granted');
      setShowPermPrompt(false);
      setIsRequestingPerm(false);
      streamRef.current = stream;
      chunksRef.current = [];
      discardOnStopRef.current = false;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : MediaRecorder.isTypeSupported('audio/mp4')
            ? 'audio/mp4'
            : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const shouldDiscard = discardOnStopRef.current;
        discardOnStopRef.current = false;
        stopStream();
        setIsRecording(false);
        setIsPaused(false);
        setLevels(Array.from({ length: METER_BARS }, () => 0.12));

        const type = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];

        if (shouldDiscard || blob.size === 0) return;
        if (blob.size > MAX_AUDIO_BYTES) {
          onError(dict.audio.tooLarge);
          return;
        }
        try {
          const dataUrl = await blobToDataUrl(blob);
          onChange(dataUrl);
        } catch {
          onError(dict.audio.readError);
        }
      };

      recorder.start(250);
      setIsRecording(true);
      setIsPaused(false);
      setRecordSeconds(0);
      startTimer(recorder);
      startMeterLoop(stream, () => recorder.state === 'paused');
    } catch (err) {
      stopStream();
      setIsRecording(false);
      setIsPaused(false);
      setIsRequestingPerm(false);
      setShowPermPrompt(false);

      const errName = err instanceof DOMException ? err.name : '';
      if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        onError(dict.audio.micNotFound);
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        onError(dict.audio.micBusy);
      } else {
        setPermState('denied');
        setPermDeniedHint(true);
        onError(dict.audio.micDenied);
      }
    }
  };

  const handleRecordClick = () => {
    onError(undefined);
    if (permState === 'granted') {
      void requestMicAndRecord();
    } else {
      setShowPermPrompt(true);
      setPermDeniedHint(false);
    }
  };

  const handlePauseToggle = () => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') return;
    if (recorder.state === 'recording') {
      recorder.pause();
      setIsPaused(true);
    } else if (recorder.state === 'paused') {
      recorder.resume();
      setIsPaused(false);
    }
  };

  const handleSaveRecording = () => {
    discardOnStopRef.current = false;
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      stopStream();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const handleCancelRecording = () => {
    discardOnStopRef.current = true;
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      stopStream();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const handleFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    onError(undefined);
    setPermDeniedHint(false);

    const lower = file.name.toLowerCase();
    const isAudioMime = file.type.startsWith('audio/');
    const isAudioExt = /\.(mp3|wav|m4a|ogg|webm)$/.test(lower);
    if (!isAudioMime && !isAudioExt) {
      onError(dict.audio.invalidFormat);
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      onError(dict.audio.tooLarge);
      return;
    }

    try {
      const dataUrl = await blobToDataUrl(file);
      onChange(dataUrl);
    } catch {
      onError(dict.audio.readError);
    }
  };

  const formatSec = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  const progressPct = Math.min(100, (recordSeconds / MAX_RECORD_SECONDS) * 100);

  return (
    <div className="rounded-3xl border border-[#FFF5F8]/12 bg-[#1A0B1F]/45 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-sm font-bold text-[#FFF5F8]">
            {dict.audio.sectionTitle}
          </span>
          <p className="mt-0.5 text-xs text-[#DCC7D4]/85">
            {dict.audio.sectionHint}
          </p>
        </div>

        {audioUrl && !isRecording && (
          <button
            type="button"
            onClick={() => {
              onChange(undefined);
              onError(undefined);
            }}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#FF8A8A] transition-colors hover:bg-[#FF4D8D]/12"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{dict.audio.remove}</span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/wav,audio/mp4,audio/m4a,audio/ogg,audio/webm,.mp3,.wav,.m4a,.ogg,.webm"
        onChange={handleFileUpload}
        className="hidden"
      />

      <AnimatePresence mode="wait">
        {isRecording ? (
          <motion.div
            key="recording-studio"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 rounded-2xl border border-[#FF4D8D]/50 bg-gradient-to-br from-[#FF4D8D]/16 to-[#7B3FE4]/14 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <motion.span
                  animate={
                    isPaused
                      ? { scale: 1, opacity: 0.6 }
                      : { scale: [1, 1.38, 1], opacity: [1, 0.45, 1] }
                  }
                  transition={{ duration: 1, repeat: isPaused ? 0 : Infinity }}
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: isPaused ? '#FFC857' : '#FF4D8D' }}
                  aria-hidden="true"
                />
                <span className="text-xs font-extrabold tracking-wide text-[#FFF5F8]">
                  {isPaused ? dict.audio.paused : dict.audio.recording}
                </span>
              </div>

              <span className="text-xs font-extrabold tabular-nums text-[#FFC857]">
                {formatSec(recordSeconds)} / {formatSec(MAX_RECORD_SECONDS)}
              </span>
            </div>

            {/* Live reactive microphone waveform meter */}
            <div
              className="mt-3 flex h-12 items-center justify-center gap-[3px]"
              aria-hidden="true"
            >
              {levels.map((level, idx) => (
                <span
                  key={idx}
                  className="w-[4px] rounded-full transition-[height] duration-75"
                  style={{
                    height: `${Math.max(12, Math.round(level * 100))}%`,
                    background: isPaused
                      ? 'rgba(255,200,87,0.45)'
                      : `linear-gradient(180deg, #FFC857, ${accentColor})`,
                  }}
                />
              ))}
            </div>

            {/* Progress bar */}
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#FFF5F8]/12">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  background: `linear-gradient(90deg, ${accentColor}, #FFC857)`,
                }}
              />
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCancelRecording}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/60 px-3.5 text-xs font-bold text-[#DCC7D4] transition-colors hover:text-[#FFF5F8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>{dict.audio.cancel}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePauseToggle}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FFC857]/40 bg-[#FFC857]/12 px-3.5 text-xs font-extrabold text-[#FFC857] transition-colors hover:bg-[#FFC857]/20"
                >
                  {isPaused ? (
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  )}
                  <span>{isPaused ? dict.audio.resume : dict.audio.pause}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveRecording}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold text-[#1A0B1F] shadow-[0_6px_18px_-6px_rgba(255,77,141,0.65)] transition-transform hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}, #FFC857)`,
                  }}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.audio.stop}</span>
                </button>
              </div>
            </div>
          </motion.div>
        ) : showPermPrompt ? (
          <motion.div
            key="mic-permission"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 rounded-2xl border border-[#FFC857]/35 bg-[#25122C] p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FF4D8D]/18 text-[#FF7AA8]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-extrabold text-[#FFF5F8]">
                  {dict.audio.permPromptTitle}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#DCC7D4]">
                  {dict.audio.permPromptDesc}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                disabled={isRequestingPerm}
                onClick={() => void requestMicAndRecord()}
                className="inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 text-sm font-extrabold text-[#1A0B1F] shadow-[0_8px_22px_-8px_rgba(255,77,141,0.7)] transition-transform hover:scale-[1.01] disabled:cursor-wait disabled:opacity-70"
                style={{
                  background: `linear-gradient(135deg, ${accentColor}, #FFC857)`,
                }}
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isRequestingPerm
                    ? dict.audio.permRequesting
                    : dict.audio.permAllowCta}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowPermPrompt(false)}
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/55 px-4 text-xs font-bold text-[#DCC7D4] hover:text-[#FFF5F8]"
              >
                {dict.audio.cancel}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="recorder-actions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex flex-col gap-2.5 sm:flex-row"
          >
            <button
              type="button"
              onClick={handleRecordClick}
              className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#FF4D8D]/40 bg-[#FF4D8D]/14 px-4 text-sm font-extrabold text-[#FFF5F8] transition-colors hover:bg-[#FF4D8D]/24 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
            >
              <Mic className="h-4 w-4 text-[#FF7AA8]" aria-hidden="true" />
              <span>{dict.audio.recordButton}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#FFF5F8]/18 bg-[#25122C] px-4 text-sm font-bold text-[#DCC7D4] transition-colors hover:border-[#FFC857]/60 hover:text-[#FFF5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
            >
              <Upload className="h-4 w-4 text-[#FFC857]" aria-hidden="true" />
              <span>{dict.audio.uploadButton}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {permDeniedHint && !isRecording && !showPermPrompt && (
        <div className="mt-3 rounded-2xl border border-[#FF8A8A]/35 bg-[#FF4D8D]/10 p-3.5 text-left">
          <div className="flex items-start gap-2.5">
            <MicOff className="mt-0.5 h-4 w-4 shrink-0 text-[#FF8A8A]" aria-hidden="true" />
            <div className="flex-1 text-xs leading-relaxed text-[#FFE1E7]">
              <p className="font-semibold">{dict.audio.permDeniedHint}</p>
              <button
                type="button"
                onClick={() => void requestMicAndRecord()}
                className="mt-2 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FF8A8A]/45 bg-[#1A0B1F]/65 px-3 text-xs font-extrabold text-[#FFF5F8] transition-colors hover:bg-[#FF4D8D]/25"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.audio.permRetryCta}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {audioUrl && !isRecording && (
        <div className="mt-4">
          <AudioPlayerCard
            src={audioUrl}
            label={dict.audio.previewLabel}
            accentColor={accentColor}
            onPlayStart={onPlayStart}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2.5 text-xs font-bold text-[#FF8A8A]">
          {error}
        </p>
      )}
    </div>
  );
}
