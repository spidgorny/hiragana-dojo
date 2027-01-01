export type Language = "en" | "ru";

export const GITHUB_REPO_URL = "https://github.com/spidgorny/hiragana-dojo";

/**
 * Detects preferred UI language from browser locales.
 * Returns "ru" if Russian appears before English; defaults to "en".
 */
export function detectBrowserLanguage(
  languages: readonly string[] | null | undefined = typeof navigator !== "undefined"
    ? navigator.languages
    : undefined,
  fallbackLang: string | null | undefined = typeof navigator !== "undefined"
    ? navigator.language
    : undefined,
): Language {
  const candidates: string[] = [];
  if (languages && languages.length > 0) {
    candidates.push(...languages);
  }
  if (fallbackLang) {
    candidates.push(fallbackLang);
  }

  for (const locale of candidates) {
    const normalized = locale.trim().toLowerCase();
    if (normalized.startsWith("ru")) return "ru";
    if (normalized.startsWith("en")) return "en";
  }

  return "en";
}

export function formatSignedDeltaLocalized(deltaMs: number, lang: Language): string {
  const absSec = (Math.abs(deltaMs) / 1000).toFixed(1);
  if (lang === "ru") {
    if (deltaMs < -50) return `-${absSec}с впереди`;
    if (deltaMs > 50) return `+${absSec}с позади`;
    return "Вровень";
  }
  if (deltaMs < -50) return `-${absSec}s ahead`;
  if (deltaMs > 50) return `+${absSec}s behind`;
  return "Even pace";
}

export const RANK_NAMES_RU: Record<string, string> = {
  "White Belt": "Белый пояс",
  "Yellow Belt": "Жёлтый пояс",
  "Orange Belt": "Оранжевый пояс",
  "Green Belt": "Зелёный пояс",
  "Blue Belt": "Синий пояс",
  "Brown Belt": "Коричневый пояс",
  "Black Belt": "Чёрный пояс",
  "Dojo Master": "Мастер додзё",
};

export const BADGE_TRANSLATIONS_RU: Record<string, { name: string; description: string }> = {
  "first-clear": {
    name: "Первое прохождение",
    description: "Завершите свой первый забег в Hiragana Dojo.",
  },
  "sub-90": {
    name: "Спринт <90с",
    description: "Пройдите базовый спринт 46 или испытание дня быстрее 90 секунд.",
  },
  "sub-60": {
    name: "Спринт <60с",
    description: "Пройдите базовый спринт 46 или испытание дня быстрее 60 секунд.",
  },
  flawless: {
    name: "Безупречно",
    description: "Завершите полный спринт или испытание дня со 100% точностью (0 ошибок).",
  },
  "streak-3": {
    name: "Серия 3 дня",
    description: "Завершайте минимум один забег 3 дня подряд.",
  },
  "streak-7": {
    name: "Серия 7 дней",
    description: "Завершайте минимум один забег 7 дней подряд.",
  },
  "group-master": {
    name: "Мастер группы",
    description: "Освойте каждый знак в любой группе похожих (ср. <1с, ≥90% точн.).",
  },
  "dakuten-unlocked": {
    name: "Звонкий путь",
    description: "Откройте набор Дакутэн и хандакутэн (25 знаков).",
  },
  "combos-unlocked": {
    name: "Мастер сочетаний",
    description: "Откройте набор сочетаний Ёон (33 знака).",
  },
};

export const GROUP_NAMES_RU: Record<string, string> = {
  // Hiragana (12)
  "crossed-loops": "Перекрестные петли",
  "right-leg": "Высокая палочка + ножка",
  "crossbar-loop": "Перекладина + петля",
  "curled-tails": "Загнутые хвостики",
  "mirror-curves": "Зеркальные дуги",
  "round-belly": "Стержень + круглый животик",
  "twin-strokes": "Парные штрихи",
  "simple-hooks": "Простые крючки и изгибы",
  "top-cap": "Шляпка сверху",
  "slash-side": "Косая черта + боковой штрих",
  "crossed-frames": "Перекрещенные рамки",
  "distinctive-solos": "Уникальные формы",
  // Katakana (11)
  "kata-dots-sweep": "Точки + плавная дуга",
  "kata-hood-curve": "Козырёк + дуга",
  "kata-box-frames": "Квадратные рамки",
  "kata-top-sweep": "Верхняя черта + хвост",
  "kata-angles": "Острые углы",
  "kata-twin-legs": "Парные ножки",
  "kata-bars": "Горизонтальные полосы",
  "kata-crosses": "Кресты и крючки",
  "kata-t-frames": "Т-образные рамки",
  "kata-poles-trees": "Столбы и ветви",
  "kata-minimal": "Минимальные штрихи",
};

