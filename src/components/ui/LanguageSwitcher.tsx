import { useLanguage, type LangCode } from '../../lib/i18n';

const LANGS: Array<{ code: LangCode; label: string; aria: string }> = [
  { code: 'uz', label: 'UZ', aria: 'O‘zbekcha' },
  { code: 'ru', label: 'RU', aria: 'Русский' },
  { code: 'en', label: 'EN', aria: 'English' },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Tilni tanlash"
      className="inline-flex items-center gap-0.5 rounded-xl border border-[#FFF5F8]/14 bg-[#25122C]/80 p-0.5"
    >
      {LANGS.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            aria-label={item.aria}
            aria-pressed={active}
            className={`min-h-[36px] min-w-[36px] cursor-pointer rounded-lg px-2 text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] ${
              active
                ? 'bg-[#FF4D8D] text-[#1A0B1F]'
                : 'text-[#DCC7D4] hover:text-[#FFF5F8]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
