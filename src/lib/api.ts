import type { LetterFormat } from '../data/categories';
import type { PublicQuestion, QuestionDraft, QuestionType } from '../data/quizPresets';

export interface CreateLetterPayload {
  tur: string;
  format: LetterFormat;
  shablon: string;
  kimdan: string;
  kimga: string;
  matn: string;
  rasmlar: string[];
  musiqa: string;
  audioUrl?: string;
  rang: string;
  savollar: QuestionDraft[];
  turnstileToken?: string;
}

export interface CreateLetterResponse {
  slug: string;
  manageToken: string;
  letterUrl: string;
  manageUrl: string;
}

export interface PublicLetter {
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
  created_at: string;
  opened_at: string | null;
}

export interface FetchLetterResult {
  status: 'ok' | 'not_found' | 'deleted' | 'error';
  letter?: PublicLetter;
  questions?: PublicQuestion[];
  error?: string;
}

export interface SubmitResponsePayload {
  ism: string;
  javoblar: Array<{ questionId: string; answer: string }>;
  matnliJavob?: string;
}

export interface SubmitResponseResult {
  id: string;
  ball: number | null;
  togriSoni: number;
  jamiTekshiriladigan: number;
  natijalar: Array<{ questionId: string; answer: string; correct: boolean | null }>;
}

export interface ManageResponseItem {
  id: string;
  ism: string;
  javoblar: Array<{ questionId: string; answer: string; correct?: boolean | null }>;
  ball: number | null;
  togri_soni: number;
  jami_tekshiriladigan: number;
  matnli_javob: string | null;
  created_at: string;
}

export interface ManageData {
  letter: Omit<PublicLetter, 'rasmlar' | 'musiqa'> & { deleted_at: string | null };
  questions: Array<{
    id: string;
    turi: QuestionType;
    savol: string;
    variantlar: string[];
    togri_javob: string | null;
    tartib: number;
  }>;
  responses: ManageResponseItem[];
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  blocked_at: string | null;
  created_at: string;
}

export interface ProfileLetterItem {
  id: string;
  slug: string;
  manageToken: string;
  tur: string;
  format: LetterFormat;
  shablon: string;
  kimdan: string;
  kimga: string;
  rang: string;
  opened_at: string | null;
  blocked_at: string | null;
  created_at: string;
  responseCount: number;
}

export interface SiteConfig {
  registrationEnabled: boolean;
  announcement: string;
}

export interface AdminUserItem {
  id: string;
  email: string;
  name: string;
  blocked_at: string | null;
  created_at: string;
  letterCount: number;
}

export interface AdminOverview {
  stats: {
    totalLetters: number;
    openedLetters: number;
    blockedLetters: number;
    deletedLetters: number;
    totalUsers: number;
    blockedUsers: number;
    totalResponses: number;
    totalReports: number;
    openReports: number;
    popularTypes: Array<{ tur: string; count: number }>;
  };
  settings: {
    registrationEnabled: boolean;
    announcement: string;
    updatedAt: string;
  };
  reports: Array<{
    id: string;
    letter_id: string;
    reason: string;
    details: string | null;
    status: 'open' | 'resolved';
    created_at: string;
    letter: {
      id: string;
      slug: string;
      tur: string;
      kimdan: string;
      kimga: string;
      matn: string;
      blocked_at: string | null;
      deleted_at: string | null;
    } | null;
  }>;
  letters: Array<{
    id: string;
    slug: string;
    tur: string;
    format: LetterFormat;
    kimdan: string;
    kimga: string;
    ownerEmail: string | null;
    responseCount: number;
    created_at: string;
    opened_at: string | null;
    blocked_at: string | null;
    deleted_at: string | null;
    hasReport: boolean;
  }>;
  users: AdminUserItem[];
}

export async function createLetterRequest(
  payload: CreateLetterPayload,
  authToken?: string | null
): Promise<CreateLetterResponse> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  const res = await fetch('/api/letters', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Xatni saqlab bo‘lmadi.');
  }
  return data as CreateLetterResponse;
}

export async function fetchPublicLetter(slug: string): Promise<FetchLetterResult> {
  try {
    const res = await fetch(`/api/letters/${encodeURIComponent(slug)}`);
    const data = await res.json().catch(() => ({}));
    if (res.status === 404) return { status: 'not_found' };
    if (res.status === 410) return { status: 'deleted' };
    if (!res.ok) return { status: 'error', error: data.error };
    return {
      status: 'ok',
      letter: data.letter as PublicLetter,
      questions: (data.questions || []) as PublicQuestion[],
    };
  } catch {
    return { status: 'error' };
  }
}

export async function markLetterOpened(slug: string): Promise<void> {
  try {
    await fetch(`/api/letters/${encodeURIComponent(slug)}/open`, { method: 'POST' });
  } catch {
    // Non-blocking analytics timestamp.
  }
}

export async function submitLetterResponse(
  slug: string,
  payload: SubmitResponsePayload
): Promise<SubmitResponseResult> {
  const res = await fetch(`/api/letters/${encodeURIComponent(slug)}/responses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Javobni yuborib bo‘lmadi.');
  }
  return data as SubmitResponseResult;
}

export async function submitLetterReport(
  slug: string,
  reason: string,
  details?: string
): Promise<void> {
  const res = await fetch(`/api/letters/${encodeURIComponent(slug)}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason, details }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Shikoyatni yuborib bo‘lmadi.');
  }
}

