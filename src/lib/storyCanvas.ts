import { getTemplateById } from '../data/categories';

export type StoryTheme = 'cosmic' | 'rose' | 'gold';

interface StoryCanvasOptions {
  templateId: string;
  accentColor?: string;
  theme?: StoryTheme;
  recipientName?: string;
  includeRecipientName?: boolean;
  includeQr?: boolean;
  qrDataUrl?: string;
  targetPlatform?: 'instagram' | 'telegram' | 'all';
}

const THEME_PALETTES: Record<
  StoryTheme,
  { bg: [string, string, string]; primary: string; secondary: string; subText: string }
> = {
  cosmic: {
    bg: ['#08020E', '#210B2B', '#0D0414'],
    primary: '#FF4D8D',
    secondary: '#FFC857',
    subText: '#E9D2DD',
  },
  rose: {
    bg: ['#380E27', '#6E1E4A', '#260B1E'],
    primary: '#FF7AA8',
    secondary: '#FFE4B5',
    subText: '#FFE4EF',
  },
  gold: {
    bg: ['#26140F', '#4F281C', '#1A0C12'],
    primary: '#FFC857',
    secondary: '#FF8A5B',
    subText: '#FFF0D6',
  },
};

function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-12, 2, -16, -6, -11, -11);
  ctx.bezierCurveTo(-7, -15, -2, -12, 0, -7);
  ctx.bezierCurveTo(2, -12, 7, -15, 11, -11);
  ctx.bezierCurveTo(16, -6, 12, 2, 0, 10);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Generates a crisp, Telegram & Instagram safe-zone 1080x1920 PNG story card.
 * Respects privacy by keeping recipient name optional (OFF by default unless toggled)
 * and never placing private letter text or personal photos inside the story image.
 */
