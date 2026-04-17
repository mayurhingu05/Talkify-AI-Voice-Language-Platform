import type { Lesson, LessonContentBlock } from '../types';
import { getStarterLessonContent } from '../data/starterLessonContent';

/** Guess starter track slot from legacy / seeded lesson titles when API has no `content`. */
function inferStarterSlotFromTitle(title: string): 1 | 2 | 3 | null {
  const t = title.toLowerCase();
  if (
    /alphabet|hiragana|katakana|hangul|sounds|letters|script|pinyin|syllable|devanagari|cyrillic|الفباء|букв|abjad/.test(
      t
    )
  ) {
    return 1;
  }
  if (/greeting|introduction|introduce|conversation|dialog|small talk|meet/.test(t)) {
    return 2;
  }
  if (/number|count|vocab|vocabulary|word|core|phrase|basics/.test(t)) {
    return 3;
  }
  return null;
}

function isStarterTrackLesson(lesson: Lesson): boolean {
  if (lesson.level !== 'beginner') return false;
  const title = lesson.title || '';
  const desc = lesson.description || '';
  if (desc.includes('Start from scratch')) return true;
  if (/Alphabet & Sounds|Greetings & Introductions|Core Vocabulary/.test(title)) return true;
  return inferStarterSlotFromTitle(title) != null;
}

/** Prefer API `content`; otherwise build the same preview locally so Learn always shows material. */
export function getDisplayContentForLesson(lesson: Lesson): LessonContentBlock[] {
  if (Array.isArray(lesson.content) && lesson.content.length > 0) {
    return lesson.content as LessonContentBlock[];
  }
  if (!isStarterTrackLesson(lesson)) return [];

  const title = lesson.title || '';
  const desc = lesson.description || '';
  const order = typeof lesson.order === 'number' ? lesson.order : 1;
  const inferred = inferStarterSlotFromTitle(title);

  const useOrderFromApi =
    desc.includes('Start from scratch') ||
    /Alphabet & Sounds|Greetings & Introductions|Core Vocabulary/.test(title);

  const contentOrder = useOrderFromApi ? order : inferred ?? order;
  const lang = (lesson.language || 'en').toLowerCase();

  return getStarterLessonContent(lang, contentOrder) as unknown as LessonContentBlock[];
}
