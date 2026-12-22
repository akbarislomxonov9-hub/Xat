import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  History,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MessageSquareHeart,
  PenLine,
  Plus,
  Share2,
  Trash2,
} from 'lucide-react';
import {
  changeUserPasswordRequest,
  claimLetterToProfile,
  deleteProfileLetter,
  fetchProfileLetters,
  type ProfileLetterItem,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { loadDraft } from '../../lib/draft';
import { copyToClipboard } from '../../lib/share';
import { Button } from '../ui/Button';

interface ProfilePageProps {
  onNavigate: (path: string) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { user, authToken, logout, updateName } = useAuth();
  const [letters, setLetters] = useState<ProfileLetterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [tab, setTab] = useState<'history' | 'settings'>('history');
  const [nameDraft, setNameDraft] = useState(user?.name || '');
  const [nameStatus, setNameStatus] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwStatus, setPwStatus] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  const [claimHint, setClaimHint] = useState<string | null>(null);
  const draft = loadDraft();
  const unlinkedToken = draft?.lastPublished?.manageToken || null;

  useEffect(() => {
    setNameDraft(user?.name || '');
  }, [user?.name]);

  const loadHistory = useCallback(async () => {
    if (!authToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await fetchProfileLetters(authToken);
      setLetters(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tarixni yuklab bo‘lmadi.');
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    if (user && authToken) {
      void loadHistory();
    } else {
      setLoading(false);
    }
  }, [user, authToken, loadHistory]);

  if (!user || !authToken) {
    return (
      <section className="relative z-10 px-4 py-16 text-center sm:px-6">
        <div className="mx-auto max-w-md rounded-3xl border border-[#FFF5F8]/14 bg-[#25122C]/92 p-8">
          <History className="mx-auto h-10 w-10 text-[#FFC857]" aria-hidden="true" />
          <h1 className="font-display mt-3 text-3xl text-[#FFF5F8]">
            Shaxsiy profil
          </h1>
          <p className="mt-2 text-sm text-[#DCC7D4]">
            Yaratgan xatlaringiz tarixi saqlanib qolishi uchun hisobingizga kiring yoki yangi hisob oching.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() => onNavigate('/auth')}
            >
              Kirish / Ro‘yxatdan o‘tish
            </Button>
            <Button variant="ghost" size="md" onClick={() => onNavigate('/')}>
              Bosh sahifa
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const openedCount = letters.filter((l) => Boolean(l.opened_at)).length;
  const totalResponses = letters.reduce((sum, l) => sum + l.responseCount, 0);
  const alreadyHasDraftLetter =
    unlinkedToken && letters.some((l) => l.manageToken === unlinkedToken);

  const handleCopyLink = async (item: ProfileLetterItem) => {
    const ok = await copyToClipboard(`${origin}/x/${item.slug}`);
    if (ok) {
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDeleteLetter = async (item: ProfileLetterItem) => {
    try {
      await deleteProfileLetter(authToken, item.id);
      setLetters((prev) => prev.filter((l) => l.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'O‘chirib bo‘lmadi.');
    }
  };

  const handleClaimDraftLetter = async () => {
    if (!unlinkedToken) return;
    setClaimHint(null);
    try {
      await claimLetterToProfile(authToken, unlinkedToken);
      setClaimHint('Oxirgi yaratilgan xat tarixingizga qo‘shildi!');
      void loadHistory();
    } catch (err) {
      setClaimHint(
        err instanceof Error ? err.message : 'Xatni biriktirib bo‘lmadi.'
      );
    }
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameStatus(null);
    setSavingName(true);
    try {
      await updateName(nameDraft.trim());
      setNameStatus('Ismingiz saqlandi.');
    } catch (err) {
      setNameStatus(err instanceof Error ? err.message : 'Xatolik yuz berdi.');
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwStatus(null);
    setSavingPw(true);
    try {
      await changeUserPasswordRequest(authToken, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPwStatus('Parolingiz muvaffaqiyatli yangilandi.');
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Parolni yangilab bo‘lmadi.');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <section className="relative z-10 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Profile Header Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#FFC857]/24 bg-[#25122C]/92 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF4D8D] to-[#FFC857] text-2xl font-extrabold text-[#1A0B1F]">
              {(user.name || 'X').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h1 className="font-display text-2xl text-[#FFF5F8] sm:text-3xl">
                {user.name}
              </h1>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#DCC7D4]">
                <Mail className="h-3.5 w-3.5 text-[#FFC857]" aria-hidden="true" />
                <span>{user.email}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="md"
              onClick={() => onNavigate('/create')}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Yangi xat</span>
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={async () => {
                await logout();
                onNavigate('/');
              }}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Chiqish</span>
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-4">
            <p className="text-xs font-bold text-[#DCC7D4]">Xatlarim</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#FFF5F8]">
              {letters.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-4">
            <p className="text-xs font-bold text-[#DCC7D4]">Ochilgan</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#34D399]">
              {openedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-4">
            <p className="text-xs font-bold text-[#DCC7D4]">Javoblar</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#FFC857]">
              {totalResponses}
            </p>
          </div>
        </div>

        {/* Claim recent unlinked letter if created before signing in */}
        {unlinkedToken && !alreadyHasDraftLetter && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FFC857]/30 bg-[#FFC857]/10 px-4 py-3">
            <p className="text-xs font-semibold text-[#FFE59E]">
              Oxirgi yaratilgan xatingizni tarixingizga saqlab qo‘yasizmi?
            </p>
            <Button
              variant="secondary"
              size="md"
              onClick={() => void handleClaimDraftLetter()}
            >
              Tarixga biriktirish
            </Button>
          </div>
        )}
        {claimHint && (
          <p className="rounded-2xl border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-2.5 text-xs font-bold text-[#8FF5CB]">
            {claimHint}
          </p>
        )}

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border px-4 text-xs font-extrabold transition-colors ${
              tab === 'history'
                ? 'border-[#FF4D8D] bg-[#FF4D8D]/18 text-[#FFF5F8]'
                : 'border-[#FFF5F8]/12 bg-[#25122C] text-[#DCC7D4] hover:text-[#FFF5F8]'
            }`}
          >
            <History className="h-4 w-4" aria-hidden="true" />
            <span>Xatlar tarixi</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border px-4 text-xs font-extrabold transition-colors ${
              tab === 'settings'
                ? 'border-[#FFC857] bg-[#FFC857]/16 text-[#FFF5F8]'
                : 'border-[#FFF5F8]/12 bg-[#25122C] text-[#DCC7D4] hover:text-[#FFF5F8]'
            }`}
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Profil sozlamalari</span>
          </button>
        </div>

        {tab === 'history' ? (
          <div className="rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C]/92 p-5 sm:p-6">
            <h2 className="text-base font-extrabold text-[#FFF5F8]">
              Saqlangan xatlarim
            </h2>

            {error && (
              <p className="mt-3 text-xs font-bold text-[#FF8A8A]">{error}</p>
            )}

            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-7 w-7 animate-spin text-[#FF4D8D]" />
              </div>
            ) : letters.length === 0 ? (
              <div className="py-10 text-center">
                <MessageSquareHeart
                  className="mx-auto h-10 w-10 text-[#FF4D8D]/70"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-bold text-[#FFF5F8]">
                  Hozircha saqlangan xatlar yo‘q
                </p>
                <p className="mt-1 text-xs text-[#DCC7D4]">
                  Yangi xat yaratganingizda u avtomatik shu yerda saqlanib qoladi.
                </p>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onNavigate('/create')}
                  className="mt-5"
                >
                  Birinchi xatni yaratish
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {letters.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#FFF5F8]/10 bg-[#1A0B1F]/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: item.rang || '#FF4D8D' }}
                          aria-hidden="true"
                        />
                        <h3 className="truncate text-sm font-extrabold text-[#FFF5F8]">
                          {item.kimga}
                        </h3>
                        <span className="rounded-full bg-[#25122C] px-2.5 py-0.5 text-[11px] font-bold text-[#DCC7D4]">
                          {item.tur}
                        </span>
                        {item.blocked_at ? (
                          <span className="rounded-full bg-[#FF4D8D]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#FF8A8A]">
                            Bloklangan
                          </span>
                        ) : item.opened_at ? (
                          <span className="rounded-full bg-[#34D399]/18 px-2.5 py-0.5 text-[11px] font-bold text-[#8FF5CB]">
                            Ochilgan
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#FFC857]/16 px-2.5 py-0.5 text-[11px] font-bold text-[#FFE59E]">
                            Kutilmoqda
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-[#DCC7D4]">
                        Kimdan: {item.kimdan} ·{' '}
                        {new Date(item.created_at).toLocaleString('uz-UZ')} ·{' '}
                        Javoblar: <strong className="text-[#FFF5F8]">{item.responseCount}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyLink(item)}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FFF5F8]/14 bg-[#25122C] px-3 text-xs font-bold text-[#FFF5F8] hover:border-[#FFC857]"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3.5 w-3.5 text-[#34D399]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-[#FFC857]" />
                        )}
                        <span>{copiedId === item.id ? 'Nusxalandi' : 'Link'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate(`/ready/${encodeURIComponent(item.manageToken)}`)}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FFF5F8]/14 bg-[#25122C] px-3 text-xs font-bold text-[#FFF5F8] hover:border-[#FF4D8D]"
                      >
                        <Share2 className="h-3.5 w-3.5 text-[#FF4D8D]" />
                        <span>Hikoya</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate(`/manage/${encodeURIComponent(item.manageToken)}`)}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FFF5F8]/14 bg-[#25122C] px-3 text-xs font-bold text-[#FFF5F8] hover:border-[#34D399]"
                      >
                        <PenLine className="h-3.5 w-3.5 text-[#34D399]" />
                        <span>Javoblar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate(`/x/${encodeURIComponent(item.slug)}`)}
                        aria-label="Xatni ochish"
                        className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl border border-[#FFF5F8]/14 bg-[#25122C] text-[#DCC7D4] hover:text-[#FFF5F8]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDeleteLetter(item)}
                        aria-label="Xatni o‘chirish"
                        className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl border border-[#FFF5F8]/14 bg-[#25122C] text-[#FF8A8A] hover:bg-[#FF4D8D]/18"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <form
              onSubmit={handleSaveName}
              className="space-y-4 rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C]/92 p-5 sm:p-6"
            >
              <h2 className="text-base font-extrabold text-[#FFF5F8]">
                Ismni o‘zgartirish
              </h2>
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-bold text-[#DCC7D4]"
                >
                  Ko‘rinadigan ism
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="min-h-[46px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/80 px-4 text-sm font-semibold text-[#FFF5F8]"
                />
              </div>
              {nameStatus && (
                <p className="text-xs font-bold text-[#8FF5CB]">{nameStatus}</p>
              )}
              <Button type="submit" variant="primary" size="md" disabled={savingName}>
                {savingName ? 'Saqlanmoqda...' : 'Saqlash'}
              </Button>
            </form>

            <form
              onSubmit={handleChangePassword}
              className="space-y-4 rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C]/92 p-5 sm:p-6"
            >
              <h2 className="text-base font-extrabold text-[#FFF5F8]">
                Parolni yangilash
              </h2>
              <div>
                <label
                  htmlFor="profile-old-pw"
                  className="mb-1.5 block text-xs font-bold text-[#DCC7D4]"
                >
                  Hozirgi parol
                </label>
                <input
                  id="profile-old-pw"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/80 px-4 text-sm font-semibold text-[#FFF5F8]"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-new-pw"
                  className="mb-1.5 block text-xs font-bold text-[#DCC7D4]"
                >
                  Yangi parol (kamida 6 belgi)
                </label>
                <input
                  id="profile-new-pw"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/80 px-4 text-sm font-semibold text-[#FFF5F8]"
                />
              </div>
              {pwError && (
                <p role="alert" className="text-xs font-bold text-[#FF8A8A]">
                  {pwError}
                </p>
              )}
              {pwStatus && (
                <p className="text-xs font-bold text-[#8FF5CB]">{pwStatus}</p>
              )}
              <Button type="submit" variant="secondary" size="md" disabled={savingPw}>
                {savingPw ? 'Yangilanmoqda...' : 'Parolni o‘zgartirish'}
              </Button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
