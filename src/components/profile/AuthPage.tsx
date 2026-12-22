import { useEffect, useState } from 'react';
import { Loader2, Lock, Mail, UserPlus, LogIn, User } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { fetchSiteConfig } from '../../lib/api';
import { Button } from '../ui/Button';

interface AuthPageProps {
  onSuccess: () => void;
  onGoHome: () => void;
}

export function AuthPage({ onSuccess, onGoHome }: AuthPageProps) {
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registrationEnabled, setRegistrationEnabled] = useState(true);

  useEffect(() => {
    if (user) {
      onSuccess();
    }
  }, [user, onSuccess]);

  useEffect(() => {
    void fetchSiteConfig().then((cfg) => {
      setRegistrationEnabled(cfg.registrationEnabled);
      if (!cfg.registrationEnabled) setMode('login');
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Ism kamida 2 ta harfdan iborat bo‘lishi kerak.');
        return;
      }
      if (password.length < 6) {
        setError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Parollar bir xil emas.');
        return;
      }
    }

    setBusy(true);
    try {
      if (mode === 'register') {
        await register(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Amalni bajarishda xatolik yuz berdi.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="relative z-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-md rounded-3xl border border-[#FFF5F8]/14 bg-[#25122C]/92 p-6 shadow-[0_24px_60px_-24px_rgba(255,77,141,0.35)] sm:p-8">
        <div className="text-center">
          <p className="text-xs font-bold tracking-wide text-[#FFC857]">
            Shaxsiy kabinet
          </p>
          <h1 className="font-display mt-1 text-3xl text-[#FFF5F8] sm:text-4xl">
            {mode === 'login' ? 'Hisobga kirish' : 'Ro‘yxatdan o‘tish'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#DCC7D4] sm:text-sm">
            Yaratgan barcha xatlaringiz tarixi profilingizda saqlanib qoladi.
          </p>
        </div>

        {/* Mode switch */}
        <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#FFF5F8]/10 bg-[#1A0B1F]/70 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition-colors ${
              mode === 'login'
                ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                : 'text-[#DCC7D4] hover:text-[#FFF5F8]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kirish</span>
          </button>

          <button
            type="button"
            disabled={!registrationEnabled}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition-colors ${
              !registrationEnabled
                ? 'cursor-not-allowed text-[#DCC7D4]/40'
                : mode === 'register'
                  ? 'cursor-pointer bg-[#FF4D8D] text-[#1A0B1F]'
                  : 'cursor-pointer text-[#DCC7D4] hover:text-[#FFF5F8]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hisob ochish</span>
          </button>
        </div>

        {!registrationEnabled && (
          <p className="mt-3 rounded-2xl border border-[#FFC857]/30 bg-[#FFC857]/10 px-3.5 py-2.5 text-xs font-semibold text-[#FFE59E]">
            Yangi ro‘yxatdan o‘tish vaqtincha yopilgan.
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-xs font-bold text-[#FFF5F8]"
              >
                Ismingiz
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DCC7D4]/70"
                  aria-hidden="true"
                />
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masalan, Aziz"
                  autoComplete="name"
                  className="min-h-[48px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/80 pl-10 pr-4 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/45 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/30"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-bold text-[#FFF5F8]"
            >
              Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DCC7D4]/70"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                required
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                autoComplete="email"
                className="min-h-[48px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/80 pl-10 pr-4 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/45 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/30"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-bold text-[#FFF5F8]"
            >
              Parol
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DCC7D4]/70"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type="password"
                required
                minLength={mode === 'register' ? 6 : 1}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Kamida 6 belgi' : 'Parolingiz'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                className="min-h-[48px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/80 pl-10 pr-4 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/45 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/30"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-password-confirm"
                className="mb-1.5 block text-xs font-bold text-[#FFF5F8]"
              >
                Parolni tasdiqlang
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DCC7D4]/70"
                  aria-hidden="true"
                />
                <input
                  id="auth-password-confirm"
                  type="password"
                  required
                  minLength={6}
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Parolni qayta kiriting"
                  autoComplete="new-password"
                  className="min-h-[48px] w-full rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/80 pl-10 pr-4 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/45 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/30"
                />
              </div>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-[#FF8A8A]/40 bg-[#FF4D8D]/12 px-3.5 py-2.5 text-xs font-bold text-[#FFB4B4]"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-1">
            <Button type="submit" variant="primary" size="lg" disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>
                {busy
                  ? 'Yuklanmoqda...'
                  : mode === 'login'
                    ? 'Kirish'
                    : 'Hisob ochish'}
              </span>
            </Button>

            <Button type="button" variant="ghost" size="md" onClick={onGoHome}>
              Bosh sahifa
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
