// Nội dung giả chỉ dùng trong kiểm thử bộ sinh.
import type { LessonData } from '../content/repo';
import type { Sentence, Word } from '../content/types';

const CHARS = [...'一二三四五六七八九十百千万天地人山水火木金土日月风雨云电花草'];

/** Âm tiết hợp lệ, mỗi từ giả một âm khác nhau. */
const SOUNDS = (
  'bā pā mā fā dā tā nā lā gā kā hā zā cā sā zhā chā shā bō pō mō fō dē tē nē lē gē kē hē ' +
  'bī pī mī'
).split(' ');

export const testWord = (index: number, pos = 'danh từ'): Word => ({
  id: `w:${CHARS[index]}`,
  hanzi: CHARS[index] ?? '',
  pinyin: SOUNDS[index] ?? '',
  pos: [pos],
  vi: [`nghĩa${index}`],
  level: 1,
  status: 'draft',
});

/** Bài có newCount từ mới, oldCount từ cũ; mỗi từ mới nằm trong 3 câu. */
export function testLesson(newCount: number, oldCount: number): LessonData {
  const all = Array.from({ length: oldCount + newCount }, (_, i) => testWord(i));
  const words = all.slice(oldCount);
  const sentences: Sentence[] = Array.from({ length: newCount * 2 }, (_, i) => {
    const used = [0, 1, 3].slice(0, 2 + (i % 2)).map((step) => words[(i + step) % newCount] as Word);
    const tokens = [...new Set(used.map((w) => w.hanzi))];
    return {
      id: `s:${i}`,
      zh: tokens.join(''),
      tokens,
      pinyin: 'p',
      vi: tokens.map((t) => `tiếng${CHARS.indexOf(t)}`).join(' ') + ` câu${i}`,
      source: 'thử',
      status: 'draft',
    };
  });
  const lesson = {
    id: `thu-${newCount}-${oldCount}`,
    title: 'Thử',
    newWords: words.map((w) => w.id),
    grammar: [],
    sentences: sentences.map((s) => s.id),
  };
  const unit = { id: 'thu', level: 1 as const, title: 'Thử', mission: 'Thử', lessons: [lesson] };
  return { unit, lesson, words, sentences, known: all };
}
