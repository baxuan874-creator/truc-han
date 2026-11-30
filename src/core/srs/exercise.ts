// Câu hỏi cho một thẻ ôn, dùng lại dạng bài của phần học.
import type { Word } from '../content/types';
import { choiceFor, listenFor } from '../generator/wordExercises';
import type { ChoiceExercise, ListenExercise } from '../lesson/exercise';
import type { StudyCard } from './card';
import type { Day } from './day';

export type ReviewExercise = ChoiceExercise | ListenExercise;

/**
 * Thẻ đọc → E02, thẻ nghe → E08. Trả null thì làm bằng thẻ lật (thẻ nhớ – nói,
 * hoặc không đủ từ để làm lựa chọn). pools: nguồn đáp án gây nhiễu.
 */
export function reviewExercise(
  card: StudyCard,
  word: Word,
  pools: readonly (readonly Word[])[],
  today: Day,
): ReviewExercise | null {
  const seed = `on/${today}/${card.id}`;
  if (card.kind === 'read') return choiceFor('E02', word, pools, seed);
  if (card.kind === 'listen') return listenFor('meaning', word, pools, seed);
  return null;
}