export async function fetchManageData(
  token: string
): Promise<{ status: 'ok' | 'not_found' | 'error'; data?: ManageData }> {
  try {
    const res = await fetch(`/api/manage/${encodeURIComponent(token)}`);
    if (res.status === 404) return { status: 'not_found' };
    if (!res.ok) return { status: 'error' };
    const data = (await res.json()) as ManageData;
    return { status: 'ok', data };
  } catch {
    return { status: 'error' };
  }
}

export async function deleteLetterByToken(token: string): Promise<boolean> {
  const res = await fetch(`/api/manage/${encodeURIComponent(token)}`, {
    method: 'DELETE',
  });
  return res.ok;
}

export async function fetchAdminStatus(): Promise<{
  needsSetup: boolean;
  envConfigured: boolean;
}> {
  const res = await fetch('/api/admin/status');
  return (await res.json()) as { needsSetup: boolean; envConfigured: boolean };
}

export async function setupAdminPassword(password: string): Promise<string> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'Parolni o‘rnatib bo‘lmadi.');
  }
  return data.token as string;
}

export async function loginAdmin(password: string): Promise<string> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'Parol noto‘g‘ri.');
  }
  return data.token as string;
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchAdminOverview(token: string): Promise<AdminOverview> {
  const res = await fetch('/api/admin/overview', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Admin ma’lumotlarini yuklab bo‘lmadi.');
  }
  return (await res.json()) as AdminOverview;
}

export async function adminToggleBlockLetter(
  token: string,
  letterId: string,
  block: boolean
): Promise<void> {
  await fetch(`/api/admin/letters/${encodeURIComponent(letterId)}/block`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ block }),
  });
}

export async function adminDeleteLetter(
  token: string,
  letterId: string,
  hard = false
): Promise<void> {
  await fetch(
    `/api/admin/letters/${encodeURIComponent(letterId)}${hard ? '?hard=true' : ''}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
}

export async function adminRestoreLetter(
  token: string,
  letterId: string
): Promise<void> {
  await fetch(`/api/admin/letters/${encodeURIComponent(letterId)}/restore`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function adminResolveReport(
  token: string,
  reportId: string
): Promise<void> {
  await fetch(`/api/admin/reports/${encodeURIComponent(reportId)}/resolve`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function adminReopenReport(
  token: string,
  reportId: string
): Promise<void> {
  await fetch(`/api/admin/reports/${encodeURIComponent(reportId)}/reopen`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function adminToggleBlockUser(
  token: string,
  userId: string,
  block: boolean
): Promise<void> {
  await fetch(`/api/admin/users/${encodeURIComponent(userId)}/block`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ block }),
  });
}

export async function adminDeleteUser(
  token: string,
  userId: string
): Promise<void> {
  await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function adminUpdateSettings(
  token: string,
  payload: { registrationEnabled?: boolean; announcement?: string }
): Promise<{ registrationEnabled: boolean; announcement: string; updatedAt: string }> {
  const res = await fetch('/api/admin/settings', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Sozlamalarni saqlab bo‘lmadi.');
  return data;
}

export async function adminChangePassword(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const res = await fetch('/api/admin/password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Kodni yangilab bo‘lmadi.');
}

// Public site config
export async function fetchSiteConfig(): Promise<SiteConfig> {
  try {
    const res = await fetch('/api/site-config');
    if (!res.ok) return { registrationEnabled: true, announcement: '' };
    const data = await res.json();
    return {
      registrationEnabled: data.registrationEnabled !== false,
      announcement: typeof data.announcement === 'string' ? data.announcement : '',
    };
  } catch {
    return { registrationEnabled: true, announcement: '' };
  }
}

// User Email + Password Auth & Profile History
export async function registerUserRequest(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'Ro‘yxatdan o‘tib bo‘lmadi.');
  }
  return { token: data.token as string, user: data.user as AuthUser };
}

export async function loginUserRequest(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'Email yoki parol noto‘g‘ri.');
  }
  return { token: data.token as string, user: data.user as AuthUser };
}

export async function logoutUserRequest(token: string): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function updateUserProfileRequest(
  token: string,
  name: string
): Promise<AuthUser> {
  const res = await fetch('/api/auth/profile', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.user) {
    throw new Error(data.error || 'Profilni yangilab bo‘lmadi.');
  }
  return data.user as AuthUser;
}

export async function changeUserPasswordRequest(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const res = await fetch('/api/auth/password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Parolni yangilab bo‘lmadi.');
  }
}

export async function fetchProfileLetters(token: string): Promise<ProfileLetterItem[]> {
  const res = await fetch('/api/profile/letters', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Tarixni yuklab bo‘lmadi.');
  }
  return (data.letters || []) as ProfileLetterItem[];
}

export async function claimLetterToProfile(
  token: string,
  manageToken: string
): Promise<void> {
  const res = await fetch('/api/profile/letters/claim', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ manageToken }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Xatni hisobga biriktirib bo‘lmadi.');
  }
}

export async function deleteProfileLetter(
  token: string,
  letterId: string
): Promise<void> {
  const res = await fetch(`/api/profile/letters/${encodeURIComponent(letterId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Xatni o‘chirishda xatolik yuz berdi.');
  }
}
