/**
 * Rich preview text for auto-generated starter lessons (by language + order).
 * Order 1 = alphabet/script & sounds, 2 = greetings, 3 = core vocabulary.
 */

type ContentBlock = { type: 'text'; data: { title: string; body: string } };

const alphabetBodies: Record<string, string> = {
  es: `Spanish uses the Latin alphabet with one extra letter: ñ.

Letters: A B C D E F G H I J K L M N Ñ O P Q R S T U V W X Y Z

Special pairs: ch (che), ll (elle), rr (erre doble — rolled R between vowels).

Vowels (a e i o u) are almost always pronounced clearly — good news for reading aloud.

Practice reading: ma–me–mi–mo–mu, la–le–li–lo–lu, pa–pe–pi–po–pu.`,

  fr: `French uses the Latin alphabet with accents that change sound or meaning:
é è ê ë à â ä ô ö ù û ü ç

Letters A–Z (same names as English with French pronunciation). Nasal vowels an, in, on, un are spelled with vowel + n/m.

Try syllables: ba be bi bo bu, ta te ti to tu, ma me mi mo mu.

Silent final consonants are common (e.g. Paris, temps) — focus on vowel quality first.`,

  de: `German uses the Latin alphabet plus Ä Ö Ü and ß (Eszett, “sharp s”).

A B C D E F G H I J K L M N O P Q R S T U V W X Y Z  Ä Ö Ü ß

Umlauts: ä (ae), ö (oe-like), ü (ue-like). ch after i/e (“ich”), ch after a/o/u (“Bach”).

Practice: der–die–das, Haus, Straße, Grüße.`,

  it: `Italian uses the Latin alphabet (21 letters used in native words: no j, k, w, x, y except in loanwords).

A B C D E F G H I L M N O P Q R S T U V Z

C and G change before e/i (ce/ci, ge/gi vs ca/co/cu, ga/go/gu). gl and gn have special sounds (gli, gnocchi).

Stress is often on the second-to-last syllable unless marked with an accent (città, perché).`,

  pt: `Portuguese uses the Latin alphabet with ç, ã, õ, á, à, â, é, ê, í, ó, ô, ú and nasal vowels (ão, ões).

Brazil vs Portugal pronunciation differs; both share the same letters.

Practice nasals: não, coração, amanhã. R can be guttural (rr) or tapped (single r between vowels).`,

  ja: `Japanese has three writing systems used together:
• Hiragana (ひらがな) — native words: あ い う え お か き く け こ …
• Katakana (カタカナ) — foreign words: ア イ ウ エ オ …
• Kanji (漢字) — meaning-bearing characters from Chinese.

Start with hiragana rows: あいうえお, かきくけこ, さしすせそ …

Each kana is one syllable (morae). Long vowels matter (おばあさん vs おばさん).`,

  ko: `Korean uses Hangul (한글) — an alphabet arranged in syllable blocks.

Consonants: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ (each has plain/tense/aspirated variants).

Vowels: ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ …

Example syllables: 가 나 다 라 마 바 사 아 자 차 카 타 파 하

Blocks combine jamo: 한 = ㅎ+ㅏ+ㄴ, 글 = ㄱ+ㅡ+ㄹ.`,

  zh: `Chinese uses characters (汉字). Beginners learn Pinyin (romanization) for pronunciation.

Initials: b p m f d t n l g k h j q x zh ch sh r z c s y w
Finals combine with tones: ā á ǎ à (tone marks are essential).

Example syllables: ma (妈 mother / 马 horse — tone matters), ni hao (你好 hello).

This lesson focuses on Pinyin + a few high-frequency characters: 一 二 三 你好 谢谢.`,

  hi: `Hindi is written in Devanagari (देवनागरी).

Vowels (स्वर): अ आ इ ई उ ऊ ए ऐ ओ औ ऋ
Consonants (व्यंजन): क ख ग घ ङ च छ ज झ ञ …

Each consonant implies a short “a” unless a vowel sign is attached: क = ka, का = kā, कि = ki.

Practice: क ख ग, म न प, र ल स. Read simple words: नमस्ते, धन्यवाद, मैं, आप.`,

  ar: `Arabic uses a right-to-left script (العربية). Letters change shape by position (isolated, initial, medial, final).

Main letters: ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي

Long vowels: ا (aa), و (uu/w), ي (ii/y). Short vowels are often written as diacritics in learning texts.

Practice connecting forms: بَب (bab), كِتَاب (kitaab — book).`,

  ru: `Russian uses the Cyrillic alphabet (33 letters):

А Б В Г Д Е Ё Ж З И Й К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Ъ Ы Ь Э Ю Я

Lookalikes: В = V sound, Р = R, Н = N, У = U, С = S.

Practice: ма–ме–ми–мо–му, привет (privet — hi), спасибо (spasibo — thanks).`,

  en: `English uses the Latin alphabet (26 letters).

Vowels: A E I O U (sometimes Y). Consonants include digraphs: ch, sh, th, ph, wh.

Upper vs lower case matters for names and sentence starts.

Practice short vowels: cat, pet, kit, cot, cut — then consonant blends: bl, cr, sp, str.`
};

