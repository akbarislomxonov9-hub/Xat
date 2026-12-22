import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Instagram,
  Loader2,
  QrCode,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { getTemplateById } from '../../data/categories';
import { fetchManageData, type ManageData } from '../../lib/api';
import {
  buildFacebookSharerUrl,
  buildTelegramChatShareUrl,
  canUseTelegramShareToStory,
  copyToClipboard,
  downloadBlob,
  getTelegramWebApp,
  isMobileDevice,
  shareImageFile,
  tryOpenInstagramStoryCamera,
} from '../../lib/share';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';
import { generateStoryPngBlob, type StoryTheme } from '../../lib/storyCanvas';
import { TemplateAnimation } from '../create/TemplateAnimation';
import { Button } from '../ui/Button';

interface ReadyPageProps {
  token: string;
  onOpenRoute: (path: string) => void;
  onGoHome: () => void;
}

const CONFETTI_PIECES = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  left: `${8 + ((i * 19) % 84)}%`,
  delay: (i % 6) * 0.12,
  color: ['#FF4D8D', '#FFC857', '#7B3FE4', '#34D399', '#FF8A5B'][i % 5],
  rotate: (i % 2 === 0 ? 1 : -1) * (120 + (i % 4) * 55),
}));

const STORY_THEMES: Array<{ id: StoryTheme; label: string; dot: string }> = [
  { id: 'cosmic', label: 'Kosmik', dot: 'linear-gradient(135deg,#0B0310,#FF4D8D)' },
  { id: 'rose', label: 'Atirgul', dot: 'linear-gradient(135deg,#6E1E4A,#FF7AA8)' },
  { id: 'gold', label: 'Oltin', dot: 'linear-gradient(135deg,#4F281C,#FFC857)' },
];

