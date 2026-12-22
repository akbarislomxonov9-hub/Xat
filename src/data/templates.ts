export type CoreAnimationType =
  | 'konvert'
  | 'atirgul'
  | 'mushakbozlik'
  | 'yulduzlar'
  | 'sovga-qutisi'
  | 'gulbarglar';

export type ParticleType = 'yurak' | 'yulduz' | 'gulbarg' | 'konfetti';

export type TemplateFont = 'display' | 'sans' | 'serif';

export interface LetterTemplate {
  id: string;
  name: string;
  typeId: string;
  backgroundGradient: string;
  surfaceColor: string;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  font: TemplateFont;
  particleType: ParticleType;
  openingAnimation: CoreAnimationType;
}

interface PalettePreset {
  label: string;
  backgroundGradient: string;
  surfaceColor: string;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
}

export const CORE_ANIMATIONS: CoreAnimationType[] = [
  'konvert',
  'atirgul',
  'mushakbozlik',
  'yulduzlar',
  'sovga-qutisi',
  'gulbarglar',
];

export const PARTICLE_TYPES: ParticleType[] = [
  'yurak',
  'yulduz',
  'gulbarg',
  'konfetti',
];

export const ACCENT_SWATCHES = [
  '#FF4D8D',
  '#7B3FE4',
  '#FFC857',
  '#FF8A5B',
  '#34D399',
  '#38BDF8',
  '#F472B6',
  '#E879F9',
] as const;

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    label: 'Pushti tun',
    backgroundGradient: 'linear-gradient(145deg, #2D102E 0%, #1A0B1F 55%, #3B1230 100%)',
    surfaceColor: '#361635',
    primaryColor: '#FF4D8D',
    secondaryColor: '#FFC857',
    textColor: '#FFF5F8',
  },
  {
    label: 'Binafsha orzu',
    backgroundGradient: 'linear-gradient(145deg, #24113D 0%, #180A26 55%, #35195E 100%)',
    surfaceColor: '#2E1749',
    primaryColor: '#A78BFA',
    secondaryColor: '#FF4D8D',
    textColor: '#F8F4FF',
  },
  {
    label: 'Oltin oqshom',
    backgroundGradient: 'linear-gradient(145deg, #2F1D14 0%, #1A0E14 55%, #422916 100%)',
    surfaceColor: '#382218',
    primaryColor: '#FFC857',
    secondaryColor: '#FF8A5B',
    textColor: '#FFF9ED',
  },
  {
    label: 'Bahor bog‘i',
    backgroundGradient: 'linear-gradient(145deg, #132C28 0%, #12151F 55%, #2B1F33 100%)',
    surfaceColor: '#1B3833',
    primaryColor: '#34D399',
    secondaryColor: '#FFC857',
    textColor: '#F2FFF9',
  },
  {
    label: 'Atirgul shafagi',
    backgroundGradient: 'linear-gradient(145deg, #3D1226 0%, #1A0B1F 55%, #4A192D 100%)',
    surfaceColor: '#42172B',
    primaryColor: '#FB7185',
    secondaryColor: '#FDE68A',
    textColor: '#FFF5F7',
  },
  {
    label: 'Yulduzli osmon',
    backgroundGradient: 'linear-gradient(145deg, #101E3A 0%, #120B24 55%, #2A164A 100%)',
    surfaceColor: '#18284B',
    primaryColor: '#60A5FA',
    secondaryColor: '#FFC857',
    textColor: '#F0F7FF',
  },
  {
    label: 'Marjon kecha',
    backgroundGradient: 'linear-gradient(145deg, #3A1525 0%, #180A1F 55%, #4F1B33 100%)',
    surfaceColor: '#43182B',
    primaryColor: '#FF7AA8',
    secondaryColor: '#FFD166',
    textColor: '#FFF5F8',
  },
  {
    label: 'Zumrad orzu',
    backgroundGradient: 'linear-gradient(145deg, #0E2A32 0%, #0F1522 55%, #221B3E 100%)',
    surfaceColor: '#143842',
    primaryColor: '#2DD4BF',
    secondaryColor: '#FDE68A',
    textColor: '#F0FDFA',
  },
  {
    label: 'Shaftoli shafagi',
    backgroundGradient: 'linear-gradient(145deg, #3D1F1E 0%, #1D0D1A 55%, #4F2A22 100%)',
    surfaceColor: '#462321',
    primaryColor: '#FF9E7D',
    secondaryColor: '#FFE08A',
    textColor: '#FFF8F3',
  },
  {
    label: 'Shohona binafsha',
    backgroundGradient: 'linear-gradient(145deg, #2B0F45 0%, #140821 55%, #4A1554 100%)',
    surfaceColor: '#351454',
    primaryColor: '#E879F9',
    secondaryColor: '#FFC857',
    textColor: '#FDF4FF',
  },
];

export const TEMPLATE_STYLE_MAP: Record<
  TemplateFont,
  { fontFamily: string }
> = {
  display: { fontFamily: '"Pacifico", cursive' },
  sans: { fontFamily: '"Nunito", ui-sans-serif, system-ui, sans-serif' },
  serif: { fontFamily: 'Georgia, "Times New Roman", serif' },
};

export interface TypeTemplateSeed {
  typeId: string;
  category?: string;
  primaryAnimation: CoreAnimationType;
  secondaryAnimation: CoreAnimationType;
  primaryParticle: ParticleType;
  secondaryParticle: ParticleType;
  paletteA: number;
  paletteB: number;
  fontA: TemplateFont;
  fontB: TemplateFont;
  nameA: string;
  nameB: string;
}

