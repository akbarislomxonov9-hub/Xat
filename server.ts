import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServer as createViteServer } from 'vite';
import { renderOgPng, renderStoryPng } from './server-images';
import {
  createAdminSession,
  createRateLimiter,
  createUserSessionToken,
  extractBearerToken,
  getClientIp,
  hashPassword,
  hashSessionToken,
  revokeAdminSession,
  stripImageMetadata,
  validateAdminSession,
  verifyEnvAdminPassword,
  verifyPassword,
  verifyTurnstileToken,
} from './server-security';

type LetterFormat = 'xat' | 'savol' | 'tabrik';
type QuestionType = 'variant' | 'ha_yoq' | 'ochiq';

interface StoredQuestion {
  id: string;
  letter_id: string;
  turi: QuestionType;
  savol: string;
  variantlar: string[];
  togri_javob: string | null;
  tartib: number;
}

interface StoredResponse {
  id: string;
  letter_id: string;
  ism: string;
  javoblar: Array<{ questionId: string; answer: string; correct?: boolean | null }>;
  ball: number | null;
  togri_soni: number;
  jami_tekshiriladigan: number;
  matnli_javob: string | null;
  created_at: string;
}

interface StoredReport {
  id: string;
  letter_id: string;
  reason: string;
  details: string | null;
  status: 'open' | 'resolved';
  created_at: string;
}

interface StoredUser {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  blocked_at?: string | null;
  created_at: string;
}

interface StoredUserSession {
  token_hash: string;
  user_id: string;
  expires_at: string;
  created_at: string;
}

interface SiteSettings {
  registration_enabled: boolean;
  announcement: string;
  updated_at: string;
}

interface StoredLetter {
  id: string;
  slug: string;
  tur: string;
  format: LetterFormat;
  shablon: string;
  kimdan: string;
  kimga: string;
  matn: string;
  rasmlar: string[];
  musiqa: string;
  audio_url?: string | null;
  rang: string;
  manage_token: string;
  owner_user_id?: string | null;
  blocked_at?: string | null;
  deleted_at: string | null;
  opened_at: string | null;
  created_at: string;
}

interface LocalStore {
  letters: StoredLetter[];
  questions: StoredQuestion[];
  responses: StoredResponse[];
  reports: StoredReport[];
  users: StoredUser[];
  userSessions: StoredUserSession[];
  siteSettings: SiteSettings;
  adminPasswordHash: string | null;
}

const PORT = Number(process.env.PORT || 3000);
const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const STORAGE_BUCKET = (process.env.SUPABASE_STORAGE_BUCKET || 'xat-images').trim();
const ENV_ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();

const USE_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
const supabase: SupabaseClient | null = USE_SUPABASE
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.resolve(DATA_DIR, 'xat-store.json');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_AUDIO_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};
const ALLOWED_AUDIO_MIME_EXT: Record<string, string> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/mp4': 'm4a',
  'audio/m4a': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/ogg': 'ogg',
  'audio/webm': 'webm',
};
const VALID_FORMATS = new Set<LetterFormat>(['xat', 'savol', 'tabrik']);
const VALID_Q_TYPES = new Set<QuestionType>(['variant', 'ha_yoq', 'ochiq']);
const SAFE_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const SAFE_MEDIA_FILE_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif|mp3|wav|m4a|ogg|webm)$/;

function ensureLocalDirs(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  registration_enabled: true,
  announcement: '',
  updated_at: new Date(0).toISOString(),
};

function readLocalStore(): LocalStore {
  ensureLocalDirs();
  if (!fs.existsSync(STORE_FILE)) {
    return {
      letters: [],
      questions: [],
      responses: [],
      reports: [],
      users: [],
      userSessions: [],
      siteSettings: { ...DEFAULT_SITE_SETTINGS },
      adminPasswordHash: null,
    };
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      letters: Array.isArray(parsed.letters) ? parsed.letters : [],
      questions: Array.isArray(parsed.questions) ? parsed.questions : [],
      responses: Array.isArray(parsed.responses) ? parsed.responses : [],
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      userSessions: Array.isArray(parsed.userSessions) ? parsed.userSessions : [],
      siteSettings:
        parsed.siteSettings && typeof parsed.siteSettings === 'object'
          ? {
              registration_enabled: parsed.siteSettings.registration_enabled !== false,
              announcement:
                typeof parsed.siteSettings.announcement === 'string'
                  ? parsed.siteSettings.announcement.slice(0, 240)
                  : '',
              updated_at:
                typeof parsed.siteSettings.updated_at === 'string'
                  ? parsed.siteSettings.updated_at
                  : new Date(0).toISOString(),
            }
          : { ...DEFAULT_SITE_SETTINGS },
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
    };
  } catch {
    return {
      letters: [],
      questions: [],
      responses: [],
      reports: [],
      users: [],
      userSessions: [],
      siteSettings: { ...DEFAULT_SITE_SETTINGS },
      adminPasswordHash: null,
    };
  }
}

function writeLocalStore(store: LocalStore): void {
  ensureLocalDirs();
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf8');
}

function safeTokenEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isSafeImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  if (url.startsWith('/api/media/')) {
    return SAFE_MEDIA_FILE_RE.test(url.slice('/api/media/'.length));
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function stripCorrectAnswer(q: StoredQuestion) {
  return { id: q.id, turi: q.turi, savol: q.savol, variantlar: q.variantlar, tartib: q.tartib };
}

function parseDataUrl(dataUrl: string): { mime: string; buffer: Buffer } | null {
  const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return null;
  const mime = match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) return null;
  return { mime, buffer };
}

async function uploadImageBuffer(mime: string, rawBuffer: Buffer): Promise<string> {
  // Strip EXIF, GPS, and embedded metadata before storing.
  const buffer = await stripImageMetadata(rawBuffer, mime);
  const ext = ALLOWED_MIME_EXT[mime] || 'jpg';
  const fileName = `${crypto.randomUUID()}.${ext}`;

  if (supabase) {
    const storagePath = `letters/${fileName}`;
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, buffer, { contentType: mime, upsert: false });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
    return data.publicUrl;
  }

  ensureLocalDirs();
  const target = path.resolve(UPLOAD_DIR, fileName);
  if (!target.startsWith(UPLOAD_DIR + path.sep)) throw new Error('Invalid path');
  fs.writeFileSync(target, buffer);
  return `/api/media/${fileName}`;
}

function parseAudioDataUrl(dataUrl: string): { mime: string; buffer: Buffer } | null {
  // Handle optional codecs parameter such as audio/webm;codecs=opus;base64,...
  const match = /^data:(audio\/(?:mpeg|mp3|wav|x-wav|mp4|m4a|x-m4a|ogg|webm))(?:;[^;,]+)*;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return null;
  const mime = match[1].toLowerCase();
  if (!ALLOWED_AUDIO_MIME_EXT[mime]) return null;
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_AUDIO_BYTES) return null;
  return { mime, buffer };
}