export function ReadyPage({ token, onOpenRoute, onGoHome }: ReadyPageProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [status, setStatus] = useState<'loading' | 'ok' | 'not_found' | 'error'>(
    'loading'
  );
  const [data, setData] = useState<ManageData | null>(null);
  const [qrUrl, setQrUrl] = useState<string>('');

  // Live 1080x1920 Story Studio state
  const [storyTheme, setStoryTheme] = useState<StoryTheme>('cosmic');
  const [includeName, setIncludeName] = useState(false);
  const [includeQr, setIncludeQr] = useState(true);
  const [storyBlob, setStoryBlob] = useState<Blob | null>(null);
  const [storyFile, setStoryFile] = useState<File | null>(null);
  const [storyPreviewUrl, setStoryPreviewUrl] = useState<string>('');
  const [storyReady, setStoryReady] = useState(false);

  const [copiedKey, setCopiedKey] = useState<'letter' | 'manage' | 'ig' | 'tg' | null>(
    null
  );
  const [storyModal, setStoryModal] = useState<'instagram' | 'telegram' | null>(null);
  const [shareHint, setShareHint] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    fetchManageData(token).then((res) => {
      if (!active) return;
      setStatus(res.status);
      if (res.data) setData(res.data);
    });
    return () => {
      active = false;
    };
  }, [token]);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const sharePath = data ? `/x/${data.letter.slug}` : '';
  const fullLetterUrl = data ? `${origin}${sharePath}` : '';
  const fullManageUrl = data ? `${origin}/manage/${token}` : '';
  const storyPngUrl = data ? `/api/letters/${encodeURIComponent(data.letter.slug)}/story.png` : '';
  const absoluteStoryPngUrl = data ? `${origin}${storyPngUrl}` : '';
  const inTelegramMiniApp = canUseTelegramShareToStory();

  // Generate QR code first (used both for QR card & optional story PNG overlay)
  useEffect(() => {
    if (!fullLetterUrl) return;
    let active = true;
    QRCode.toDataURL(fullLetterUrl, {
      width: 320,
      margin: 2,
      color: { dark: '#1A0B1F', light: '#FFF5F8' },
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        // Non-fatal
      });
    return () => {
      active = false;
    };
  }, [fullLetterUrl]);

  // Regenerate live 1080x1920 story image whenever user customizes theme, name, or QR
  useEffect(() => {
    if (!data) return;
    let active = true;
    let createdObjUrl = '';
    setStoryReady(false);

    generateStoryPngBlob({
      templateId: data.letter.shablon,
      accentColor: data.letter.rang,
      theme: storyTheme,
      recipientName: data.letter.kimga,
      includeRecipientName: includeName,
      includeQr,
      qrDataUrl: qrUrl || undefined,
      targetPlatform: inTelegramMiniApp ? 'telegram' : 'instagram',
    })
      .then((blob) => {
        if (!active || !blob) return;
        createdObjUrl = URL.createObjectURL(blob);
        setStoryBlob(blob);
        setStoryFile(new File([blob], `xat-${data.letter.slug}-hikoya.png`, { type: 'image/png' }));
        setStoryPreviewUrl(createdObjUrl);
        setStoryReady(true);
      })
      .catch(() => {
        // Ignore
      });

    return () => {
      active = false;
      if (createdObjUrl) URL.revokeObjectURL(createdObjUrl);
    };
  }, [data, storyTheme, includeName, includeQr, qrUrl, inTelegramMiniApp]);

  const flashCopied = async (text: string, key: 'letter' | 'manage' | 'ig' | 'tg') => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    }
    return ok;
  };

  const ensureLatestBlob = async (platform: 'instagram' | 'telegram' = 'all' as 'instagram') => {
    if (!data) return null;
    const blob = await generateStoryPngBlob({
      templateId: data.letter.shablon,
      accentColor: data.letter.rang,
      theme: storyTheme,
      recipientName: data.letter.kimga,
      includeRecipientName: includeName,
      includeQr,
      qrDataUrl: qrUrl || undefined,
      targetPlatform: platform,
    });
    if (blob) {
      setStoryBlob(blob);
      const file = new File([blob], `xat-${data.letter.slug}-hikoya.png`, {
        type: 'image/png',
      });
      setStoryFile(file);
      return { blob, file };
    }
    return storyBlob && storyFile ? { blob: storyBlob, file: storyFile } : null;
  };

  const handleDownloadStory = async () => {
    const built = storyBlob
      ? { blob: storyBlob }
      : await ensureLatestBlob('instagram');
    if (built?.blob) {
      downloadBlob(built.blob, `xat-${data?.letter.slug || 'hikoya'}.png`);
      setShareHint('Hikoya rasmi (1080×1920) yuklab olindi.');
      return;
    }
    const a = document.createElement('a');
    a.href = storyPngUrl;
    a.download = 'xat-hikoya.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleInstagramStory = async () => {
    await flashCopied(fullLetterUrl, 'ig');
    setShareHint(null);
    const built = await ensureLatestBlob('instagram');

    // On mobile phones, open native Share Sheet directly with the 1080x1920 image attached!
    if (isMobileDevice() && built?.file) {
      const outcome = await shareImageFile(
        built.file,
        'Sizga xat bor',
        `Sizga iliq xat bor 💌 ${fullLetterUrl}`
      );
      if (outcome === 'shared') {
        setShareHint('Link nusxalandi — Instagram hikoyada Stiker → Link → joylang.');
        return;
      }
      if (outcome === 'cancelled') return;
    }

    setStoryModal('instagram');
  };

  const handleTelegramStory = async () => {
    await flashCopied(fullLetterUrl, 'tg');
    setShareHint(null);

    // 1. Inside Telegram Mini App (v7.8+): open native Telegram Story editor!
    const tg = getTelegramWebApp();
    if (tg && canUseTelegramShareToStory() && tg.shareToStory && absoluteStoryPngUrl.startsWith('https://')) {
      try {
        tg.shareToStory(absoluteStoryPngUrl, {
          text: `${data?.letter.kimga || 'Sizga'} iliq xat bor 💌`,
          widget_link: { url: fullLetterUrl, name: 'Xatni ochish' },
        });
        setShareHint(
          'Telegram hikoya muharriri ochildi! Link tugmasi akkaunt imkoniyatiga bog‘liq (QR kod va link nusxasi tayyor).'
        );
        return;
      } catch {
        // Fall through to native share or guide modal
      }
    }

    // 2. Mobile browser: native share sheet with exact 1080x1920 PNG attached!
    const built = await ensureLatestBlob('telegram');
    if (isMobileDevice() && built?.file) {
      const outcome = await shareImageFile(
        built.file,
        'Sizga xat bor',
        `${data?.letter.kimga || 'Sizga'} iliq xat bor 💌 ${fullLetterUrl}`
      );
      if (outcome === 'shared') {
        setShareHint(
          'Link nusxalandi! Telegram hikoyada Stiker → Havola qilib qo‘ying yoki QR kod tayyor.'
        );
        return;
      }
      if (outcome === 'cancelled') return;
    }

    // 3. Desktop / unsupported browser: show clear Telegram Story modal with download + chat share
    setStoryModal('telegram');
  };

  const handleFacebookStory = async () => {
    setShareHint(null);
    await copyToClipboard(fullLetterUrl);
    if (storyFile) {
      const outcome = await shareImageFile(
        storyFile,
        'Sizga xat bor',
        fullLetterUrl
      );
      if (outcome === 'unsupported') {
        if (storyBlob) downloadBlob(storyBlob, `xat-${data?.letter.slug || 'hikoya'}.png`);
        setShareHint(
          'Facebook hikoya uchun rasm yuklab olindi va link nusxalandi.'
        );
      }
    }
  };

  const handleModalShareImage = async () => {
    const target = storyModal === 'telegram' ? 'telegram' : 'instagram';
    const built = await ensureLatestBlob(target);
    if (!built?.file) return;
    const outcome = await shareImageFile(
      built.file,
      'Sizga xat bor',
      `${data?.letter.kimga || 'Sizga'} iliq xat bor 💌 ${fullLetterUrl}`
    );
    if (outcome === 'unsupported') {
      downloadBlob(built.blob, `xat-${data?.letter.slug || 'hikoya'}.png`);
      await copyToClipboard(fullLetterUrl);
      setShareHint(
        'Brauzer to‘g‘ridan-to‘g‘ri ulashishni qo‘llamaydi: rasm yuklab olindi va link nusxalandi.'
      );
    }
  };

  if (status === 'loading') {
    return (
      <section className="flex min-h-[60svh] flex-col items-center justify-center px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#FF4D8D]" />
        <p className="mt-3 text-sm font-bold text-[#DCC7D4]">
          Tayyor sahifa yuklanmoqda...
        </p>
      </section>
    );
  }

  if (status !== 'ok' || !data) {
    return (
      <section className="relative z-10 px-4 py-16 text-center">
        <div className="mx-auto max-w-md rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
          <h1 className="font-display text-3xl text-[#FFF5F8]">
            Xat topilmadi
          </h1>
          <p className="mt-2 text-sm text-[#DCC7D4]">
            Havola noto‘g‘ri yoki ma’lumot yuklanmadi.
          </p>
          <Button variant="primary" size="md" onClick={onGoHome} className="mt-6">
            Bosh sahifa
          </Button>
        </div>
      </section>
    );
  }

  const template = getTemplateById(data.letter.shablon);

  return (
    <section className="relative z-10 overflow-hidden px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden"
        >
          {CONFETTI_PIECES.map((c) => (
            <motion.span
              key={c.id}
              initial={{ y: -24, opacity: 1, rotate: 0 }}
              animate={{ y: 260, opacity: 0, rotate: c.rotate }}
              transition={{ duration: 2.2, delay: c.delay, ease: 'easeOut' }}
              className="absolute top-0 h-3 w-2 rounded-sm"
              style={{ left: c.left, backgroundColor: c.color }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-5xl space-y-6">
        <div className="text-center">
          <p className="text-xs font-bold tracking-wide text-[#FFC857] sm:text-sm">
            Tayyor · Ulashishga shay
          </p>
          <h1 className="font-display mt-2 text-3xl text-[#FFF5F8] sm:text-5xl">
            Xatingiz tayyor!
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#DCC7D4] sm:text-base">
            {data.letter.kimga} uchun noyob havola yaratildi. Telegram va Instagram hikoyasini bezab, bir bosishda ulashing.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left column: Links & Share Studio */}
          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-3xl border border-[#FFC857]/28 bg-[#25122C]/92 p-5 sm:p-6">
              <p className="text-xs font-bold text-[#FFC857]">
                Qabul qiluvchi uchun link (/x/{data.letter.slug})
              </p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  readOnly
                  value={fullLetterUrl}
                  aria-label="Xat linki"
                  className="min-h-[44px] flex-1 rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/70 px-3.5 text-xs font-semibold text-[#FFF5F8]"
                />
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => void flashCopied(fullLetterUrl, 'letter')}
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
                    onClick={() => onOpenRoute(sharePath)}
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>Ochish</span>
                  </Button>
                </div>
              </div>

              <div className="mt-5 border-t border-[#FFF5F8]/10 pt-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#34D399]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Muallif sahifasi — Saqlab qo‘ying, boshqalarga bermang</span>
                </div>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    readOnly
                    value={fullManageUrl}
                    aria-label="Muallif sahifasi linki"
                    className="min-h-[44px] flex-1 rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F]/70 px-3.5 text-xs font-semibold text-[#DCC7D4]"
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => void flashCopied(fullManageUrl, 'manage')}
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
                      onClick={() => onOpenRoute(`/manage/${token}`)}
                    >
                      <span>Boshqarish</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Telegram & Instagram Story Studio */}
            <div className="rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C]/92 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#FFC857]" aria-hidden="true" />
                  <h2 className="text-base font-extrabold text-[#FFF5F8]">
                    Telegram va Instagram hikoya
                  </h2>
                </div>
                <span className="text-xs font-semibold text-[#34D399]">
                  {storyReady ? '1080×1920 tayyor' : 'Tayyorlanmoqda...'}
                </span>
              </div>

              {/* Story Customization Controls */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {STORY_THEMES.map((t) => {
                  const active = storyTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStoryTheme(t.id)}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#FFC857] bg-[#FFC857]/16 text-[#FFF5F8]'
                          : 'border-[#FFF5F8]/14 bg-[#1A0B1F]/55 text-[#DCC7D4] hover:text-[#FFF5F8]'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-[#FFF5F8]/30"
                        style={{ background: t.dot }}
                        aria-hidden="true"
                      />
                      <span>{t.label}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setIncludeName((v) => !v)}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                    includeName
                      ? 'border-[#FF4D8D] bg-[#FF4D8D]/18 text-[#FFF5F8]'
                      : 'border-[#FFF5F8]/14 bg-[#1A0B1F]/55 text-[#DCC7D4] hover:text-[#FFF5F8]'
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ism: {includeName ? 'Ha' : 'Yo‘q'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIncludeQr((v) => !v)}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                    includeQr
                      ? 'border-[#34D399] bg-[#34D399]/16 text-[#FFF5F8]'
                      : 'border-[#FFF5F8]/14 bg-[#1A0B1F]/55 text-[#DCC7D4] hover:text-[#FFF5F8]'
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>QR: {includeQr ? 'Bor' : 'Yo‘q'}</span>
                </button>
              </div>

              {/* Primary story actions */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => void handleTelegramStory()}
                  className="w-full"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {inTelegramMiniApp
                      ? 'Telegram hikoyaga joylash'
                      : 'Telegram hikoya'}
                  </span>
                </Button>

                <Button
                  variant="primary"
                  size="md"
                  onClick={() => void handleInstagramStory()}
                  className="w-full"
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                  <span>Instagram hikoya</span>
                </Button>

                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => void handleDownloadStory()}
                  className="w-full sm:col-span-2"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Hikoyamni yuklash (1080×1920 PNG)</span>
                </Button>

                <a
                  href={buildTelegramChatShareUrl(
                    fullLetterUrl,
                    `${data.letter.kimga}, sizga iliq xat bor!`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#FFF5F8]/18 bg-[#25122C] px-5 py-2.5 text-sm font-bold text-[#FFF5F8] transition-colors hover:bg-[#2F1738]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Telegram chat</span>
                </a>

                <a
                  href={buildFacebookSharerUrl(fullLetterUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#FFF5F8]/18 bg-[#25122C] px-5 py-2.5 text-sm font-bold text-[#FFF5F8] transition-colors hover:bg-[#2F1738]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Facebook post</span>
                </a>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => void handleFacebookStory()}
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span>Facebook hikoya rasmi</span>
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => void flashCopied(fullLetterUrl, 'letter')}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Linkni nusxalash</span>
                </Button>
              </div>

              {shareHint && (
                <p className="mt-3 rounded-2xl border border-[#FFC857]/30 bg-[#FFC857]/10 px-3.5 py-2.5 text-xs font-semibold text-[#FFE59E]">
                  {shareHint}
                </p>
              )}

              <p className="mt-3 text-xs leading-relaxed text-[#DCC7D4]/80">
                {inTelegramMiniApp
                  ? 'Telegram Mini App ichida hikoya muharriri to‘g‘ridan-to‘g‘ri ochiladi.'
                  : 'Brauzer orqali Telegram va Instagram akkauntga yashirin joylash cheklangan — tugmani bossangiz rasm va link tayyorlanib, ilova/ulashish oynasida bir bosishda joylaysiz. QR kod orqali link stikersiz ham ochiladi!'}
              </p>
            </div>
          </div>

          {/* Right column: Live 9:16 Story Preview + Interactive Letter Preview + QR */}
          <div className="space-y-5 lg:col-span-5">
            {/* Live 9:16 Story Card Preview */}
            <div className="rounded-3xl border border-[#FFF5F8]/14 bg-[#25122C]/92 p-5 text-center">
              <p className="text-xs font-bold text-[#FFC857]">
                Hikoya rasmi ko‘rinishi (9:16)
              </p>
              <div className="relative mx-auto mt-3 aspect-[9/16] w-full max-w-[230px] overflow-hidden rounded-2xl border border-[#FFF5F8]/18 bg-[#09020D] shadow-[0_20px_50px_-18px_rgba(255,77,141,0.45)]">
                {storyPreviewUrl ? (
                  <img
                    src={storyPreviewUrl}
                    alt="1080x1920 hikoya rasmi ko‘rinishi"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-[#FF4D8D]" />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => void handleDownloadStory()}
                className="mt-3 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-extrabold text-[#FFC857] hover:underline"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Hikoyamni yuklash</span>
              </button>
            </div>

            {template && (
              <button
                type="button"
                onClick={() => onOpenRoute(sharePath)}
                className="group w-full cursor-pointer overflow-hidden rounded-3xl border border-[#FFF5F8]/14 p-5 text-center transition-all hover:scale-[1.01] hover:border-[#FFC857]/60 hover:shadow-[0_18px_46px_-18px_rgba(255,77,141,0.55)]"
                style={{ background: template.backgroundGradient }}
              >
                <TemplateAnimation
                  animation={template.openingAnimation}
                  particleType={template.particleType}
                  primaryColor={data.letter.rang || template.primaryColor}
                  secondaryColor={template.secondaryColor}
                  reducedMotion={reducedMotion}
                  active
                  compact
                />
                <p className="font-display text-2xl text-[#FFF5F8]">
                  Sizga xat bor
                </p>
                <p className="mt-1 text-xs font-semibold text-[#DCC7D4]">
                  {data.letter.kimga} · Kimdan: {data.letter.kimdan}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FFC857] group-hover:underline">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ochish animatsiyasini ko‘rish</span>
                </span>
              </button>
            )}

            <div className="flex flex-col items-center rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C]/92 p-5 text-center">
              <p className="text-xs font-bold text-[#DCC7D4]">QR kod</p>
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt="Xat havolasining QR kodi"
                  className="mt-3 h-40 w-40 rounded-2xl bg-[#FFF5F8] p-2"
                />
              ) : (
                <div className="mt-3 flex h-40 w-40 items-center justify-center rounded-2xl bg-[#1A0B1F]">
                  <Loader2 className="h-6 w-6 animate-spin text-[#DCC7D4]" />
                </div>
              )}
              {qrUrl && (
                <a
                  href={qrUrl}
                  download={`xat-${data.letter.slug}-qr.png`}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#FFC857] hover:underline"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>QR kodni saqlash</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Unified Instagram / Telegram Story Guide Modal */}
      {storyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            storyModal === 'telegram'
              ? 'Telegram hikoya yo‘riqnomasi'
              : 'Instagram hikoya yo‘riqnomasi'
          }
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A0B1F]/90 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[#FFF5F8]/14 bg-[#25122C] p-6 text-center">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#FFF5F8]">
                {storyModal === 'telegram' ? 'Telegram hikoya' : 'Instagram hikoya'}
              </h2>
              <button
                type="button"
                onClick={() => setStoryModal(null)}
                aria-label="Yopish"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-[#DCC7D4] hover:text-[#FFF5F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-1 text-xs font-bold text-[#34D399]">
              ✓ Link nusxalandi va 1080×1920 rasm tayyor
            </p>

            <img
              src={storyPreviewUrl || storyPngUrl}
              alt="1080x1920 hikoya rasmi ko‘rinishi"
              className="mx-auto mt-3 aspect-[9/16] h-52 w-auto rounded-2xl border border-[#FFF5F8]/14 object-cover"
            />

            <p className="mt-4 text-sm font-extrabold text-[#FFC857]">
              {storyModal === 'telegram'
                ? 'Rasm → Telegram → Mening hikoyam'
                : 'Stiker → Link → joylang'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#DCC7D4]">
              {storyModal === 'telegram'
                ? 'Rasmni saqlang yoki ulashing, so‘ng Telegram’da hikoyaga joylang. Agar sizda Link tugmasi chiqmasa, rasmdagi QR kod orqali ham hamma ocha oladi!'
                : 'Instagram hikoya ochilganda yuqoridagi stiker tugmasini bosing, Link sticker tanlang va nusxalangan havolani joylang. QR kodli rasm esa havolasiz ham ishlaydi!'}
            </p>

            <div className="mt-5 flex flex-col gap-2">
              <Button
                variant="primary"
                size="md"
                onClick={() => void handleModalShareImage()}
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Rasmni ulashish</span>
              </Button>

              <Button
                variant="secondary"
                size="md"
                onClick={() => void handleDownloadStory()}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Hikoyamni yuklash</span>
              </Button>

              {storyModal === 'instagram' ? (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => {
                    void handleDownloadStory();
                    tryOpenInstagramStoryCamera();
                  }}
                >
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                  <span>Instagram hikoya kamerasini ochish</span>
                </Button>
              ) : (
                <a
                  href={buildTelegramChatShareUrl(
                    fullLetterUrl,
                    `${data.letter.kimga}, sizga iliq xat bor!`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-xs font-extrabold text-[#FFC857] hover:underline"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Telegram’ga yuborish</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
