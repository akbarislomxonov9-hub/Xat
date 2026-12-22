import { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  Flag,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import {
  adminChangePassword,
  adminDeleteLetter,
  adminDeleteUser,
  adminReopenReport,
  adminResolveReport,
  adminRestoreLetter,
  adminToggleBlockLetter,
  adminToggleBlockUser,
  adminUpdateSettings,
  fetchAdminOverview,
  fetchAdminStatus,
  loginAdmin,
  logoutAdmin,
  setupAdminPassword,
  type AdminOverview,
} from '../../lib/api';
import { Button } from '../ui/Button';

interface AdminPageProps {
  onGoHome: () => void;
  onOpenRoute?: (path: string) => void;
}

type AdminTab = 'overview' | 'letters' | 'users' | 'reports' | 'settings';
type LetterFilter = 'all' | 'active' | 'opened' | 'reported' | 'blocked' | 'deleted';

export function AdminPage({ onGoHome, onOpenRoute }: AdminPageProps) {
  // Held strictly in React memory (never persisted in localStorage/sessionStorage).
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [envConfigured, setEnvConfigured] = useState<boolean>(false);
  const [statusLoading, setStatusLoading] = useState<boolean>(true);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Filters & search
  const [letterQuery, setLetterQuery] = useState('');
  const [letterFilter, setLetterFilter] = useState<LetterFilter>('all');
  const [userQuery, setUserQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);

  // Settings tab state
  const [regEnabled, setRegEnabled] = useState(true);
  const [announcement, setAnnouncement] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [oldAdminPw, setOldAdminPw] = useState('');
  const [newAdminPw, setNewAdminPw] = useState('');
  const [pwChangeMsg, setPwChangeMsg] = useState<string | null>(null);
  const [pwChangeErr, setPwChangeErr] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminStatus()
      .then((res) => {
        if (!active) return;
        setNeedsSetup(res.needsSetup);
        setEnvConfigured(res.envConfigured);
      })
      .catch(() => {
        if (active) setAuthError('Server bilan bog‘lanib bo‘lmadi.');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadOverview = async (token: string) => {
    setDataLoading(true);
    try {
      const data = await fetchAdminOverview(token);
      setOverview(data);
      setRegEnabled(data.settings.registrationEnabled);
      setAnnouncement(data.settings.announcement || '');
    } catch {
      setAdminToken(null);
      setOverview(null);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      void loadOverview(adminToken);
    }
  }, [adminToken]);

  const flashNotice = (msg: string) => {
    setActionNotice(msg);
    window.setTimeout(() => setActionNotice(null), 2600);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (needsSetup && password !== confirmPassword) {
      setAuthError('Kodlar bir xil emas.');
      return;
    }
    setAuthBusy(true);
    try {
      const token = needsSetup
        ? await setupAdminPassword(password)
        : await loginAdmin(password);
      setPassword('');
      setConfirmPassword('');
      setNeedsSetup(false);
      setAdminToken(token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Kirishda xatolik.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      await logoutAdmin(adminToken);
    }
    setAdminToken(null);
    setOverview(null);
  };

  const filteredLetters = useMemo(() => {
    const list = overview?.letters || [];
    const q = letterQuery.trim().toLowerCase();
    return list.filter((l) => {
      if (letterFilter === 'active' && (l.deleted_at || l.blocked_at)) return false;
      if (letterFilter === 'opened' && !l.opened_at) return false;
      if (letterFilter === 'reported' && !l.hasReport) return false;
      if (letterFilter === 'blocked' && !l.blocked_at) return false;
      if (letterFilter === 'deleted' && !l.deleted_at) return false;
      if (!q) return true;
      return (
        l.tur.toLowerCase().includes(q) ||
        l.kimdan.toLowerCase().includes(q) ||
        l.kimga.toLowerCase().includes(q) ||
        l.slug.toLowerCase().includes(q) ||
        (l.ownerEmail || '').toLowerCase().includes(q)
      );
    });
  }, [overview?.letters, letterFilter, letterQuery]);

  const filteredUsers = useMemo(() => {
    const list = overview?.users || [];
    const q = userQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [overview?.users, userQuery]);

  const handleExportSummary = () => {
    if (!overview) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      stats: overview.stats,
      settings: overview.settings,
      userCount: overview.users.length,
      letterCount: overview.letters.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xat-statistika-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashNotice('Statistika fayli yuklab olindi.');
  };

  if (statusLoading) {
    return (
      <section className="flex min-h-[60svh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#FF4D8D]" />
      </section>
    );
  }

  if (!adminToken) {
    return (
      <section className="relative z-10 px-4 py-12 sm:px-6 sm:py-16">
        <form
          onSubmit={handleAuthSubmit}
          className="mx-auto max-w-md space-y-5 rounded-3xl border border-[#FFC857]/28 bg-[#25122C]/95 p-6 shadow-[0_24px_60px_-24px_rgba(255,200,87,0.3)] sm:p-8"
        >
          <div className="flex items-center gap-3">
            <Shield className="h-7 w-7 text-[#FFC857]" aria-hidden="true" />
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#FFC857] uppercase">
                Ctrl + Shift + A
              </p>
              <h1 className="font-display text-3xl text-[#FFF5F8]">
                {needsSetup ? 'Admin kodini o‘rnatish' : 'Admin kirish'}
              </h1>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#DCC7D4]">
            {needsSetup
              ? 'Birinchi marta admin kirish kodini o‘rnating (kamida 8 belgi). Kod serverda shifrlangan holda saqlanadi.'
              : envConfigured
                ? 'Server muhitida sozlangan maxfiy admin kodini kiriting.'
                : 'O‘rnatilgan maxfiy admin kodini kiriting.'}
          </p>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-bold text-[#FFF5F8]"
            >
              Maxfiy kod
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoFocus
              minLength={needsSetup ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin kodini kiriting"
              className="min-h-[48px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F] px-4 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/45 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/30"
            />
          </div>

          {needsSetup && (
            <div>
              <label
                htmlFor="admin-password-confirm"
                className="mb-1.5 block text-sm font-bold text-[#FFF5F8]"
              >
                Kodni tasdiqlang
              </label>
              <input
                id="admin-password-confirm"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Kodni qayta kiriting"
                className="min-h-[48px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F] px-4 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/45 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/30"
              />
            </div>
          )}

          {authError && (
            <p
              role="alert"
              className="rounded-2xl border border-[#FF8A8A]/40 bg-[#FF4D8D]/12 px-3.5 py-2.5 text-xs font-bold text-[#FFB4B4]"
            >
              {authError}
            </p>
          )}

          <div className="flex flex-col gap-2">
            <Button type="submit" variant="primary" size="lg" disabled={authBusy}>
              {authBusy
                ? 'Tekshirilmoqda...'
                : needsSetup
                  ? 'Saqlash va kirish'
                  : 'Panelga kirish'}
            </Button>
            <Button type="button" variant="ghost" size="md" onClick={onGoHome}>
              Bosh sahifa
            </Button>
          </div>
        </form>
      </section>
    );
  }

  const maxTypeCount = Math.max(
    1,
    ...(overview?.stats.popularTypes.map((p) => p.count) || [1])
  );

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof BarChart3; badge?: number }> = [
    { id: 'overview', label: 'Umumiy', icon: BarChart3 },
    { id: 'letters', label: 'Xatlar', icon: Mail, badge: overview?.stats.totalLetters },
    { id: 'users', label: 'Foydalanuvchilar', icon: Users, badge: overview?.stats.totalUsers },
    { id: 'reports', label: 'Shikoyatlar', icon: Flag, badge: overview?.stats.openReports },
    { id: 'settings', label: 'Sozlamalar', icon: Settings },
  ];

  return (
    <section className="relative z-10 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#FFC857]">
              To‘liq boshqaruv paneli · Ctrl + Shift + A
            </p>
            <h1 className="font-display text-3xl text-[#FFF5F8] sm:text-4xl">
              Xat Admin
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="ghost"
              size="md"
              onClick={() => void loadOverview(adminToken)}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Yangilash</span>
            </Button>
            <Button variant="secondary" size="md" onClick={() => void handleLogout()}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Chiqish</span>
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border px-4 text-xs font-extrabold transition-colors ${
                  active
                    ? 'border-[#FFC857] bg-[#FFC857]/18 text-[#FFF5F8]'
                    : 'border-[#FFF5F8]/12 bg-[#25122C] text-[#DCC7D4] hover:text-[#FFF5F8]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                      item.id === 'reports' && item.badge > 0
                        ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                        : 'bg-[#1A0B1F]/80 text-[#DCC7D4]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {actionNotice && (
          <p className="rounded-2xl border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-2.5 text-xs font-bold text-[#8FF5CB]">
            {actionNotice}
          </p>
        )}

        {dataLoading || !overview ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#FF4D8D]" />
          </div>
        ) : tab === 'overview' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-4">
                <p className="text-[11px] font-bold text-[#DCC7D4]">Jami xatlar</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#FFF5F8]">
                  {overview.stats.totalLetters}
                </p>
              </div>
              <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-4">
                <p className="text-[11px] font-bold text-[#DCC7D4]">Ochilgan</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#34D399]">
                  {overview.stats.openedLetters}
                </p>
              </div>
              <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-4">
                <p className="text-[11px] font-bold text-[#DCC7D4]">Foydalanuvchilar</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#FFC857]">
                  {overview.stats.totalUsers}
                </p>
              </div>
              <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-4">
                <p className="text-[11px] font-bold text-[#DCC7D4]">Javoblar</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#A78BFA]">
                  {overview.stats.totalResponses}
                </p>
              </div>
              <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-4">
                <p className="text-[11px] font-bold text-[#DCC7D4]">Ochiq shikoyat</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#FF4D8D]">
                  {overview.stats.openReports}
                </p>
              </div>
              <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-4">
                <p className="text-[11px] font-bold text-[#DCC7D4]">Bloklangan</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#FB923C]">
                  {overview.stats.blockedLetters}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#FFF5F8]">
                    Eng mashhur xat turlari
                  </h2>
                  <button
                    type="button"
                    onClick={handleExportSummary}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FFF5F8]/14 bg-[#1A0B1F] px-3 text-xs font-bold text-[#FFC857] hover:border-[#FFC857]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export JSON</span>
                  </button>
                </div>

                {overview.stats.popularTypes.length === 0 ? (
                  <p className="mt-4 text-sm text-[#DCC7D4]">Hozircha ma’lumot yo‘q.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {overview.stats.popularTypes.map((p) => (
                      <div key={p.tur} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-[#FFF5F8]">{p.tur}</span>
                          <span className="tabular-nums text-[#FFC857]">{p.count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#1A0B1F]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#FF4D8D] to-[#FFC857]"
                            style={{ width: `${Math.max(8, (p.count / maxTypeCount) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C] p-5 sm:p-6">
                <h2 className="text-base font-extrabold text-[#FFF5F8]">
                  Tezkor holat
                </h2>
                <div className="mt-4 space-y-3 text-xs text-[#DCC7D4]">
                  <div className="flex items-center justify-between rounded-2xl bg-[#1A0B1F]/70 px-4 py-3">
                    <span>Yangi ro‘yxatdan o‘tish</span>
                    <strong className={overview.settings.registrationEnabled ? 'text-[#34D399]' : 'text-[#FF8A8A]'}>
                      {overview.settings.registrationEnabled ? 'Yoqilgan' : 'Yopilgan'}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-[#1A0B1F]/70 px-4 py-3">
                    <span>Bloklangan foydalanuvchilar</span>
                    <strong className="tabular-nums text-[#FFF5F8]">
                      {overview.stats.blockedUsers}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-[#1A0B1F]/70 px-4 py-3">
                    <span>O‘chirilgan xatlar</span>
                    <strong className="tabular-nums text-[#FFF5F8]">
                      {overview.stats.deletedLetters}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-[#1A0B1F]/70 px-4 py-3">
                    <span>Maxfiylik qoidasi</span>
                    <strong className="text-[#34D399]">Matn faqat shikoyatda ochiq</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : tab === 'letters' ? (
          <div className="rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C] p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-extrabold text-[#FFF5F8]">
                Barcha xatlar ({filteredLetters.length})
              </h2>
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DCC7D4]/60" />
                <input
                  type="text"
                  value={letterQuery}
                  onChange={(e) => setLetterQuery(e.target.value)}
                  placeholder="Qidirish (ism, tur, email, slug)..."
                  className="min-h-[42px] w-full rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F] pl-9 pr-3 text-xs font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/45"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'Barchasi'],
                  ['active', 'Faol'],
                  ['opened', 'Ochilgan'],
                  ['reported', 'Shikoyatli'],
                  ['blocked', 'Bloklangan'],
                  ['deleted', 'O‘chirilgan'],
                ] as Array<[LetterFilter, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLetterFilter(id)}
                  className={`min-h-[36px] cursor-pointer rounded-xl px-3 text-xs font-bold transition-colors ${
                    letterFilter === id
                      ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                      : 'bg-[#1A0B1F]/70 text-[#DCC7D4] hover:text-[#FFF5F8]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="border-b border-[#FFF5F8]/10 text-[#DCC7D4]">
                  <tr>
                    <th className="py-2 pr-3">Xat</th>
                    <th className="py-2 pr-3">Tur / Format</th>
                    <th className="py-2 pr-3">Muallif email</th>
                    <th className="py-2 pr-3">Javob</th>
                    <th className="py-2 pr-3">Holat</th>
                    <th className="py-2 text-right">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FFF5F8]/8">
                  {filteredLetters.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-[#DCC7D4]">
                        Mos xat topilmadi.
                      </td>
                    </tr>
                  ) : (
                    filteredLetters.map((l) => (
                      <tr key={l.id}>
                        <td className="py-3 pr-3">
                          <p className="font-bold text-[#FFF5F8]">
                            {l.kimdan} → {l.kimga}
                          </p>
                          <p className="text-[11px] text-[#DCC7D4]/75">
                            {new Date(l.created_at).toLocaleString('uz-UZ')}
                          </p>
                        </td>
                        <td className="py-3 pr-3 text-[#DCC7D4]">
                          <span className="font-bold text-[#FFF5F8]">{l.tur}</span> · {l.format}
                        </td>
                        <td className="py-3 pr-3 text-[#DCC7D4]">
                          {l.ownerEmail || '—'}
                        </td>
                        <td className="py-3 pr-3 tabular-nums text-[#FFF5F8]">
                          {l.responseCount}
                        </td>
                        <td className="py-3 pr-3">
                          {l.deleted_at ? (
                            <span className="text-[#FF8A8A]">O‘chirilgan</span>
                          ) : l.blocked_at ? (
                            <span className="text-[#FFC857]">Bloklangan</span>
                          ) : l.hasReport ? (
                            <span className="text-[#FF4D8D]">Shikoyatli</span>
                          ) : l.opened_at ? (
                            <span className="text-[#34D399]">Ochilgan</span>
                          ) : (
                            <span className="text-[#DCC7D4]">Kutilmoqda</span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {onOpenRoute && !l.deleted_at && !l.blocked_at && (
                              <button
                                type="button"
                                onClick={() => onOpenRoute(`/x/${encodeURIComponent(l.slug)}`)}
                                aria-label="Ko‘rish"
                                className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-lg bg-[#1A0B1F] text-[#DCC7D4] hover:text-[#FFF5F8]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </button>
                            )}

                            {l.deleted_at ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminRestoreLetter(adminToken, l.id);
                                  flashNotice('Xat tiklandi.');
                                  void loadOverview(adminToken);
                                }}
                                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-[#34D399]/16 px-2.5 font-bold text-[#8FF5CB]"
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>Tiklash</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminToggleBlockLetter(
                                    adminToken,
                                    l.id,
                                    !l.blocked_at
                                  );
                                  flashNotice(l.blocked_at ? 'Blokdan chiqarildi.' : 'Xat bloklandi.');
                                  void loadOverview(adminToken);
                                }}
                                className="min-h-[34px] cursor-pointer rounded-lg bg-[#FFC857]/12 px-2.5 font-bold text-[#FFC857] hover:bg-[#FFC857]/22"
                              >
                                {l.blocked_at ? 'Ochish' : 'Bloklash'}
                              </button>
                            )}

                            {confirmDeleteId === l.id ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminDeleteLetter(
                                    adminToken,
                                    l.id,
                                    Boolean(l.deleted_at)
                                  );
                                  setConfirmDeleteId(null);
                                  flashNotice(
                                    l.deleted_at ? 'Xat butunlay o‘chirildi.' : 'Xat o‘chirildi.'
                                  );
                                  void loadOverview(adminToken);
                                }}
                                className="min-h-[34px] cursor-pointer rounded-lg bg-[#FF4D8D] px-2.5 font-extrabold text-[#1A0B1F]"
                              >
                                {l.deleted_at ? 'Butunlay' : 'Tasdiqlash'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(l.id)}
                                aria-label="O‘chirish"
                                className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-lg bg-[#FF4D8D]/12 text-[#FF8A8A] hover:bg-[#FF4D8D]/25"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'users' ? (
          <div className="rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C] p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-extrabold text-[#FFF5F8]">
                Ro‘yxatdan o‘tgan foydalanuvchilar ({filteredUsers.length})
              </h2>
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DCC7D4]/60" />
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Ism yoki email qidirish..."
                  className="min-h-[42px] w-full rounded-2xl border border-[#FFF5F8]/14 bg-[#1A0B1F] pl-9 pr-3 text-xs font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/45"
                />
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-b border-[#FFF5F8]/10 text-[#DCC7D4]">
                  <tr>
                    <th className="py-2 pr-3">Foydalanuvchi</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2 pr-3">Xatlar soni</th>
                    <th className="py-2 pr-3">Holat</th>
                    <th className="py-2 text-right">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FFF5F8]/8">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#DCC7D4]">
                        Foydalanuvchi topilmadi.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 pr-3">
                          <p className="font-bold text-[#FFF5F8]">{u.name}</p>
                          <p className="text-[11px] text-[#DCC7D4]/75">
                            {new Date(u.created_at).toLocaleDateString('uz-UZ')}
                          </p>
                        </td>
                        <td className="py-3 pr-3 text-[#DCC7D4]">{u.email}</td>
                        <td className="py-3 pr-3 tabular-nums text-[#FFF5F8]">
                          {u.letterCount}
                        </td>
                        <td className="py-3 pr-3">
                          {u.blocked_at ? (
                            <span className="text-[#FF8A8A]">Bloklangan</span>
                          ) : (
                            <span className="text-[#34D399]">Faol</span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await adminToggleBlockUser(
                                  adminToken,
                                  u.id,
                                  !u.blocked_at
                                );
                                flashNotice(
                                  u.blocked_at
                                    ? 'Foydalanuvchi blokdan chiqarildi.'
                                    : 'Foydalanuvchi bloklandi.'
                                );
                                void loadOverview(adminToken);
                              }}
                              className="min-h-[34px] cursor-pointer rounded-lg bg-[#FFC857]/12 px-2.5 font-bold text-[#FFC857]"
                            >
                              {u.blocked_at ? 'Ochish' : 'Bloklash'}
                            </button>
                            {confirmDeleteUserId === u.id ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminDeleteUser(adminToken, u.id);
                                  setConfirmDeleteUserId(null);
                                  flashNotice('Foydalanuvchi o‘chirildi.');
                                  void loadOverview(adminToken);
                                }}
                                className="min-h-[34px] cursor-pointer rounded-lg bg-[#FF4D8D] px-2.5 font-extrabold text-[#1A0B1F]"
                              >
                                Tasdiqlash
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUserId(u.id)}
                                aria-label="Foydalanuvchini o‘chirish"
                                className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-lg bg-[#FF4D8D]/12 text-[#FF8A8A]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === 'reports' ? (
          <div className="rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C] p-5 sm:p-6">
            <h2 className="text-base font-extrabold text-[#FFF5F8]">
              Shikoyatlar (matn faqat shikoyat bo‘lganda ko‘rinadi)
            </h2>

            {overview.reports.length === 0 ? (
              <p className="mt-3 text-sm text-[#DCC7D4]">
                Hozircha shikoyatlar yo‘q.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {overview.reports.map((report) => (
                  <div
                    key={report.id}
                    className="rounded-2xl border border-[#FFF5F8]/12 bg-[#1A0B1F]/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-[#FF8A8A]">
                          {report.reason}
                        </p>
                        <p className="text-xs text-[#DCC7D4]">
                          {report.status === 'resolved' ? 'Hal qilingan' : 'Ochiq'} ·{' '}
                          {new Date(report.created_at).toLocaleString('uz-UZ')}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {report.status === 'open' ? (
                          <Button
                            variant="secondary"
                            size="md"
                            onClick={async () => {
                              await adminResolveReport(adminToken, report.id);
                              flashNotice('Shikoyat hal qilindi.');
                              void loadOverview(adminToken);
                            }}
                          >
                            <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                            <span>Hal qilindi</span>
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="md"
                            onClick={async () => {
                              await adminReopenReport(adminToken, report.id);
                              flashNotice('Shikoyat qayta ochildi.');
                              void loadOverview(adminToken);
                            }}
                          >
                            <span>Qayta ochish</span>
                          </Button>
                        )}
                        {report.letter && (
                          <>
                            <Button
                              variant="secondary"
                              size="md"
                              onClick={async () => {
                                await adminToggleBlockLetter(
                                  adminToken,
                                  report.letter!.id,
                                  !report.letter!.blocked_at
                                );
                                flashNotice(
                                  report.letter!.blocked_at
                                    ? 'Blokdan chiqarildi.'
                                    : 'Xat bloklandi.'
                                );
                                void loadOverview(adminToken);
                              }}
                            >
                              <Ban className="h-4 w-4 text-[#FFC857]" />
                              <span>
                                {report.letter.blocked_at ? 'Blokdan chiqarish' : 'Bloklash'}
                              </span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="md"
                              onClick={async () => {
                                await adminDeleteLetter(adminToken, report.letter!.id);
                                flashNotice('Xat o‘chirildi.');
                                void loadOverview(adminToken);
                              }}
                              className="text-[#FF8A8A]"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span>O‘chirish</span>
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {report.details && (
                      <p className="mt-2 text-xs text-[#DCC7D4]">
                        Izoh: {report.details}
                      </p>
                    )}

                    {report.letter && (
                      <div className="mt-3 rounded-xl border border-[#FFF5F8]/10 bg-[#25122C] p-3 text-xs text-[#FFF5F8]">
                        <p className="font-bold text-[#FFC857]">
                          {report.letter.kimdan} → {report.letter.kimga} ({report.letter.tur})
                        </p>
                        <p className="mt-1 whitespace-pre-wrap">{report.letter.matn}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingSettings(true);
                try {
                  await adminUpdateSettings(adminToken, {
                    registrationEnabled: regEnabled,
                    announcement: announcement.trim(),
                  });
                  flashNotice('Sayt sozlamalari saqlandi.');
                  void loadOverview(adminToken);
                } catch (err) {
                  flashNotice(
                    err instanceof Error ? err.message : 'Saqlashda xatolik.'
                  );
                } finally {
                  setSavingSettings(false);
                }
              }}
              className="space-y-4 rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C] p-5 sm:p-6"
            >
              <h2 className="text-base font-extrabold text-[#FFF5F8]">
                Sayt sozlamalari
              </h2>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#FFF5F8]/12 bg-[#1A0B1F]/70 p-4">
                <div>
                  <p className="text-sm font-bold text-[#FFF5F8]">
                    Ro‘yxatdan o‘tish
                  </p>
                  <p className="text-xs text-[#DCC7D4]">
                    Yangi foydalanuvchilar email bilan hisob ocha olsin
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={regEnabled}
                  onChange={(e) => setRegEnabled(e.target.checked)}
                  className="h-5 w-5 accent-[#FF4D8D]"
                />
              </label>

              <div>
                <label
                  htmlFor="admin-announcement"
                  className="mb-1.5 block text-xs font-bold text-[#DCC7D4]"
                >
                  Sayt bo‘ylab e’lon (bo‘sh qoldirsangiz chiqmaydi)
                </label>
                <textarea
                  id="admin-announcement"
                  rows={3}
                  maxLength={240}
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  placeholder="Masalan: Bayram muborak! Yangi shablonlar qo‘shildi."
                  className="w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F] p-3 text-xs font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/45"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={savingSettings}
              >
                {savingSettings ? 'Saqlanmoqda...' : 'Sozlamalarni saqlash'}
              </Button>
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPwChangeErr(null);
                setPwChangeMsg(null);
                try {
                  await adminChangePassword(adminToken, oldAdminPw, newAdminPw);
                  setOldAdminPw('');
                  setNewAdminPw('');
                  setPwChangeMsg('Admin kodi muvaffaqiyatli yangilandi.');
                } catch (err) {
                  setPwChangeErr(
                    err instanceof Error ? err.message : 'Kodni yangilab bo‘lmadi.'
                  );
                }
              }}
              className="space-y-4 rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C] p-5 sm:p-6"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#FFC857]" />
                <h2 className="text-base font-extrabold text-[#FFF5F8]">
                  Admin kodini o‘zgartirish
                </h2>
              </div>

              {envConfigured ? (
                <p className="rounded-2xl border border-[#FFC857]/30 bg-[#FFC857]/10 p-3 text-xs leading-relaxed text-[#FFE59E]">
                  Admin kodi server muhit o‘zgaruvchisida (ADMIN_PASSWORD) sozlangan. O‘zgartirish uchun hosting sozlamalaridagi ADMIN_PASSWORD qiymatini yangilang.
                </p>
              ) : (
                <>
                  <div>
                    <label
                      htmlFor="admin-old-code"
                      className="mb-1.5 block text-xs font-bold text-[#DCC7D4]"
                    >
                      Hozirgi kod
                    </label>
                    <input
                      id="admin-old-code"
                      type="password"
                      required
                      value={oldAdminPw}
                      onChange={(e) => setOldAdminPw(e.target.value)}
                      className="min-h-[46px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F] px-4 text-xs font-semibold text-[#FFF5F8]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-new-code"
                      className="mb-1.5 block text-xs font-bold text-[#DCC7D4]"
                    >
                      Yangi kod (kamida 8 belgi)
                    </label>
                    <input
                      id="admin-new-code"
                      type="password"
                      required
                      minLength={8}
                      value={newAdminPw}
                      onChange={(e) => setNewAdminPw(e.target.value)}
                      className="min-h-[46px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F] px-4 text-xs font-semibold text-[#FFF5F8]"
                    />
                  </div>
                  {pwChangeErr && (
                    <p role="alert" className="text-xs font-bold text-[#FF8A8A]">
                      {pwChangeErr}
                    </p>
                  )}
                  {pwChangeMsg && (
                    <p className="text-xs font-bold text-[#8FF5CB]">{pwChangeMsg}</p>
                  )}
                  <Button type="submit" variant="secondary" size="md">
                    Kodni yangilash
                  </Button>
                </>
              )}
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