export const SENTENCE_TRANSLATIONS_RU: Record<string, string> = {
  // Level 1 (30)
  "l1-sushi": "он ест суши",
  "l1-school": "мы идём в школу",
  "l1-water": "я пью воду",
  "l1-book": "я читаю книгу",
  "l1-tea": "чай тёплый",
  "l1-night": "я рано ложусь спать ночью",
  "l1-cat": "кошка на стуле",
  "l1-dog": "собака бегает в парке",
  "l1-hot": "сегодня очень жарко",
  "l1-friend": "завтра я встречусь с другом",
  "l1-study": "я изучаю японский язык",
  "l1-station": "станция близко отсюда",
  "l1-want-japan": "я хочу поехать в японию",
  "l1-want-eat": "я хочу что-нибудь поесть",
  "l1-want-rest": "я хочу немного отдохнуть",
  "l1-want-speak": "я хочу говорить по-японски",
  "l1-stay-home": "сегодня я хочу остаться дома",
  "l1-wait": "подождите немного, пожалуйста",
  "l1-slowly": "говорите медленнее, пожалуйста",
  "l1-repeat": "повторите ещё раз, пожалуйста",
  "l1-write-here": "напишите здесь, пожалуйста",
  "l1-lets-go": "пойдём вместе",
  "l1-invite-tea": "не хотите ли выпить чаю",
  "l1-lets-rest": "давайте немного отдохнём здесь",
  "l1-what-time": "который сейчас час",
  "l1-how-much": "сколько это стоит",
  "l1-where-go": "куда вы идёте",
  "l1-understand": "я немного понимаю японский",
  "l1-dont-know": "извините, я не очень знаю",
  "l1-not-my-book": "это не моя книга",
  // Level 2 (30)
  "l2-coffee": "я пью кофе",
  "l2-bread": "утром я ем хлеб и яйца",
  "l2-bus": "я еду до станции на автобусе",
  "l2-camera": "она фотографирует на камеру",
  "l2-ramen": "я ел рамен в полдень",
  "l2-anime": "я смотрю аниме по телевизору",
  "l2-konbini": "я покупаю онигири и сок в комбини",
  "l2-phone": "я хочу новый смартфон",
  "l2-cake": "я ем торт в кафе",
  "l2-soccer": "ему очень нравится футбол",
  "l2-hotel": "номер в отеле просторный",
  "l2-supermarket": "я покупаю яблоки и бананы в супермаркете",
  "l2-menu": "покажите, пожалуйста, меню",
  "l2-one-more-coffee": "ещё одну чашку кофе, пожалуйста",
  "l2-card": "можно ли здесь расплатиться картой",
  "l2-call-taxi": "вызовите, пожалуйста, такси",
  "l2-receipt": "можно получить чек",
  "l2-ticket": "я хочу купить билет в кино",
  "l2-beer": "пойдём выпьем пива",
  "l2-dinner": "сегодня я хочу поужинать в ресторане",
  "l2-restroom": "где находится туалет",
  "l2-elevator": "давайте поднимемся на лифте",
  "l2-email": "отправьте, пожалуйста, письмо",
  "l2-photo-permission": "можно сделать фото на смартфон",
  "l2-piano": "он умеет играть на пианино",
  "l2-tennis": "мне нравится теннис",
  "l2-salad": "этот салат очень вкусный",
  "l2-present": "я купил подарок в универмаге",
  "l2-cafe-work": "сегодня я работаю в кафе",
  "l2-steak": "этот стейк дорогой, но вкусный",
  // Level 3 (30)
  "l3-morning": "каждый день я просыпаюсь в семь утра и пью кофе",
  "l3-curry": "на выходных я ем карри с другом в ресторане",
  "l3-taxi": "потому что идёт дождь, я еду домой на такси",
  "l3-news": "я читаю японские новости на компьютере",
  "l3-tokyo": "на следующей неделе я хочу поехать в токио и поесть вкусного рамена",
  "l3-library": "вчера я взял две интересные манги в библиотеке",
  "l3-beach": "на летних каникулах я ездил на море и ел мороженое",
  "l3-gym": "после работы я иду в зал и немного бегаю",
  "l3-cinema": "я посмотрел новый аниме-фильм в кинотеатре",
  "l3-train": "я читаю книгу, слушая радио в поезде",
  "l3-test": "так как завтра тест, я буду заниматься сегодня вечером",
  "l3-bakery": "в японских супермаркетах много вкусного хлеба",
  "l3-better-taxi": "потому что завтра рано вставать, лучше поехать на такси",
  "l3-tired-coffee": "так как я устал, думаю, хочу выпить немного кофе в кафе",
  "l3-plan-kyoto": "в следующем месяце я планирую забронировать отель и поехать в киото",
  "l3-must-reply": "я должен написать ответ на это письмо до вечера",
  "l3-table-permission": "извините, можно сесть за этот столик",
  "l3-guitar": "я умею петь, играя на гитаре",
  "l3-broken-pc": "так как компьютер сломался, я планирую купить новый",
  "l3-passport": "перед поездкой в японию я проверяю паспорт и билет",
  "l3-far-curry": "этот ресторан немного далеко, но карри там лучшее",
  "l3-rain-tennis": "когда дождь закончится, думаю, хочу поиграть в теннис в парке",
  "l3-busy-gym": "на этой неделе много дел, поэтому нет времени идти в зал",
  "l3-checkin": "после регистрации давайте прогуляемся возле отеля",
  "l3-sweet-cake": "поскольку этот торт очень сладкий, он хорошо сочетается с кофе",
  "l3-dept-present": "я иду в универмаг, чтобы купить подарок другу",
  "l3-bus-early": "давайте сядем на автобус пораньше, чтобы не опоздать на поезд",
  "l3-practice-kana": "я тренируюсь каждый день, чтобы уметь читать хирагану и катакану",
  "l3-explain-menu": "если я не пойму меню, объясните, пожалуйста, медленно",
  "l3-cold-ramen": "так как сегодня холодно, думаю, лучше съесть тёплый рамен",
};

