import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../lib/i18n';
import { Button } from '../ui/Button';

interface LegalPageProps {
  kind: 'privacy' | 'terms';
  onGoHome: () => void;
}

const CONTENT = {
  privacy: {
    uz: {
      title: 'Maxfiylik siyosati (qoralama)',
      sections: [
        {
          h: 'Qanday ma’lumotlar saqlanadi?',
          p: 'Faqat siz xat yaratishda kiritgan ism, matn, ixtiyoriy savollar va yuklangan rasmlar saqlanadi. Yuklangan rasmlarning GPS va kamera metama’lumotlari serverda avtomatik o‘chiriladi.',
        },
        {
          h: 'Kim ko‘ra oladi?',
          p: 'Xat sahifalari (/x/...) qidiruv tizimlarida indekslanmaydi (noindex). To‘g‘ri javoblar va boshqaruv kaliti qabul qiluvchiga yuborilmaydi. Administrator xat matnini faqat foydalanuvchi shikoyat yuborganda ko‘radi.',
        },
        {
          h: 'Ma’lumotni o‘chirish tartibi',
          p: 'Xat yaratilganda berilgan maxfiy boshqaruv havolasi (/manage/...) orqali xatni istalgan vaqtda o‘chirishingiz mumkin. Shuningdek, xat ichidagi "Shikoyat qilish" tugmasi orqali o‘chirishni so‘rash mumkin.',
        },
      ],
    },
    ru: {
      title: 'Политика конфиденциальности (черновик)',
      sections: [
        {
          h: 'Какие данные хранятся?',
          p: 'Только введённые вами имена, текст, необязательные вопросы и загруженные фото. Метаданные (EXIF/GPS) фотографий автоматически удаляются на сервере.',
        },
        {
          h: 'Кто имеет доступ?',
          p: 'Страницы писем (/x/...) скрыты от поисковиков (noindex). Правильные ответы и токен управления не передаются получателю. Администратор видит текст письма только при наличии жалобы.',
        },
        {
          h: 'Удаление данных',
          p: 'Вы можете удалить письмо в любой момент по секретной ссылке управления (/manage/...) или запросить удаление через кнопку «Пожаловаться».',
        },
      ],
    },
    en: {
      title: 'Privacy Policy (draft)',
      sections: [
        {
          h: 'What we store',
          p: 'Only the names, message, optional quiz questions, and photos you submit. Camera and GPS metadata (EXIF) are stripped automatically on upload.',
        },
        {
          h: 'Who can see your letter',
          p: 'Letter pages (/x/...) use noindex so search engines do not list them. Quiz answers and management tokens are never leaked to recipients. Admins only see message text when a letter is reported.',
        },
        {
          h: 'How to delete data',
          p: 'Delete any letter anytime using your private management link (/manage/...), or submit a removal request via the Report button on the letter page.',
        },
      ],
    },
  },
  terms: {
    uz: {
      title: 'Foydalanish shartlari (qoralama)',
      sections: [
        {
          h: 'Halol va hurmatli foydalanish',
          p: 'Xat sayti iliq so‘zlar, tabriklar va do‘stona savollar uchun mo‘ljallangan. Haqoratli, zararli, spam yoki qonunga zid kontent joylash taqiqlanadi.',
        },
        {
          h: 'Shikoyat va bloklash',
          p: 'Shikoyat tushgan xatlar tekshiriladi va qoidabuzarlik aniqlansa bloklanishi yoki o‘chirilishi mumkin.',
        },
        {
          h: 'Ijtimoiy tarmoqlarga ulashish',
          p: 'Sayt sizning nomingizdan Instagram, Telegram yoki Facebook’ga avtomatik post joylamaydi — ulashish har doim sizning tasdig‘ingiz bilan amalga oshadi.',
        },
      ],
    },
    ru: {
      title: 'Условия использования (черновик)',
      sections: [
        {
          h: 'Уважительное использование',
          p: 'Сервис создан для тёплых писем и поздравлений. Запрещено размещать оскорбительный, незаконный или спам-контент.',
        },
        {
          h: 'Жалобы и блокировка',
          p: 'Письма, на которые поступила жалоба, могут быть проверены, заблокированы или удалены администратором.',
        },
        {
          h: 'Публикация в соцсетях',
          p: 'Сайт не публикует посты автоматически — вы всегда подтверждаете отправку сами.',
        },
      ],
    },
    en: {
      title: 'Terms of Service (draft)',
      sections: [
        {
          h: 'Respectful use',
          p: 'Xat is built for warm letters, greetings, and friendly questions. Abusive, illegal, or spam content is not allowed.',
        },
        {
          h: 'Reports and moderation',
          p: 'Reported letters are reviewed and may be blocked or removed if they violate these rules.',
        },
        {
          h: 'Social sharing',
          p: 'The site never auto-posts to Instagram, Telegram, or Facebook — sharing always happens with your confirmation.',
        },
      ],
    },
  },
};

export function LegalPage({ kind, onGoHome }: LegalPageProps) {
  const { lang, dict } = useLanguage();
  const data = CONTENT[kind][lang];

  return (
    <section className="relative z-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#FFF5F8]/12 bg-[#25122C]/92 p-6 sm:p-10">
        <h1 className="font-display text-3xl text-[#FFF5F8] sm:text-4xl">
          {data.title}
        </h1>

        <div className="mt-7 space-y-6">
          {data.sections.map((section) => (
            <div key={section.h}>
              <h2 className="text-lg font-extrabold text-[#FFC857]">
                {section.h}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#DCC7D4] sm:text-base">
                {section.p}
              </p>
            </div>
          ))}
        </div>

        <Button variant="primary" size="md" onClick={onGoHome} className="mt-8">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.legal.backHome}</span>
        </Button>
      </div>
    </section>
  );
}