async function uploadAudioBuffer(mime: string, buffer: Buffer): Promise<string> {
  const ext = ALLOWED_AUDIO_MIME_EXT[mime] || 'webm';
  const fileName = `${crypto.randomUUID()}.${ext}`;

  if (supabase) {
    const storagePath = `letters/${fileName}`;
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, buffer, { contentType: mime === 'audio/mp3' ? 'audio/mpeg' : mime, upsert: false });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
    return data.publicUrl;
  }

  ensureLocalDirs();
  const target = path.resolve(UPLOAD_DIR, fileName);
  if (!target.startsWith(UPLOAD_DIR + path.sep)) throw new Error('Invalid path');
  fs.writeFileSync(target, buffer);
  return `/api/media/${fileName}`;
}

async function findLetterBySlug(slug: string): Promise<StoredLetter | null> {
  if (!slug || slug.length > 64) return null;
  if (supabase) {
    const { data, error } = await supabase.from('letters').select('*').eq('slug', slug).maybeSingle();
    if (error || !data) return null;
    return data as StoredLetter;
  }
  return readLocalStore().letters.find((l) => l.slug === slug) || null;
}

async function findLetterByManageToken(token: string): Promise<StoredLetter | null> {
  if (!token || token.length < 16 || token.length > 128) return null;
  if (supabase) {
    const { data, error } = await supabase.from('letters').select('*').eq('manage_token', token).maybeSingle();
    if (error || !data) return null;
    return data as StoredLetter;
  }
  return readLocalStore().letters.find((l) => safeTokenEquals(l.manage_token, token)) || null;
}

async function fetchQuestions(letterId: string): Promise<StoredQuestion[]> {
  if (supabase) {
    const { data } = await supabase.from('questions').select('*').eq('letter_id', letterId).order('tartib', { ascending: true });
    return (data || []) as StoredQuestion[];
  }
  return readLocalStore().questions.filter((q) => q.letter_id === letterId).sort((a, b) => a.tartib - b.tartib);
}

async function fetchResponses(letterId: string): Promise<StoredResponse[]> {
  if (supabase) {
    const { data } = await supabase.from('responses').select('*').eq('letter_id', letterId).order('created_at', { ascending: false });
    return (data || []) as StoredResponse[];
  }
  return readLocalStore().responses.filter((r) => r.letter_id === letterId).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}

async function getStoredAdminHash(): Promise<string | null> {
  if (supabase) {
    const { data } = await supabase.from('admin_config').select('password_hash').eq('id', 1).maybeSingle();
    return data?.password_hash ? String(data.password_hash) : null;
  }
  return readLocalStore().adminPasswordHash;
}

async function setStoredAdminHash(hash: string, allowOverwrite = false): Promise<boolean> {
  if (supabase) {
    const existing = await getStoredAdminHash();
    if (existing && !allowOverwrite) return false;
    if (existing && allowOverwrite) {
      const { error } = await supabase.from('admin_config').update({ password_hash: hash }).eq('id', 1);
      return !error;
    }
    const { error } = await supabase.from('admin_config').insert({ id: 1, password_hash: hash });
    return !error;
  }
  const store = readLocalStore();
  if (store.adminPasswordHash && !allowOverwrite) return false;
  store.adminPasswordHash = hash;
  writeLocalStore(store);
  return true;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USER_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function sanitizeUser(u: StoredUser) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    blocked_at: u.blocked_at || null,
    created_at: u.created_at,
  };
}

async function getSiteSettings(): Promise<SiteSettings> {
  if (supabase) {
    const { data } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (data) {
      return {
        registration_enabled: data.registration_enabled !== false,
        announcement: typeof data.announcement === 'string' ? data.announcement : '',
        updated_at: data.updated_at || new Date().toISOString(),
      };
    }
    return { ...DEFAULT_SITE_SETTINGS };
  }
  return readLocalStore().siteSettings;
}

async function saveSiteSettings(next: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const updated: SiteSettings = {
    registration_enabled:
      typeof next.registration_enabled === 'boolean'
        ? next.registration_enabled
        : current.registration_enabled,
    announcement:
      typeof next.announcement === 'string'
        ? normalizeText(next.announcement, 240)
        : current.announcement,
    updated_at: new Date().toISOString(),
  };
  if (supabase) {
    await supabase.from('site_settings').upsert({ id: 1, ...updated });
  } else {
    const store = readLocalStore();
    store.siteSettings = updated;
    writeLocalStore(store);
  }
  return updated;
}

async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const clean = email.trim().toLowerCase();
  if (!clean) return null;
  if (supabase) {
    const { data, error } = await supabase.from('users').select('*').eq('email', clean).maybeSingle();
    if (error || !data) return null;
    return data as StoredUser;
  }
  return readLocalStore().users.find((u) => u.email.toLowerCase() === clean) || null;
}

async function createUserSession(userId: string): Promise<string> {
  const rawToken = createUserSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + USER_SESSION_TTL_MS).toISOString();
  const record: StoredUserSession = {
    token_hash: tokenHash,
    user_id: userId,
    expires_at: expiresAt,
    created_at: now,
  };
  if (supabase) {
    const { error } = await supabase.from('user_sessions').insert(record);
    if (error) throw new Error(error.message);
  } else {
    const store = readLocalStore();
    const nowMs = Date.now();
    store.userSessions = store.userSessions.filter((s) => Date.parse(s.expires_at) > nowMs);
    store.userSessions.push(record);
    writeLocalStore(store);
  }
  return rawToken;
}

async function revokeUserSessionByHeader(authHeader: string | undefined): Promise<void> {
  const rawToken = extractBearerToken(authHeader);
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);
  if (supabase) {
    await supabase.from('user_sessions').delete().eq('token_hash', tokenHash);
  } else {
    const store = readLocalStore();
    store.userSessions = store.userSessions.filter((s) => s.token_hash !== tokenHash);
    writeLocalStore(store);
  }
}

async function revokeAllSessionsForUser(userId: string): Promise<void> {
  if (supabase) {
    await supabase.from('user_sessions').delete().eq('user_id', userId);
  } else {
    const store = readLocalStore();
    store.userSessions = store.userSessions.filter((s) => s.user_id !== userId);
    writeLocalStore(store);
  }
}

async function resolveUserFromAuthHeader(authHeader: string | undefined): Promise<StoredUser | null> {
  const rawToken = extractBearerToken(authHeader);
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);

  if (supabase) {
    const { data: session } = await supabase
      .from('user_sessions')
      .select('user_id, expires_at')
      .eq('token_hash', tokenHash)
      .maybeSingle();
    if (!session || Date.parse(session.expires_at) <= Date.now()) {
      if (session) await supabase.from('user_sessions').delete().eq('token_hash', tokenHash);
      return null;
    }
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user_id)
      .maybeSingle();
    if (!user || user.blocked_at) return null;
    return user as StoredUser;
  }

  const store = readLocalStore();
  const session = store.userSessions.find((s) => safeTokenEquals(s.token_hash, tokenHash));
  if (!session || Date.parse(session.expires_at) <= Date.now()) {
    return null;
  }
  const user = store.users.find((u) => u.id === session.user_id);
  if (!user || user.blocked_at) return null;
  return user;
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
}