export interface TranslationDict {
  metaTitle: string;
  subtitle: string;
  navLearn: string;
  navPlay: string;
  navStats: string;
  navBoard: string;
  fontPrint: string;
  fontHandShort: string;
  fontHand: string;
  fontToggleTitle: string;
  streakUnit: string;
  langToggleTitle: string;
  footerNote: string;
  footerGithub: string;

  // Learn
  learnTitle: string;
  learnSubtitle: string;
  revealAll: string;
  hideAll: string;
  reset: string;
  setBasic: string;
  setKatakana: string;
  setDakuten: string;
  setCombo: string;
  searchPlaceholder: string;
  drillGroup: string;
  drillSet: string;
  drillAllKatakana: string;
  katakanaBannerTitle: string;
  katakanaBannerDesc: string;
  dakutenTitle: string;
  comboTitle: string;
  unlockedStudyOrRace: string;
  dakutenPreviewPrefix: string;
  comboPreviewPrefix: string;
  currentBasicAccLabel: string;
  currentDakutenAccLabel: string;
  notAttemptedYet: string;
  bestSprintDaily: string;
  clickToFlip: string;
  dontConfuseWith: string;
  avgLabel: string;
  accLabel: string;
  masteryNotPracticed: string;
  masteryMastered: string;
  masteryLearning: string;
  masteryNeedsPractice: string;
  masterySlowShort: string;
  masteryUnseen: string;

  // Play / ModeSelector
  lastRun: string;
  viewResults: string;
  customDrillActive: string;
  switchBackModes: string;
  characterSet: string;
  sentenceLevel: string;
  selectGroupsPrompt: string;
  selectedUnit: string;
  startRun: string;
  modeSprint: string;
  modeSprintDesc: string;
  modeMastery: string;
  modeMasteryDesc: string;
  modeLookalike: string;
  modeLookalikeDesc: string;
  modeBlitz: string;
  modeBlitzDesc: string;
  modeDaily: string;
  modeDailyDesc: string;
  modeWords: string;
  modeWordsDesc: string;
  modeSentences: string;
  modeSentencesDesc: string;
  modeTranslate: string;
  modeTranslateDesc: string;
  wordDirectionLabel: string;
  dirJpToRomaji: string;
  dirEnToRomaji: string;
  wordLabel: string;
  wordModeNote: string;
  unlockRequirementDakuten: string;
  unlockRequirementCombo: string;
  hintUnlockDakuten: string;
  hintUnlockCombo: string;
  currentProgressLabel: string;
  trackProgressive: string;
  trackProgressiveDesc: string;
  trackL1: string;
  trackL1Desc: string;
  trackL2: string;
  trackL2Desc: string;
  trackL3: string;
  trackL3Desc: string;
  sentenceEnglishNote: string;
  translateNote: string;
  wordCuesLabel: string;
  peekKanaBtn: string;
  revealWordBtn: string;

  // Arena & Progress
  imeWarning: string;
  streak: string;
  restart: string;
  stop: string;
  speechOnLabel: string;
  speechToggleOnTitle: string;
  speechToggleOffTitle: string;
  replaySentenceTitle: string;
  sentenceLabel: string;
  hintIdleKana: string;
  hintIdleSentence: string;
  hintIdleTranslate: string;
  hintIdleWordJp: string;
  hintIdleWordEn: string;
  hintResume: string;
  hitLabel: string;
  penLabel: string;
  pbGhostTitle: string;
  currentRunAccTitle: string;

  // ResultsDialog
  runComplete: string;
  newPersonalBest: string;
  modeLabel: string;
  xpEarnedSuffix: string;
  closeResults: string;
  hitsCard: string;
  finalTimeCard: string;
  inclLabel: string;
  paceCard: string;
  accuracyCard: string;
  missSingular: string;
  missPlural: string;
  xpGainCard: string;
  unlockedDakutenMsg: string;
  unlockedComboMsg: string;
  unlockProgressTitle: string;
  neededLabel: string;
  bestLabel: string;
  qualifyingNoticeStart: string;
  qualifyingNoticeMid: string;
  qualifyingNoticeEnd: string;
  bestQualifyingLabel: string;
  badgesEarned: string;
  slowestWords: string;
  slowestChars: string;
  missTag: string;
  leaderboardBtn: string;
  trySentencesBtn: string;
  drillSlowestBtn: string;
  retryBtn: string;

  // Charts
  latencyTitle: string;
  latencyLegend: string;
  latencyLegendWord: string;
  answersSuffix: string;
  latencyEmpty: string;
  kpmTitle: string;
  kpmMovingAvg: string;
  kpmPeak: string;
  kpmEmpty: string;
  wpmTitle: string;
  wpmEmpty: string;
  heatmapTitlePrefix: string;
  heatmapMasteredSuffix: string;
  heatmapSubtitle: string;
  heatmapLegendUnseen: string;
  heatmapLegendSlow: string;
  heatmapLegendLearning: string;
  heatmapLegendMastered: string;
  heatmapLookalike: string;
  heatmapNotAttempted: string;
  wordHeatmapTitlePrefix: string;
  wordHeatmapMasteredSuffix: string;
  wordHeatmapSubtitle: string;
  wordHeatmapLegendMastered: string;
  wordHeatmapMaskedNote: string;
  wordHeatmapMasteredDynamic: string;
  wordHeatmapLegendMasteredDynamic: string;
  adaptiveTargetLabel: string;
  wordTargetLabel: string;

