import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { CoreAnimationType } from '../../data/templates';
import { useLanguage } from '../../lib/i18n';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

type CosmicPhase = 'envelope' | 'vortex' | 'name' | 'bloom';

interface CosmicEnvelopeIntroProps {
  recipientName: string;
  senderName: string;
  animation?: CoreAnimationType;
  primaryColor?: string;
  secondaryColor?: string;
  musicAvailable?: boolean;
  musicOn?: boolean;
  onToggleMusic?: () => void;
  onOpenStart?: () => void;
  onComplete: () => void;
  compact?: boolean;
  autoStart?: boolean;
  initialPhase?: CosmicPhase;
}

interface Particle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  seed: number;
  angle: number;
  radius: number;
  speed: number;
  layer: number; // 0 = hero shape, 1 = stem/leaves/secondary, 2 = ambient embers
  sparkle: number;
  delay: number; // staggered bloom reveal 0..1
  arm: number; // galaxy spiral arm index
  z: number; // depth bias -1..1
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  tint: string;
  depth: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  len: number;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
  width: number;
}

function makeGlowSprite(rgb: string, size = 64): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const h = size / 2;
    const g = ctx.createRadialGradient(h, h, 0, h, h, h);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, `rgba(${rgb},0.95)`);
    g.addColorStop(0.45, `rgba(${rgb},0.34)`);
    g.addColorStop(0.75, `rgba(${rgb},0.08)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return c;
}

function playCosmicSparkle(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.085);
      gain.gain.setValueAtTime(0.0001, now + i * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.045, now + i * 0.085 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 1.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.085);
      osc.stop(now + i * 0.085 + 1.2);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 2200);
  } catch {
    // Non-blocking decorative shimmer
  }
}

interface TargetPoint {
  x: number;
  y: number;
  color: string;
  layer: number;
  delay: number;
}

function sampleEnvelopeTargets(
  w: number,
  h: number,
  count: number
): TargetPoint[] {
  const out: TargetPoint[] = [];
  const envW = Math.min(w * 0.74, 480);
  const envH = envW * 0.56;
  const cx = w / 2;
  const cy = h * 0.47;
  const left = cx - envW / 2;
  const right = cx + envW / 2;
  const top = cy - envH / 2;
  const bottom = cy + envH / 2;
  const flapTipY = cy + envH * 0.085;

  const goldColors = ['#FFF2D6', '#FFD9A8', '#F6C2B5', '#FFFFFF'];
  const heartColors = ['#FF2E7A', '#FF4D8D', '#FF82B8', '#FFD2E5'];

  const edgeCount = Math.floor(count * 0.54);
  const heartCount = Math.floor(count * 0.2);
  const mistCount = count - edgeCount - heartCount;

  const lerpLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    pts: number,
    jitter: number,
    inner?: boolean
  ) => {
    for (let i = 0; i < pts; i++) {
      const t = i / Math.max(1, pts - 1);
      out.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter,
        color: inner ? '#FFC4DC' : goldColors[i % goldColors.length],
        layer: 0,
        delay: t * 0.25,
      });
    }
  };

  // Outer frame + upper flap + subtle diagonal bottom fold creases
  const perSide = Math.floor(edgeCount / 8);
  lerpLine(left, top, right, top, perSide * 1.15, 1.8);
  lerpLine(right, top, right, bottom, perSide, 1.8);
  lerpLine(right, bottom, left, bottom, perSide * 1.15, 1.8);
  lerpLine(left, bottom, left, top, perSide, 1.8);
  lerpLine(left, top, cx, flapTipY, perSide * 1.15, 2.1);
  lerpLine(right, top, cx, flapTipY, perSide * 1.15, 2.1);
  lerpLine(left, bottom, cx - envW * 0.14, cy + envH * 0.04, perSide * 0.7, 2.8, true);
  lerpLine(right, bottom, cx + envW * 0.14, cy + envH * 0.04, perSide * 0.7, 2.8, true);

  // Volumetric glowing heart wax seal at flap apex
  const hScale = envW * 0.0056;
  for (let i = 0; i < heartCount; i++) {
    const t = Math.random() * Math.PI * 2;
    const shellBias = Math.random() > 0.3 ? Math.pow(Math.random(), 0.32) : Math.sqrt(Math.random());
    const hx = 16 * Math.pow(Math.sin(t), 3) * shellBias;
    const hy =
      -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      ) * shellBias;
    out.push({
      x: cx + hx * hScale,
      y: flapTipY - 4 + hy * hScale,
      color: shellBias > 0.85 ? '#FFF0F6' : heartColors[i % heartColors.length],
      layer: 1,
      delay: 0,
    });
  }

  // Luminous stardust veil swirling inside the envelope
  for (let i = 0; i < mistCount; i++) {
    const rx = left + Math.random() * envW;
    const ry = top + Math.random() * envH;
    const edgeDist = Math.hypot((rx - cx) / (envW * 0.5), (ry - cy) / (envH * 0.5));
    const spread = edgeDist > 0.72 ? 22 : 8;
    out.push({
      x: rx + (Math.random() - 0.5) * spread,
      y: ry + (Math.random() - 0.5) * spread,
      color: Math.random() > 0.38 ? '#F7D2D8' : '#FF7AB8',
      layer: 2,
      delay: Math.random() * 0.3,
    });
  }

  return out;
}

function sampleNameTargets(
  name: string,
  w: number,
  h: number,
  count: number
): TargetPoint[] {
  const clean = (name.trim() || 'Sizga').slice(0, 24);
  const off = document.createElement('canvas');
  const ow = Math.min(960, Math.max(440, Math.floor(w)));
  const oh = 250;
  off.width = ow;
  off.height = oh;
  const ctx = off.getContext('2d');
  if (!ctx) return sampleEnvelopeTargets(w, h, count);

  ctx.clearRect(0, 0, ow, oh);
  const fontSize = Math.min(
    146,
    Math.max(54, Math.floor((ow * 0.86) / Math.max(4.4, clean.length * 0.51)))
  );
  ctx.font = `400 ${fontSize}px "Great Vibes", "Pacifico", cursive`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(clean, ow / 2, oh / 2);

  const img = ctx.getImageData(0, 0, ow, oh).data;
  const candidates: Array<{ x: number; y: number; nx: number }> = [];
  let minX = ow;
  let maxX = 0;
  const step = clean.length > 13 ? 3 : 2;

  for (let y = 0; y < oh; y += step) {
    for (let x = 0; x < ow; x += step) {
      if (img[(y * ow + x) * 4 + 3] > 105) {
        candidates.push({ x, y, nx: 0 });
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }

  if (candidates.length === 0) {
    return sampleEnvelopeTargets(w, h, count);
  }

  const span = Math.max(1, maxX - minX);
  for (let i = 0; i < candidates.length; i++) {
    candidates[i].nx = (candidates[i].x - minX) / span;
  }

  const out: TargetPoint[] = [];
  const colors = ['#FFF5F9', '#FFC8E0', '#FF7AB8', '#FFE9F2', '#FFE0AC'];
  const cx = w / 2;
  const cy = h * 0.49;
  const textTargetCount = Math.floor(count * 0.84);

  for (let i = 0; i < textTargetCount; i++) {
    const pt = candidates[Math.floor(Math.random() * candidates.length)];
    out.push({
      x: cx + (pt.x - ow / 2) + (Math.random() - 0.5) * 1.15,
      y: cy + (pt.y - oh / 2) + (Math.random() - 0.5) * 1.15,
      color: colors[i % colors.length],
      layer: 0,
      delay: pt.nx * 0.6,
    });
  }

  // Soft diamond halo fireflies framing the script name
  for (let i = textTargetCount; i < count; i++) {
    const pt = candidates[Math.floor(Math.random() * candidates.length)];
    out.push({
      x: cx + (pt.x - ow / 2) + (Math.random() - 0.5) * 76,
      y: cy + (pt.y - oh / 2) + (Math.random() - 0.5) * 58,
      color: Math.random() > 0.4 ? '#FF78B4' : '#FFE4B5',
      layer: 2,
      delay: pt.nx,
    });
  }

  return out;
}

function sampleBloomTargets(
  type: CoreAnimationType,
  w: number,
  h: number,
  count: number
): TargetPoint[] {
  const out: TargetPoint[] = [];
  const cx = w / 2;
  const cy = h * 0.4;
  const unit = Math.min(w, h) * 0.255;

  const roseColors = ['#FF1464', '#FF4D94', '#FF7AB8', '#FFE4F0', '#FFD28A'];
  const stemColors = ['#059669', '#10B981', '#34D399', '#6EE7B7', '#A7F3D0'];

  if (type === 'mushakbozlik') {
    const bursts = [
      { ox: 0, oy: -unit * 0.14, scale: 1.05, delayBase: 0 },
      { ox: -unit * 0.72, oy: -unit * 0.42, scale: 0.62, delayBase: 0.22 },
      { ox: unit * 0.72, oy: -unit * 0.34, scale: 0.66, delayBase: 0.38 },
    ];
    for (let i = 0; i < count; i++) {
      const b = bursts[i % bursts.length];
      if (i < count * 0.82) {
        const rays = 16;
        const rayIdx = i % rays;
        const baseA = (rayIdx / rays) * Math.PI * 2;
        const dist = Math.pow(Math.random(), 0.68) * unit * b.scale;
        const spread = (Math.random() - 0.5) * 0.065;
        const droop = Math.pow(dist / (unit * b.scale), 2) * unit * 0.2;
        out.push({
          x: cx + b.ox + Math.cos(baseA + spread) * dist,
          y: cy + b.oy + Math.sin(baseA + spread) * dist + droop,
          color: dist > unit * b.scale * 0.78 ? '#FFF9E8' : roseColors[i % roseColors.length],
          layer: 0,
          delay: b.delayBase + (dist / (unit * b.scale)) * 0.45,
        });
      } else {
        const a = Math.random() * Math.PI * 2;
        const r = unit * (0.35 + Math.random() * 1.15);
        out.push({
          x: cx + Math.cos(a) * r,
          y: cy + Math.sin(a) * r * 0.8,
          color: '#FFD28A',
          layer: 2,
          delay: Math.random() * 0.8,
        });
      }
    }
    return out;
  }

  if (type === 'yulduzlar') {
    const coreCount = Math.floor(count * 0.62);
    const ringCount = Math.floor(count * 0.26);
    for (let i = 0; i < coreCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const sector = ((a % ((Math.PI * 2) / 5)) + (Math.PI * 2) / 5) % ((Math.PI * 2) / 5);
      const half = Math.PI / 5;
      const t = Math.abs(sector - half) / half;
      const rEdge = unit * (0.4 + t * 0.66);
      const r = Math.pow(Math.random(), 0.46) * rEdge;
      out.push({
        x: cx + Math.cos(a - Math.PI / 2) * r,
        y: cy + Math.sin(a - Math.PI / 2) * r,
        color: r > rEdge * 0.82 ? '#FFFBE8' : i % 3 === 0 ? '#FFC857' : '#FF7AB8',
        layer: 0,
        delay: (r / rEdge) * 0.55,
      });
    }
    // Tilted celestial orbital ring
    for (let i = 0; i < ringCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const rx = unit * (1.1 + Math.random() * 0.34);
      const ry = unit * 0.3;
      const tilt = -0.24;
      const px = Math.cos(a) * rx;
      const py = Math.sin(a) * ry;
      out.push({
        x: cx + px * Math.cos(tilt) - py * Math.sin(tilt),
        y: cy + px * Math.sin(tilt) + py * Math.cos(tilt),
        color: i % 2 === 0 ? '#FFE4B0' : '#FFB5D4',
        layer: 1,
        delay: 0.25 + (i / ringCount) * 0.4,
      });
    }
    for (let i = coreCount + ringCount; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = unit * (0.9 + Math.random() * 0.75);
      out.push({
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r * 0.75,
        color: '#FFF5F8',
        layer: 2,
        delay: Math.random(),
      });
    }
    return out;
  }

  if (type === 'gulbarglar') {
    const lotusCount = Math.floor(count * 0.84);
    const petals = 10;
    for (let i = 0; i < lotusCount; i++) {
      const tier = i % 2;
      const pIdx = i % petals;
      const baseA = (pIdx / petals) * Math.PI * 2 + tier * 0.31;
      const maxR = tier === 0 ? unit * 1.04 : unit * 0.68;
      const r = Math.pow(Math.random(), 0.56) * maxR;
      const petalW = Math.sin((r / maxR) * Math.PI) * 0.33;
      const a = baseA + (Math.random() - 0.5) * petalW;
      out.push({
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r * 0.88,
        color:
          r < unit * 0.22
            ? '#FFD28A'
            : tier === 0
              ? '#FF4D94'
              : '#FFB5D4',
        layer: 0,
        delay: (r / maxR) * 0.65,
      });
    }
    for (let i = lotusCount; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = unit * (0.75 + Math.random() * 0.75);
      out.push({
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r * 0.8,
        color: '#FFE0EE',
        layer: 2,
        delay: Math.random(),
      });
    }
    return out;
  }

  if (type === 'sovga-qutisi') {
    const boxCount = Math.floor(count * 0.64);
    const lidCount = Math.floor(count * 0.14);
    const bw = unit * 1.24;
    const bh = unit * 0.82;
    for (let i = 0; i < boxCount; i++) {
      const ribbon = i % 5 === 0;
      if (ribbon) {
        const vertical = i % 2 === 0;
        out.push({
          x: vertical ? cx + (Math.random() - 0.5) * bw * 0.16 : cx + (Math.random() - 0.5) * bw,
          y: vertical ? cy + unit * 0.14 + (Math.random() - 0.5) * bh : cy + unit * 0.14 + (Math.random() - 0.5) * bh * 0.18,
          color: '#FFD28A',
          layer: 0,
          delay: 0.15,
        });
      } else {
        out.push({
          x: cx + (Math.random() - 0.5) * bw,
          y: cy + unit * 0.14 + (Math.random() - 0.5) * bh,
          color: roseColors[i % 3],
          layer: 0,
          delay: 0.25,
        });
      }
    }
    // Floating tilted lid above gift
    for (let i = 0; i < lidCount; i++) {
      const lx = (Math.random() - 0.5) * bw * 1.08;
      const ly = (Math.random() - 0.5) * unit * 0.18;
      const tilt = -0.18;
      out.push({
        x: cx + lx * Math.cos(tilt) - ly * Math.sin(tilt),
        y: cy - unit * 0.45 + lx * Math.sin(tilt) + ly * Math.cos(tilt),
        color: '#FFE4B5',
        layer: 1,
        delay: 0.35,
      });
    }
    // Fountain of glowing heart sparks escaping upward
    for (let i = boxCount + lidCount; i < count; i++) {
      const t = Math.random() * Math.PI * 2;
      const f = Math.sqrt(Math.random());
      const hx = 16 * Math.pow(Math.sin(t), 3) * f;
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * f;
      out.push({
        x: cx + hx * (unit * 0.022),
        y: cy - unit * 0.78 + hy * (unit * 0.022),
        color: Math.random() > 0.35 ? '#FF7AB8' : '#FFF0F6',
        layer: 2,
        delay: 0.45 + Math.random() * 0.45,
      });
    }
    return out;
  }

  // Default / 'atirgul' / 'konvert' -> Ultra-Lush Sculpted 3D Cosmic Rose + Emerald Stem & Leaves
  const headCount = Math.floor(count * 0.68);
  const stemCount = Math.floor(count * 0.21);
  const dustCount = count - headCount - stemCount;

  const roseCenterY = cy - unit * 0.14;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  // Golden-angle Fibonacci rose spiral + sculpted outer velvet petals
  for (let i = 0; i < headCount; i++) {
    const u = i / Math.max(1, headCount - 1);
    const theta = i * goldenAngle;

    if (u < 0.76) {
      // Volumetric inner spiral bud & layered rose cup
      const rNorm = Math.pow(u / 0.76, 0.62);
      const petalLobe = 1 + 0.22 * Math.sin(5 * theta + rNorm * 4.5);
      const rx = Math.cos(theta) * rNorm * unit * 0.78 * petalLobe;
      const ry =
        Math.sin(theta) * rNorm * unit * 0.56 * petalLobe -
        (1 - rNorm) * unit * 0.12 +
        rNorm * unit * 0.04;

      const isCore = rNorm < 0.24;
      const isEdge = rNorm > 0.78 && Math.random() > 0.42;
      out.push({
        x: cx + rx,
        y: roseCenterY + ry,
        color: isCore
          ? Math.random() > 0.35
            ? '#FFF0F6'
            : '#FFD28A'
          : isEdge
            ? Math.random() > 0.35
              ? '#FFE5F0'
              : '#FFD28A'
            : rNorm < 0.52
              ? '#FF1464'
              : '#FF4D94',
        layer: 0,
        delay: rNorm * 0.68,
      });
    } else {
      // Lush outer ruffled rose halo petals curling downward gracefully
      const v = (u - 0.76) / 0.24;
      const petalIdx = Math.floor(v * 7);
      const pAngle = (petalIdx / 7) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
      const dist = unit * (0.64 + Math.random() * 0.32);
      const rx = Math.cos(pAngle) * dist;
      const ry = Math.sin(pAngle) * dist * 0.68 - Math.cos(pAngle) * unit * 0.06;
      out.push({
        x: cx + rx,
        y: roseCenterY + ry,
        color: Math.random() > 0.4 ? '#FF7AB8' : '#FFE4F0',
        layer: 0,
        delay: 0.45 + Math.random() * 0.35,
      });
    }
  }

  // Luminous emerald-green stem, calyx sepals, and graceful dual leaves
  for (let i = 0; i < stemCount; i++) {
    const pick = Math.random();
    if (pick < 0.14) {
      // Glowing calyx base hugging the rose bottom
      const spread = (Math.random() - 0.5) * unit * 0.44;
      out.push({
        x: cx + spread,
        y: roseCenterY + unit * 0.35 - Math.abs(spread) * 0.22 + (Math.random() - 0.5) * 6,
        color: stemColors[i % stemColors.length],
        layer: 1,
        delay: 0.15,
      });
    } else if (pick < 0.58) {
      // Main gently curved stem
      const t = Math.random();
      const sx = cx + Math.sin(t * Math.PI * 0.92) * unit * 0.065 + (Math.random() - 0.5) * 5.5;
      const sy = roseCenterY + unit * 0.36 + t * unit * 0.96;
      out.push({
        x: sx,
        y: sy,
        color: stemColors[i % stemColors.length],
        layer: 1,
        delay: (1 - t) * 0.35,
      });
    } else if (pick < 0.8) {
      // Right sculpted leaf
      const t = Math.random();
      const wLeaf = Math.sin(t * Math.PI) * unit * 0.14;
      const lx = cx + unit * 0.04 + t * unit * 0.42;
      const ly = roseCenterY + unit * 0.78 - Math.sin(t * Math.PI * 0.65) * unit * 0.2 + (Math.random() - 0.5) * wLeaf;
      out.push({
        x: lx,
        y: ly,
        color: t > 0.7 ? '#A7F3D0' : stemColors[i % stemColors.length],
        layer: 1,
        delay: 0.3 + t * 0.32,
      });
    } else {
      // Left sculpted leaf
      const t = Math.random();
      const wLeaf = Math.sin(t * Math.PI) * unit * 0.12;
      const lx = cx - unit * 0.02 - t * unit * 0.34;
      const ly = roseCenterY + unit * 0.94 - Math.sin(t * Math.PI * 0.7) * unit * 0.14 + (Math.random() - 0.5) * wLeaf;
      out.push({
        x: lx,
        y: ly,
        color: t > 0.7 ? '#A7F3D0' : stemColors[i % stemColors.length],
        layer: 1,
        delay: 0.35 + t * 0.32,
      });
    }
  }

  // Rising golden pollen & luminous rose embers ascending around the blossom
  for (let i = 0; i < dustCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = unit * (0.35 + Math.random() * 1.05);
    out.push({
      x: cx + Math.cos(a) * r,
      y: roseCenterY + Math.sin(a) * r * 0.85 - Math.random() * unit * 0.32,
      color: Math.random() > 0.42 ? '#FFE6F2' : '#FFD28A',
      layer: 2,
      delay: Math.random() * 0.9,
    });
  }

  return out;
}

const LABELS = {
  uz: {
    envelopeTitle: 'SIZGA',
    envelopeHint: 'Ochish uchun pastdagi tugmani bosing',
    openBtn: 'XATNI OCHISH',
    dedication: 'SEN UCHUN',
    readBtn: 'Xatni o‘qish',
    replay: 'Qayta ko‘rish',
  },
  ru: {
    envelopeTitle: 'ДЛЯ ТЕБЯ',
    envelopeHint: 'Нажмите кнопку ниже, чтобы открыть',
    openBtn: 'ОТКРЫТЬ ПИСЬМО',
    dedication: 'ДЛЯ ТЕБЯ',
    readBtn: 'Читать письмо',
    replay: 'Ещё раз',
  },
  en: {
    envelopeTitle: 'FOR YOU',
    envelopeHint: 'Press the button below to open',
    openBtn: 'OPEN LETTER',
    dedication: 'FOR YOU',
    readBtn: 'Read letter',
    replay: 'Replay',
  },
};

const VORTEX_MS = 2250;
const NAME_MS = 2850;

export function CosmicEnvelopeIntro({
  recipientName,
  senderName,
  animation = 'atirgul',
  primaryColor = '#FF4D8D',
  secondaryColor = '#FFC857',
  musicAvailable = false,
  musicOn = false,
  onToggleMusic,
  onOpenStart,
  onComplete,
  compact = false,
  autoStart = false,
  initialPhase = 'envelope',
}: CosmicEnvelopeIntroProps) {
  const { lang } = useLanguage();
  const labels = LABELS[lang] || LABELS.uz;
  const reducedMotion = usePrefersReducedMotion();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef<CosmicPhase>(initialPhase);
  const phaseStartRef = useRef<number>(performance.now());
  const pointerRef = useRef<{ x: number; y: number; tx: number; ty: number; px: number; py: number; active: boolean }>({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    px: 0,
    py: 0,
    active: false,
  });
  const hoverChargeRef = useRef<number>(0);
  const hoverTriggerTimerRef = useRef<number | null>(null);
  const [phase, setPhase] = useState<CosmicPhase>(initialPhase);
  const [isHoveringEnvelope, setIsHoveringEnvelope] = useState(false);

  const setScenePhase = (next: CosmicPhase) => {
    phaseRef.current = next;
    phaseStartRef.current = performance.now();
    setPhase(next);
  };

  useEffect(() => {
    if (!autoStart) return;
    const t = window.setTimeout(() => {
      if (phaseRef.current === 'envelope') {
        setScenePhase('vortex');
      }
    }, 1250);
    return () => window.clearTimeout(t);
  }, [autoStart]);

  useEffect(() => {
    if (phase === 'vortex') {
      const t = window.setTimeout(
        () => setScenePhase('name'),
        reducedMotion ? 350 : VORTEX_MS
      );
      return () => window.clearTimeout(t);
    }
    if (phase === 'name') {
      const t = window.setTimeout(
        () => setScenePhase('bloom'),
        reducedMotion ? 1100 : NAME_MS
      );
      return () => window.clearTimeout(t);
    }
  }, [phase, reducedMotion]);

  // Cinema-grade 60fps canvas particle morphing engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastPhaseDrawn: CosmicPhase = phaseRef.current;
    let nextMeteorAt = performance.now() + 1800;

    if (typeof document !== 'undefined' && document.fonts?.load) {
      void document.fonts.load('400 112px "Great Vibes"');
    }

    const sprites: Record<string, HTMLCanvasElement> = {
      pink: makeGlowSprite('255,77,141'),
      hot: makeGlowSprite('255,20,100'),
      soft: makeGlowSprite('255,200,224'),
      gold: makeGlowSprite('255,212,138'),
      green: makeGlowSprite('52,211,153'),
      emerald: makeGlowSprite('16,185,129'),
      white: makeGlowSprite('255,248,252'),
    };

    const pickSprite = (hex: string): HTMLCanvasElement => {
      if (hex === '#059669' || hex === '#10B981') return sprites.emerald;
      if (hex === '#34D399' || hex === '#6EE7B7' || hex === '#A7F3D0') return sprites.green;
      if (
        hex.startsWith('#FFD') ||
        hex.startsWith('#FFE0') ||
        hex.startsWith('#FFE4B') ||
        hex.startsWith('#FFE8') ||
        hex.startsWith('#FFC85') ||
        hex.startsWith('#F6C')
      ) {
        return sprites.gold;
      }
      if (hex === '#FF1464' || hex === '#FF1F71' || hex === '#FF2E7A') return sprites.hot;
      if (hex === '#FFF5F8' || hex === '#FFF5F9' || hex === '#FFF0F6' || hex === '#FFF9E8' || hex === '#FFFBE8' || hex === '#FFFFFF') {
        return sprites.white;
      }
      if (hex.startsWith('#FFB') || hex.startsWith('#FFC') || hex.startsWith('#FFE') || hex.startsWith('#F7D')) {
        return sprites.soft;
      }
      return sprites.pink;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(240, rect.width);
      height = Math.max(200, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const particleCount = compact ? 620 : width < 640 ? 1350 : 2200;
    const starCount = compact ? 55 : 155;

    const bgStars: BgStar[] = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.45 + Math.random() * 1.55,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 1.8,
      tint: i % 5 === 0 ? '#FFE0B2' : i % 3 === 0 ? '#FFC0DA' : '#FFF5F8',
      depth: 0.25 + Math.random() * 0.75,
    }));

    const shootingStars: ShootingStar[] = [];
    const shockwaves: Shockwave[] = [];
    const cursorSparks: Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }> = [];

    let envTargets = sampleEnvelopeTargets(width, height, particleCount);
    let nameTargets = sampleNameTargets(recipientName, width, height, particleCount);
    let bloomTargets = sampleBloomTargets(animation, width, height, particleCount);

    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => {
      const t = envTargets[i % envTargets.length];
      return {
        x: width / 2 + (Math.random() - 0.5) * width * 0.9,
        y: height / 2 + (Math.random() - 0.5) * height * 0.9,
        tx: t.x,
        ty: t.y,
        vx: 0,
        vy: 0,
        size: (compact ? 2.5 : 3.1) + Math.random() * (compact ? 3.5 : 6.0),
        alpha: 0.62 + Math.random() * 0.38,
        color: t.color,
        seed: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        radius: 0.14 + Math.pow(Math.random(), 0.74) * 0.86,
        speed: 0.72 + Math.random() * 1.15,
        layer: t.layer,
        sparkle: Math.random(),
        delay: t.delay,
        arm: i % 3,
        z: 0,
      };
    });

    const applyTargets = (targets: TargetPoint[]) => {
      for (let i = 0; i < particles.length; i++) {
        const t = targets[i % targets.length];
        particles[i].tx = t.x;
        particles[i].ty = t.y;
        particles[i].color = t.color;
        particles[i].layer = t.layer;
        particles[i].delay = t.delay;
      }
    };

    const drawFrame = (now: number) => {
      const curPhase = phaseRef.current;
      const elapsed = (now - phaseStartRef.current) / 1000;
      const tSec = now * 0.001;

      // Smooth pointer parallax easing
      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * 0.06;
      ptr.y += (ptr.ty - ptr.y) * 0.06;

      if (curPhase !== lastPhaseDrawn) {
        if (curPhase === 'envelope') {
          envTargets = sampleEnvelopeTargets(width, height, particleCount);
          applyTargets(envTargets);
        } else if (curPhase === 'vortex') {
          // Explosive radial burst + dual shockwave rings
          shockwaves.push(
            {
              x: width / 2,
              y: height * 0.47,
              r: 18,
              maxR: Math.max(width, height) * 0.62,
              alpha: 0.85,
              color: '255,77,141',
              width: 3,
            },
            {
              x: width / 2,
              y: height * 0.47,
              r: 8,
              maxR: Math.max(width, height) * 0.42,
              alpha: 0.65,
              color: '255,212,138',
              width: 1.8,
            }
          );
          for (const p of particles) {
            const dx = p.x - width / 2;
            const dy = p.y - height * 0.47;
            const len = Math.max(1, Math.hypot(dx, dy));
            const burst = 3.8 + Math.random() * 8.5;
            p.vx += (dx / len) * burst;
            p.vy += (dy / len) * burst;
            p.color =
              Math.random() > 0.24
                ? Math.random() > 0.5
                  ? '#FF4D94'
                  : '#FF1464'
                : '#FFE4B5';
            p.layer = 0;
          }
        } else if (curPhase === 'name') {
          nameTargets = sampleNameTargets(recipientName, width, height, particleCount);
          applyTargets(nameTargets);
          shockwaves.push({
            x: width / 2,
            y: height * 0.49,
            r: 22,
            maxR: Math.min(width, 620) * 0.58,
            alpha: 0.52,
            color: '255,200,224',
            width: 1.6,
          });
        } else if (curPhase === 'bloom') {
          bloomTargets = sampleBloomTargets(animation, width, height, particleCount);
          applyTargets(bloomTargets);
          shockwaves.push({
            x: width / 2,
            y: height * 0.39,
            r: 14,
            maxR: Math.min(width, height) * 0.48,
            alpha: 0.72,
            color: '255,77,141',
            width: 2.2,
          });
        }
        lastPhaseDrawn = curPhase;
      }

      // 1. Deep cinema space gradient with subtle drifting nebula clouds
      ctx.globalCompositeOperation = 'source-over';
      const bg = ctx.createRadialGradient(
        width * (0.5 + ptr.x * 0.03),
        height * (0.43 + ptr.y * 0.03),
        0,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      bg.addColorStop(0, '#2E1130');
      bg.addColorStop(0.38, '#17061A');
      bg.addColorStop(0.75, '#0B0310');
      bg.addColorStop(1, '#040107');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Drifting volumetric nebula plumes
      const nebulaA = ctx.createRadialGradient(
        width * (0.28 + Math.sin(tSec * 0.14) * 0.08),
        height * (0.34 + Math.cos(tSec * 0.12) * 0.06),
        0,
        width * 0.28,
        height * 0.34,
        Math.min(width, height) * 0.58
      );
      nebulaA.addColorStop(0, 'rgba(255, 62, 138, 0.14)');
      nebulaA.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = nebulaA;
      ctx.fillRect(0, 0, width, height);

      const nebulaB = ctx.createRadialGradient(
        width * (0.72 + Math.cos(tSec * 0.11) * 0.07),
        height * (0.62 + Math.sin(tSec * 0.15) * 0.06),
        0,
        width * 0.72,
        height * 0.62,
        Math.min(width, height) * 0.54
      );
      nebulaB.addColorStop(0, 'rgba(123, 63, 228, 0.16)');
      nebulaB.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = nebulaB;
      ctx.fillRect(0, 0, width, height);

      // 2. Parallax twinkling starfield
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        const tw = reducedMotion
          ? 0.55
          : 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(tSec * s.speed + s.phase), 2.2);
        const sx = ((s.x * width - ptr.x * 16 * s.depth) + width) % width;
        const sy = ((s.y * height - ptr.y * 12 * s.depth) + height) % height;
        ctx.globalAlpha = tw;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. Occasional shooting stars (diagonal stardust comets)
      if (!reducedMotion && !compact && now > nextMeteorAt) {
        shootingStars.push({
          x: Math.random() * width * 0.75,
          y: Math.random() * height * 0.35,
          vx: 5.5 + Math.random() * 3.5,
          vy: 2.8 + Math.random() * 2.0,
          life: 0,
          maxLife: 48 + Math.random() * 24,
          len: 75 + Math.random() * 65,
        });
        nextMeteorAt = now + 2600 + Math.random() * 3200;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const m = shootingStars[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life += 1;
        const p = m.life / m.maxLife;
        const a = Math.sin(p * Math.PI) * 0.85;
        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.vx * (m.len / 6),
          m.y - m.vy * (m.len / 6)
        );
        grad.addColorStop(0, `rgba(255,245,250,${a})`);
        grad.addColorStop(0.35, `rgba(255,150,200,${a * 0.5})`);
        grad.addColorStop(1, 'rgba(255,150,200,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * (m.len / 6), m.y - m.vy * (m.len / 6));
        ctx.stroke();
        if (m.life >= m.maxLife) shootingStars.splice(i, 1);
      }

      // 4. Phase center halo glow (subtle cinema lens atmosphere)
      const cx = width / 2 + ptr.x * (compact ? 6 : 14);
      const cy =
        (curPhase === 'vortex' ? height * 0.46 : curPhase === 'bloom' ? height * 0.4 : height * 0.48) +
        ptr.y * (compact ? 4 : 10);

      if (curPhase === 'vortex' || curPhase === 'bloom') {
        const haloR = Math.min(width, height) * (curPhase === 'vortex' ? 0.36 : 0.33);
        const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
        halo.addColorStop(
          0,
          curPhase === 'vortex'
            ? 'rgba(255,28,116,0.34)'
            : 'rgba(255,77,141,0.28)'
        );
        halo.addColorStop(0.45, 'rgba(123,63,228,0.14)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      // 5. Additive blending for radiant stardust particles & shockwaves
      ctx.globalCompositeOperation = 'lighter';

      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += (sw.maxR - sw.r) * 0.085;
        sw.alpha *= 0.935;
        if (sw.alpha < 0.015) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${sw.color},${sw.alpha})`;
        ctx.lineWidth = sw.width;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Cursor stardust trail sparks
      if (!reducedMotion && ptr.active && Math.random() > 0.35) {
        cursorSparks.push({
          x: ptr.px,
          y: ptr.py,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -0.6 - Math.random() * 1.3,
          life: 1,
          color: Math.random() > 0.45 ? '#FF7AB8' : '#FFE4B5',
          size: 4 + Math.random() * 6,
        });
      }
      for (let i = cursorSparks.length - 1; i >= 0; i--) {
        const sp = cursorSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.032;
        if (sp.life <= 0) {
          cursorSparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sp.life * 0.85;
        ctx.drawImage(pickSprite(sp.color), sp.x - sp.size / 2, sp.y - sp.size / 2, sp.size, sp.size);
      }
      ctx.globalAlpha = 1;

      // Envelope traveling light spark ring & pulsing heart aura (intensifies on hover!)
      if (curPhase === 'envelope' && !reducedMotion) {
        const envW = Math.min(width * 0.74, 480);
        const envH = envW * 0.56;
        const charge = hoverChargeRef.current;
        const pulse = (tSec * (0.7 + charge * 1.1)) % 1;
        const flapY = cy + envH * 0.085 - 4;
        ctx.strokeStyle = `rgba(255,${charge > 0.1 ? 185 : 112},${charge > 0.1 ? 140 : 175},${(1 - pulse) * (0.36 + charge * 0.44)})`;
        ctx.lineWidth = 1.5 + charge * 1.8;
        ctx.beginPath();
        ctx.arc(cx, flapY, envW * 0.045 + pulse * envW * (0.14 + charge * 0.12), 0, Math.PI * 2);
        ctx.stroke();

        // Smooth golden charge arc when cursor hovers over envelope
        if (charge > 0.02) {
          ctx.strokeStyle = `rgba(255,212,138,${0.4 + charge * 0.55})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(cx, flapY, envW * 0.11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, charge));
          ctx.stroke();
        }
      }

      // Subtle glowing accretion eye ring in vortex
      if (curPhase === 'vortex' && !reducedMotion) {
        const eyeR = Math.min(width * 0.43, 305) * 0.24;
        ctx.strokeStyle = `rgba(255,212,138,${0.2 + 0.12 * Math.sin(tSec * 6)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, eyeR, eyeR * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const vortexRx = Math.min(width * 0.43, 310);
      const vortexRy = vortexRx * 0.34;
      const bloomSpin = reducedMotion ? 0 : tSec * 0.44;
      const nameShimmerX = ((elapsed * 0.72) % 1.6) - 0.3;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let extraGlow = 1;

        if (curPhase === 'vortex') {
          // True 3D tilted spiral galaxy with front/back depth sizing
          const spinRate = 1.7 + (1 - p.radius) * 1.6;
          p.angle += reducedMotion ? 0 : spinRate * 0.036 * p.speed;
          const armAngle = p.arm * ((Math.PI * 2) / 3);
          const spiral = p.angle + armAngle * 0.18 + p.radius * 2.55;
          const holeMin = 0.22;
          const rNorm = holeMin + p.radius * (1 - holeMin);
          const waveY = Math.sin(spiral * 3 + tSec * 2.4) * 9 * p.radius;
          const depthSin = Math.sin(spiral);
          p.z = depthSin; // -1 back, +1 front

          p.tx = cx + Math.cos(spiral) * vortexRx * rNorm;
          p.ty = cy + depthSin * vortexRy * rNorm + waveY;

          const ease = elapsed < 0.22 ? 0.04 : 0.12;
          p.vx = p.vx * 0.85 + (p.tx - p.x) * ease;
          p.vy = p.vy * 0.85 + (p.ty - p.y) * ease;
          p.x += p.vx;
          p.y += p.vy;

          extraGlow = 0.72 + (p.z + 1) * 0.32;
        } else {
          let goalX = p.tx + ptr.x * (compact ? 6 : 14);
          let goalY = p.ty + ptr.y * (compact ? 4 : 10);

          if (!reducedMotion) {
            if (curPhase === 'envelope') {
              const charge = hoverChargeRef.current;
              if (p.layer === 1) {
                // Beating heart wax seal (faster & bigger on hover!)
                const beatSpeed = 3.1 + charge * 5.2;
                const beat = 1 + Math.pow(Math.max(0, Math.sin(tSec * beatSpeed)), 6) * (0.14 + charge * 0.18) + charge * 0.12;
                const flapY = cy + Math.min(width * 0.74, 480) * 0.56 * 0.085 - 4;
                goalX = cx + (p.tx - width / 2) * beat;
                goalY = flapY + (p.ty - (height * 0.47 + Math.min(width * 0.74, 480) * 0.56 * 0.085 - 4)) * beat;
                extraGlow = (beat > 1.05 ? 1.35 : 1) + charge * 0.45;
              } else {
                const drift = (p.layer === 2 ? 9 : 1.35) + charge * 3.5;
                goalX += Math.sin(tSec * (1.45 + charge * 1.4) + p.seed) * drift;
                goalY += Math.cos(tSec * (1.2 + charge * 1.4) + p.seed) * drift - charge * (p.layer === 2 ? 22 : 0);
                extraGlow = 1 + charge * 0.38;
              }
            } else if (curPhase === 'name') {
              goalX += Math.sin(tSec * 1.9 + p.seed) * (p.layer === 2 ? 15 : 0.9);
              goalY += Math.cos(tSec * 1.65 + p.seed) * (p.layer === 2 ? 13 : 0.9);
              // Diamond shimmer sweep left-to-right across the name
              const normX = (p.tx - (width * 0.15)) / Math.max(1, width * 0.7);
              const shimmerDist = Math.abs(normX - nameShimmerX);
              if (p.layer === 0 && shimmerDist < 0.12) {
                extraGlow = 1.65 - shimmerDist * 5;
              }
            } else if (curPhase === 'bloom') {
              const reveal = Math.max(0, Math.min(1, (elapsed - p.delay * 0.65) / 0.85));
              const easeOut = 1 - Math.pow(1 - reveal, 3);
              const dx = (p.tx - width / 2) * (0.28 + easeOut * 0.72);
              const dy = (p.ty - height * 0.4) * (0.28 + easeOut * 0.72);
              const scaleBreath = 1 + Math.sin(tSec * 2.2) * 0.048;

              if (p.layer === 0) {
                const sway3d = Math.cos(bloomSpin) * 0.14 + 0.9;
                goalX = cx + dx * sway3d * scaleBreath;
                goalY = cy + dy * scaleBreath + Math.sin(tSec * 1.9 + p.seed) * 2.2;
              } else if (p.layer === 1) {
                goalX = cx + dx * scaleBreath + Math.sin(tSec * 1.5 + p.seed) * 1.6;
                goalY = cy + dy * scaleBreath + Math.cos(tSec * 1.4 + p.seed) * 1.4;
              } else {
                // Rising glowing pollen embers
                goalX = cx + dx + Math.sin(tSec * 1.3 + p.seed) * 18;
                goalY = cy + dy - ((tSec * 24 + p.seed * 16) % 64) + 22;
              }
              extraGlow = 0.55 + easeOut * 0.55;
            }
          }

          const stiffness = reducedMotion
            ? 0.36
            : curPhase === 'name'
              ? 0.145
              : curPhase === 'bloom'
                ? 0.12
                : 0.115;
          const damping = curPhase === 'name' ? 0.71 : 0.73;
          p.vx = (p.vx + (goalX - p.x) * stiffness) * damping;
          p.vy = (p.vy + (goalY - p.y) * stiffness) * damping;
          p.x += p.vx;
          p.y += p.vy;
        }

        const twinkle = reducedMotion
          ? 0.88
          : 0.56 + 0.44 * Math.sin(tSec * 4.2 + p.seed + p.sparkle * 11);
        const s = p.size * (0.8 + twinkle * 0.38) * extraGlow;
        const alphaBase = p.layer === 2 ? 0.54 : 0.94;
        ctx.globalAlpha = Math.min(1, p.alpha * twinkle * alphaBase * (curPhase === 'vortex' ? 0.78 + (p.z + 1) * 0.18 : 1));

        // Motion-streak spark tail during high-speed vortex burst
        if (curPhase === 'vortex' && !reducedMotion) {
          const speedMag = Math.hypot(p.vx, p.vy);
          if (speedMag > 4.2) {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(0.8, s * 0.18);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 1.45, p.y - p.vy * 1.45);
            ctx.stroke();
          }
        }

        ctx.drawImage(pickSprite(p.color), p.x - s / 2, p.y - s / 2, s, s);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [recipientName, animation, compact, reducedMotion]);

  const cancelHoverTimer = () => {
    if (hoverTriggerTimerRef.current !== null) {
      window.clearInterval(hoverTriggerTimerRef.current);
      hoverTriggerTimerRef.current = null;
    }
    hoverChargeRef.current = 0;
    setIsHoveringEnvelope(false);
  };

  useEffect(() => {
    return () => cancelHoverTimer();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    pointerRef.current.px = px;
    pointerRef.current.py = py;
    pointerRef.current.active = true;
    pointerRef.current.tx = (px / rect.width - 0.5) * 2;
    pointerRef.current.ty = (py / rect.height - 0.5) * 2;

    // Hover gives a gentle visual heartbeat & golden glow only (never auto-opens!).
    if (phaseRef.current === 'envelope' && e.pointerType === 'mouse') {
      const envW = Math.min(rect.width * 0.74, 480);
      const envH = envW * 0.56;
      const cx = rect.width / 2;
      const cy = rect.height * 0.47;
      const inside =
        px >= cx - envW / 2 &&
        px <= cx + envW / 2 &&
        py >= cy - envH / 2 &&
        py <= cy + envH / 2;

      if (inside) {
        setIsHoveringEnvelope(true);
        hoverChargeRef.current = Math.min(0.42, hoverChargeRef.current + 0.06);
      } else {
        setIsHoveringEnvelope(false);
        hoverChargeRef.current = 0;
      }
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.tx = 0;
    pointerRef.current.ty = 0;
    pointerRef.current.active = false;
    cancelHoverTimer();
  };

  const handleTriggerOpen = () => {
    cancelHoverTimer();
    if (!compact && !reducedMotion) {
      playCosmicSparkle();
    }
    onOpenStart?.();
    setScenePhase('vortex');
  };

  const handleReplay = () => {
    cancelHoverTimer();
    setScenePhase('envelope');
  };

  const timelineProgress =
    phase === 'vortex' ? 0.36 : phase === 'name' ? 0.72 : phase === 'bloom' ? 1 : 0;

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-[#040107] ${
        compact ? 'h-[360px] rounded-2xl' : 'min-h-svh'
      }`}
    >
      {/* Full cosmic particle canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        aria-label={recipientName}
      />

      {/* Ultra-subtle cinema vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(4,1,7,0.68) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top subtle controls */}
      {!compact && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-xs font-bold tracking-[0.22em] text-[#DCC7D4]/75 uppercase">
            {recipientName}
          </span>

          <div className="pointer-events-auto flex items-center gap-2">
            {phase !== 'envelope' && (
              <button
                type="button"
                onClick={handleReplay}
                aria-label={labels.replay}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/55 px-3 text-xs font-bold text-[#DCC7D4] backdrop-blur-sm transition-colors hover:text-[#FFF5F8]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{labels.replay}</span>
              </button>
            )}

            {musicAvailable && onToggleMusic && (
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={musicOn ? 'Ovozni o‘chirish' : 'Musiqani yoqish'}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/55 px-3 text-xs font-bold text-[#FFF5F8] backdrop-blur-sm"
              >
                {musicOn ? (
                  <Volume2 className="h-4 w-4 text-[#FFC857]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#DCC7D4]" />
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Stage overlays */}
      <AnimatePresence mode="wait">
        {phase === 'envelope' && (
          <motion.div
            key="ov-env"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.12, filter: 'blur(8px)' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none relative z-10 flex flex-col items-center text-center"
            style={{ marginTop: compact ? '56px' : '96px' }}
          >
            <p
              className={`font-extrabold tracking-[0.32em] text-[#FFF5F8] drop-shadow-[0_0_28px_rgba(255,130,192,0.92)] ${
                compact ? 'text-2xl' : 'text-3xl sm:text-5xl'
              }`}
            >
              {labels.envelopeTitle}
            </p>
            <p className="mt-2 text-xs font-semibold tracking-[0.22em] text-[#E6CFD9]/85">
              {labels.envelopeHint}
            </p>

            <motion.button
              type="button"
              onClick={handleTriggerOpen}
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.96 }}
              animate={isHoveringEnvelope ? { scale: 1.06, borderColor: '#FFC857' } : undefined}
              className="pointer-events-auto mt-5 min-h-[46px] cursor-pointer rounded-full border border-[#FFE4C4]/70 bg-[#25122C]/75 px-9 text-xs font-extrabold tracking-[0.3em] text-[#FFF5F8] shadow-[0_0_32px_rgba(255,77,141,0.52)] backdrop-blur-md transition-colors hover:border-[#FFC857] hover:bg-[#FF4D8D]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
            >
              {labels.openBtn}
            </motion.button>
          </motion.div>
        )}

        {phase === 'bloom' && (
          <motion.div
            key="ov-bloom"
            initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center px-4 text-center ${
              compact ? 'bottom-4' : 'bottom-10 sm:bottom-14'
            }`}
          >
            <p className="text-[11px] font-bold tracking-[0.36em] text-[#F2D5E1]/90">
              {labels.dedication}
            </p>
            <p
              className={`mt-1 text-[#FFF5F8] drop-shadow-[0_0_30px_rgba(255,88,162,0.95)] ${
                compact ? 'text-4xl' : 'text-5xl sm:text-7xl'
              }`}
              style={{ fontFamily: '"Great Vibes", "Pacifico", cursive' }}
            >
              {recipientName}
            </p>

            {!compact && (
              <>
                <p className="mt-1 text-xs font-semibold tracking-wider text-[#DCC7D4]/85">
                  {senderName}
                </p>
                <motion.button
                  type="button"
                  onClick={onComplete}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="pointer-events-auto mt-6 inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-[#FFF5F8]/40 px-8 text-sm font-extrabold text-[#1A0B1F] shadow-[0_0_38px_rgba(255,77,141,0.6)] backdrop-blur-sm transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                  }}
                >
                  <span>{labels.readBtn}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle hairline cinema timeline progress */}
      {phase !== 'envelope' && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-[#FFF5F8]/8"
          aria-hidden="true"
        >
          <motion.div
            className="h-full"
            initial={{ width: '0%' }}
            animate={{ width: `${timelineProgress * 100}%` }}
            transition={{
              duration: phase === 'vortex' ? VORTEX_MS / 1000 : phase === 'name' ? NAME_MS / 1000 : 0.7,
              ease: 'easeOut',
            }}
            style={{
              backgroundImage: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`,
            }}
          />
        </div>
      )}
    </div>
  );
}