const greetingBodies: Record<string, string> = {
  es: `Essential phrases:
• Hola — Hello
• Buenos días / Buenas tardes / Buenas noches — Good morning / afternoon / evening
• ¿Cómo estás? / ¿Qué tal? — How are you?
• Mucho gusto — Nice to meet you
• Por favor / Gracias / De nada — Please / Thanks / You're welcome
• Me llamo… / Soy de… — My name is… / I'm from…`,

  fr: `Essential phrases:
• Bonjour / Bonsoir — Hello / Good evening
• Salut — Hi (informal)
• Comment ça va ? / Ça va — How are you? / Fine
• Enchanté(e) — Nice to meet you
• S'il vous plaît / Merci / De rien — Please / Thanks / You're welcome
• Je m'appelle… / Je viens de… — My name is… / I'm from…`,

  de: `Essential phrases:
• Hallo / Guten Tag / Guten Abend — Hello / Good day / Good evening
• Wie geht's? / Gut, danke — How are you? / Good, thanks
• Freut mich — Nice to meet you
• Bitte / Danke / Bitte schön — Please / Thanks / You're welcome
• Ich heiße… / Ich komme aus… — My name is… / I'm from…`,

  it: `Essential phrases:
• Ciao / Buongiorno / Buonasera — Hi / Good morning / Good evening
• Come stai? / Bene, grazie — How are you? / Fine, thanks
• Piacere — Nice to meet you
• Per favore / Grazie / Prego — Please / Thanks / You're welcome
• Mi chiamo… / Vengo da… — My name is… / I'm from…`,

  pt: `Essential phrases:
• Olá / Bom dia / Boa tarde / Boa noite — Hello / Good morning / afternoon / night
• Tudo bem? / Sim, obrigado/a — All good? / Yes, thanks
• Muito prazer — Nice to meet you
• Por favor / Obrigado/Obrigada / De nada — Please / Thanks / You're welcome
• Meu nome é… / Sou de… — My name is… / I'm from…`,

  ja: `Essential phrases:
• こんにちは (konnichiwa) — Hello (daytime)
• はじめまして (hajimemashite) — Nice to meet you
• よろしくおねがいします (yoroshiku onegaishimasu) — Please treat me well / nice to work with you
• ありがとう (arigatō) — Thanks
• すみません (sumimasen) — Excuse me / sorry
• わたしは…です (watashi wa … desu) — I am …`,

  ko: `Essential phrases:
• 안녕하세요 (annyeonghaseyo) — Hello (polite)
• 만나서 반갑습니다 (mannaseo bangapseumnida) — Nice to meet you
• 감사합니다 (gamsahamnida) — Thank you
• 죄송합니다 (joesonghamnida) — I'm sorry
• 저는 …입니다 (jeoneun … imnida) — I am …`,

  zh: `Essential phrases:
• 你好 (nǐ hǎo) — Hello
• 很高兴认识你 (hěn gāoxìng rènshi nǐ) — Nice to meet you
• 谢谢 (xièxie) — Thank you
• 不客气 (bú kèqi) — You're welcome
• 对不起 (duìbuqǐ) — Sorry
• 我叫… (wǒ jiào …) — My name is …`,

  hi: `Essential phrases:
• नमस्ते (namaste) — Hello / respect
• आप कैसे हैं? (āp kaise hain?) — How are you? (formal)
• मैं ठीक हूँ (main ṭhīk hūn) — I'm fine
• धन्यवाद (dhanyavād) — Thank you
• कृपया (kripayā) — Please
• मेरा नाम … है (merā nām … hai) — My name is …`,

  ar: `Essential phrases:
• السلام عليكم (as-salāmu ʿalaykum) — Peace upon you (hello)
• أهلاً وسهلاً (ahlan wa sahlan) — Welcome
• كيف حالك؟ (kayfa ḥāluk?) — How are you?
• شكراً (shukran) — Thanks
• من فضلك (min faḍlik) — Please
• اسمي… (ismī…) — My name is…`,

  ru: `Essential phrases:
• Здравствуйте (zdrastvuyte) — Hello (formal)
• Привет (privet) — Hi (informal)
• Как дела? / Хорошо — How are you? / Good
• Очень приятно — Nice to meet you
• Пожалуйста / Спасибо / Пожалуйста — Please / Thanks / You're welcome
• Меня зовут… / Я из… — My name is… / I'm from…`,

  en: `Essential phrases:
• Hello / Hi / Good morning — Greetings
• How are you? / I'm well, thanks — Checking in
• Nice to meet you — Introductions
• Please / Thank you / You're welcome — Politeness
• My name is… / I'm from… — About yourself`
};

