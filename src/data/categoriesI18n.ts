import type { LetterTypeItem } from './categories';

export interface TypeTranslation {
  name: string;
  shortDescription: string;
  sampleText: string;
}

export const CATEGORY_I18N: Record<'ru' | 'en', Record<string, TypeTranslation>> = {
  ru: {
    'sevgi-izhori': { name: 'Признание в любви', shortDescription: 'Для самых тёплых слов от сердца.', sampleText: 'С того дня, как ты появилась в моей жизни, даже обычные дни стали праздником. Я очень сильно тебя люблю.' },
    soginch: { name: 'Скучаю', shortDescription: 'Нежное письмо для тех, кто далеко.', sampleText: 'Сегодня я скучаю по тебе особенно сильно. Скорее бы нам снова встретиться и улыбнуться друг другу.' },
    'turmush-taklifi': { name: 'Предложение руки', shortDescription: 'Самый важный вопрос всей жизни.', sampleText: 'Каждое мгновение рядом с тобой бесценно. Я хочу встретить все будущие весны вместе. Выйдешь за меня?' },
    'uchrashuvga-taklif': { name: 'Приглашение на свидание', shortDescription: 'Тёплая встреча или чашка кофе.', sampleText: 'Как насчёт тёплого кофе и неспешной прогулки в эти выходные? Буду очень рад увидеть тебя.' },
    'yillik-sana': { name: 'Годовщина', shortDescription: 'Отметить важную дату вместе.', sampleText: 'Спасибо за каждый месяц и год, пройденные рука об руку. Пусть наша любовь становится только теплее.' },
    uzr: { name: 'Извинение', shortDescription: 'Искренние слова примирения.', sampleText: 'Если я тебя обидел, прости меня от всего сердца. Мне не хочется видеть тебя грустной.' },
    'arazni-yozish': { name: 'Помириться', shortDescription: 'Растопить маленькую обиду.', sampleText: 'Даже когда сердишься, ты милая, но улыбка идёт тебе гораздо больше. Помиримся?' },
    'sevgi-rahmat': { name: 'Спасибо любимым', shortDescription: 'Благодарность за заботу и тепло.', sampleText: 'Спасибо, что понимаешь, поддерживаешь и делаешь каждый день светлее.' },
    'meni-sevasanmi': { name: '«Ты меня любишь?»', shortDescription: 'Игривый и романтичный вопрос.', sampleText: 'У меня есть один очень важный вопрос: твоё сердце тоже бьётся теплее, когда думаешь обо мне?' },
    'kutilmagan-sovga': { name: 'Неожиданный сюрприз', shortDescription: 'Подарить улыбку без повода.', sampleText: 'Сегодня не праздник, но для улыбки повод не нужен. Пусть этот день будет ярким!' },

    'meni-qanchalik-bilasan': { name: '«Как хорошо меня знаешь?»', shortDescription: 'Весёлый тест для друзей.', sampleText: 'Проверим! Сможешь угадать моё любимое блюдо, привычку и любимое время года?' },
    dostimmisan: { name: '«Мы друзья?»', shortDescription: 'Тёплый вопрос о дружбе.', sampleText: 'Время и расстояния меняются, но останемся ли мы настоящими друзьями навсегда?' },
    'dostga-rahmat': { name: 'Спасибо другу', shortDescription: 'За поддержку в трудные дни.', sampleText: 'Спасибо, что всегда рядом и умеешь поддержать в нужную минуту. Мне повезло с таким другом.' },
    'dost-sogindim': { name: 'Скучаю по другу', shortDescription: 'Давно не виделись? Напишите.', sampleText: 'Мы давно не болтали по душам. Очень скучаю по нашему смеху — давай встретимся!' },
    yarashish: { name: 'Примирение друзей', shortDescription: 'Сгладить недопонимание.', sampleText: 'Между нами вышло недопонимание, но наша дружба гораздо важнее. Давай всё забудем!' },
    xotiralar: { name: 'Воспоминания', shortDescription: 'О самых весёлых общих днях.', sampleText: 'Когда вспоминаю наши приключения, до сих пор улыбаюсь. Общие воспоминания — главное богатство.' },
    'sirli-xat': { name: 'Секретное письмо', shortDescription: 'Поделиться маленькой тайной.', sampleText: 'Хочу открыть тебе один секрет, о котором ещё никто не знает...' },
    'omad-tilash': { name: 'Пожелание удачи', shortDescription: 'Поддержка перед важным днём.', sampleText: 'Желаю тебе огромной удачи и спокойствия. Верь в себя — у тебя всё получится!' },
    'kulgili-savol': { name: 'Смешной вопрос', shortDescription: 'Мгновенно поднять настроение.', sampleText: 'Серьёзный вопрос: если нам дадут билеты куда угодно, куда полетим первым делом?' },
    'eng-yaqin-dost': { name: 'Лучший друг', shortDescription: 'Посвящение самому близкому.', sampleText: 'Друзей бывает много, но твоё место особенное. Ты — мой самый надёжный друг.' },

    onaga: { name: 'Маме', shortDescription: 'Самые тёплые слова любимой маме.', sampleText: 'Мамочка, твоя любовь и забота — моя главная опора. Будь всегда здорова и счастлива!' },
    otaga: { name: 'Папе', shortDescription: 'Благодарность и уважение отцу.', sampleText: 'Папа, спасибо за мудрые советы и поддержку. Я всегда тобой горжусь!' },
    buviga: { name: 'Бабушке', shortDescription: 'С теплом для любимой бабушки.', sampleText: 'Бабушка, люблю твой уют и добрые истории. Крепкого здоровья и долгих лет!' },
    boboga: { name: 'Дедушке', shortDescription: 'Уважение мудрому дедушке.', sampleText: 'Дедушка, твои слова всегда в моём сердце. Береги себя, здоровья тебе!' },
    akaga: { name: 'Старшему брату', shortDescription: 'Благодарность за защиту и опору.', sampleText: 'Брат, спасибо, что с детства был рядом и защищал. Желаю удачи во всех делах!' },
    ukaga: { name: 'Младшему брату', shortDescription: 'Тёплое напутствие младшему брату.', sampleText: 'У тебя впереди большие победы. Не останавливайся — я всегда в тебя верю!' },
    opaga: { name: 'Старшей сестре', shortDescription: 'Сестре и лучшей подруге.', sampleText: 'Сестрёнка, спасибо, что ты всегда выслушаешь и поймёшь. Пусть сбудутся все мечты!' },
    singilga: { name: 'Младшей сестре', shortDescription: 'Лучику радости всей семьи.', sampleText: 'Ты — главная радость нашего дома. Пусть твоя улыбка никогда не угасает!' },
    farzandga: { name: 'Ребёнку', shortDescription: 'Гордость и безграничная любовь.', sampleText: 'Дорогой мой, мы бесконечно гордимся каждым твоим шагом. Мы очень тебя любим!' },
    'turmush-ortogiga': { name: 'Супругу(е)', shortDescription: 'Любовь и благодарность половинке.', sampleText: 'Спасибо за наш уютный дом и твоё терпение. Самое счастливое место — рядом с тобой.' },

    'tugilgan-kun-xati': { name: 'С днём рождения', shortDescription: 'Яркое поздравление с праздником.', sampleText: 'С днём рождения! Пусть новый год жизни принесёт здоровье, счастье и исполнение желаний!' },
    'tugilgan-kun-savoli': { name: 'Вопрос имениннику', shortDescription: 'Тёплый вопрос в день рождения.', sampleText: 'Какую самую заветную мечту ты хочешь исполнить в новом году жизни?' },
    'yangi-yil': { name: 'Новый год', shortDescription: 'Волшебное новогоднее поздравление.', sampleText: 'С Новым годом! Пусть он принесёт мир, уют и много счастливых событий!' },
    navroz: { name: 'Навруз', shortDescription: 'С праздником весны и обновления.', sampleText: 'С праздником Навруз! Пусть весна принесёт свет, достаток и хорошее настроение!' },
    '8-mart': { name: '8 марта', shortDescription: 'Поздравление с праздником весны.', sampleText: 'С 8 Марта! Пусть жизнь будет яркой, как весна, и полной тепла и улыбок!' },
    '14-yanvar': { name: '14 января', shortDescription: 'День защитников Родины.', sampleText: 'Поздравляю с 14 января! Желаю силы духа, здоровья и больших успехов!' },
    'ramazon-hayiti': { name: 'Рамадан хайит', shortDescription: 'Добрые пожелания в светлый праздник.', sampleText: 'С праздником Рамадан хайит! Мира, добра и благополучия вашему дому!' },
    'qurbon-hayiti': { name: 'Курбан хайит', shortDescription: 'Поздравление с великим праздником.', sampleText: 'С праздником Курбан хайит! Пусть в семье царят согласие, тепло и достаток!' },
    'ustozlar-kuni': { name: 'День учителя', shortDescription: 'Благодарность дорогим педагогам.', sampleText: 'Дорогой учитель, спасибо за знания и терпение! С праздником вас!' },
    'mustaqillik-kuni': { name: 'День независимости', shortDescription: 'Главный государственный праздник.', sampleText: 'С Днём независимости! Мирного неба, процветания и радости каждому дому!' },

    'toy-tabrigi': { name: 'Свадебное поздравление', shortDescription: 'Добрые пожелания молодожёнам.', sampleText: 'Совет да любовь! Пусть ваша семья будет полна тепла, уважения и счастья!' },
    'toyga-taklifnoma': { name: 'Приглашение на свадьбу', shortDescription: 'Позвать близких на важный день.', sampleText: 'Будем счастливы видеть вас рядом в самый важный день нашей жизни!' },
    'farzand-tugilishi': { name: 'Рождение малыша', shortDescription: 'Поздравление с пополнением.', sampleText: 'Поздравляю с рождением малыша! Крепкого здоровья и светлой дороги!' },
    bitiruv: { name: 'Выпускной', shortDescription: 'Поздравление выпускнику.', sampleText: 'С окончанием учёбы! Впереди новые горизонты и большие достижения!' },
    'oqishga-kirish': { name: 'Поступление', shortDescription: 'Поздравить нового студента.', sampleText: 'Поздравляю с поступлением! Твой труд дал отличный результат — так держать!' },
    'yangi-ish': { name: 'Новая работа', shortDescription: 'Удачи на новом этапе карьеры.', sampleText: 'С новой работой! Пусть этот этап принесёт рост, вдохновение и достойные победы!' },
    'yangi-uy': { name: 'Новоселье', shortDescription: 'Тёплое пожелание новому дому.', sampleText: 'С новосельем! Пусть в этом доме всегда звучит смех и живёт благополучие!' },
    'oq-yol': { name: 'Доброго пути', shortDescription: 'Пожелание перед поездкой.', sampleText: 'Доброго пути! Лёгкой дороги и самых ярких впечатлений!' },
    'tez-sogay': { name: 'Выздоравливай', shortDescription: 'Поддержка и пожелание здоровья.', sampleText: 'Скорее поправляйся! Отдыхай, береги себя — скоро снова будешь полон сил!' },
    motivatsiya: { name: 'Мотивация', shortDescription: 'Слова веры и поддержки.', sampleText: 'Даже маленькие шаги ведут к большой цели. Продолжай — у тебя всё получится!' },
  },
  en: {
    'sevgi-izhori': { name: 'Love confession', shortDescription: 'Express your warmest feelings honestly.', sampleText: 'Since the day you entered my life, even ordinary days feel bright. I truly love you.' },
    soginch: { name: 'Missing you', shortDescription: 'A gentle note for someone far away.', sampleText: 'I miss you more than usual today. I cannot wait to see your smile again soon.' },
    'turmush-taklifi': { name: 'Marriage proposal', shortDescription: 'The most meaningful question of a lifetime.', sampleText: 'Every moment with you means the world to me. Will you share every season ahead with me and marry me?' },
    'uchrashuvga-taklif': { name: 'Date invitation', shortDescription: 'Invite someone for coffee or an evening walk.', sampleText: 'Would you like to grab warm coffee and go for a quiet walk this weekend? It would make my week.' },
    'yillik-sana': { name: 'Anniversary', shortDescription: 'Celebrate your special milestone together.', sampleText: 'Thank you for every month and year we have shared. May our love keep growing warmer.' },
    uzr: { name: 'Apology', shortDescription: 'A sincere note to make things right.', sampleText: 'If I hurt you, I am truly sorry. I never want to be the reason you feel sad.' },
    'arazni-yozish': { name: 'Make up', shortDescription: 'Gently melt away a small sulk.', sampleText: 'Even when upset you are adorable, yet your smile suits you far better. Can we make up?' },
    'sevgi-rahmat': { name: 'Thank you, love', shortDescription: 'Gratitude for daily care and warmth.', sampleText: 'Thank you for understanding me, supporting me, and brightening every ordinary day.' },
    'meni-sevasanmi': { name: '"Do you love me?"', shortDescription: 'A playful romantic question.', sampleText: 'I have one small yet very important question: do you feel the same warmth for me?' },
    'kutilmagan-sovga': { name: 'Surprise note', shortDescription: 'Share joy without needing a special occasion.', sampleText: 'No holiday today — just wanted to bring a smile to your face and brighten your day.' },

    'meni-qanchalik-bilasan': { name: '"How well do you know me?"', shortDescription: 'A fun friendship quiz.', sampleText: 'Let us test it! Can you guess my favorite food, habit, and favorite season?' },
    dostimmisan: { name: '"Are we friends?"', shortDescription: 'A sweet reminder of friendship.', sampleText: 'Time and distance may change, yet will we stay true friends through it all?' },
    'dostga-rahmat': { name: 'Thanks, friend', shortDescription: 'For always showing up when it counts.', sampleText: 'Thank you for always listening and standing by my side. I am lucky to have a friend like you.' },
    'dost-sogindim': { name: 'Miss my friend', shortDescription: 'Send a note to an old friend.', sampleText: 'It has been way too long since our last long chat. Let us catch up soon!' },
    yarashish: { name: 'Making peace', shortDescription: 'Smooth over a misunderstanding between friends.', sampleText: 'We had a misunderstanding, yet our friendship matters so much more. Let us start fresh!' },
    xotiralar: { name: 'Memories', shortDescription: 'Recall your funniest shared adventures.', sampleText: 'Thinking back on our adventures still makes me laugh. Shared memories are our best treasure.' },
    'sirli-xat': { name: 'Secret letter', shortDescription: 'Share a little secret or confession.', sampleText: 'I want to tell you a tiny secret I have not shared with anyone else yet...' },
    'omad-tilash': { name: 'Good luck', shortDescription: 'Cheer someone on before a big day.', sampleText: 'Wishing you great luck and calm confidence today. Believe in yourself — you have got this!' },
    'kulgili-savol': { name: 'Funny question', shortDescription: 'Lift the mood right away.', sampleText: 'Serious question: if we got free tickets anywhere tomorrow, where should we fly first?' },
    'eng-yaqin-dost': { name: 'Best friend', shortDescription: 'Dedicated to your closest companion.', sampleText: 'People come and go, yet your place is unmatched. Thank you for being my best friend.' },

    onaga: { name: 'To Mom', shortDescription: 'Heartfelt words for a loving mother.', sampleText: 'Mom, your love and prayers are my strongest anchor. Wishing you health and endless smiles!' },
    otaga: { name: 'To Dad', shortDescription: 'Respect and gratitude for your father.', sampleText: 'Dad, thank you for your guidance and steady support. I am always proud of you!' },
    buviga: { name: 'To Grandma', shortDescription: 'Warm wishes for your dearest grandmother.', sampleText: 'Grandma, I treasure your warmth and stories. Wishing you great health and long joyful years!' },
    boboga: { name: 'To Grandpa', shortDescription: 'Deep respect for your wise grandfather.', sampleText: 'Grandpa, your wisdom stays with me always. Wishing you strength, peace, and health!' },
    akaga: { name: 'To Older Brother', shortDescription: 'Thanks for always having your back.', sampleText: 'Brother, thank you for protecting and supporting me since childhood. Wishing you success!' },
    ukaga: { name: 'To Younger Brother', shortDescription: 'Encouragement for your little brother.', sampleText: 'Huge opportunities await you. Keep going — I believe in you completely!' },
    opaga: { name: 'To Older Sister', shortDescription: 'To a sister and lifelong confidante.', sampleText: 'Sister, thank you for always understanding me like a best friend. May every dream come true!' },
    singilga: { name: 'To Younger Sister', shortDescription: 'To the bright joy of your home.', sampleText: 'You bring so much light to our family. May your laughter never fade!' },
    farzandga: { name: 'To My Child', shortDescription: 'Pride and endless love for your child.', sampleText: 'Dear child, every small step you take fills us with pride. We love you more than words can say.' },
    'turmush-ortogiga': { name: 'To Spouse', shortDescription: 'Love and thanks to your life partner.', sampleText: 'Thank you for the warm home we built together. The happiest place is right beside you.' },

    'tugilgan-kun-xati': { name: 'Birthday letter', shortDescription: 'A bright unforgettable birthday greeting.', sampleText: 'Happy Birthday! May this new year bring health, joy, and dreams come true!' },
    'tugilgan-kun-savoli': { name: 'Birthday question', shortDescription: 'A fun wish question for the birthday star.', sampleText: 'Happy Birthday! What is the biggest dream you hope to achieve this new year?' },
    'yangi-yil': { name: 'New Year', shortDescription: 'A magical New Year greeting.', sampleText: 'Happy New Year! May it fill your home with peace, warmth, and joyful moments!' },
    navroz: { name: 'Navruz', shortDescription: 'Celebrate spring and renewal.', sampleText: 'Happy Navruz! May spring bring light, abundance, and fresh happy beginnings!' },
    '8-mart': { name: 'March 8', shortDescription: 'Warm spring celebration wishes.', sampleText: 'Happy March 8! May your days be as bright as spring and full of warmth and smiles!' },
    '14-yanvar': { name: 'January 14', shortDescription: 'Defenders of the Homeland Day greeting.', sampleText: 'Happy January 14! Wishing you strength, health, peace, and great achievements!' },
    'ramazon-hayiti': { name: 'Eid al-Fitr', shortDescription: 'Warm prayers and holiday wishes.', sampleText: 'Eid Mubarak! May peace, kindness, and blessings fill your home!' },
    'qurbon-hayiti': { name: 'Eid al-Adha', shortDescription: 'Heartfelt greetings for the holiday.', sampleText: 'Eid Mubarak! Wishing serenity, family warmth, and abundance to you!' },
    'ustozlar-kuni': { name: 'Teachers Day', shortDescription: 'Gratitude for inspiring mentors.', sampleText: 'Dear teacher, thank you for your patience and knowledge. Happy Teachers Day!' },
    'mustaqillik-kuni': { name: 'Independence Day', shortDescription: 'Warm wishes for our national holiday.', sampleText: 'Happy Independence Day! Wishing clear skies, peace, and joy to every home!' },

    'toy-tabrigi': { name: 'Wedding wishes', shortDescription: 'Warm wishes for the happy couple.', sampleText: 'Congratulations on your wedding! May your home be filled with love, trust, and joy!' },
    'toyga-taklifnoma': { name: 'Wedding invitation', shortDescription: 'Invite loved ones to share your day.', sampleText: 'We would be honored to have you beside us on the happiest day of our lives!' },
    'farzand-tugilishi': { name: 'New baby', shortDescription: 'Celebrate the arrival of a little one.', sampleText: 'Congratulations on your newborn! Wishing health, happiness, and a bright future!' },
    bitiruv: { name: 'Graduation', shortDescription: 'Cheer on a proud graduate.', sampleText: 'Happy Graduation! One milestone is complete and even brighter journeys lie ahead!' },
    'oqishga-kirish': { name: 'University admission', shortDescription: 'Congratulate a new student.', sampleText: 'Congratulations on getting admitted! Your hard work paid off — enjoy the journey!' },
    'yangi-ish': { name: 'New job', shortDescription: 'Celebrate a fresh career milestone.', sampleText: 'Congrats on your new job! Wishing growth, inspiring projects, and great success!' },
    'yangi-uy': { name: 'New home', shortDescription: 'Warm wishes for a new house.', sampleText: 'Congratulations on your new home! May laughter, peace, and warmth live here always!' },
    'oq-yol': { name: 'Safe travels', shortDescription: 'Good wishes before a journey.', sampleText: 'Safe travels! May your trip be smooth and filled with unforgettable memories!' },
    'tez-sogay': { name: 'Get well soon', shortDescription: 'Send warmth and healing wishes.', sampleText: 'Wishing you a speedy recovery! Rest well — you will be back smiling brightly soon!' },
    motivatsiya: { name: 'Motivation', shortDescription: 'Encouragement and quiet strength.', sampleText: 'Small steps still lead to big results. Keep going — you have done hard things before!' },
  },
};

export function getLocalizedLetterType(
  item: LetterTypeItem,
  lang: 'uz' | 'ru' | 'en'
): LetterTypeItem {
  if (lang === 'uz') return item;
  const translated = CATEGORY_I18N[lang][item.id];
  if (!translated) return item;
  return {
    ...item,
    name: translated.name,
    shortDescription: translated.shortDescription,
    sampleText: translated.sampleText,
  };
}
