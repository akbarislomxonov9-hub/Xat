export type CategorySlug =
  | 'sevgi'
  | 'dostlik'
  | 'oila'
  | 'bayramlar'
  | 'hayot-voqealari';

export interface CategoryItem {
  slug: CategorySlug;
  title: string;
  description: string;
  count: number;
  countLabel: string;
  accent: string;
  softGlow: string;
}

export interface StepItem {
  number: string;
  title: string;
  description: string;
}

export const uz = {
  brand: {
    name: 'Xat',
    homeAria: 'Xat — bosh sahifaga o‘tish',
  },
  nav: {
    categories: 'Bo‘limlar',
    howItWorks: 'Qanday ishlaydi',
    create: 'Xat yaratish',
  },
  intro: {
    skip: 'O‘tkazib yuborish',
    skipAria: 'Kirish animatsiyasini o‘tkazib yuborish',
    greeting: 'Sizga iliq xat bor',
    subtitle: 'Quyoncha konvertini uzatmoqda',
    bunnyAria: 'Salomlashayotgan oq quyoncha',
  },
  hero: {
    kicker: '50 ta tur · Tayyor shablonlar',
    title: 'Uz xatingizni yarating',
    subtitle:
      'Iliq xat, samimiy savol yoki quvnoq tabrik tuzing va bitta havola orqali yaqiningizga yuboring.',
    primaryCta: 'Xat yaratish',
    replayIntro: 'Animatsiyani qayta ko‘rish',
    bunnyTapHint: 'Quyonchaga teging — sizga yurakcha yuboradi',
    bunnyTapped: 'Sizga mehr bilan yuborildi',
  },
  categories: {
    heading: 'Qalbga yaqin 5 bo‘lim',
    subheading:
      'Har bir bo‘limda 10 tadan — jami 50 ta tur va 100 ta tayyor shablon kutmoqda.',
    templateNote: 'Shablonlar bilan',
    openAction: 'Tanlash',
    items: [
      {
        slug: 'sevgi',
        title: 'Sevgi',
        description:
          'Dil izhori, sog‘inch xatlari, romantik savollar va shirin syurprizlar.',
        count: 10,
        countLabel: '10 ta tur',
        accent: '#FF4D8D',
        softGlow: 'rgba(255, 77, 141, 0.16)',
      },
      {
        slug: 'dostlik',
        title: 'Do‘stlik',
        description:
          'Hazilomuz savollar, minnatdorlik maktublari va qadrdon xotiralar.',
        count: 10,
        countLabel: '10 ta tur',
        accent: '#A78BFA',
        softGlow: 'rgba(123, 63, 228, 0.2)',
      },
      {
        slug: 'oila',
        title: 'Oila',
        description:
          'Ota-ona, opa-singil va aka-uka uchun samimiy rahmat va iliq tilaklar.',
        count: 10,
        countLabel: '10 ta tur',
        accent: '#FFC857',
        softGlow: 'rgba(255, 200, 87, 0.15)',
      },
      {
        slug: 'bayramlar',
        title: 'Bayramlar',
        description:
          'Tug‘ilgan kun, Yangi yil, Navro‘z va boshqa quvonchli kunlar tabrigi.',
        count: 10,
        countLabel: '10 ta tur',
        accent: '#FF8A5B',
        softGlow: 'rgba(255, 138, 91, 0.15)',
      },
      {
        slug: 'hayot-voqealari',
        title: 'Hayot voqealari',
        description:
          'Yutuq bilan qutlov, yangi boshlanish, qo‘llab-quvvatlash va uzr xatlari.',
        count: 10,
        countLabel: '10 ta tur',
        accent: '#F472B6',
        softGlow: 'rgba(244, 114, 182, 0.15)',
      },
    ] as CategoryItem[],
  },
  howItWorks: {
    heading: 'Qanday ishlaydi',
    subheading: 'Bor-yo‘g‘i uch oddiy qadam — bir daqiqadan kamroq vaqt.',
    steps: [
      {
        number: '01',
        title: 'Tanlang',
        description:
          '5 ta bo‘lim va 50 ta tur orasidan vaziyatga mos shablonni toping.',
      },
      {
        number: '02',
        title: 'Yozing',
        description:
          'O‘z so‘zlaringizni, ismlarni va kayfiyatga mos bezakni qo‘shing.',
      },
      {
        number: '03',
        title: 'Yuboring',
        description:
          'Tayyor havolani nusxalang va Telegram yoki istalgan joyda ulashing.',
      },
    ] as StepItem[],
  },
  catalog: {
    kicker: 'Katalog · 50 ta tur',
    title: 'Qanday xat tuzamiz?',
    subtitle:
      'Bo‘limni tanlang yoki kerakli mavzuni qidiring. Har bir turda tayyor namuna matn va 2 ta jonli shablon mavjud.',
    allFilter: 'Hammasi',
    searchPlaceholder: 'Tur nomi bo‘yicha qidirish...',
    searchLabel: 'Xat turini qidirish',
    clearSearch: 'Qidiruvni tozalash',
    resultsCount: (count: number) => `${count} ta tur topildi`,
    emptyTitle: 'Hech narsa topilmadi',
    emptyDescription:
      'Boshqa so‘z bilan qidirib ko‘ring yoki bo‘lim filtrini tozalang.',
    resetFilters: 'Filtrni tozalash',
    openType: 'Ochish',
  },
  formats: {
    xat: 'Xat',
    savol: 'Savol',
    tabrik: 'Tabrik',
  },
  animations: {
    konvert: 'Konvert',
    atirgul: 'Atirgul',
    mushakbozlik: 'Mushakbozlik',
    yulduzlar: 'Yulduzlar',
    'sovga-qutisi': 'Sovg‘a qutisi',
    gulbarglar: 'Gulbarglar',
  },
  particles: {
    yurak: 'Yuraklar',
    yulduz: 'Yulduzlar',
    gulbarg: 'Gulbarglar',
    konfetti: 'Konfetti',
  },
  fonts: {
    display: 'Pacifico',
    sans: 'Nunito',
    serif: 'Klassik serif',
  },
  picker: {
    backToCatalog: 'Turlarga qaytish',
    formatHeading: '1. Formatni tanlang',
    templateHeading: '2. Shablonni tanlang',
    templateSubheading:
      'Har bir kartada shablonning animatsiyasi, rangi va zarrachalari darhol ko‘rinadi.',
    selectedLabel: 'Tanlangan',
    selectLabel: 'Tanlash',
    continueCta: 'Tahrirlashga o‘tish',
    sampleHeading: 'Namuna matn',
    notFoundTitle: 'Bunday xat turi topilmadi',
    notFoundDesc: 'Katalogga qaytib, mavjud 50 ta turdan birini tanlang.',
  },
  editor: {
    backToTemplates: 'Shablonlarga qaytish',
    title: 'Xatingizni bezang',
    draftSaved: 'Qoralama avtomatik saqlandi',
    fromLabel: 'Kimdan',
    fromPlaceholder: 'Masalan: Ali',
    toLabel: 'Kimga',
    toPlaceholder: 'Masalan: Malika',
    messageLabel: 'Xat matni',
    messagePlaceholder: 'Qalbingizdagi iliq so‘zlarni shu yerga yozing...',
    insertSample: 'Namuna matnni qo‘yish',
    charLimit: 1000,
    imagesLabel: 'Rasmlar (5 tagacha)',
    imagesHint: 'JPG, PNG yoki WebP · har biri ixcham hajmda saqlanadi',
    uploadImages: 'Rasm qo‘shish',
    removeImageAria: 'Rasmni o‘chirish',
    musicLabel: 'Fon musiqasi',
    musicNote: 'Brauzerda yaratiladigan ochiq litsenziyali yumshoq ohanglar',
    playMusic: 'Tinglash',
    stopMusic: 'To‘xtatish',
    colorLabel: 'Asosiy rang',
    customColorLabel: 'Boshqa rang tanlash',
    previewButtonMobile: 'Ko‘rish',
    closePreview: 'Yopish',
    livePreviewHeading: 'Jonli ko‘rinish',
    submitCta: 'Uz xatimni yaratish',
    validation: {
      fromRequired: 'Iltimos, "Kimdan" maydonini to‘ldiring.',
      toRequired: 'Iltimos, "Kimga" maydonini to‘ldiring.',
      messageRequired: 'Xat matnini yozing yoki namuna matnni tanlang.',
      messageTooLong: 'Matn 1000 belgidan oshmasligi kerak.',
      maxImages: 'Ko‘pi bilan 5 ta rasm qo‘shish mumkin.',
      imageReadError: 'Rasmni o‘qib bo‘lmadi. Boshqa fayl tanlab ko‘ring.',
    },
  },
  livePreview: {
    replay: 'Qayta ko‘rish',
    openNow: 'Konvertni ochish',
    stages: {
      envelope: 'Konvert yopiq',
      opening: 'Ochilmoqda...',
      names: 'Ism ko‘rsatilmoqda',
      animation: 'Animatsiya',
      text: 'Xat o‘qilmoqda',
    },
    toPrefix: 'Aziz',
    fromPrefix: 'Mehr bilan,',
    defaultFrom: 'Sizning yaqiningiz',
    defaultTo: 'Qadrdonim',
    defaultMessage: 'Sizga iliq va samimiy so‘zlarimni yubormoqdaman...',
    tapHint: 'Bosib oching yoki ketma-ketlikni kuting',
  },
  previewPage: {
    kicker: 'Oldindan ko‘rish',
    title: 'Xatingiz tayyor!',
    subtitle:
      'Qabul qiluvchi xatingizni aynan shu ko‘rinishda va animatsiya bilan ochadi. Ulashiladigan havola 4-qismda (Supabase) ulanadi.',
    editAgain: 'Tahrirlashga qaytish',
    chooseAnother: 'Boshqa tur tanlash',
    goHome: 'Bosh sahifa',
    emptyTitle: 'Hali qoralama topilmadi',
    emptyDesc: 'Avval 50 ta turdan birini tanlab, o‘z xatingizni yarating.',
    startCreate: 'Xat yaratishni boshlash',
  },
  musicTracks: [
    { id: 'none', title: 'Musiqasiz', description: 'Faqat sokin ochilish' },
    { id: 'piano', title: 'Sokin pianino', description: 'Iliq romantik ohang' },
    { id: 'stars', title: 'Yulduzli oqshom', description: 'Mayin musiqa qutisi' },
    { id: 'spring', title: 'Bahor nafasi', description: 'Yengil va quvnoq' },
    { id: 'festive', title: 'Bayram sadosi', description: 'Tabriklar uchun' },
    { id: 'lullaby', title: 'Mayin alla', description: 'Juda sokin va mehrli' },
    { id: 'sunset', title: 'Shom nafasi', description: 'Chuqur iliq akkordlar' },
  ],
  audio: {
    sectionTitle: 'O‘z ovozingiz yoki audio (ixtiyoriy)',
    sectionHint: 'Mikrofondan ovozli xabar yozing (2 daqiqagacha) yoki MP3/WAV/M4A/OGG/WebM yuklang (5 MB gacha).',
    recordButton: 'Ovoz yozish',
    uploadButton: 'Audio fayl yuklash',
    recording: 'Yozilmoqda',
    paused: 'Pauza',
    pause: 'Pauza',
    resume: 'Davom ettirish',
    cancel: 'Bekor qilish',
    stop: 'Saqlash',
    remove: 'O‘chirish',
    previewLabel: 'Ovozli xabar',
    recipientLabel: 'Muallifning ovozli xabari',
    volumeLabel: 'Musiqa balandligi',
    permPromptTitle: 'Mikrofonga ruxsat kerak',
    permPromptDesc: 'Ovozli xabaringizni yozib olish uchun brauzer oynasida mikrofonga ruxsat bering. Ovozingiz faqat xatga qo‘shish uchun ishlatiladi.',
    permAllowCta: 'Ruxsat berish va yozish',
    permRequesting: 'Ruxsat so‘ralmoqda...',
    permRetryCta: 'Qayta ruxsat so‘rash',
    permDeniedHint: 'Brauzer manzil satridagi qulf/kamera belgisini bosib, "Mikrofon" uchun "Ruxsat berish"ni tanlang va qayta urinib ko‘ring.',
    unsupportedMic: 'Brauzeringiz mikrofondan yozishni qo‘llab-quvvatlamaydi. Audio fayl yuklab ko‘ring.',
    micDenied: 'Mikrofonga ruxsat berilmadi.',
    micNotFound: 'Qurilmada mikrofon topilmadi. Audio fayl yuklab ko‘ring.',
    micBusy: 'Mikrofon boshqa dasturda band. Uni yopib qayta urinib ko‘ring.',
    invalidFormat: 'Faqat MP3, WAV, M4A, OGG yoki WebM audio fayl yuklash mumkin.',
    tooLarge: 'Audio fayl hajmi 5 MB dan oshmasligi kerak.',
    readError: 'Audio faylni o‘qib bo‘lmadi.',
  },
  createPage: {
    kicker: 'Tez orada · 2-qism',
    title: 'Xat yaratish oynasi tayyorlanmoqda',
    subtitle:
      'Tez orada bu yerda 50 ta tur va tayyor shablonlar bilan o‘z xatingizni soniyalarda tuzishingiz mumkin bo‘ladi.',
    selectedPrefix: 'Tanlangan bo‘lim:',
    backHome: 'Bosh sahifaga qaytish',
    nextFeaturesHeading: 'Keyingi qismda nimalar ochiladi',
    nextFeatures: [
      '50 ta tur bo‘yicha qulay katalog va tezkor qidiruv',
      'Har bir tur uchun iliq va o‘ynoqi tayyor shablonlar',
      'Matnni tahrirlash va darhol ko‘rinishini tekshirish',
    ],
  },
  legal: {
    privacyTitle: 'Maxfiylik siyosati',
    termsTitle: 'Foydalanish shartlari',
    backHome: 'Bosh sahifaga',
  },
  notFound: {
    title: 'Sahifa topilmadi',
    description: 'Havola noto‘g‘ri kiritilgan yoki sahifa o‘chirilgan bo‘lishi mumkin.',
    homeCta: 'Bosh sahifa',
  },
  report: {
    button: 'Shikoyat qilish',
    title: 'Xat ustidan shikoyat',
    reasonLabel: 'Sabab',
    detailsLabel: 'Qo‘shimcha izoh (ixtiyoriy)',
    submit: 'Shikoyat yuborish',
    success: 'Rahmat! Shikoyatingiz ko‘rib chiqish uchun yuborildi.',
    cancel: 'Bekor qilish',
  },
  footer: {
    tagline: 'Iliq so‘zlar uchun kichkina joy.',
    copyright: '© 2026 Xat',
    replayIntro: 'Kirish animatsiyasi',
    privacy: 'Maxfiylik',
    terms: 'Shartlar',
    admin: 'Admin',
  },
} as const;

export function getCategoryBySlug(slug: string | null): CategoryItem | undefined {
  if (!slug) return undefined;
  return uz.categories.items.find((item) => item.slug === slug);
}