  // Stats & Badges
  dojoRank: string;
  xpToNextPrefix: string;
  maxRankAchieved: string;
  dailyStreak: string;
  daySingular: string;
  dayPlural: string;
  bestStreakLabel: string;
  totalRunsLabel: string;
  basicMasteryTitle: string;
  lifetimeLabel: string;
  basicMasteryRule: string;
  badgesTitle: string;
  unlocksAndDataTitle: string;
  unlockedLabel: string;
  lifetimeBasicLabel: string;
  lifetimeDakutenLabel: string;
  unlockAllOverride: string;
  localDataNote: string;
  confirmReset: string;
  cancel: string;
  resetLocalData: string;

  // Leaderboard
  leaderboardTitle: string;
  leaderboardDesc: string;
  playerLabel: string;
  saveNickname: string;
  todayOnly: string;
  loadingScores: string;
  noScoresTitle: string;
  noScoresDesc: string;
  colRank: string;
  colPlayer: string;
  colSet: string;
  colHits: string;
  colFinalTime: string;
  colPace: string;
  colAccuracy: string;
  colDate: string;
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    metaTitle: "Hiragana Dojo — Visual Hiragana & Katakana Speed Trainer",
    subtitle: "Visual lookalikes · speed sprints",
    navLearn: "Learn",
    navPlay: "Play",
    navStats: "Stats",
    navBoard: "Board",
    fontPrint: "Print",
    fontHandShort: "Hand",
    fontHand: "Handwriting",
    fontToggleTitle: "Toggle Print / Handwriting kana font",
    streakUnit: "d",
    langToggleTitle: "Switch language (EN / RU)",
    footerNote: "Progress stays in your browser · Open source on",
    footerGithub: "GitHub",

    learnTitle: "Visual Lookalike Families",
    learnSubtitle:
      "Grouped by shape, not textbook rows. Flip any card to see its romaji, original mnemonic, and confusable twins side by side.",
    revealAll: "Reveal all",
    hideAll: "Hide all",
    reset: "Reset",
    setBasic: "Basic 46",
    setKatakana: "Katakana 46",
    setDakuten: "Dakuten 25",
    setCombo: "Combos 33",
    searchPlaceholder: "Filter kana, romaji, hint...",
    drillGroup: "Drill this group",
    drillSet: "Drill set",
    drillAllKatakana: "Drill all 46 Katakana",
    katakanaBannerTitle: "Katakana Visual Lookalike Families (46)",
    katakanaBannerDesc:
      "All 46 basic katakana grouped by visual traps (like シ/ツ/ソ/ン and コ/ユ/ヨ/ロ). Practice them before mixed katakana sentences.",
    dakutenTitle: "Dakuten & Handakuten (25 voiced kana)",
    comboTitle: "Yōon Combos (33 palatalized sounds)",
    unlockedStudyOrRace: "Unlocked! Study here or race them in Play mode.",
    dakutenPreviewPrefix:
      "Preview freely — unlock in Play mode by clearing Basic 46 Sprint or Daily Challenge at ≥90% accuracy (or toggle Unlock All in Stats).",
    comboPreviewPrefix:
      "Preview freely — unlock in Play mode by clearing Dakuten Sprint or Daily Challenge at ≥90% accuracy (or toggle Unlock All in Stats).",
    currentBasicAccLabel: "Current Basic 46 accuracy",
    currentDakutenAccLabel: "Current Dakuten accuracy",
    notAttemptedYet: "not attempted yet",
    bestSprintDaily: "Best Sprint/Daily",
    clickToFlip: "Click to flip",
    dontConfuseWith: "Don't confuse with",
    avgLabel: "Avg",
    accLabel: "acc",
    masteryNotPracticed: "Not practiced",
    masteryMastered: "Mastered",
    masteryLearning: "Learning",
    masteryNeedsPractice: "Needs practice",
    masterySlowShort: "Slow / error-prone",
    masteryUnseen: "Unseen",

