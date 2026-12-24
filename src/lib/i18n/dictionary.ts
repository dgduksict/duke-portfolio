import type { Language, SkillGroupId } from "@/types";

/**
 * UI chrome copy. Content (roles, projects, bio) lives in `src/data` as
 * `Localized` values — this file only covers labels, headings and helper text.
 * The `Dictionary` interface is what keeps `en` and `mn` structurally identical.
 */
export interface Dictionary {
  readonly meta: {
    readonly languageName: string;
    readonly languageShort: string;
  };
  readonly nav: {
    readonly skip: string;
    readonly home: string;
    readonly primary: string;
    readonly menu: string;
    readonly close: string;
    readonly language: string;
    readonly toggleTheme: string;
  };
  readonly hero: {
    readonly emailMe: string;
    readonly resume: string;
    /** "14:32 in Ulaanbaatar, 6 hours ahead of you." */
    readonly clock: (time: string, offset: string) => string;
  };
  readonly experience: {
    readonly title: string;
    readonly now: string;
    readonly current: string;
    readonly fromThisRole: string;
  };
  readonly work: {
    readonly title: string;
    readonly howItWorks: string;
    readonly myPart: string;
    readonly builtWith: string;
    readonly outcomes: string;
    readonly internal: string;
    readonly newTab: string;
  };
  readonly stack: {
    readonly title: string;
    readonly intro: string;
    readonly alsoUsed: string;
    readonly groups: Readonly<Record<SkillGroupId, string>>;
  };
  readonly testimonials: {
    readonly title: string;
  };
  readonly contact: {
    readonly title: string;
    readonly avatarAlt: string;
    readonly copyEmail: string;
    readonly copied: string;
    readonly elsewhere: string;
    readonly phone: string;
  };
  readonly footer: {
    readonly source: string;
  };
  readonly loader: {
    /** Announced to screen readers while the loading screen is up; never shown. */
    readonly label: string;
  };
  readonly ruler: {
    /** The ruler's marker for the hero, the top of the page (the other markers use the nav labels). */
    readonly top: string;
  };
  readonly cat: {
    /** The accessible name of the hero cat's button. */
    readonly label: string;
    /** Smug clean-code one-liners, shown one per click in turn while the sky is awake. */
    readonly quotes: readonly [string, string, string, string];
    /** What he says when poked in the night. */
    readonly sleeping: string;
    /** The easter egg's line while he spins (the "oiia" cat): the same sound in every language. */
    readonly uiia: string;
    /** What he says when held until he purrs. */
    readonly purr: string;
    /** The quiet hint before his first poke; Mongolian has one phrase for both pointer types. */
    readonly petHint: { readonly click: string; readonly tap: string };
    /** The quiet hint after his first poke, until he has purred. */
    readonly holdHint: string;
    /** The festive first line when he is poked on a holiday. */
    readonly festive: { readonly christmas: string; readonly birthday: string };
  };
  readonly notFound: {
    readonly title: string;
    readonly body: string;
    readonly home: string;
    readonly play: string;
  };
  /** The balls of yarn hidden in the scroll stories. */
  readonly yarn: {
    readonly hint: string;
    readonly find: string;
    readonly found: (count: number, total: number) => string;
    readonly all: string;
    readonly play: string;
  };
  /** Yarn Run, the game on the 404 page and at /play. */
  readonly game: {
    readonly title: string;
    readonly body: string;
    readonly start: string;
    readonly jump: string;
    readonly ready: string;
    readonly over: string;
    readonly score: (points: number) => string;
    readonly best: (points: number) => string;
    readonly result: (points: number, yarn: number) => string;
  };
}

const en: Dictionary = {
  meta: { languageName: "English", languageShort: "EN" },
  nav: {
    skip: "Skip to content",
    home: "Duke, back to the top",
    primary: "Sections",
    menu: "Menu",
    close: "Close menu",
    language: "Language",
    toggleTheme: "Switch between light and dark",
  },
  hero: {
    emailMe: "Email me",
    resume: "Résumé",
    clock: (time, offset) => `${time} in Ulaanbaatar, ${offset}.`,
  },
  experience: {
    title: "Experience",
    now: "now",
    current: "Current role",
    fromThisRole: "Work from this role:",
  },
  work: {
    title: "Selected work",
    howItWorks: "How it works",
    myPart: "My part",
    builtWith: "Built with",
    outcomes: "Results",
    internal: "Internal tool",
    newTab: "opens in a new tab",
  },
  stack: {
    title: "Stack",
    intro: "Each tool links to the work where I used it.",
    alsoUsed: "Also worked with",
    groups: {
      ai: "AI and search",
      backend: "Backend",
      web3: "Web3",
      frontend: "Frontend",
      infra: "Infrastructure",
    },
  },
  testimonials: {
    title: "What colleagues say",
  },
  contact: {
    title: "Contact",
    avatarAlt: "Duke's avatar: a white cat in sunglasses.",
    copyEmail: "Copy email",
    copied: "Copied",
    elsewhere: "Elsewhere",
    phone: "Phone",
  },
  footer: {
    source: "Source on GitHub",
  },
  loader: {
    label: "Loading",
  },
  ruler: {
    top: "Top",
  },
  cat: {
    label: "Programmer cat",
    quotes: [
      "A good name beats a hundred comments.",
      "Tests first. I can wait.",
      "Small diffs make calm reviews.",
      "Tidy code explains itself. You're welcome.",
    ],
    sleeping: "shh",
    uiia: "UIIA UIIA",
    purr: "prrr",
    petHint: { click: "click to pet", tap: "tap to pet" },
    holdHint: "hold to purr",
    festive: {
      christmas: "Merry Christmas! Zero merge conflicts this year.",
      birthday: "It's my human's birthday today!",
    },
  },
  notFound: {
    title: "Nothing here",
    body: "This page doesn't exist. Everything lives on the one page.",
    home: "Go to the portfolio",
    play: "Or stay and play",
  },
  yarn: {
    hint: "The cat has lost five balls of yarn on this page.",
    find: "A hidden ball of yarn",
    found: (count, total) => `Yarn found: ${count} of ${total}.`,
    all: "All five balls of yarn found!",
    play: "Play Yarn Run",
  },
  game: {
    title: "Yarn Run",
    body: "Hop over the bugs and the flower pots. Catch the yarn. Click, tap or press Space to jump.",
    start: "Start Yarn Run",
    jump: "Jump",
    ready: "Press to start",
    over: "Bump! Press to try again",
    score: (points) => `Score ${points}`,
    best: (points) => `Best ${points}`,
    result: (points, yarn) => `Score ${points}, yarn caught: ${yarn}.`,
  },
};

