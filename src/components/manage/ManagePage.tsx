import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Trash2,
} from 'lucide-react';
import {
  deleteLetterByToken,
  fetchManageData,
  type ManageData,
} from '../../lib/api';
import { Button } from '../ui/Button';

interface ManagePageProps {
  token: string;
  onOpenLetter: (path: string) => void;
  onGoHome: () => void;
}

function formatDate(iso: string | null): string {
  if (!iso) return 'Hali ochilmagan';
  try {
    return new Date(iso).toLocaleString('uz-UZ', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export function ManagePage({
  token,
  onOpenLetter,
  onGoHome,
}: ManagePageProps) {
  const [status, setStatus] = useState<'loading' | 'ok' | 'not_found' | 'error'>(
    'loading'
  );
  const [data, setData] = useState<ManageData | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked.
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    const ok = await deleteLetterByToken(token);
    setIsDeleting(false);
    if (ok && data) {
      setData({
        ...data,
        letter: { ...data.letter, deleted_at: new Date().toISOString() },
      });
      setConfirmDelete(false);
    }
  };

  if (status === 'loading') {
    return (
      <section className="flex min-h-[60svh] flex-col items-center justify-center px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#FF4D8D]" />
        <p className="mt-3 text-sm font-bold text-[#DCC7D4]">
          Boshqaruv sahifasi yuklanmoqda...
        </p>
      </section>
    );
  }

  if (status === 'not_found') {
    return (
      <section className="relative z-10 px-4 py-16 text-center">
        <div className="mx-auto max-w-md rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
          <h1 className="font-display text-3xl text-[#FFF5F8]">
            Sahifa topilmadi
          </h1>
          <p className="mt-2 text-sm text-[#DCC7D4]">
            Boshqaruv havolasi noto‘g‘ri.
          </p>
          <Button variant="primary" size="md" onClick={onGoHome} className="mt-6">
            Bosh sahifa
          </Button>
        </div>
      </section>
    );
  }

  if (status === 'error' || !data) {
    return (
      <section className="relative z-10 px-4 py-16 text-center">
        <div className="mx-auto max-w-md rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C] p-8">
          <h1 className="font-display text-3xl text-[#FFF5F8]">
            Internet xatosi
          </h1>
          <p className="mt-2 text-sm text-[#DCC7D4]">
            Ma’lumotlarni yuklab bo‘lmadi.
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={() => window.location.reload()}
            className="mt-6"
          >
            Qayta urinish
          </Button>
        </div>
      </section>
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const sharePath = `/x/${data.letter.slug}`;
  const fullShareUrl = `${origin}${sharePath}`;
  const isDeleted = Boolean(data.letter.deleted_at);

  return (
    <section className="relative z-10 px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#FFC857]">
              Muallif sahifasi
            </p>
            <h1 className="font-display mt-1 text-3xl text-[#FFF5F8] sm:text-4xl">
              {data.letter.kimga} uchun xat
            </h1>
            <p className="mt-1 text-sm text-[#DCC7D4]">
              Kimdan: {data.letter.kimdan} · Yaratilgan:{' '}
              {formatDate(data.letter.created_at)}
            </p>
          </div>

          {!isDeleted && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => void handleCopy(fullShareUrl)}
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[#34D399]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copied ? 'Nusxalandi' : 'Havolani nusxalash'}</span>
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => onOpenLetter(sharePath)}
              >
                <ExternalLink className="h-4 w-4" />
                <span>Xatni ochish</span>
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-5">
            <p className="text-xs font-bold text-[#DCC7D4]">Holat</p>
            <p className="mt-1 text-lg font-extrabold text-[#FFF5F8]">
              {isDeleted
                ? 'O‘chirilgan'
                : data.letter.opened_at
                  ? 'Ochilgan'
                  : 'Kutilmoqda'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-5">
            <p className="text-xs font-bold text-[#DCC7D4]">Ochilgan vaqt</p>
            <p className="mt-1 text-sm font-bold text-[#FFF5F8]">
              {formatDate(data.letter.opened_at)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#FFF5F8]/10 bg-[#25122C] p-5">
            <p className="text-xs font-bold text-[#DCC7D4]">Kelgan javoblar</p>
            <p className="mt-1 text-lg font-extrabold tabular-nums text-[#FFC857]">
              {data.responses.length}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-[#FFF5F8]/10 bg-[#25122C]/92 p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-[#FFF5F8]">
            Javoblar va test natijalari
          </h2>

          {data.responses.length === 0 ? (
            <p className="mt-4 text-sm text-[#DCC7D4]">
              Hozircha javoblar kelmagan. Havolani yaqiningizga yuboring.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {data.responses.map((resp) => (
                <div
                  key={resp.id}
                  className="rounded-2xl border border-[#FFF5F8]/10 bg-[#1A0B1F]/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-base font-extrabold text-[#FFF5F8]">
                        {resp.ism}
                      </p>
                      <p className="text-xs text-[#DCC7D4]">
                        {formatDate(resp.created_at)}
                      </p>
                    </div>

                    {resp.ball !== null && (
                      <div className="text-right">
                        <p className="font-display text-2xl tabular-nums text-[#FFC857]">
                          {resp.ball}%
                        </p>
                        <p className="text-xs font-bold tabular-nums text-[#DCC7D4]">
                          {resp.togri_soni} / {resp.jami_tekshiriladigan} to‘g‘ri
                        </p>
                      </div>
                    )}
                  </div>

                  {resp.matnli_javob && (
                    <p className="mt-3 rounded-xl bg-[#25122C] p-3 text-sm text-[#FFF5F8]">
                      {resp.matnli_javob}
                    </p>
                  )}

                  {resp.javoblar.length > 0 && (
                    <ul className="mt-3 space-y-2 border-t border-[#FFF5F8]/10 pt-3">
                      {resp.javoblar.map((ans) => {
                        const q = data.questions.find(
                          (item) => item.id === ans.questionId
                        );
                        return (
                          <li
                            key={`${resp.id}-${ans.questionId}`}
                            className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
                          >
                            <span className="text-[#DCC7D4]">
                              {q?.savol || 'Savol'}
                            </span>
                            <span
                              className={`font-bold ${
                                ans.correct === true
                                  ? 'text-[#34D399]'
                                  : ans.correct === false
                                    ? 'text-[#FF8A8A]'
                                    : 'text-[#FFF5F8]'
                              }`}
                            >
                              {ans.answer || '—'}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {!isDeleted && (
          <div className="rounded-3xl border border-[#FF4D8D]/25 bg-[#25122C]/70 p-5">
            {!confirmDelete ? (
              <Button
                variant="ghost"
                size="md"
                onClick={() => setConfirmDelete(true)}
                className="text-[#FF8A8A] hover:bg-[#FF4D8D]/18 hover:text-[#FFF5F8]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Xatni o‘chirish</span>
              </Button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-bold text-[#FFF5F8]">
                  Rostdan ham bu xatni o‘chirasizmi?
                </p>
                <Button
                  variant="primary"
                  size="md"
                  disabled={isDeleting}
                  onClick={() => void handleDelete()}
                >
                  {isDeleting ? 'O‘chirilmoqda...' : 'Ha, o‘chirilsin'}
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => setConfirmDelete(false)}
                >
                  Bekor qilish
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
