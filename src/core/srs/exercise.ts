// Câu hỏi cho một thẻ ôn, dùng lại dạng bài của phần học.
import type { Word } from '../content/types';
import { choiceFor, listenFor, sharesMeaning } from '../generator/wordExercises';
import type { ChoiceExercise, ListenExercise, TypeExercise } from '../lesson/exercise';
import { canType } from '../pinyin/typed';
import { charsOf } from '../write/chars';
import type { StudyCard } from './card';
import type { Day } from './day';

/** Thẻ viết: tự viết lần lượt các chữ của từ. */
export type WriteReview = { id: string; type: 'E14'; wordId: string; chars: string[] };

export type ReviewExercise = ChoiceExercise | ListenExercise | TypeExercise | WriteReview;

/**
 * Gõ pinyin theo nghĩa chỉ hỏi được khi trong các từ đã học không từ nào khác cùng nghĩa,
 * nếu không người học gõ từ kia cũng đúng nghĩa mà bị chấm sai.
 */
const typeable = (word: Word, learned: readonly Word[]) =>
  canType(word) && !learned.some((w) => w.id !== word.id && sharesMeaning(w, word));

/**
 * Thẻ đọc → E02, thẻ nghe → E08, thẻ viết → E14. Thẻ nhớ xen kẽ: lần lẻ lật thẻ để nói,
 * lần chẵn gõ pinyin (E15). Trả null thì làm bằng thẻ lật.
 * pools: nguồn đáp án gây nhiễu, nhóm đầu là các từ đã học.
 */
export function reviewExercise(
  card: StudyCard,
  word: Word,
  pools: readonly (readonly Word[])[],
  today: Day,
): ReviewExercise | null {
  const seed = `on/${today}/${card.id}`;
  switch (card.kind) {
    case 'read':
      return choiceFor('E02', word, pools, seed);
    case 'listen':
      return listenFor('meaning', word, pools, seed);
    case 'recall':
      return card.reps % 2 === 1 && typeable(word, pools[0] ?? [])
        ? { id: `E15:${word.id}`, type: 'E15', wordId: word.id }
        : null;
    case 'write':
      return { id: `E14:${word.id}`, type: 'E14', wordId: word.id, chars: charsOf(word) };
  }
}