    lastRun: "Last Run",
    viewResults: "View results",
    customDrillActive: "Custom drill active:",
    switchBackModes: "Switch back to normal modes",
    characterSet: "Character set:",
    sentenceLevel: "Sentence level:",
    selectGroupsPrompt: "Select lookalike groups to drill",
    selectedUnit: "selected",
    startRun: "Start Run",
    modeSprint: "46 Sprint",
    modeSprintDesc: "Clear all kana ASAP (+3s per mistake)",
    modeMastery: "Mastery",
    modeMasteryDesc: "Adaptive Leitner focus on slow/missed kana",
    modeLookalike: "Lookalike Drill",
    modeLookalikeDesc: "Pick confusable visual families to master",
    modeBlitz: "60s Blitz",
    modeBlitzDesc: "Max correct answers in 60 seconds",
    modeDaily: "Daily Challenge",
    modeDailyDesc: "Today's seeded sequence for fair comparisons",
    modeWords: "Single Words",
    modeWordsDesc: "Type single Japanese words before full sentences",
    modeSentences: "Sentences",
    modeSentencesDesc: "Type hiragana & katakana sentences word by word",
    modeTranslate: "EN → Romaji",
    modeTranslateDesc: "Given an English phrase, type its romaji word by word",
    wordDirectionLabel: "Prompt:",
    dirJpToRomaji: "Kana → Romaji",
    dirEnToRomaji: "EN → Romaji",
    wordLabel: "Word",
    wordModeNote: "15 words per run drawn from our sentence vocabulary.",
    unlockRequirementDakuten: "unlocks at ≥90% on Basic 46 in 46 Sprint or Daily Challenge",
    unlockRequirementCombo: "unlocks at ≥90% on Dakuten 25 in 46 Sprint or Daily Challenge",
    hintUnlockDakuten: "Clear Basic 46 Sprint/Daily ≥90%",
    hintUnlockCombo: "Clear Dakuten Sprint/Daily ≥90%",
    currentProgressLabel: "Current",
    trackProgressive: "Progressive (L1 → L3)",
    trackProgressiveDesc:
      "6 sentences: starts with simple hiragana, adds everyday katakana, then longer phrases.",
    trackL1: "Level 1 · Hiragana",
    trackL1Desc:
      "Short pure hiragana sentences like “he eats sushi” and “we go to school”.",
    trackL2: "Level 2 · + Katakana",
    trackL2Desc:
      "Everyday sentences mixing hiragana with common katakana loanwords.",
    trackL3: "Level 3 · Longer",
    trackL3Desc:
      "Longer hiragana + katakana sentences for reading fluency and vocabulary.",
    sentenceEnglishNote: "Translation appears in small letters beneath each sentence.",
    translateNote: "Type the romaji word by word. Press Tab to peek at the kana.",
    wordCuesLabel: "Word cues",
    peekKanaBtn: "Peek kana",
    revealWordBtn: "Reveal word",

    imeWarning:
      "Japanese IME detected — switch to Latin/English keyboard to type romaji.",
    streak: "streak",
    restart: "Restart",
    stop: "Stop",
    speechOnLabel: "Audio",
    speechToggleOnTitle: "Auto-speak completed sentences (on)",
    speechToggleOffTitle: "Auto-speak completed sentences (off)",
    replaySentenceTitle: "Listen again",
    sentenceLabel: "Sentence",
    hintIdleKana: "Auto-advances on match · Backspace to edit · Esc to stop",
    hintIdleSentence: "Type romaji for each word · Backspace to edit · Esc to stop",
    hintIdleTranslate:
      "Type romaji word by word · Space ignored · Tab to peek kana · Esc to stop",
    hintIdleWordJp: "Type romaji for the word · Backspace to edit · Esc to stop",
    hintIdleWordEn:
      "Type Japanese romaji · Tab to peek kana · Backspace to edit · Esc to stop",
    hintResume: "Click anywhere or start typing to resume",
    hitLabel: "hit",
    penLabel: "pen.",
    pbGhostTitle: "Your Personal Best ghost pace",
    currentRunAccTitle: "Current run accuracy",

    runComplete: "Run Complete",
    newPersonalBest: "New Personal Best!",
    modeLabel: "Mode",
    xpEarnedSuffix: "XP earned",
    closeResults: "Close results",
    hitsCard: "Hits",
    finalTimeCard: "Final Time",
    inclLabel: "incl.",
    paceCard: "Pace",
    accuracyCard: "Accuracy",
    missSingular: "miss",
    missPlural: "misses",
    xpGainCard: "XP Gain",
    unlockedDakutenMsg: "Unlocked Dakuten & Handakuten (25 voiced kana)!",
    unlockedComboMsg: "Unlocked Yōon Combos (33 palatalized sounds)!",
    unlockProgressTitle: "Unlock",
    neededLabel: "needed",
    bestLabel: "Best",
    qualifyingNoticeStart: "You scored",
    qualifyingNoticeMid: "in",
    qualifyingNoticeEnd:
      "unlocks by clearing 46 Sprint or Daily Challenge at ≥90% accuracy.",
    bestQualifyingLabel: "Best qualifying",
    badgesEarned: "Badges Earned",
    slowestWords: "Slowest / Missed Words",
    slowestChars: "Slowest / Missed Characters",
    missTag: "miss",
    leaderboardBtn: "Leaderboard",
    trySentencesBtn: "Try Sentences",
    drillSlowestBtn: "Drill Slowest",
    retryBtn: "Retry (R)",

