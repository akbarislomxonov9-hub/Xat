let activeCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let loopTimer: number | null = null;
let currentVolume = 0.65;
let currentTrackId = 'none';

interface TrackConfig {
  melody: number[];
  bass: number[];
  tempoMs: number;
  wave: OscillatorType;
  filterHz: number;
}

const TRACK_CONFIGS: Record<string, TrackConfig> = {
  piano: {
    melody: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 523.25, 493.88],
    bass: [130.81, 164.81, 196.0, 146.83],
    tempoMs: 560,
    wave: 'triangle',
    filterHz: 1500,
  },
  stars: {
    melody: [659.25, 783.99, 987.77, 783.99, 698.46, 880.0, 783.99, 659.25],
    bass: [164.81, 196.0, 174.61, 130.81],
    tempoMs: 520,
    wave: 'sine',
    filterHz: 1900,
  },
  spring: {
    melody: [392.0, 493.88, 587.33, 659.25, 587.33, 523.25, 493.88, 440.0],
    bass: [196.0, 146.83, 164.81, 130.81],
    tempoMs: 420,
    wave: 'triangle',
    filterHz: 1850,
  },
  festive: {
    melody: [523.25, 659.25, 783.99, 1046.5, 783.99, 880.0, 783.99, 659.25],
    bass: [130.81, 196.0, 174.61, 196.0],
    tempoMs: 380,
    wave: 'triangle',
    filterHz: 2200,
  },
  lullaby: {
    melody: [440.0, 523.25, 659.25, 523.25, 392.0, 493.88, 587.33, 493.88],
    bass: [110.0, 130.81, 98.0, 123.47],
    tempoMs: 680,
    wave: 'sine',
    filterHz: 1200,
  },
  sunset: {
    melody: [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0],
    bass: [174.61, 130.81, 146.83, 110.0],
    tempoMs: 590,
    wave: 'sine',
    filterHz: 1350,
  },
};

export function getMusicVolume(): number {
  return currentVolume;
}

export function setMusicVolume(volume: number): void {
  const clamped = Math.max(0, Math.min(1, volume));
  currentVolume = clamped;
  if (activeCtx && masterGain && activeCtx.state !== 'closed') {
    masterGain.gain.setTargetAtTime(clamped * 0.22, activeCtx.currentTime, 0.05);
  }
}

export function getActiveMusicTrack(): string {
  return currentTrackId;
}

export function stopMusicPreview(): void {
  currentTrackId = 'none';
  if (loopTimer !== null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }
  if (activeCtx) {
    const ctx = activeCtx;
    activeCtx = null;
    masterGain = null;
    ctx.close().catch(() => {
      // Ignore close errors if already closed.
    });
  }
}

export function playMusicPreview(trackId: string, volume?: number): boolean {
  stopMusicPreview();
  if (typeof volume === 'number') {
    currentVolume = Math.max(0, Math.min(1, volume));
  }
  if (trackId === 'none' || typeof window === 'undefined') return false;

  const track = TRACK_CONFIGS[trackId];
  if (!track) return false;

  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextClass) return false;

  try {
    const ctx = new AudioContextClass();
    activeCtx = ctx;
    currentTrackId = trackId;

    const master = ctx.createGain();
    master.gain.setValueAtTime(currentVolume * 0.22, ctx.currentTime);
    masterGain = master;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(track.filterHz, ctx.currentTime);

    // Gentle stereo echo tail for warm room feel.
    const delay = ctx.createDelay(0.5);
    delay.delayTime.setValueAtTime(0.28, ctx.currentTime);
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.26, ctx.currentTime);
    const delayWet = ctx.createGain();
    delayWet.gain.setValueAtTime(0.24, ctx.currentTime);

    filter.connect(master);
    filter.connect(delay);
    delay.connect(delayFeedback);
    delayFeedback.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(master);
    master.connect(ctx.destination);

    let index = 0;

    const triggerStep = () => {
      if (!activeCtx || activeCtx.state === 'closed') return;
      const now = ctx.currentTime;
      const dur = track.tempoMs / 1000;

      // Melody voice with soft envelope.
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = track.wave;
      osc.frequency.setValueAtTime(track.melody[index % track.melody.length], now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.32, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 1.45);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + dur * 1.5);

      // Warm bass pad every 2 beats.
      if (index % 2 === 0) {
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        const bassFreq = track.bass[Math.floor(index / 2) % track.bass.length];
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(bassFreq, now);
        bassGain.gain.setValueAtTime(0.0001, now);
        bassGain.gain.exponentialRampToValueAtTime(0.22, now + 0.14);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 2.1);
        bassOsc.connect(bassGain);
        bassGain.connect(filter);
        bassOsc.start(now);
        bassOsc.stop(now + dur * 2.15);
      }

      index += 1;
    };

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    triggerStep();
    loopTimer = window.setInterval(triggerStep, track.tempoMs);
    return true;
  } catch {
    return false;
  }
}
