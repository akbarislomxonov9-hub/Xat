export interface TelegramWebAppLike {
  shareToStory?: (
    mediaUrl: string,
    params?: {
      text?: string;
      widget_link?: { url: string; name?: string };
    }
  ) => void;
  openTelegramLink?: (url: string) => void;
  ready?: () => void;
  expand?: () => void;
  isVersionAtLeast?: (version: string) => boolean;
  initData?: string;
  platform?: string;
  version?: string;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppLike;
    };
  }
}

export function getTelegramWebApp(): TelegramWebAppLike | null {
  if (typeof window === 'undefined') return null;
  const wa = window.Telegram?.WebApp;
  if (!wa) return null;
  try {
    wa.ready?.();
  } catch {
    // Non-fatal outside Mini App container
  }
  const hasMiniAppContext = Boolean(wa.initData) || (Boolean(wa.platform) && wa.platform !== 'unknown');
  if (hasMiniAppContext && typeof wa.shareToStory === 'function') {
    return wa;
  }
  return null;
}

export function canUseTelegramShareToStory(): boolean {
  const wa = getTelegramWebApp();
  if (!wa || typeof wa.shareToStory !== 'function') return false;
  if (typeof wa.isVersionAtLeast === 'function') {
    return wa.isVersionAtLeast('7.8');
  }
  return true;
}

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function canShareFile(file: File | null): boolean {
  if (!file || typeof navigator === 'undefined') return false;
  if (typeof navigator.share !== 'function') return false;
  if (typeof navigator.canShare !== 'function') return false;
  try {
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export async function shareImageFile(
  file: File,
  title: string,
  text?: string
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (!canShareFile(file)) return 'unsupported';
  try {
    await navigator.share({
      files: [file],
      title,
      text,
    });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for WebViews / restricted iframes
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function buildTelegramChatShareUrl(url: string, text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export function buildFacebookSharerUrl(url: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}

export function tryOpenInstagramStoryCamera(): void {
  if (typeof window === 'undefined') return;
  try {
    const a = document.createElement('a');
    a.href = 'instagram://story-camera';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    // User can open Instagram manually
  }
}