    latencyTitle: "Response Time (ms)",
    latencyLegend: "Green <0.9s · Amber <1.8s · Red slow/miss",
    latencyLegendWord: "Green ≤ target · Amber learning · Red miss",
    answersSuffix: "answers",
    latencyEmpty: "Bars appear live as you answer",
    kpmTitle: "Rolling Pace (KPM)",
    kpmMovingAvg: "moving average · Peak",
    kpmPeak: "Peak",
    kpmEmpty: "Answer 2+ kana to trace your live pace",
    wpmTitle: "Rolling Pace (WPM)",
    wpmEmpty: "Answer 2+ words to trace your live pace",
    heatmapTitlePrefix: "Mastery Heatmap",
    heatmapMasteredSuffix: "mastered <1s",
    heatmapSubtitle: "Click any tile to inspect speed, mnemonic & confusable pairs",
    heatmapLegendUnseen: "Unseen",
    heatmapLegendSlow: "Slow",
    heatmapLegendLearning: "Learning",
    heatmapLegendMastered: "<1s Mastered",
    heatmapLookalike: "Look-alike",
    heatmapNotAttempted: "Not attempted yet",
    wordHeatmapTitlePrefix: "Word Mastery Heatmap",
    wordHeatmapMasteredSuffix: "mastered <2.5s",
    wordHeatmapSubtitle: "Click any word to inspect speed, romaji & meaning",
    wordHeatmapLegendMastered: "<2.5s Mastered",
    wordHeatmapMaskedNote:
      "Hidden during EN → Romaji runs so answers aren't spoiled.",
    wordHeatmapMasteredDynamic: "mastered",
    wordHeatmapLegendMasteredDynamic: "Mastered",
    adaptiveTargetLabel: "Adaptive target",
    wordTargetLabel: "target",

    dojoRank: "Dojo Rank",
    xpToNextPrefix: "XP to",
    maxRankAchieved: "Maximum Dojo rank achieved!",
    dailyStreak: "Daily Streak",
    daySingular: "day",
    dayPlural: "days",
    bestStreakLabel: "Best streak",
    totalRunsLabel: "Total runs",
    basicMasteryTitle: "Basic 46 Mastery",
    lifetimeLabel: "Lifetime",
    basicMasteryRule: "Mastered = avg <1,000ms and ≥90% accuracy",
    badgesTitle: "Badges",
    unlocksAndDataTitle: "Set Unlocks & Local Data",
    unlockedLabel: "Unlocked",
    lifetimeBasicLabel: "Lifetime Basic",
    lifetimeDakutenLabel: "Lifetime Dakuten",
    unlockAllOverride: "Unlock all sets now (override)",
    localDataNote:
      "All progress, streaks, and scores live solely in this browser's localStorage.",
    confirmReset: "Confirm Reset",
    cancel: "Cancel",
    resetLocalData: "Reset local data",