async function requireUser(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const user = await resolveUserFromAuthHeader(req.headers.authorization);
    if (!user) {
      res.status(401).json({ error: 'Iltimos, hisobingizga kiring.' });
      return;
    }
    req.authUser = user;
    next();
  } catch {
    res.status(401).json({ error: 'Sessiya tekshirib bo‘lmadi.' });
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!validateAdminSession(req.headers.authorization)) {
    res.status(401).json({ error: 'Admin ruxsati talab qilinadi.' });
    return;
  }
  next();
}

const createLetterLimiter = createRateLimiter({
  name: 'create_letter',
  windowMs: 10 * 60 * 1000,
  max: 20,
  message: 'Juda ko‘p xat yaratildi. Bir necha daqiqadan so‘ng qayta urinib ko‘ring.',
});

const responseLimiter = createRateLimiter({
  name: 'submit_response',
  windowMs: 10 * 60 * 1000,
  max: 40,
  message: 'Juda ko‘p urinish. Biroz kuting.',
});

const reportLimiter = createRateLimiter({
  name: 'submit_report',
  windowMs: 10 * 60 * 1000,
  max: 12,
  message: 'Juda ko‘p shikoyat yuborildi. Biroz kuting.',
});

const adminLoginLimiter = createRateLimiter({
  name: 'admin_login',
  windowMs: 10 * 60 * 1000,
  max: 12,
  message: 'Juda ko‘p kirish urinishi. 10 daqiqadan so‘ng urinib ko‘ring.',
});

const authLimiter = createRateLimiter({
  name: 'user_auth',
  windowMs: 10 * 60 * 1000,
  max: 25,
  message: 'Juda ko‘p kirish urinishi. Bir necha daqiqadan so‘ng urinib ko‘ring.',
});