const mn: Dictionary = {
  meta: { languageName: "Монгол", languageShort: "МН" },
  nav: {
    skip: "Агуулга руу шилжих",
    home: "Дөки, дээш буцах",
    primary: "Хэсгүүд",
    menu: "Цэс",
    close: "Цэс хаах",
    language: "Хэл",
    toggleTheme: "Цайвар, бараан горим солих",
  },
  hero: {
    emailMe: "Имэйл бичих",
    resume: "CV",
    clock: (time, offset) => `Улаанбаатарт ${time}, ${offset}.`,
  },
  experience: {
    title: "Туршлага",
    now: "одоо",
    current: "Одоогийн ажил",
    fromThisRole: "Энэ ажлын хүрээнд:",
  },
  work: {
    title: "Сонгосон ажлууд",
    howItWorks: "Хэрхэн ажилладаг",
    myPart: "Миний хэсэг",
    builtWith: "Технологи",
    outcomes: "Үр дүн",
    internal: "Дотоод хэрэгсэл",
    newTab: "шинэ цонхонд нээгдэнэ",
  },
  stack: {
    title: "Технологи",
    intro: "Хэрэгсэл бүр түүнийг ашигласан ажил руу холбогдоно.",
    alsoUsed: "Мөн ашиглаж байсан:",
    groups: {
      ai: "AI ба хайлт",
      backend: "Backend",
      web3: "Web3",
      frontend: "Frontend",
      infra: "Дэд бүтэц",
    },
  },
  testimonials: {
    title: "Хамт олны сэтгэгдэл",
  },
  contact: {
    title: "Холбоо барих",
    avatarAlt: "Дөкигийн аватар: нарны шил зүүсэн цагаан муур.",
    copyEmail: "Имэйл хуулах",
    copied: "Хуулсан",
    elsewhere: "Бусад",
    phone: "Утас",
  },
  footer: {
    source: "Эх код GitHub дээр",
  },
  loader: {
    label: "Ачаалж байна",
  },
  ruler: {
    top: "Эхлэл",
  },
  cat: {
    label: "Программист муур",
    quotes: [
      "Сайн нэр зуун тайлбараас дээр.",
      "Эхлээд тест бич, дараа нь ярья.",
      "Жижиг өөрчлөлт бол тайван хяналт.",
      "Цэвэр код өөрөө өөрийгөө тайлбарладаг.",
    ],
    sleeping: "Ш-ш, унтаж байна",
    uiia: "UIIA UIIA",
    purr: "пүррр",
    petHint: { click: "намайг илээрэй", tap: "намайг илээрэй" },
    holdHint: "удаан дараарай",
    festive: {
      christmas: "Зул сарын баярын мэнд! Энэ жил merge conflict алга.",
      birthday: "Өнөөдөр эзний минь төрсөн өдөр!",
    },
  },
  notFound: {
    title: "Энд юу ч алга",
    body: "Ийм хуудас байхгүй. Бүх зүйл нэг хуудсанд байгаа.",
    home: "Нүүр хуудас руу",
    play: "Эсвэл үлдээд тогло",
  },
  yarn: {
    hint: "Муур энэ хуудсанд таван бөөрөнхий утсаа гээчихжээ.",
    find: "Нуугдсан бөөрөнхий утас",
    found: (count, total) => `Олсон утас: ${total}-аас ${count}.`,
    all: "Таван бөөрөнхий утас бүгд олдлоо!",
    play: "Утасны гүйлт тоглох",
  },
  game: {
    title: "Утасны гүйлт",
    body: "Цох, цэцгийн савны дээгүүр үсэрч, утсаа барь. Үсрэхдээ дар, эсвэл Space товч ашигла.",
    start: "Утасны гүйлт эхлүүлэх",
    jump: "Үсрэх",
    ready: "Дарж эхлүүлнэ үү",
    over: "Мөргөчихлөө! Дахин дарж үзээрэй",
    score: (points) => `Оноо ${points}`,
    best: (points) => `Дээд оноо ${points}`,
    result: (points, yarn) => `Оноо ${points}, барьсан утас: ${yarn}.`,
  },
};

export const dictionaries: Readonly<Record<Language, Dictionary>> = { en, mn };

export function getDictionary(language: Language): Dictionary {
  return dictionaries[language];
}
