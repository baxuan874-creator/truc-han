// Sinh E14 (tô chữ) và E15 (gõ pinyin) cho bài học.
import type { LessonData } from '../content/repo';
import type { Word } from '../content/types';
import type { TypeExercise, WriteExercise } from '../lesson/exercise';
import { canType } from '../pinyin/typed';
import { canWrite, charsOf } from '../write/chars';
import { RULES } from './rules';

/**
 * Tô theo vài chữ mới của bài (chữ chưa có trong từ của các bài trước).
 * Từ đề cương ghi phải viết tay được chọn trước.
 */
export function writingFor({ words, known }: LessonData): WriteExercise[] {
  const fresh = new Set(words.map((w) => w.id));
  const seen = new Set(known.filter((w) => !fresh.has(w.id)).flatMap(charsOf));
  const ordered = [...words]
    .filter(canWrite)
    .sort((a, b) => Number(b.mustWrite === true) - Number(a.mustWrite === true));
  const result: WriteExercise[] = [];
  for (const word of ordered) {
    for (const char of charsOf(word)) {
      if (result.length >= RULES.writeChars || seen.has(char)) continue;
      seen.add(char);
      result.push({ id: `E14:${char}`, type: 'E14', char, wordId: word.id });
    }
  }
  return result;
}

/** words: xếp theo thứ tự ưu tiên. */
export const typingFor = (words: readonly Word[], limit: number): TypeExercise[] =>
  words
    .filter(canType)
    .slice(0, Math.max(0, limit))
    .map((word) => ({ id: `E15:${word.id}`, type: 'E15', wordId: word.id }));