const vocabularyBodies: Record<string, string> = {
  es: `Theme: people, places, time
• sí / no — yes / no
• aquí / allí — here / there
• hoy / mañana — today / tomorrow
• casa / escuela / trabajo — home / school / work
• amigo / familia — friend / family
• comer / beber / dormir — to eat / drink / sleep

Build short sentences: Yo como en casa. Ellos estudian mañana.`,

  fr: `Theme: people, places, time
• oui / non — yes / no
• ici / là — here / there
• aujourd'hui / demain — today / tomorrow
• maison / école / travail — home / school / work
• ami / famille — friend / family
• manger / boire / dormir — to eat / drink / sleep

Short sentences: Je mange à la maison. Ils étudient demain.`,

  de: `Theme: people, places, time
• ja / nein — yes / no
• hier / dort — here / there
• heute / morgen — today / tomorrow
• Haus / Schule / Arbeit — home / school / work
• Freund / Familie — friend / family
• essen / trinken / schlafen — to eat / drink / sleep

Short sentences: Ich esse zu Hause. Sie lernen morgen.`,

  it: `Theme: people, places, time
• sì / no — yes / no
• qui / lì — here / there
• oggi / domani — today / tomorrow
• casa / scuola / lavoro — home / school / work
• amico / famiglia — friend / family
• mangiare / bere / dormire — to eat / drink / sleep`,

  pt: `Theme: people, places, time
• sim / não — yes / no
• aqui / ali — here / there
• hoje / amanhã — today / tomorrow
• casa / escola / trabalho — home / school / work
• amigo / família — friend / family
• comer / beber / dormir — to eat / drink / sleep`,

  ja: `Theme: basics
• はい / いいえ — yes / no
• ここ / そこ — here / there
• きょう / あした — today / tomorrow
• いえ / がっこう / しごと — home / school / work
• ともだち / かぞく — friend / family
• たべる / のむ / ねる — to eat / drink / sleep`,

  ko: `Theme: basics
• 네 / 아니요 — yes / no
• 여기 / 거기 — here / there
• 오늘 / 내일 — today / tomorrow
• 집 / 학교 / 일 — home / school / work
• 친구 / 가족 — friend / family
• 먹다 / 마시다 / 자다 — to eat / drink / sleep`,

  zh: `Theme: basics
• 是 / 不是 — yes / no (in context)
• 这里 / 那里 — here / there
• 今天 / 明天 — today / tomorrow
• 家 / 学校 / 工作 — home / school / work
• 朋友 / 家人 — friend / family
• 吃 / 喝 / 睡觉 — eat / drink / sleep`,

  hi: `Theme: basics
• हाँ / नहीं — yes / no
• यहाँ / वहाँ — here / there
• आज / कल — today / tomorrow
• घर / स्कूल / काम — home / school / work
• दोस्त / परिवार — friend / family
• खाना / पीना / सोना — to eat / drink / sleep`,

  ar: `Theme: basics
• نعم / لا — yes / no
• هنا / هناك — here / there
• اليوم / غداً — today / tomorrow
• بيت / مدرسة / عمل — home / school / work
• صديق / عائلة — friend / family
• أكل / شرب / نوم — eat / drink / sleep`,

  ru: `Theme: basics
• да / нет — yes / no
• здесь / там — here / there
• сегодня / завтра — today / tomorrow
• дом / школа / работа — home / school / work
• друг / семья — friend / family
• есть / пить / спать — to eat / drink / sleep`,

  en: `Theme: people, places, time
• yes / no
• here / there
• today / tomorrow
• home / school / work
• friend / family
• eat / drink / sleep

Short sentences: I eat at home. They study tomorrow.`
};

function pick(lang: string, map: Record<string, string>, fallbackLang = 'en'): string {
  return map[lang] || map[fallbackLang] || '';
}

export function getStarterLessonContent(languageCode: string, order: number): ContentBlock[] {
  const lang = languageCode.toLowerCase();

  if (order === 1) {
    const body = pick(lang, alphabetBodies);
    return [
      {
        type: 'text',
        data: {
          title: 'What you will learn',
          body: 'Letters, spelling patterns, and how to read aloud — the foundation for everything else in this language.'
        }
      },
      {
        type: 'text',
        data: {
          title: 'Alphabet & sounds reference',
          body
        }
      }
    ];
  }

  if (order === 2) {
    const body = pick(lang, greetingBodies);
    return [
      {
        type: 'text',
        data: {
          title: 'What you will learn',
          body: 'First real conversations: greet people, introduce yourself, and use polite phrases.'
        }
      },
      {
        type: 'text',
        data: {
          title: 'Phrases & patterns',
          body
        }
      }
    ];
  }

  if (order === 3) {
    const body = pick(lang, vocabularyBodies);
    return [
      {
        type: 'text',
        data: {
          title: 'What you will learn',
          body: 'High-frequency words grouped by theme so you can form simple sentences right away.'
        }
      },
      {
        type: 'text',
        data: {
          title: 'Core word groups',
          body
        }
      }
    ];
  }

  return [
    {
      type: 'text',
      data: {
        title: 'Lesson overview',
        body: 'Work through exercises in the app and practice speaking and writing regularly.'
      }
    }
  ];
}
