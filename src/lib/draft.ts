import { uz } from '../data/uz';
import type { LetterFormat } from '../data/categories';
import type { QuestionDraft } from '../data/quizPresets';

export interface PublishedLinks {
  slug: string;
  manageToken: string;
  letterUrl: string;
  manageUrl: string;
}

export interface LetterDraft {
  typeId: string;
  format: LetterFormat;
  templateId: string;
  from: string;
  to: string;
  message: string;
  images: string[];
  musicId: string;
  audioUrl?: string;
  accentColor: string;
  questions?: QuestionDraft[];
  lastPublished?: PublishedLinks;
  updatedAt: string;
}

export interface DraftValidationErrors {
  from?: string;
  to?: string;
  message?: string;
  images?: string;
  audio?: string;
  questions?: string;
}

const DRAFT_STORAGE_KEY = 'xat_draft_v1';

export function loadDraft(): LetterDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LetterDraft>;
    if (!parsed || typeof parsed.typeId !== 'string') return null;
    return {
      typeId: parsed.typeId,
      format: parsed.format || 'xat',
      templateId: parsed.templateId || `${parsed.typeId}-1`,
      from: parsed.from || '',
      to: parsed.to || '',
      message: parsed.message || '',
      images: Array.isArray(parsed.images) ? parsed.images.slice(0, 5) : [],
      musicId: parsed.musicId || 'piano',
      audioUrl: typeof parsed.audioUrl === 'string' ? parsed.audioUrl : undefined,
      accentColor: parsed.accentColor || '#FF4D8D',
      questions: Array.isArray(parsed.questions) ? parsed.questions.slice(0, 15) : [],
      lastPublished: parsed.lastPublished,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveDraft(draft: LetterDraft): void {
  if (typeof window === 'undefined') return;
  try {
    // Only persist audioUrl in localStorage if it is a compact link or small clip (<1.5 MB base64).
    const safeAudio =
      draft.audioUrl && draft.audioUrl.length < 1_500_000 ? draft.audioUrl : undefined;
    window.localStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...draft,
        audioUrl: safeAudio,
        images: draft.images.slice(0, 5),
        questions: (draft.questions || []).slice(0, 15),
        updatedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Quota exceeded or restricted storage; silently preserve in-memory state.
  }
}

export function validateDraft(
  draft: Pick<LetterDraft, 'from' | 'to' | 'message' | 'images' | 'questions'>
): DraftValidationErrors {
  const errors: DraftValidationErrors = {};

  if (!draft.from.trim()) {
    errors.from = uz.editor.validation.fromRequired;
  }
  if (!draft.to.trim()) {
    errors.to = uz.editor.validation.toRequired;
  }
  if (!draft.message.trim()) {
    errors.message = uz.editor.validation.messageRequired;
  } else if (draft.message.length > uz.editor.charLimit) {
    errors.message = uz.editor.validation.messageTooLong;
  }
  if (draft.images.length > 5) {
    errors.images = uz.editor.validation.maxImages;
  }

  const questions = draft.questions || [];
  if (questions.length > 15) {
    errors.questions = 'Ko‘pi bilan 15 ta savol qo‘shish mumkin.';
  } else {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.savol.trim()) {
        errors.questions = `${i + 1}-savol matnini yozing.`;
        break;
      }
      if (q.turi === 'variant') {
        const cleanOpts = q.variantlar.map((v) => v.trim()).filter(Boolean);
        if (cleanOpts.length < 2 || cleanOpts.length > 4) {
          errors.questions = `${i + 1}-savolda kamida 2 ta, ko‘pi bilan 4 ta variant bo‘lishi kerak.`;
          break;
        }
      }
    }
  }

  return errors;
}

export function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_failed'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('empty'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('decode_failed'));
      img.onload = () => {
        const maxSide = 720;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
