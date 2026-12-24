import { experience } from "@/data/experience";
import { projects } from "@/data/projects";
import { formatYearRange } from "@/lib/format";
import type { Localized } from "@/types";

/** One beat of a scroll story: what is happening, and what the cat has to say about it. */
export interface Beat {
  readonly id: string;
  readonly title: Localized;
  readonly line: Localized;
}

/** The cat's line for each pipeline stage, by project and stage id. The stage's own label is the beat's title. */
const STAGE_LINES: Readonly<Record<string, Readonly<Record<string, Localized>>>> = {
  gogo: {
    cms: { en: "Fresh story, still warm. I'll take it.", mn: "Шинэхэн мэдээ, халуунаараа байна. Би авлаа." },
    api: { en: "Into the rack it goes. Mind the lights.", mn: "Серверт орууллаа. Гэрлийг нь хараарай." },
    search: { en: "Which stories are its neighbours?", mn: "Аль мэдээнүүд үүнтэй ойр вэ?" },
    web: { en: "Block by block, the page builds itself.", mn: "Хуудас хэсэг хэсгээрээ угсрагдаж байна." },
    readers: { en: "And the windows light up, one by one.", mn: "Цонхнууд нэг нэгээрээ гэрэлтэнэ." },
  },
  newsletter: {
    articles: { en: "Stacking up. Good. I like stacks.", mn: "Овоорч байна. Би овоолго дуртай." },
    rank: { en: "One reader's taste, three baskets.", mn: "Нэг уншигчийн сонирхол, гурван сагс." },
    summarise: { en: "Squash, squash, squash. Shorter.", mn: "Дар, дар, дар. Богино болгоё." },
    send: { en: "Off it flies. I'm right behind it.", mn: "Нисээд явлаа. Би ард нь байна." },
    inbox: { en: "You've got mail. You're welcome.", mn: "Танд захидал ирлээ. Зүгээр дээ." },
  },
  "article-monitor": {
    crawl: { en: "One of each, please. It's for a case.", mn: "Тус бүрээс нэгийг. Хэрэг мөрдөж байна." },
    index: { en: "Everything filed. Nothing lost.", mn: "Бүгдийг хавтасаллаа. Юу ч алга болохгүй." },
    candidates: { en: "Hmm. These look familiar.", mn: "Хмм. Эд нар танил харагдана." },
    rerank: { en: "Line by line, side by side.", mn: "Мөр мөрөөр нь зэрэгцүүлье." },
    score: { en: "Alike isn't copied. I only measure.", mn: "Төстэй гэдэг хуулсан гэсэн үг биш. Би зөвхөн хэмжинэ." },
  },
  "sonsy-tickets": {
    events: { en: "Live music? I'm in.", mn: "Амьд хөгжим үү? Би явна." },
    checkout: { en: "One ticket for one cat, please.", mn: "Нэг муурт нэг тасалбар өгөөч." },
    payment: { en: "Heads or tails, it's paid.", mn: "Сүлд ч бай, тоо ч бай, төлөгдлөө." },
    ticket: { en: "Scan me in. The band is waiting.", mn: "Кодыг минь уншуул. Хамтлаг хүлээж байна." },
  },
};

/** A project's beats: its pipeline stages, in order, each with the cat's line. */
export function projectBeats(projectId: string): readonly Beat[] {
  const project = projects.find((candidate) => candidate.id === projectId);
  const lines = STAGE_LINES[projectId];
  if (project === undefined || lines === undefined) return [];
  return project.stages.flatMap((stage) => {
    const line = lines[stage.id];
    return line === undefined ? [] : [{ id: stage.id, title: stage.label, line }];
  });
}

/** The cat's line on each roof, by experience entry. */
const ROOF_LINES: Readonly<Record<string, Localized>> = {
  numadlabs: { en: "First roof. Learned to chain blocks.", mn: "Эхний дээвэр. Блок холбож сурсан." },
  erchimlabs: { en: "More blocks, and a robot to help.", mn: "Блок нэмэгдэж, туслах робот ч ирлээ." },
  mobicom: { en: "Big towers. Excellent signal.", mn: "Өндөр цамхаг. Сүлжээ нь гайхалтай." },
  "mongol-content": { en: "Two roofs at once? Watch me.", mn: "Зэрэг хоёр дээвэр үү? Хараарай." },
};

const NOW: Localized = { en: "now", mn: "одоо" };

/** The career's beats, oldest role first: the order the roofs stand in (components/story/career-scene.tsx). */
export const careerBeats: readonly Beat[] = [...experience].reverse().flatMap((entry) => {
  const line = ROOF_LINES[entry.id];
  if (line === undefined) return [];
  const title = (language: "en" | "mn") =>
    `${entry.company}, ${formatYearRange(entry.start, entry.end, NOW[language])}`;
  return [{ id: entry.id, title: { en: title("en"), mn: title("mn") }, line }];
});