export async function generateStoryPngBlob({
  templateId,
  accentColor,
  theme = 'cosmic',
  recipientName,
  includeRecipientName = false,
  includeQr = false,
  qrDataUrl,
  targetPlatform = 'all',
}: StoryCanvasOptions): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  try {
    await document.fonts?.ready;
  } catch {
    // Continue with fallback fonts
  }

  const tpl = getTemplateById(templateId);
  const palette = THEME_PALETTES[theme];
  const primary = accentColor && theme === 'cosmic' ? accentColor : palette.primary || tpl?.primaryColor || '#FF4D8D';
  const secondary = palette.secondary || tpl?.secondaryColor || '#FFC857';

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Full vertical background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, palette.bg[0]);
  bg.addColorStop(0.5, palette.bg[1]);
  bg.addColorStop(1, palette.bg[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Ambient central & top nebula glows
  const haloMain = ctx.createRadialGradient(W * 0.5, H * 0.39, 0, W * 0.5, H * 0.39, 560);
  haloMain.addColorStop(0, `${primary}62`);
  haloMain.addColorStop(0.5, `${secondary}24`);
  haloMain.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = haloMain;
  ctx.fillRect(0, 0, W, H);

  const haloBottom = ctx.createRadialGradient(W * 0.5, H * 0.82, 0, W * 0.5, H * 0.82, 420);
  haloBottom.addColorStop(0, `${secondary}22`);
  haloBottom.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = haloBottom;
  ctx.fillRect(0, 0, W, H);

  // Twinkling starfield dust
  for (let i = 0; i < 140; i++) {
    const sx = ((i * 197 + 43) % (W - 40)) + 20;
    const sy = ((i * 313 + 71) % (H - 40)) + 20;
    const r = 1.4 + (i % 4) * 1.15;
    ctx.globalAlpha = 0.24 + ((i * 17) % 62) / 100;
    ctx.fillStyle = i % 4 === 0 ? secondary : i % 3 === 0 ? '#FFB5D4' : '#FFF5F8';
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Instagram & Telegram safe-zone elegant double frame (top >= 220px, bottom <= H - 250px)
  const frameX = 68;
  const frameY = 175;
  const frameW = W - frameX * 2;
  const frameH = H - 395;
  ctx.strokeStyle = 'rgba(255, 245, 248, 0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 58);
  ctx.stroke();

  // Brand mark inside safe zone
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFF5F8';
  ctx.font = '400 78px "Pacifico", cursive';
  ctx.fillText('Xat', W / 2, 285);

  // Glowing stardust wireframe envelope (cosmic video aesthetic!)
  const envW = 630;
  const envH = 376;
  const envX = (W - envW) / 2;
  const envY = 670 - envH / 2;

  ctx.save();
  ctx.shadowColor = primary;
  ctx.shadowBlur = 44;
  ctx.fillStyle = theme === 'cosmic' ? 'rgba(42, 16, 48, 0.55)' : 'rgba(255, 246, 248, 0.94)';
  ctx.beginPath();
  ctx.roundRect(envX, envY, envW, envH, 36);
  ctx.fill();
  ctx.strokeStyle = theme === 'cosmic' ? '#FFE4C4' : primary;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // Inner flap diagonal lines
  ctx.strokeStyle = theme === 'cosmic' ? '#FFD4A8' : primary;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(envX + 14, envY + 18);
  ctx.lineTo(W / 2, envY + envH * 0.58);
  ctx.lineTo(envX + envW - 14, envY + 18);
  ctx.stroke();

  // Decorative floating sparks around the envelope
  drawHeart(ctx, W / 2, envY + envH * 0.58, 92, primary);
  drawHeart(ctx, W / 2 - 205, envY - 68, 44, secondary);
  drawHeart(ctx, W / 2 + 215, envY - 56, 38, '#FF7AA8');
  drawHeart(ctx, W / 2 - 8, envY - 118, 30, '#FFE9F2');

  // Optional recipient name in luminous cursive (only if user opted in)
  const cleanName = (recipientName || '').trim().slice(0, 22);
  let headlineY = 985;
  if (includeRecipientName && cleanName) {
    ctx.save();
    ctx.shadowColor = primary;
    ctx.shadowBlur = 32;
    ctx.fillStyle = '#FFF5F8';
    ctx.font = '400 108px "Great Vibes", "Pacifico", cursive';
    ctx.fillText(cleanName, W / 2, 970);
    ctx.restore();
    headlineY = 1075;
  }

  // Clear bold title
  ctx.fillStyle = '#FFF5F8';
  ctx.font = '800 76px "Nunito", sans-serif';
  ctx.fillText('Sizga xat bor', W / 2, headlineY);

  ctx.fillStyle = palette.subText;
  ctx.font = '600 36px "Nunito", sans-serif';
  ctx.fillText('Ochish uchun havolaga bosing', W / 2, headlineY + 72);

  // Embedded scannable QR code (optional — great for Instagram & free Telegram accounts!)
  if (includeQr && qrDataUrl) {
    const qrImg = await loadImage(qrDataUrl);
    if (qrImg) {
      const qrBox = 248;
      const qrX = (W - qrBox) / 2;
      const qrY = headlineY + 135;
      ctx.save();
      ctx.fillStyle = '#FFF5F8';
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.roundRect(qrX, qrY, qrBox, qrBox, 30);
      ctx.fill();
      ctx.restore();
      ctx.drawImage(qrImg, qrX + 18, qrY + 18, qrBox - 36, qrBox - 36);
      ctx.fillStyle = palette.subText;
      ctx.font = '700 28px "Nunito", sans-serif';
      ctx.fillText('QR kodni skanerlang', W / 2, qrY + qrBox + 42);
    }
  } else {
    // Clean sticker guide box for Link Sticker placement
    const pillW = 650;
    const pillH = 118;
    const pillX = (W - pillW) / 2;
    const pillY = headlineY + 185;
    ctx.fillStyle = 'rgba(255, 77, 141, 0.18)';
    ctx.strokeStyle = secondary;
    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 59);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = secondary;
    ctx.font = '800 36px "Nunito", sans-serif';
    const guideText =
      targetPlatform === 'telegram'
        ? 'Telegram → Havola tugmasi'
        : 'Instagram: Stiker → Link → joylang';
    ctx.fillText(guideText, W / 2, pillY + pillH / 2);
  }

  // Subtle safe-zone bottom tagline
  ctx.fillStyle = 'rgba(255, 245, 248, 0.56)';
  ctx.font = '600 28px "Nunito", sans-serif';
  ctx.fillText('Xat · Iliq so‘zlar uchun', W / 2, H - 275);

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.96);
  });
}
