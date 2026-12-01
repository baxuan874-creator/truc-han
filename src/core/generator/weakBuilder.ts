// Bài ôn phần yếu sau khi trượt kiểm tra: xem lại từ sai rồi hỏi, làm lại câu sai đúng dạng.
import type { LessonData } from '../content/repo';
import type { Sentence } from '../content/types';
import type { Exercise, TileExercise } from '../lesson/exercise';
import type { Mistake } from '../notebook/entry';
import { spreadTypes } from './order';
import {
  canDictate,
  canOrderChinese,
  canOrderVietnamese,
  dictation,
  orderChinese,
  orderVietnamese,
} from './sentenceExercises';
import { TEST_RULES } from './testRules';
import { choiceFor } from './wordExercises';

/** data: cả unit (findUnit). weak: câu sai ở lần kiểm tra gần nhất. */
export function buildWeakReview(data: LessonData, weak: readonly Mistake[]): Exercise[] {
  const { known, sentences } = data;
  const seed = `weak:${data.unit.id}`;
  const words = weak
    .filter((m) => m.type === 'word')
    .flatMap((m) => known.find((w) => w.id === m.id) ?? [])
    .slice(0, TEST_RULES.weakWords);

  const question = (type: 'E02' | 'E03') =>
    words.flatMap((w) => choiceFor(type, w, [known], `${seed}/${type}/${w.id}`) ?? []);
  // Mỗi từ: xem thẻ rồi hỏi nghĩa ngay; hỏi chữ để sau cùng.
  const meet: Exercise[] = words.flatMap((word) => [
    { id: `E01:${word.id}`, type: 'E01', wordId: word.id },
    ...question('E02').filter((e) => e.wordId === word.id),
  ]);
  const again = question('E03');

  const redo = (sentence: Sentence, type: Mistake['type']): TileExercise | null => {
    const key = `${seed}/${type}/${sentence.id}`;
    if (type === 'E05' && canOrderChinese(sentence)) return orderChinese(sentence, known, key);
    if (type === 'E09' && canDictate(sentence)) return dictation(sentence, known, key);
    if (type === 'E06' && canOrderVietnamese(sentence)) {
      return orderVietnamese(sentence, sentences, known, key);
    }
    return null;
  };
  const asked = meet.filter((e) => e.type !== 'E01').length + again.length;
  const tiles = weak
    .flatMap((m) => {
      const sentence = sentences.find((s) => s.id === m.id);
      return (sentence && redo(sentence, m.type)) ?? [];
    })
    .slice(0, Math.max(0, TEST_RULES.weakGraded - asked));

  return [...meet, ...spreadTypes<Exercise>([...again, ...tiles])];
}