function isNoIndexPath(reqPath: string): boolean {
  return (
    reqPath.startsWith('/x/') ||
    reqPath.startsWith('/manage/') ||
    reqPath.startsWith('/ready/') ||
    reqPath === '/admin' ||
    reqPath.startsWith('/admin/') ||
    reqPath === '/profile' ||
    reqPath.startsWith('/profile/') ||
    reqPath === '/auth' ||
    reqPath.startsWith('/auth/')
  );
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10mb' }));

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (isNoIndexPath(req.path)) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, storage: USE_SUPABASE ? 'supabase' : 'local' });
  });

  app.get('/api/site-config', async (_req: Request, res: Response) => {
    try {
      const settings = await getSiteSettings();
      res.json({
        registrationEnabled: settings.registration_enabled,
        announcement: settings.announcement,
      });
    } catch {
      res.json({ registrationEnabled: true, announcement: '' });
    }
  });

  // User Email + Password Authentication & Profile History
  app.post('/api/auth/register', authLimiter, async (req: Request, res: Response) => {
    try {
      const settings = await getSiteSettings();
      if (!settings.registration_enabled) {
        res.status(403).json({ error: 'Yangi ro‘yxatdan o‘tish vaqtincha yopilgan.' });
        return;
      }

      const name = normalizeText(req.body?.name, 80);
      const email = normalizeText(req.body?.email, 160).toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (name.length < 2) {
        res.status(400).json({ error: 'Ism kamida 2 ta harfdan iborat bo‘lishi kerak.' });
        return;
      }
      if (!EMAIL_RE.test(email)) {
        res.status(400).json({ error: 'To‘g‘ri email manzilini kiriting.' });
        return;
      }
      if (password.length < 6 || password.length > 128) {
        res.status(400).json({ error: 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak.' });
        return;
      }

      const existing = await findUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: 'Bu email bilan hisob allaqachon ochilgan.' });
        return;
      }

      const user: StoredUser = {
        id: crypto.randomUUID(),
        email,
        name,
        password_hash: hashPassword(password),
        blocked_at: null,
        created_at: new Date().toISOString(),
      };

      if (supabase) {
        const { error } = await supabase.from('users').insert(user);
        if (error) {
          if (error.code === '23505') {
            res.status(409).json({ error: 'Bu email bilan hisob allaqachon ochilgan.' });
            return;
          }
          throw new Error(error.message);
        }
      } else {
        const store = readLocalStore();
        store.users.push(user);
        writeLocalStore(store);
      }

      const token = await createUserSession(user.id);
      res.status(201).json({ token, user: sanitizeUser(user) });
    } catch {
      res.status(500).json({ error: 'Ro‘yxatdan o‘tishda xatolik yuz berdi.' });
    }
  });

  app.post('/api/auth/login', authLimiter, async (req: Request, res: Response) => {
    try {
      const email = normalizeText(req.body?.email, 160).toLowerCase();
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!email || !password) {
        res.status(400).json({ error: 'Email va parolni kiriting.' });
        return;
      }
      const user = await findUserByEmail(email);
      if (!user || !verifyPassword(password, user.password_hash)) {
        res.status(401).json({ error: 'Email yoki parol noto‘g‘ri.' });
        return;
      }
      if (user.blocked_at) {
        res.status(403).json({ error: 'Bu hisob admin tomonidan bloklangan.' });
        return;
      }
      const token = await createUserSession(user.id);
      res.json({ token, user: sanitizeUser(user) });
    } catch {
      res.status(500).json({ error: 'Kirishda xatolik yuz berdi.' });
    }
  });

  app.post('/api/auth/logout', async (req: Request, res: Response) => {
    try {
      await revokeUserSessionByHeader(req.headers.authorization);
    } catch {
      // Non-fatal
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireUser, (req: AuthedRequest, res: Response) => {
    res.json({ user: sanitizeUser(req.authUser!) });
  });

  app.patch('/api/auth/profile', requireUser, async (req: AuthedRequest, res: Response) => {
    try {
      const name = normalizeText(req.body?.name, 80);
      if (name.length < 2) {
        res.status(400).json({ error: 'Ism kamida 2 ta harfdan iborat bo‘lishi kerak.' });
        return;
      }
      const userId = req.authUser!.id;
      if (supabase) {
        const { error } = await supabase.from('users').update({ name }).eq('id', userId);
        if (error) throw new Error(error.message);
      } else {
        const store = readLocalStore();
        const target = store.users.find((u) => u.id === userId);
        if (target) {
          target.name = name;
          writeLocalStore(store);
        }
      }
      res.json({ user: sanitizeUser({ ...req.authUser!, name }) });
    } catch {
      res.status(500).json({ error: 'Profilni yangilab bo‘lmadi.' });
    }
  });

  app.post('/api/auth/password', requireUser, async (req: AuthedRequest, res: Response) => {
    try {
      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword =
        typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
      if (!verifyPassword(currentPassword, req.authUser!.password_hash)) {
        res.status(401).json({ error: 'Hozirgi parol noto‘g‘ri.' });
        return;
      }
      if (newPassword.length < 6 || newPassword.length > 128) {
        res.status(400).json({ error: 'Yangi parol kamida 6 ta belgidan iborat bo‘lishi kerak.' });
        return;
      }
      const nextHash = hashPassword(newPassword);
      if (supabase) {
        await supabase.from('users').update({ password_hash: nextHash }).eq('id', req.authUser!.id);
      } else {
        const store = readLocalStore();
        const target = store.users.find((u) => u.id === req.authUser!.id);
        if (target) {
          target.password_hash = nextHash;
          writeLocalStore(store);
        }
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Parolni yangilab bo‘lmadi.' });
    }
  });

  app.get('/api/profile/letters', requireUser, async (req: AuthedRequest, res: Response) => {
    try {
      const userId = req.authUser!.id;
      let letters: StoredLetter[] = [];
      let responseCounts = new Map<string, number>();

      if (supabase) {
        const { data } = await supabase
          .from('letters')
          .select('*')
          .eq('owner_user_id', userId)
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
          .limit(200);
        letters = (data || []) as StoredLetter[];
        if (letters.length > 0) {
          const ids = letters.map((l) => l.id);
          const { data: respRows } = await supabase
            .from('responses')
            .select('letter_id')
            .in('letter_id', ids);
          for (const row of respRows || []) {
            const lid = String(row.letter_id);
            responseCounts.set(lid, (responseCounts.get(lid) || 0) + 1);
          }
        }
      } else {
        const store = readLocalStore();
        letters = store.letters
          .filter((l) => l.owner_user_id === userId && !l.deleted_at)
          .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
        for (const r of store.responses) {
          responseCounts.set(r.letter_id, (responseCounts.get(r.letter_id) || 0) + 1);
        }
      }

      res.json({
        letters: letters.map((l) => ({
          id: l.id,
          slug: l.slug,
          manageToken: l.manage_token,
          tur: l.tur,
          format: l.format,
          shablon: l.shablon,
          kimdan: l.kimdan,
          kimga: l.kimga,
          rang: l.rang,
          opened_at: l.opened_at,
          blocked_at: l.blocked_at || null,
          created_at: l.created_at,
          responseCount: responseCounts.get(l.id) || 0,
        })),
      });
    } catch {
      res.status(500).json({ error: 'Tarixni yuklab bo‘lmadi.' });
    }
  });

  app.post('/api/profile/letters/claim', requireUser, async (req: AuthedRequest, res: Response) => {
    try {
      const manageToken = normalizeText(req.body?.manageToken, 128);
      const letter = await findLetterByManageToken(manageToken);
      if (!letter || letter.deleted_at) {
        res.status(404).json({ error: 'Xat topilmadi.' });
        return;
      }
      if (letter.owner_user_id && letter.owner_user_id !== req.authUser!.id) {
        res.status(409).json({ error: 'Bu xat boshqa hisobga biriktirilgan.' });
        return;
      }
      if (supabase) {
        await supabase
          .from('letters')
          .update({ owner_user_id: req.authUser!.id })
          .eq('id', letter.id);
      } else {
        const store = readLocalStore();
        const target = store.letters.find((l) => l.id === letter.id);
        if (target) {
          target.owner_user_id = req.authUser!.id;
          writeLocalStore(store);
        }
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Xatni hisobga biriktirib bo‘lmadi.' });
    }
  });

  app.delete('/api/profile/letters/:id', requireUser, async (req: AuthedRequest, res: Response) => {
    try {
      const id = String(req.params.id || '');
      const userId = req.authUser!.id;
      const deletedAt = new Date().toISOString();

      if (supabase) {
        const { data: target } = await supabase
          .from('letters')
          .select('id, owner_user_id')
          .eq('id', id)
          .maybeSingle();
        if (!target || target.owner_user_id !== userId) {
          res.status(404).json({ error: 'Xat topilmadi.' });
          return;
        }
        await supabase.from('letters').update({ deleted_at: deletedAt }).eq('id', id);
      } else {
        const store = readLocalStore();
        const target = store.letters.find((l) => l.id === id && l.owner_user_id === userId);
        if (!target) {
          res.status(404).json({ error: 'Xat topilmadi.' });
          return;
        }
        target.deleted_at = deletedAt;
        writeLocalStore(store);
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Xatni o‘chirishda xatolik yuz berdi.' });
    }
  });

  app.get('/api/media/:fileName', (req: Request, res: Response) => {
    const fileName = String(req.params.fileName || '');
    if (!SAFE_MEDIA_FILE_RE.test(fileName)) {
      res.status(400).json({ error: 'Noto‘g‘ri fayl nomi.' });
      return;
    }
    const target = path.resolve(UPLOAD_DIR, fileName);
    if (!target.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(target)) {
      res.status(404).json({ error: 'Rasm topilmadi.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(target);
  });

  app.post('/api/uploads', createLetterLimiter, async (req: Request, res: Response) => {
    try {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const parsed = parseDataUrl(dataUrl);
      if (!parsed) {
        res.status(400).json({ error: 'Faqat JPG, PNG, WebP yoki GIF rasm (5 MB gacha) yuklanadi.' });
        return;
      }
      const url = await uploadImageBuffer(parsed.mime, parsed.buffer);
      res.status(201).json({ url });
    } catch {
      res.status(500).json({ error: 'Rasmni saqlashda xatolik yuz berdi.' });
    }
  });

  app.post('/api/uploads/audio', createLetterLimiter, async (req: Request, res: Response) => {
    try {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const parsed = parseAudioDataUrl(dataUrl);
      if (!parsed) {
        res.status(400).json({ error: 'Faqat MP3, WAV, M4A, OGG yoki WebM audio (5 MB gacha) yuklanadi.' });
        return;
      }
      const url = await uploadAudioBuffer(parsed.mime, parsed.buffer);
      res.status(201).json({ url });
    } catch {
      res.status(500).json({ error: 'Audio faylni saqlashda xatolik yuz berdi.' });
    }
  });

  app.post('/api/letters', createLetterLimiter, async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const turnstileOk = await verifyTurnstileToken(body.turnstileToken, getClientIp(req));
      if (!turnstileOk) {
        res.status(400).json({ error: 'Spam tekshiruvidan o‘tilmadi. Sahifani yangilab qayta urinib ko‘ring.' });
        return;
      }

      const tur = normalizeText(body.tur, 64);
      const formatRaw = normalizeText(body.format, 16) as LetterFormat;
      const shablon = normalizeText(body.shablon, 80);
      const kimdan = normalizeText(body.kimdan, 80);
      const kimga = normalizeText(body.kimga, 80);
      const matn = normalizeText(body.matn, 1000);
      const musiqa = normalizeText(body.musiqa || 'piano', 32) || 'piano';
      const rangRaw = normalizeText(body.rang || '#FF4D8D', 16);
      const rang = SAFE_COLOR_RE.test(rangRaw) ? rangRaw : '#FF4D8D';

      if (!tur || !shablon || !VALID_FORMATS.has(formatRaw)) {
        res.status(400).json({ error: 'Xat turi yoki shablon noto‘g‘ri.' });
        return;
      }
      if (!kimdan || !kimga || !matn) {
        res.status(400).json({ error: 'Iltimos, barcha majburiy maydonlarni to‘ldiring.' });
        return;
      }

      const rawImages = Array.isArray(body.rasmlar) ? body.rasmlar.slice(0, 5) : [];
      const rasmlar: string[] = [];
      for (const item of rawImages) {
        if (typeof item !== 'string') continue;
        if (item.startsWith('data:image/')) {
          const parsed = parseDataUrl(item);
          if (!parsed) {
            res.status(400).json({ error: 'Rasmlardan biri noto‘g‘ri yoki 5 MB dan katta.' });
            return;
          }
          rasmlar.push(await uploadImageBuffer(parsed.mime, parsed.buffer));
        } else if (isSafeImageUrl(item)) {
          rasmlar.push(item);
        }
      }

      let audioUrl: string | null = null;
      if (typeof body.audioUrl === 'string' && body.audioUrl.trim()) {
        const rawAudio = body.audioUrl.trim();
        if (rawAudio.startsWith('data:audio/')) {
          const parsedAudio = parseAudioDataUrl(rawAudio);
          if (!parsedAudio) {
            res.status(400).json({ error: 'Audio fayl noto‘g‘ri yoki 5 MB dan katta.' });
            return;
          }
          audioUrl = await uploadAudioBuffer(parsedAudio.mime, parsedAudio.buffer);
        } else if (isSafeImageUrl(rawAudio)) {
          audioUrl = rawAudio;
        }
      }

      const rawQuestions = Array.isArray(body.savollar) ? body.savollar : [];
      if (rawQuestions.length > 15) {
        res.status(400).json({ error: 'Ko‘pi bilan 15 ta savol qo‘shish mumkin.' });
        return;
      }

      const normalizedQuestions: Array<Omit<StoredQuestion, 'id' | 'letter_id'>> = [];
      for (let i = 0; i < rawQuestions.length; i++) {
        const q = rawQuestions[i] || {};
        const turi = normalizeText(q.turi, 16) as QuestionType;
        const savol = normalizeText(q.savol, 300);
        if (!VALID_Q_TYPES.has(turi) || !savol) {
          res.status(400).json({ error: `${i + 1}-savol matni to‘ldirilmagan.` });
          return;
        }
        let variantlar: string[] = [];
        let togri_javob: string | null = null;
        if (turi === 'variant') {
          const opts = Array.isArray(q.variantlar)
            ? q.variantlar.map((v: unknown) => normalizeText(v, 120)).filter(Boolean)
            : [];
          if (opts.length < 2 || opts.length > 4) {
            res.status(400).json({ error: `${i + 1}-savolda 2–4 ta variant bo‘lishi kerak.` });
            return;
          }
          variantlar = opts;
          const correct = normalizeText(q.togri_javob, 120);
          togri_javob = opts.includes(correct) ? correct : null;
        } else if (turi === 'ha_yoq') {
          variantlar = ['Ha', 'Yo‘q'];
          const correct = normalizeText(q.togri_javob, 20);
          togri_javob = correct === 'Yo‘q' ? 'Yo‘q' : correct === 'Ha' ? 'Ha' : null;
        }
        normalizedQuestions.push({ turi, savol, variantlar, togri_javob, tartib: i });
      }

      const authUser = await resolveUserFromAuthHeader(req.headers.authorization);
      const now = new Date().toISOString();
      const letterId = crypto.randomUUID();
      const slug = crypto.randomBytes(12).toString('base64url');
      const manageToken = crypto.randomBytes(24).toString('base64url');

      const letterRecord: StoredLetter = {
        id: letterId,
        slug,
        tur,
        format: formatRaw,
        shablon,
        kimdan,
        kimga,
        matn,
        rasmlar,
        musiqa,
        audio_url: audioUrl,
        rang,
        manage_token: manageToken,
        owner_user_id: authUser ? authUser.id : null,
        blocked_at: null,
        deleted_at: null,
        opened_at: null,
        created_at: now,
      };

      if (supabase) {
        const { error: letterErr } = await supabase.from('letters').insert(letterRecord);
        if (letterErr) throw new Error(letterErr.message);
        if (normalizedQuestions.length > 0) {
          const qRows = normalizedQuestions.map((q) => ({ id: crypto.randomUUID(), letter_id: letterId, ...q }));
          const { error: qErr } = await supabase.from('questions').insert(qRows);
          if (qErr) throw new Error(qErr.message);
        }
      } else {
        const store = readLocalStore();
        store.letters.push(letterRecord);
        for (const q of normalizedQuestions) {
          store.questions.push({ id: crypto.randomUUID(), letter_id: letterId, ...q });
        }
        writeLocalStore(store);
      }

      res.status(201).json({
        slug,
        manageToken,
        letterUrl: `/x/${slug}`,
        manageUrl: `/manage/${manageToken}`,
      });
    } catch {
      res.status(500).json({ error: 'Xatni saqlashda xatolik yuz berdi.' });
    }
  });

  app.get('/api/letters/:slug', async (req: Request, res: Response) => {
    try {
      const letter = await findLetterBySlug(String(req.params.slug || ''));
      if (!letter) {
        res.status(404).json({ code: 'NOT_FOUND', error: 'Xat topilmadi.' });
        return;
      }
      if (letter.deleted_at || letter.blocked_at) {
        res.status(410).json({ code: 'DELETED', error: 'Bu xat o‘chirilgan yoki bloklangan.' });
        return;
      }
      const questions = await fetchQuestions(letter.id);
      res.json({
        letter: {
          slug: letter.slug,
          tur: letter.tur,
          format: letter.format,
          shablon: letter.shablon,
          kimdan: letter.kimdan,
          kimga: letter.kimga,
          matn: letter.matn,
          rasmlar: letter.rasmlar,
          musiqa: letter.musiqa,
          audio_url: letter.audio_url || null,
          rang: letter.rang,
          created_at: letter.created_at,
          opened_at: letter.opened_at,
        },
        questions: questions.map(stripCorrectAnswer),
      });
    } catch {
      res.status(500).json({ error: 'Xatni yuklashda xatolik yuz berdi.' });
    }
  });

  app.post('/api/letters/:slug/open', async (req: Request, res: Response) => {
    try {
      const letter = await findLetterBySlug(String(req.params.slug || ''));
      if (!letter || letter.deleted_at || letter.blocked_at) {
        res.status(404).json({ error: 'Xat topilmadi.' });
        return;
      }
      if (!letter.opened_at) {
        const openedAt = new Date().toISOString();
        if (supabase) {
          await supabase.from('letters').update({ opened_at: openedAt }).eq('id', letter.id).is('opened_at', null);
        } else {
          const store = readLocalStore();
          const target = store.letters.find((l) => l.id === letter.id);
          if (target && !target.opened_at) {
            target.opened_at = openedAt;
            writeLocalStore(store);
          }
        }
        res.json({ opened_at: openedAt });
        return;
      }
      res.json({ opened_at: letter.opened_at });
    } catch {
      res.status(500).json({ error: 'Holatni yangilab bo‘lmadi.' });
    }
  });

  app.post('/api/letters/:slug/responses', responseLimiter, async (req: Request, res: Response) => {
    try {
      const letter = await findLetterBySlug(String(req.params.slug || ''));
      if (!letter) {
        res.status(404).json({ code: 'NOT_FOUND', error: 'Xat topilmadi.' });
        return;
      }
      if (letter.deleted_at || letter.blocked_at) {
        res.status(410).json({ code: 'DELETED', error: 'Bu xat o‘chirilgan.' });
        return;
      }

      const body = req.body || {};
      const ism = normalizeText(body.ism, 80);
      const matnliJavob = normalizeText(body.matnliJavob, 1000) || null;
      if (!ism) {
        res.status(400).json({ error: 'Iltimos, ismingizni yozing.' });
        return;
      }

      const questions = await fetchQuestions(letter.id);
      const submittedAnswers = Array.isArray(body.javoblar) ? body.javoblar : [];
      const answerMap = new Map<string, string>();
      for (const entry of submittedAnswers) {
        if (entry && typeof entry.questionId === 'string' && typeof entry.answer === 'string') {
          answerMap.set(entry.questionId, normalizeText(entry.answer, 500));
        }
      }

      let togriSoni = 0;
      let jamiTekshiriladigan = 0;
      const gradedAnswers = questions.map((q) => {
        const answer = answerMap.get(q.id) || '';
        const hasKey = Boolean(q.togri_javob) && (q.turi === 'variant' || q.turi === 'ha_yoq');
        let correct: boolean | null = null;
        if (hasKey) {
          jamiTekshiriladigan += 1;
          correct = answer.trim().toLowerCase() === String(q.togri_javob).trim().toLowerCase();
          if (correct) togriSoni += 1;
        }
        return { questionId: q.id, answer, correct };
      });

      const ball = jamiTekshiriladigan > 0 ? Math.round((togriSoni / jamiTekshiriladigan) * 100) : null;
      const responseRecord: StoredResponse = {
        id: crypto.randomUUID(),
        letter_id: letter.id,
        ism,
        javoblar: gradedAnswers,
        ball,
        togri_soni: togriSoni,
        jami_tekshiriladigan: jamiTekshiriladigan,
        matnli_javob: matnliJavob,
        created_at: new Date().toISOString(),
      };

      if (supabase) {
        const { error } = await supabase.from('responses').insert(responseRecord);
        if (error) throw new Error(error.message);
      } else {
        const store = readLocalStore();
        store.responses.push(responseRecord);
        writeLocalStore(store);
      }

      res.status(201).json({
        id: responseRecord.id,
        ball,
        togriSoni,
        jamiTekshiriladigan,
        natijalar: gradedAnswers,
      });
    } catch {
      res.status(500).json({ error: 'Javobni yuborishda xatolik yuz berdi.' });
    }
  });

  app.post('/api/letters/:slug/report', reportLimiter, async (req: Request, res: Response) => {
    try {
      const letter = await findLetterBySlug(String(req.params.slug || ''));
      if (!letter || letter.deleted_at) {
        res.status(404).json({ error: 'Xat topilmadi.' });
        return;
      }
      const reason = normalizeText(req.body?.reason, 120);
      const details = normalizeText(req.body?.details, 500) || null;
      if (!reason || reason.length < 2) {
        res.status(400).json({ error: 'Shikoyat sababini tanlang.' });
        return;
      }
      const report: StoredReport = {
        id: crypto.randomUUID(),
        letter_id: letter.id,
        reason,
        details,
        status: 'open',
        created_at: new Date().toISOString(),
      };
      if (supabase) {
        const { error } = await supabase.from('reports').insert(report);
        if (error) throw new Error(error.message);
      } else {
        const store = readLocalStore();
        store.reports.push(report);
        writeLocalStore(store);
      }
      res.status(201).json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Shikoyat yuborilmadi.' });
    }
  });

  app.get('/api/manage/:token', async (req: Request, res: Response) => {
    try {
      const letter = await findLetterByManageToken(String(req.params.token || ''));
      if (!letter) {
        res.status(404).json({ code: 'NOT_FOUND', error: 'Boshqaruv sahifasi topilmadi.' });
        return;
      }
      const [questions, responses] = await Promise.all([
        fetchQuestions(letter.id),
        fetchResponses(letter.id),
      ]);
      res.json({
        letter: {
          slug: letter.slug,
          tur: letter.tur,
          format: letter.format,
          shablon: letter.shablon,
          kimdan: letter.kimdan,
          kimga: letter.kimga,
          matn: letter.matn,
          audio_url: letter.audio_url || null,
          rang: letter.rang,
          created_at: letter.created_at,
          opened_at: letter.opened_at,
          deleted_at: letter.deleted_at,
        },
        questions: questions.map((q) => ({
          id: q.id,
          turi: q.turi,
          savol: q.savol,
          variantlar: q.variantlar,
          togri_javob: q.togri_javob,
          tartib: q.tartib,
        })),
        responses,
      });
    } catch {
      res.status(500).json({ error: 'Ma’lumotlarni yuklab bo‘lmadi.' });
    }
  });

  app.delete('/api/manage/:token', async (req: Request, res: Response) => {
    try {
      const letter = await findLetterByManageToken(String(req.params.token || ''));
      if (!letter) {
        res.status(404).json({ code: 'NOT_FOUND', error: 'Xat topilmadi.' });
        return;
      }
      const deletedAt = new Date().toISOString();
      if (supabase) {
        await supabase.from('letters').update({ deleted_at: deletedAt }).eq('id', letter.id);
      } else {
        const store = readLocalStore();
        const target = store.letters.find((l) => l.id === letter.id);
        if (target) {
          target.deleted_at = deletedAt;
          writeLocalStore(store);
        }
      }
      res.json({ deleted: true, deleted_at: deletedAt });
    } catch {
      res.status(500).json({ error: 'Xatni o‘chirishda xatolik yuz berdi.' });
    }
  });

  // Admin auth & moderation routes
  app.get('/api/admin/status', async (_req: Request, res: Response) => {
    const storedHash = await getStoredAdminHash();
    res.json({
      envConfigured: Boolean(ENV_ADMIN_PASSWORD),
      needsSetup: !ENV_ADMIN_PASSWORD && !storedHash,
    });
  });

  app.post('/api/admin/setup', adminLoginLimiter, async (req: Request, res: Response) => {
    if (ENV_ADMIN_PASSWORD) {
      res.status(409).json({ error: 'Admin paroli server sozlamalarida belgilangan.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Parol kamida 8 ta belgidan iborat bo‘lishi kerak.' });
      return;
    }
    const saved = await setStoredAdminHash(hashPassword(password));
    if (!saved) {
      res.status(409).json({ error: 'Admin paroli allaqachon o‘rnatilgan.' });
      return;
    }
    res.status(201).json({ token: createAdminSession() });
  });

  app.post('/api/admin/login', adminLoginLimiter, async (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Parolni kiriting.' });
      return;
    }
    if (ENV_ADMIN_PASSWORD) {
      if (!verifyEnvAdminPassword(password, ENV_ADMIN_PASSWORD)) {
        res.status(401).json({ error: 'Parol noto‘g‘ri.' });
        return;
      }
      res.json({ token: createAdminSession() });
      return;
    }
    const storedHash = await getStoredAdminHash();
    if (!storedHash || !verifyPassword(password, storedHash)) {
      res.status(401).json({ error: 'Parol noto‘g‘ri.' });
      return;
    }
    res.json({ token: createAdminSession() });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    revokeAdminSession(req.headers.authorization);
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', requireAdmin, async (_req: Request, res: Response) => {
    try {
      let letters: StoredLetter[] = [];
      let reports: StoredReport[] = [];
      let users: StoredUser[] = [];
      let responseCounts = new Map<string, number>();
      let totalResponses = 0;

      if (supabase) {
        const [lRes, rRes, uRes, respRes] = await Promise.all([
          supabase.from('letters').select('*').order('created_at', { ascending: false }).limit(300),
          supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(150),
          supabase.from('users').select('id, email, name, blocked_at, created_at').order('created_at', { ascending: false }).limit(300),
          supabase.from('responses').select('letter_id'),
        ]);
        letters = (lRes.data || []) as StoredLetter[];
        reports = (rRes.data || []) as StoredReport[];
        users = (uRes.data || []) as StoredUser[];
        const respRows = respRes.data || [];
        totalResponses = respRows.length;
        for (const row of respRows) {
          const lid = String(row.letter_id);
          responseCounts.set(lid, (responseCounts.get(lid) || 0) + 1);
        }
      } else {
        const store = readLocalStore();
        letters = [...store.letters].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
        reports = [...store.reports].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
        users = [...store.users].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
        totalResponses = store.responses.length;
        for (const r of store.responses) {
          responseCounts.set(r.letter_id, (responseCounts.get(r.letter_id) || 0) + 1);
        }
      }

      const settings = await getSiteSettings();
      const reportedIds = new Set(reports.map((r) => r.letter_id));
      const letterMap = new Map(letters.map((l) => [l.id, l]));
      const userMap = new Map(users.map((u) => [u.id, u]));
      const ownerLetterCounts = new Map<string, number>();
      const typeCounts = new Map<string, number>();

      for (const l of letters) {
        typeCounts.set(l.tur, (typeCounts.get(l.tur) || 0) + 1);
        if (l.owner_user_id) {
          ownerLetterCounts.set(l.owner_user_id, (ownerLetterCounts.get(l.owner_user_id) || 0) + 1);
        }
      }

      const popularTypes = Array.from(typeCounts.entries())
        .map(([tur, count]) => ({ tur, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);

      // Privacy rule: admin sees letter body text ONLY for letters that have been reported!
      res.json({
        stats: {
          totalLetters: letters.length,
          openedLetters: letters.filter((l) => Boolean(l.opened_at)).length,
          blockedLetters: letters.filter((l) => Boolean(l.blocked_at)).length,
          deletedLetters: letters.filter((l) => Boolean(l.deleted_at)).length,
          totalUsers: users.length,
          blockedUsers: users.filter((u) => Boolean(u.blocked_at)).length,
          totalResponses,
          totalReports: reports.length,
          openReports: reports.filter((r) => r.status === 'open').length,
          popularTypes,
        },
        settings: {
          registrationEnabled: settings.registration_enabled,
          announcement: settings.announcement,
          updatedAt: settings.updated_at,
        },
        reports: reports.map((r) => {
          const target = letterMap.get(r.letter_id);
          return {
            ...r,
            letter: target
              ? {
                  id: target.id,
                  slug: target.slug,
                  tur: target.tur,
                  kimdan: target.kimdan,
                  kimga: target.kimga,
                  matn: target.matn,
                  blocked_at: target.blocked_at || null,
                  deleted_at: target.deleted_at,
                }
              : null,
          };
        }),
        letters: letters.slice(0, 200).map((l) => ({
          id: l.id,
          slug: l.slug,
          tur: l.tur,
          format: l.format,
          kimdan: l.kimdan,
          kimga: l.kimga,
          ownerEmail: l.owner_user_id ? userMap.get(l.owner_user_id)?.email || null : null,
          responseCount: responseCounts.get(l.id) || 0,
          created_at: l.created_at,
          opened_at: l.opened_at,
          blocked_at: l.blocked_at || null,
          deleted_at: l.deleted_at,
          hasReport: reportedIds.has(l.id),
        })),
        users: users.map((u) => ({
          ...sanitizeUser(u),
          letterCount: ownerLetterCounts.get(u.id) || 0,
        })),
      });
    } catch {
      res.status(500).json({ error: 'Admin ma’lumotlarini yuklab bo‘lmadi.' });
    }
  });

  app.post('/api/admin/letters/:id/block', requireAdmin, async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const block = Boolean(req.body?.block);
    const blockedAt = block ? new Date().toISOString() : null;
    if (supabase) {
      await supabase.from('letters').update({ blocked_at: blockedAt }).eq('id', id);
    } else {
      const store = readLocalStore();
      const target = store.letters.find((l) => l.id === id);
      if (target) {
        target.blocked_at = blockedAt;
        writeLocalStore(store);
      }
    }
    res.json({ ok: true, blocked_at: blockedAt });
  });

  app.post('/api/admin/letters/:id/restore', requireAdmin, async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (supabase) {
      await supabase.from('letters').update({ deleted_at: null, blocked_at: null }).eq('id', id);
    } else {
      const store = readLocalStore();
      const target = store.letters.find((l) => l.id === id);
      if (target) {
        target.deleted_at = null;
        target.blocked_at = null;
        writeLocalStore(store);
      }
    }
    res.json({ ok: true });
  });

  app.delete('/api/admin/letters/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const hard = req.query.hard === 'true';
    const deletedAt = new Date().toISOString();
    if (supabase) {
      if (hard) {
        await supabase.from('letters').delete().eq('id', id);
      } else {
        await supabase.from('letters').update({ deleted_at: deletedAt }).eq('id', id);
      }
    } else {
      const store = readLocalStore();
      if (hard) {
        store.letters = store.letters.filter((l) => l.id !== id);
        store.questions = store.questions.filter((q) => q.letter_id !== id);
        store.responses = store.responses.filter((r) => r.letter_id !== id);
        store.reports = store.reports.filter((rp) => rp.letter_id !== id);
        writeLocalStore(store);
      } else {
        const target = store.letters.find((l) => l.id === id);
        if (target) {
          target.deleted_at = deletedAt;
          writeLocalStore(store);
        }
      }
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/users/:id/block', requireAdmin, async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const block = Boolean(req.body?.block);
    const blockedAt = block ? new Date().toISOString() : null;
    if (supabase) {
      await supabase.from('users').update({ blocked_at: blockedAt }).eq('id', id);
    } else {
      const store = readLocalStore();
      const target = store.users.find((u) => u.id === id);
      if (target) {
        target.blocked_at = blockedAt;
        writeLocalStore(store);
      }
    }
    if (block) {
      await revokeAllSessionsForUser(id);
    }
    res.json({ ok: true, blocked_at: blockedAt });
  });

  app.delete('/api/admin/users/:id', requireAdmin, async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    await revokeAllSessionsForUser(id);
    if (supabase) {
      await supabase.from('users').delete().eq('id', id);
    } else {
      const store = readLocalStore();
      store.users = store.users.filter((u) => u.id !== id);
      for (const l of store.letters) {
        if (l.owner_user_id === id) l.owner_user_id = null;
      }
      writeLocalStore(store);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/reports/:id/resolve', requireAdmin, async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (supabase) {
      await supabase.from('reports').update({ status: 'resolved' }).eq('id', id);
    } else {
      const store = readLocalStore();
      const target = store.reports.find((r) => r.id === id);
      if (target) {
        target.status = 'resolved';
        writeLocalStore(store);
      }
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/reports/:id/reopen', requireAdmin, async (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    if (supabase) {
      await supabase.from('reports').update({ status: 'open' }).eq('id', id);
    } else {
      const store = readLocalStore();
      const target = store.reports.find((r) => r.id === id);
      if (target) {
        target.status = 'open';
        writeLocalStore(store);
      }
    }
    res.json({ ok: true });
  });

  app.patch('/api/admin/settings', requireAdmin, async (req: Request, res: Response) => {
    try {
      const updated = await saveSiteSettings({
        registration_enabled:
          typeof req.body?.registrationEnabled === 'boolean'
            ? req.body.registrationEnabled
            : undefined,
        announcement:
          typeof req.body?.announcement === 'string'
            ? req.body.announcement
            : undefined,
      });
      res.json({
        registrationEnabled: updated.registration_enabled,
        announcement: updated.announcement,
        updatedAt: updated.updated_at,
      });
    } catch {
      res.status(500).json({ error: 'Sozlamalarni saqlab bo‘lmadi.' });
    }
  });

  app.post('/api/admin/password', requireAdmin, async (req: Request, res: Response) => {
    if (ENV_ADMIN_PASSWORD) {
      res.status(409).json({
        error: 'Admin kodi server muhit o‘zgaruvchisida (ADMIN_PASSWORD) belgilangan.',
      });
      return;
    }
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const storedHash = await getStoredAdminHash();
    if (!storedHash || !verifyPassword(currentPassword, storedHash)) {
      res.status(401).json({ error: 'Hozirgi admin kodi noto‘g‘ri.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'Yangi kod kamida 8 ta belgidan iborat bo‘lishi kerak.' });
      return;
    }
    const ok = await setStoredAdminHash(hashPassword(newPassword), true);
    if (!ok) {
      res.status(500).json({ error: 'Kodni yangilab bo‘lmadi.' });
      return;
    }
    res.json({ ok: true });
  });

  // Story 1080x1920 & Open Graph 1200x630 PNG routes (privacy-safe: no personal text or photos)
  app.get('/api/letters/:slug/story.png', async (req: Request, res: Response) => {
    try {
      const letter = await findLetterBySlug(String(req.params.slug || ''));
      if (!letter) { res.status(404).end(); return; }
      if (letter.deleted_at || letter.blocked_at) { res.status(410).end(); return; }
      const png = await renderStoryPng({ templateId: letter.shablon, accentColor: letter.rang });
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(png);
    } catch {
      res.status(500).json({ error: 'Rasm yaratib bo‘lmadi.' });
    }
  });

  app.get('/api/letters/:slug/og.png', async (req: Request, res: Response) => {
    try {
      const letter = await findLetterBySlug(String(req.params.slug || ''));
      if (!letter || letter.deleted_at || letter.blocked_at) { res.status(404).end(); return; }
      const png = await renderOgPng({ templateId: letter.shablon, accentColor: letter.rang });
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(png);
    } catch {
      res.status(500).json({ error: 'OG rasm yaratib bo‘lmadi.' });
    }
  });

  const injectPageMeta = async (html: string, req: Request): Promise<string> => {
    let out = html;
    if (isNoIndexPath(req.path)) {
      out = out.replace('</head>', '    <meta name="robots" content="noindex, nofollow" />\n  </head>');
    }
    const match = req.path.match(/^\/x\/([^/]+)$/);
    if (!match) return out;
    const slug = decodeURIComponent(match[1]);
    const letter = await findLetterBySlug(slug);
    if (!letter || letter.deleted_at || letter.blocked_at) return out;
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
    const host = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
    const ogImg = host
      ? `${proto}://${host}/api/letters/${encodeURIComponent(slug)}/og.png`
      : `/api/letters/${encodeURIComponent(slug)}/og.png`;
    const safeImg = ogImg.replace(/"/g, '&quot;');
    const tags = [
      `<meta property="og:image" content="${safeImg}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta name="twitter:image" content="${safeImg}" />`,
    ].join('\n    ');
    return out
      .replace(/<title>.*?<\/title>/, '<title>Sizga xat bor — Xat</title>')
      .replace(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="Sizga xat bor — Xat" />')
      .replace(/<meta property="og:description"[^>]*>/, '<meta property="og:description" content="Iliq so‘zlarni ko‘rish uchun havolani oching." />')
      .replace('</head>', `    ${tags}\n  </head>`);
  };

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.get(/^\/(x|manage|ready|admin|profile|auth)(\/|$)/, async (req: Request, res: Response, next) => {
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const raw = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, raw);
        res.status(200).setHeader('Content-Type', 'text/html').send(await injectPageMeta(transformed, req));
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', async (req: Request, res: Response) => {
      const raw = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
      res.status(200).setHeader('Content-Type', 'text/html').send(await injectPageMeta(raw, req));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Xat server running on http://localhost:${PORT} (storage: ${USE_SUPABASE ? 'supabase' : 'local-preview'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Xat server:', err);
  process.exit(1);
});
