import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  createEmptyQuestion,
  QUIZ_PRESETS,
  type QuestionDraft,
  type QuestionType,
} from '../../data/quizPresets';

interface QuizBuilderProps {
  typeId: string;
  questions: QuestionDraft[];
  onChange: (next: QuestionDraft[]) => void;
  error?: string;
}

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  variant: 'Variantli test',
  ha_yoq: 'Ha / Yo‘q',
  ochiq: 'Ochiq savol',
};

export function QuizBuilder({
  typeId,
  questions,
  onChange,
  error,
}: QuizBuilderProps) {
  const preset = QUIZ_PRESETS[typeId];

  const handleAdd = (turi: QuestionType) => {
    if (questions.length >= 15) return;
    onChange([...questions, createEmptyQuestion(turi)]);
  };

  const handleRemove = (index: number) => {
    onChange(questions.filter((_, i) => i !== index));
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= questions.length) return;
    const copy = [...questions];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  const handleUpdate = (index: number, patch: Partial<QuestionDraft>) => {
    const copy = questions.map((q, i) => (i === index ? { ...q, ...patch } : q));
    onChange(copy);
  };

  const handleOptionChange = (qIdx: number, optIdx: number, value: string) => {
    const q = questions[qIdx];
    const prevValue = q.variantlar[optIdx];
    const nextOptions = q.variantlar.map((v, i) => (i === optIdx ? value : v));
    const nextCorrect = q.togri_javob === prevValue ? value : q.togri_javob;
    handleUpdate(qIdx, { variantlar: nextOptions, togri_javob: nextCorrect });
  };

  const handleAddOption = (qIdx: number) => {
    const q = questions[qIdx];
    if (q.variantlar.length >= 4) return;
    handleUpdate(qIdx, { variantlar: [...q.variantlar, ''] });
  };

  const handleRemoveOption = (qIdx: number, optIdx: number) => {
    const q = questions[qIdx];
    if (q.variantlar.length <= 2) return;
    const removed = q.variantlar[optIdx];
    const nextOptions = q.variantlar.filter((_, i) => i !== optIdx);
    const nextCorrect = q.togri_javob === removed ? '' : q.togri_javob;
    handleUpdate(qIdx, { variantlar: nextOptions, togri_javob: nextCorrect });
  };

  return (
    <div className="space-y-4 border-t border-[#FFF5F8]/10 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-[#FFF5F8]">
            Savol-testlar (ixtiyoriy, 1–15 ta)
          </h2>
          <p className="mt-0.5 text-xs text-[#DCC7D4]">
            To‘g‘ri javoblar brauzerga yuborilmaydi, ball serverda hisoblanadi.
          </p>
        </div>

        <span className="text-xs font-bold tabular-nums text-[#DCC7D4]">
          {questions.length} / 15
        </span>
      </div>

      {preset && (
        <button
          type="button"
          onClick={() =>
            onChange(
              preset.map((q, idx) => ({
                ...q,
                id: `${q.id}-${Date.now()}-${idx}`,
                variantlar: [...q.variantlar],
              }))
            )
          }
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border border-[#FFC857]/40 bg-[#FFC857]/10 px-4 text-xs font-bold text-[#FFC857] transition-colors hover:bg-[#FFC857]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857]"
        >
          <Wand2 className="h-4 w-4" aria-hidden="true" />
          <span>Tayyor savollar to‘plamini yuklash ({preset.length} ta)</span>
        </button>
      )}

      <div className="space-y-3">
        {questions.map((q, qIdx) => (
          <div
            key={q.id}
            className="rounded-2xl border border-[#FFF5F8]/12 bg-[#1A0B1F]/60 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold tabular-nums text-[#FFC857]">
                {qIdx + 1}-savol · {QUESTION_TYPE_LABELS[q.turi]}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleMove(qIdx, -1)}
                  disabled={qIdx === 0}
                  aria-label="Yuqoriga surish"
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-[#DCC7D4] hover:bg-[#FFF5F8]/10 hover:text-[#FFF5F8] disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(qIdx, 1)}
                  disabled={qIdx === questions.length - 1}
                  aria-label="Pastga surish"
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-[#DCC7D4] hover:bg-[#FFF5F8]/10 hover:text-[#FFF5F8] disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(qIdx)}
                  aria-label="Savolni o‘chirish"
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-[#FF8A8A] hover:bg-[#FF4D8D]/20"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <input
              type="text"
              maxLength={300}
              value={q.savol}
              onChange={(e) => handleUpdate(qIdx, { savol: e.target.value })}
              placeholder="Savol matnini yozing..."
              className="mt-2 min-h-[44px] w-full rounded-xl border border-[#FFF5F8]/14 bg-[#25122C] px-3.5 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/55 focus:border-[#FFC857] focus:outline-none focus:ring-2 focus:ring-[#FFC857]/35"
            />

            {q.turi === 'variant' && (
              <div className="mt-3 space-y-2">
                {q.variantlar.map((opt, optIdx) => {
                  const isCorrect = opt.trim() !== '' && q.togri_javob === opt;
                  return (
                    <div key={`${q.id}-opt-${optIdx}`} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdate(qIdx, { togri_javob: opt })}
                        title="To‘g‘ri javob sifatida belgilash"
                        className={`min-h-[44px] min-w-[44px] shrink-0 cursor-pointer rounded-xl border text-xs font-extrabold transition-colors ${
                          isCorrect
                            ? 'border-[#34D399] bg-[#34D399]/20 text-[#34D399]'
                            : 'border-[#FFF5F8]/16 text-[#DCC7D4] hover:border-[#FFF5F8]/32'
                        }`}
                      >
                        {isCorrect ? '✓' : optIdx + 1}
                      </button>

                      <input
                        type="text"
                        maxLength={120}
                        value={opt}
                        onChange={(e) =>
                          handleOptionChange(qIdx, optIdx, e.target.value)
                        }
                        placeholder={`${optIdx + 1}-variant`}
                        className="min-h-[44px] flex-1 rounded-xl border border-[#FFF5F8]/14 bg-[#25122C] px-3 text-sm font-semibold text-[#FFF5F8] placeholder:text-[#DCC7D4]/55 focus:border-[#FFC857] focus:outline-none"
                      />

                      {q.variantlar.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(qIdx, optIdx)}
                          aria-label="Variantni o‘chirish"
                          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#DCC7D4] hover:text-[#FF8A8A]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}

                {q.variantlar.length < 4 && (
                  <button
                    type="button"
                    onClick={() => handleAddOption(qIdx)}
                    className="min-h-[44px] cursor-pointer px-2 text-xs font-bold text-[#FFC857] hover:underline"
                  >
                    + Variant qo‘shish
                  </button>
                )}
              </div>
            )}

            {q.turi === 'ha_yoq' && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#DCC7D4]">
                  To‘g‘ri javob:
                </span>
                {(['Ha', 'Yo‘q'] as const).map((val) => {
                  const active = q.togri_javob === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleUpdate(qIdx, { togri_javob: val })}
                      className={`min-h-[44px] cursor-pointer rounded-xl px-4 text-xs font-bold transition-colors ${
                        active
                          ? 'bg-[#34D399] text-[#1A0B1F]'
                          : 'border border-[#FFF5F8]/16 bg-[#25122C] text-[#DCC7D4]'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            )}

            {q.turi === 'ochiq' && (
              <p className="mt-2 text-xs text-[#DCC7D4]/80">
                Qabul qiluvchi erkin matnli javob yozadi (ball hisoblanmaydi).
              </p>
            )}
          </div>
        ))}
      </div>

      {questions.length < 15 && (
        <div className="flex flex-wrap gap-2">
          {(['variant', 'ha_yoq', 'ochiq'] as QuestionType[]).map((turi) => (
            <button
              key={turi}
              type="button"
              onClick={() => handleAdd(turi)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border border-[#FFF5F8]/16 bg-[#1A0B1F]/55 px-3.5 text-xs font-bold text-[#FFF5F8] transition-colors hover:border-[#FF4D8D] hover:text-[#FFC857]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{QUESTION_TYPE_LABELS[turi]}</span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-bold text-[#FF8A8A]">
          {error}
        </p>
      )}
    </div>
  );
}
