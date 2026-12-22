import sharp from 'sharp';
import { getTemplateById } from './src/data/categories';
import { PALETTE_PRESETS } from './src/data/templates';

export interface StoryRenderInput {
  templateId: string;
  accentColor?: string;
}

const SAFE_HEX_RE = /^#[0-9a-fA-F]{6}$/;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function extractGradientStops(gradient: string): [string, string, string] {
  const matches = gradient.match(/#[0-9a-fA-F]{6}/g);
  if (matches && matches.length >= 3) {
    return [matches[0], matches[1], matches[2]];
  }
  if (matches && matches.length === 2) {
    return [matches[0], matches[1], matches[0]];
  }
  return ['#2D102E', '#1A0B1F', '#3B1230'];
}

function resolveColors(input: StoryRenderInput) {
  const template = getTemplateById(input.templateId);
  const fallback = PALETTE_PRESETS[0];
  const gradient = template?.backgroundGradient || fallback.backgroundGradient;
  const [c1, c2, c3] = extractGradientStops(gradient);
  const primary =
    input.accentColor && SAFE_HEX_RE.test(input.accentColor)
      ? input.accentColor
      : template?.primaryColor || fallback.primaryColor;
  const secondary = template?.secondaryColor || fallback.secondaryColor;
  const textColor = template?.textColor || fallback.textColor;
  return { c1, c2, c3, primary, secondary, textColor };
}

function buildHeartPath(cx: number, cy: number, scale: number): string {
  return `M ${cx} ${cy + 11 * scale}
    C ${cx - 18 * scale} ${cy - 2 * scale}, ${cx - 20 * scale} ${cy - 18 * scale}, ${cx} ${cy - 6 * scale}
    C ${cx + 20 * scale} ${cy - 18 * scale}, ${cx + 18 * scale} ${cy - 2 * scale}, ${cx} ${cy + 11 * scale} Z`;
}

export async function renderStoryPng(input: StoryRenderInput): Promise<Buffer> {
  const { c1, c2, c3, primary, secondary, textColor } = resolveColors(input);
  const titleText = escapeXml('Sizga xat bor');
  const subtitleText = escapeXml('Oching va yurakdan o‘qing');
  const brandText = escapeXml('Xat');
  const footerText = escapeXml('xat · samimiy maktublar');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="52%" stop-color="${c2}" />
      <stop offset="100%" stop-color="${c3}" />
    </linearGradient>
    <radialGradient id="glow1" cx="50%" cy="44%" r="48%">
      <stop offset="0%" stop-color="${primary}" stop-opacity="0.34" />
      <stop offset="100%" stop-color="${primary}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glow2" cx="22%" cy="18%" r="36%">
      <stop offset="0%" stop-color="${secondary}" stop-opacity="0.24" />
      <stop offset="100%" stop-color="${secondary}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="envBody" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF9F5" />
      <stop offset="100%" stop-color="#FFE4EE" />
    </linearGradient>
    <linearGradient id="envFlap" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFD4E4" />
      <stop offset="100%" stop-color="#FFB9D2" />
    </linearGradient>
  </defs>

  <rect width="1080" height="1920" fill="url(#bg)" />
  <rect width="1080" height="1920" fill="url(#glow1)" />
  <rect width="1080" height="1920" fill="url(#glow2)" />

  <g opacity="0.28">
    <path d="${buildHeartPath(180, 320, 1.9)}" fill="${primary}" />
    <path d="${buildHeartPath(890, 290, 1.4)}" fill="${secondary}" />
    <path d="${buildHeartPath(230, 1520, 1.5)}" fill="${secondary}" />
    <path d="${buildHeartPath(860, 1460, 2.1)}" fill="${primary}" />
    <circle cx="140" cy="760" r="9" fill="${secondary}" />
    <circle cx="930" cy="690" r="11" fill="${primary}" />
    <circle cx="190" cy="1120" r="7" fill="#FFF5F8" />
    <circle cx="905" cy="1160" r="8" fill="${secondary}" />
  </g>

  <text
    x="540"
    y="265"
    text-anchor="middle"
    font-family="Noto Sans, DejaVu Sans, sans-serif"
    font-size="42"
    font-weight="700"
    letter-spacing="10"
    fill="${secondary}"
    opacity="0.92"
  >${brandText.toUpperCase()}</text>

  <g transform="translate(540, 835)">
    <rect x="-260" y="-175" width="520" height="350" rx="44" fill="#0D0411" opacity="0.32" transform="translate(0, 26)" />
    <rect x="-260" y="-175" width="520" height="350" rx="44" fill="url(#envBody)" stroke="${primary}" stroke-width="6" />
    <path d="M -242 -152 L 0 42 L 242 -152" fill="url(#envFlap)" stroke="${primary}" stroke-width="5" stroke-linejoin="round" />
    <circle cx="0" cy="12" r="56" fill="${primary}" />
    <path d="${buildHeartPath(0, 14, 1.55)}" fill="#FFF5F8" />
  </g>

  <g opacity="0.9">
    <path d="${buildHeartPath(410, 560, 1.2)}" fill="${primary}" />
    <path d="${buildHeartPath(540, 495, 1.5)}" fill="${secondary}" />
    <path d="${buildHeartPath(670, 565, 1.05)}" fill="${primary}" />
  </g>

  <text
    x="540"
    y="1210"
    text-anchor="middle"
    font-family="Noto Sans, DejaVu Sans, sans-serif"
    font-size="88"
    font-weight="800"
    fill="${textColor}"
  >${titleText}</text>

  <text
    x="540"
    y="1305"
    text-anchor="middle"
    font-family="Noto Sans, DejaVu Sans, sans-serif"
    font-size="38"
    font-weight="500"
    fill="#E8D4DF"
  >${subtitleText}</text>

  <rect x="330" y="1620" width="420" height="84" rx="42" fill="#FFFFFF" fill-opacity="0.09" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="2" />
  <text
    x="540"
    y="1675"
    text-anchor="middle"
    font-family="Noto Sans, DejaVu Sans, sans-serif"
    font-size="32"
    font-weight="700"
    fill="${textColor}"
  >${footerText}</text>
</svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 8 }).toBuffer();
}