    leaderboardTitle: "Local Leaderboard",
    leaderboardDesc:
      "Top 10 runs saved locally in your browser behind an async ScoreStore interface (ready for a shared backend later).",
    playerLabel: "Player",
    saveNickname: "Save nickname",
    todayOnly: "Today only",
    loadingScores: "Loading scores...",
    noScoresTitle: "No runs recorded for this mode yet.",
    noScoresDesc:
      "Finish a run in Play mode to claim #1 and generate your PB ghost!",
    colRank: "Rank",
    colPlayer: "Player",
    colSet: "Set",
    colHits: "Hits",
    colFinalTime: "Final Time",
    colPace: "Pace",
    colAccuracy: "Accuracy",
    colDate: "Date",
  },
  ru: {
    metaTitle: "Hiragana Dojo — Тренажёр скорости хираганы и катаканы",
    subtitle: "Похожие знаки · скоростные спринты",
    navLearn: "Учить",
    navPlay: "Играть",
    navStats: "Статистика",
    navBoard: "Рейтинг",
    fontPrint: "Печат.",
    fontHandShort: "Рукоп.",
    fontHand: "Рукописный",
    fontToggleTitle: "Переключить печатный / рукописный шрифт",
    streakUnit: "д",
    langToggleTitle: "Сменить язык (EN / RU)",
    footerNote: "Прогресс хранится в браузере · Исходный код на",
    footerGithub: "GitHub",

    learnTitle: "Группы похожих знаков",
    learnSubtitle:
      "Сгруппированы по форме, а не по рядам учебника. Переверните карточку, чтобы увидеть ромадзи, мнемонику и похожих «двойников» рядом.",
    revealAll: "Открыть все",
    hideAll: "Скрыть все",
    reset: "Сброс",
    setBasic: "База 46",
    setKatakana: "Катакана 46",
    setDakuten: "Дакутэн 25",
    setCombo: "Сочетания 33",
    searchPlaceholder: "Поиск знака, ромадзи, подсказки...",
    drillGroup: "Тренировать группу",
    drillSet: "Тренировать набор",
    drillAllKatakana: "Тренировать всю катакану (46)",
    katakanaBannerTitle: "Катакана: группы похожих знаков (46)",
    katakanaBannerDesc:
      "Все 46 базовых знаков катаканы сгруппированы по зрительным ловушкам (как シ/ツ/ソ/ン и コ/ユ/ヨ/ロ). Потренируйте их перед предложениями.",
    dakutenTitle: "Дакутэн и хандакутэн (25 звонких знаков)",
    comboTitle: "Сочетания Ёон (33 палатализованных звука)",
    unlockedStudyOrRace: "Открыто! Изучайте здесь или тренируйте в режиме «Играть».",
    dakutenPreviewPrefix:
      "Просмотр открыт — для игры наберите ≥90% в «Спринт 46» или «Испытании дня» на базовом наборе (или включите «Открыть всё» в Статистике).",
    comboPreviewPrefix:
      "Просмотр открыт — для игры наберите ≥90% в «Спринт 46» или «Испытании дня» на наборе Дакутэн (или включите «Открыть всё» в Статистике).",
    currentBasicAccLabel: "Текущая точность (База 46)",
    currentDakutenAccLabel: "Текущая точность (Дакутэн)",
    notAttemptedYet: "ещё нет попыток",
    bestSprintDaily: "Лучший Спринт/День",
    clickToFlip: "Нажмите, чтобы перевернуть",
    dontConfuseWith: "Не путать с",
    avgLabel: "Ср.",
    accLabel: "точн.",
    masteryNotPracticed: "Не тренировался",
    masteryMastered: "Освоен",
    masteryLearning: "Изучается",
    masteryNeedsPractice: "Нужна практика",
    masterySlowShort: "Медленно / ошибки",
    masteryUnseen: "Не виден",

    lastRun: "Прошлый забег",
    viewResults: "Итоги",
    customDrillActive: "Выбрана спецтренировка:",
    switchBackModes: "Вернуться к обычным режимам",
    characterSet: "Набор знаков:",
    sentenceLevel: "Уровень фраз:",
    selectGroupsPrompt: "Выберите группы похожих знаков",
    selectedUnit: "выбрано",
    startRun: "Начать",
    modeSprint: "Спринт 46",
    modeSprintDesc: "Все знаки как можно быстрее (+3с за ошибку)",
    modeMastery: "Мастерство",
    modeMasteryDesc: "Адаптивный фокус Лейтнера на сложных знаках",
    modeLookalike: "Двойники",
    modeLookalikeDesc: "Выберите группы похожих знаков для тренировки",
    modeBlitz: "Блиц 60с",
    modeBlitzDesc: "Максимум правильных ответов за 60 секунд",
    modeDaily: "Испытание дня",
    modeDailyDesc: "Единая ежедневная последовательность",
    modeWords: "Отдельные слова",
    modeWordsDesc: "Тренируйте отдельные японские слова перед предложениями",
    modeSentences: "Предложения",
    modeSentencesDesc: "Вводите фразы на хирагане и катакане по словам",
    modeTranslate: "EN → Ромадзи",
    modeTranslateDesc: "Переводите фразы и вводите японский ромадзи слово за словом",
    wordDirectionLabel: "Задание:",
    dirJpToRomaji: "Кана → Ромадзи",
    dirEnToRomaji: "EN → Ромадзи",
    wordLabel: "Слово",
    wordModeNote: "15 слов за забег из словаря наших предложений.",
    unlockRequirementDakuten: "откроется при ≥90% на Базе 46 в Спринте 46 или Испытании дня",
    unlockRequirementCombo: "откроется при ≥90% на Дакутэн 25 в Спринте 46 или Испытании дня",
    hintUnlockDakuten: "Пройдите Базу 46 ≥90% в Спринте/Дне",
    hintUnlockCombo: "Пройдите Дакутэн ≥90% в Спринте/Дне",
    currentProgressLabel: "Сейчас",
    trackProgressive: "По возрастанию (У1 → У3)",
    trackProgressiveDesc:
      "6 фраз: начинается с простой хираганы, добавляет катакану и переходит к длинным фразам.",
    trackL1: "Уровень 1 · Хирагана",
    trackL1Desc:
      "Короткие фразы только на хирагане: «он ест суши», «мы идём в школу» и др.",
    trackL2: "Уровень 2 · + Катакана",
    trackL2Desc:
      "Повседневные фразы с хираганой и популярными словами на катакане.",
    trackL3: "Уровень 3 · Длиннее",
    trackL3Desc:
      "Более длинные предложения на хирагане и катакане для беглого чтения.",
    sentenceEnglishNote: "Перевод отображается мелким шрифтом под каждым предложением.",
    translateNote: "Вводите ромадзи слово за словом. Нажмите Tab для подсказки каной.",
    wordCuesLabel: "Подсказки слов",
    peekKanaBtn: "Показать кану",
    revealWordBtn: "Показать слово",

    imeWarning:
      "Обнаружена японская раскладка (IME) — переключитесь на английскую для ввода ромадзи.",
    streak: "серия",
    restart: "Заново",
    stop: "Стоп",
    speechOnLabel: "Озвучка",
    speechToggleOnTitle: "Озвучивать завершённые фразы (вкл.)",
    speechToggleOffTitle: "Озвучивать завершённые фразы (выкл.)",
    replaySentenceTitle: "Прослушать ещё раз",
    sentenceLabel: "Фраза",
    hintIdleKana: "Автопереход при совпадении · Backspace — стереть · Esc — стоп",
    hintIdleSentence: "Вводите ромадзи каждого слова · Backspace — стереть · Esc — стоп",
    hintIdleTranslate:
      "Вводите ромадзи по словам · Tab — кана · Backspace — стереть · Esc — стоп",
    hintIdleWordJp: "Вводите ромадзи слова · Backspace — стереть · Esc — стоп",
    hintIdleWordEn:
      "Вводите японский ромадзи · Tab — кана · Backspace — стереть · Esc — стоп",
    hintResume: "Нажмите в любом месте или начните печатать",
    hitLabel: "верно",
    penLabel: "штраф",
    pbGhostTitle: "Темп вашего личного рекорда (призрак)",
    currentRunAccTitle: "Точность текущего забега",

    runComplete: "Забег завершён",
    newPersonalBest: "Новый личный рекорд!",
    modeLabel: "Режим",
    xpEarnedSuffix: "XP получено",
    closeResults: "Закрыть результаты",
    hitsCard: "Ответов",
    finalTimeCard: "Итоговое время",
    inclLabel: "вкл.",
    paceCard: "Темп",
    accuracyCard: "Точность",
    missSingular: "ошибка",
    missPlural: "ошибок",
    xpGainCard: "Опыт",
    unlockedDakutenMsg: "Открыт набор Дакутэн и хандакутэн (25 звонких знаков)!",
    unlockedComboMsg: "Открыт набор сочетаний Ёон (33 звука)!",
    unlockProgressTitle: "Открытие",
    neededLabel: "нужно",
    bestLabel: "Лучший",
    qualifyingNoticeStart: "Ваш результат",
    qualifyingNoticeMid: "в режиме",
    qualifyingNoticeEnd:
      "открывается при ≥90% точности в Спринте 46 или Испытании дня.",
    bestQualifyingLabel: "Лучший зачётный",
    badgesEarned: "Полученные значки",
    slowestWords: "Самые медленные / ошибочные слова",
    slowestChars: "Самые медленные / ошибочные знаки",
    missTag: "ош.",
    leaderboardBtn: "Рейтинг",
    trySentencesBtn: "Попробовать фразы",
    drillSlowestBtn: "Отработать",
    retryBtn: "Ещё раз (R)",

    latencyTitle: "Время ответа (мс)",
    latencyLegend: "Зелёный <0.9с · Жёлтый <1.8с · Красный — медленно/ошибка",
    latencyLegendWord: "Зелёный ≤ цель · Жёлтый — в процессе · Красный — ошибка",
    answersSuffix: "отв.",
    latencyEmpty: "Столбики появятся, как только начнёте отвечать",
    kpmTitle: "Текущий темп (знак/мин)",
    kpmMovingAvg: "скользящее среднее · Пик",
    kpmPeak: "Пик",
    kpmEmpty: "Ответьте на 2+ знака, чтобы увидеть график темпа",
    wpmTitle: "Текущий темп (слов/мин)",
    wpmEmpty: "Ответьте на 2+ слова, чтобы увидеть график темпа",
    heatmapTitlePrefix: "Карта освоения",
    heatmapMasteredSuffix: "освоено <1с",
    heatmapSubtitle: "Нажмите на плитку, чтобы увидеть скорость, мнемонику и похожие знаки",
    heatmapLegendUnseen: "Не виден",
    heatmapLegendSlow: "Медленно",
    heatmapLegendLearning: "В процессе",
    heatmapLegendMastered: "<1с Освоен",
    heatmapLookalike: "Похожий",
    heatmapNotAttempted: "Ещё нет попыток",
    wordHeatmapTitlePrefix: "Карта освоения слов",
    wordHeatmapMasteredSuffix: "освоено <2.5с",
    wordHeatmapSubtitle: "Нажмите на слово, чтобы увидеть скорость, ромадзи и перевод",
    wordHeatmapLegendMastered: "<2.5с Освоено",
    wordHeatmapMaskedNote:
      "Скрыто во время забега EN → Ромадзи, чтобы не подсказывать ответы.",
    wordHeatmapMasteredDynamic: "освоено",
    wordHeatmapLegendMasteredDynamic: "Освоено",
    adaptiveTargetLabel: "Адапт. цель",
    wordTargetLabel: "цель",

    dojoRank: "Ранг додзё",
    xpToNextPrefix: "XP до",
    maxRankAchieved: "Достигнут максимальный ранг додзё!",
    dailyStreak: "Серия дней",
    daySingular: "день",
    dayPlural: "дн.",
    bestStreakLabel: "Лучшая серия",
    totalRunsLabel: "Всего забегов",
    basicMasteryTitle: "Освоение Базы 46",
    lifetimeLabel: "За всё время",
    basicMasteryRule: "Освоен = среднее <1 000мс и точность ≥90%",
    badgesTitle: "Значки",
    unlocksAndDataTitle: "Наборы и локальные данные",
    unlockedLabel: "Открыто",
    lifetimeBasicLabel: "За всё время (База)",
    lifetimeDakutenLabel: "За всё время (Дакутэн)",
    unlockAllOverride: "Открыть все наборы сейчас",
    localDataNote:
      "Весь прогресс, серии и рекорды хранятся только в localStorage этого браузера.",
    confirmReset: "Подтвердить сброс",
    cancel: "Отмена",
    resetLocalData: "Сбросить данные",

    leaderboardTitle: "Локальный рейтинг",
    leaderboardDesc:
      "Топ-10 забегов сохраняются локально в браузере через асинхронный интерфейс ScoreStore (готов к общему серверу).",
    playerLabel: "Игрок",
    saveNickname: "Сохранить имя",
    todayOnly: "Только сегодня",
    loadingScores: "Загрузка результатов...",
    noScoresTitle: "В этом режиме пока нет забегов.",
    noScoresDesc:
      "Завершите забег в режиме «Играть», чтобы занять #1 и создать призрака!",
    colRank: "Место",
    colPlayer: "Игрок",
    colSet: "Набор",
    colHits: "Ответов",
    colFinalTime: "Итог. время",
    colPace: "Темп",
    colAccuracy: "Точность",
    colDate: "Дата",
  },
};
