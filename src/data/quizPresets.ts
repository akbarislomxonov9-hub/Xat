export type QuestionType = 'variant' | 'ha_yoq' | 'ochiq';

export interface QuestionDraft {
  id: string;
  turi: QuestionType;
  savol: string;
  variantlar: string[];
  togri_javob: string;
}

export interface PublicQuestion {
  id: string;
  turi: QuestionType;
  savol: string;
  variantlar: string[];
  tartib: number;
}

export function createEmptyQuestion(turi: QuestionType = 'variant'): QuestionDraft {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    turi,
    savol: '',
    variantlar:
      turi === 'variant'
        ? ['', '']
        : turi === 'ha_yoq'
          ? ['Ha', 'Yo‘q']
          : [],
    togri_javob: turi === 'ha_yoq' ? 'Ha' : '',
  };
}

export const QUIZ_PRESETS: Record<string, QuestionDraft[]> = {
  'meni-qanchalik-bilasan': [
    {
      id: 'preset-mqb-1',
      turi: 'variant',
      savol: 'Mening eng sevimli bo‘sh vaqt mashg‘ulotim qaysi?',
      variantlar: ['Musiqa tinglash', 'Sayr qilish', 'Film ko‘rish', 'Kitob o‘qish'],
      togri_javob: 'Sayr qilish',
    },
    {
      id: 'preset-mqb-2',
      turi: 'variant',
      savol: 'Men ko‘proq qaysi ichimlikni tanlayman?',
      variantlar: ['Issiq choy', 'Qahva', 'Sharbat', 'Limonad'],
      togri_javob: 'Issiq choy',
    },
    {
      id: 'preset-mqb-3',
      turi: 'ha_yoq',
      savol: 'Men tungi paytda ko‘proq g‘oya o‘ylab topamanmi?',
      variantlar: ['Ha', 'Yo‘q'],
      togri_javob: 'Ha',
    },
    {
      id: 'preset-mqb-4',
      turi: 'variant',
      savol: 'Qaysi fasl menga eng ko‘p yoqadi?',
      variantlar: ['Bahor', 'Yoz', 'Kuz', 'Qish'],
      togri_javob: 'Bahor',
    },
    {
      id: 'preset-mqb-5',
      turi: 'ochiq',
      savol: 'Men bilan bog‘liq eng esda qolarli xotirang qaysi?',
      variantlar: [],
      togri_javob: '',
    },
  ],
  dostimmisan: [
    {
      id: 'preset-dost-1',
      turi: 'ha_yoq',
      savol: 'Menga kerak bo‘lganda birinchi bo‘lib qo‘llab-quvvatlaysanmi?',
      variantlar: ['Ha', 'Yo‘q'],
      togri_javob: 'Ha',
    },
    {
      id: 'preset-dost-2',
      turi: 'variant',
      savol: 'Chin do‘st uchun eng muhim sifat nima?',
      variantlar: ['Ishonch', 'Hazil tuyg‘usi', 'Vaqt ajratish', 'Sodiqlik'],
      togri_javob: 'Ishonch',
    },
    {
      id: 'preset-dost-3',
      turi: 'ha_yoq',
      savol: 'Yillar o‘tsa ham do‘stligimizni saqlab qolamizmi?',
      variantlar: ['Ha', 'Yo‘q'],
      togri_javob: 'Ha',
    },
    {
      id: 'preset-dost-4',
      turi: 'variant',
      savol: 'Ikkimiz uchrashsak, odatda nima qilamiz?',
      variantlar: [
        'Uzoq suhbatlashamiz',
        'Birga ovqatlanamiz',
        'Sayr qilamiz',
        'Ko‘p kulamiz',
      ],
      togri_javob: 'Uzoq suhbatlashamiz',
    },
    {
      id: 'preset-dost-5',
      turi: 'ochiq',
      savol: 'Do‘stligimiz haqida bir jumla bilan nima degan bo‘larding?',
      variantlar: [],
      togri_javob: '',
    },
  ],
};