export async function renderOgPng(input: StoryRenderInput): Promise<Buffer> {
  const { c1, c2, c3, primary, secondary, textColor } = resolveColors(input);
  const titleText = escapeXml('Sizga xat bor');
  const subtitleText = escapeXml('Iliq so‘zlarni ko‘rish uchun havolani oching');
  const brandText = escapeXml('Xat');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="50%" stop-color="${c2}" />
      <stop offset="100%" stop-color="${c3}" />
    </linearGradient>
    <radialGradient id="glow" cx="76%" cy="50%" r="42%">
      <stop offset="0%" stop-color="${primary}" stop-opacity="0.34" />
      <stop offset="100%" stop-color="${primary}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="envBody" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF9F5" />
      <stop offset="100%" stop-color="#FFE4EE" />
    </linearGradient>
    <linearGradient id="envFlap" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFD4E4" />
      <stop offset="100%" stop-color="#FFB9D2" />
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#bg)" />
  <rect width="1200" height="630" fill="url(#glow)" />

  <g opacity="0.26">
    <path d="${buildHeartPath(110, 120, 1.3)}" fill="${primary}" />
    <path d="${buildHeartPath(1060, 110, 1.1)}" fill="${secondary}" />
    <path d="${buildHeartPath(1080, 520, 1.4)}" fill="${primary}" />
  </g>

  <text
    x="105"
    y="195"
    font-family="Noto Sans, DejaVu Sans, sans-serif"
    font-size="40"
    font-weight="800"
    fill="${secondary}"
  >${brandText}</text>

  <text
    x="105"
    y="310"
    font-family="Noto Sans, DejaVu Sans, sans-serif"
    font-size="76"
    font-weight="800"
    fill="${textColor}"
  >${titleText}</text>

  <text
    x="105"
    y="382"
    font-family="Noto Sans, DejaVu Sans, sans-serif"
    font-size="30"
    font-weight="500"
    fill="#E8D4DF"
  >${subtitleText}</text>

  <g transform="translate(885, 325)">
    <rect x="-175" y="-118" width="350" height="236" rx="30" fill="#0D0411" opacity="0.3" transform="translate(0, 18)" />
    <rect x="-175" y="-118" width="350" height="236" rx="30" fill="url(#envBody)" stroke="${primary}" stroke-width="5" />
    <path d="M -162 -102 L 0 28 L 162 -102" fill="url(#envFlap)" stroke="${primary}" stroke-width="4" stroke-linejoin="round" />
    <circle cx="0" cy="8" r="38" fill="${primary}" />
    <path d="${buildHeartPath(0, 10, 1.05)}" fill="#FFF5F8" />
  </g>
</svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 8 }).toBuffer();
}