const EXTRA_SLOT_NAMES_BY_CATEGORY: Record<string, string[]> = {
  sevgi: [
    'Qalb uchquni',
    'Atirgul sehr',
    'Tungi shivir',
    'Oltin yurak',
    'Gulbarg yomg‘iri',
    'Binafsha ishq',
    'Mushakbozlik nuri',
    'Sovg‘a syurprizi',
  ],
  dostlik: [
    'Quvnoq salom',
    'Yulduzli xotira',
    'Sodiq yurak',
    'Bahor kayfiyati',
    'Oltin lahza',
    'Rangli konfetti',
    'Sirli maktub',
    'Do‘stlik nuri',
  ],
  oila: [
    'Uy issig‘i',
    'Oltin duo',
    'Mehr guldastasi',
    'Sokin oqshom',
    'Qadrdon konvert',
    'Bahor nafasi',
    'Yorug‘ tilak',
    'Tabrik sovg‘asi',
  ],
  bayramlar: [
    'Bayram saluti',
    'Oltin konfetti',
    'Tantanali gul',
    'Porloq yulduzlar',
    'Baxtiyor quti',
    'Gulbarg shafagi',
    'Mushak yog‘dusi',
    'Bayram konverti',
  ],
  'hayot-voqealari': [
    'Yangi sahifa',
    'Zafar yulduzi',
    'Oltin qadam',
    'Omad nuri',
    'Ilhom gulbargi',
    'Kutilmagan quvonch',
    'Yorqin mushak',
    'Samimiy tabrik',
  ],
};

const DEFAULT_EXTRA_NAMES = [
  'Yulduzli nafas',
  'Oltin yog‘du',
  'Sirli konvert',
  'Atirgul nuri',
  'Gulbarg yomg‘iri',
  'Mushakbozlik',
  'Sovg‘a qutisi',
  'Binafsha orzu',
];

const EXTRA_ANIM_ORDER: CoreAnimationType[] = [
  'atirgul',
  'mushakbozlik',
  'yulduzlar',
  'gulbarglar',
  'sovga-qutisi',
  'konvert',
  'atirgul',
  'yulduzlar',
];

const EXTRA_PARTICLE_ORDER: ParticleType[] = [
  'yurak',
  'konfetti',
  'yulduz',
  'gulbarg',
  'yurak',
  'yulduz',
  'gulbarg',
  'konfetti',
];

const EXTRA_FONT_ORDER: TemplateFont[] = [
  'display',
  'sans',
  'serif',
  'display',
  'sans',
  'serif',
  'display',
  'sans',
];

export function buildTemplatesFromSeeds(
  seeds: TypeTemplateSeed[]
): LetterTemplate[] {
  const result: LetterTemplate[] = [];

  for (const seed of seeds) {
    const pA = PALETTE_PRESETS[seed.paletteA % PALETTE_PRESETS.length];
    const pB = PALETTE_PRESETS[seed.paletteB % PALETTE_PRESETS.length];

    // Slots 1 & 2 preserved identically for backward compatibility with saved links
    result.push({
      id: `${seed.typeId}-1`,
      name: seed.nameA,
      typeId: seed.typeId,
      backgroundGradient: pA.backgroundGradient,
      surfaceColor: pA.surfaceColor,
      primaryColor: pA.primaryColor,
      secondaryColor: pA.secondaryColor,
      textColor: pA.textColor,
      font: seed.fontA,
      particleType: seed.primaryParticle,
      openingAnimation: seed.primaryAnimation,
    });

    result.push({
      id: `${seed.typeId}-2`,
      name: seed.nameB,
      typeId: seed.typeId,
      backgroundGradient: pB.backgroundGradient,
      surfaceColor: pB.surfaceColor,
      primaryColor: pB.primaryColor,
      secondaryColor: pB.secondaryColor,
      textColor: pB.textColor,
      font: seed.fontB,
      particleType: seed.secondaryParticle,
      openingAnimation: seed.secondaryAnimation,
    });

    // Slots 3..10: 8 additional topic-matched animated GIF-style template variants
    const categoryNames =
      (seed.category && EXTRA_SLOT_NAMES_BY_CATEGORY[seed.category]) ||
      DEFAULT_EXTRA_NAMES;

    for (let k = 0; k < 8; k++) {
      const paletteIdx = (seed.paletteA + seed.paletteB + k + 2) % PALETTE_PRESETS.length;
      const p = PALETTE_PRESETS[paletteIdx];
      const anim = EXTRA_ANIM_ORDER[(k + seed.paletteA) % EXTRA_ANIM_ORDER.length];
      const particle = EXTRA_PARTICLE_ORDER[(k + seed.paletteB) % EXTRA_PARTICLE_ORDER.length];
      const font = EXTRA_FONT_ORDER[(k + seed.paletteA) % EXTRA_FONT_ORDER.length];

      result.push({
        id: `${seed.typeId}-${k + 3}`,
        name: categoryNames[k] || DEFAULT_EXTRA_NAMES[k],
        typeId: seed.typeId,
        backgroundGradient: p.backgroundGradient,
        surfaceColor: p.surfaceColor,
        primaryColor: p.primaryColor,
        secondaryColor: p.secondaryColor,
        textColor: p.textColor,
        font,
        particleType: particle,
        openingAnimation: anim,
      });
    }
  }

  return result;
}
