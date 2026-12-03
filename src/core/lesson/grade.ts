// Chấm câu trả lời của một lượt làm bài. Hàm thuần: nhận trạng thái cũ, trả trạng thái mới.
// Đã chấm rồi hoặc câu dạng khác thì giữ nguyên.
import { checkPinyin } from '../pinyin/typed';
import type { Exercise } from './exercise';
import { currentExercise, withItem, type Session, type Triple } from './session';

/** Chấm câu chọn đáp án (E02, E03, E07, E08). Đã chấm rồi hoặc câu dạng khác thì giữ nguyên. */
export function answer(
  session: Session,
  exercises: readonly Exercise[],
  choice: string,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || !('options' in exercise)) return session;
  if (session.result || !exercise.options.includes(choice)) return session;
  const correct = choice === exercise.wordId;
  return {
    ...session,
    result: { choice, correct },
    missed: correct ? session.missed : withItem(session.missed, exercise.id),
    missedWords: correct ? session.missedWords : withItem(session.missedWords, exercise.wordId),
  };
}

/**
 * Chấm câu xếp mảnh (E05, E06, E09, E18). picks là vị trí các mảnh theo thứ tự đã xếp.
 * So theo chữ trên mảnh, nên hai mảnh giống nhau đổi chỗ vẫn đúng.
 */
export function arrange(
  session: Session,
  exercises: readonly Exercise[],
  picks: readonly number[],
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || !('tiles' in exercise)) return session;
  if (session.result || picks.length === 0 || new Set(picks).size !== picks.length) return session;
  if (!picks.every((i) => exercise.tiles[i] !== undefined)) return session;
  const correct =
    picks.length === exercise.answer.length &&
    picks.every((i, position) => exercise.tiles[i] === exercise.answer[position]);
  return {
    ...session,
    result: { choice: picks.join(','), correct },
    missed: correct ? session.missed : withItem(session.missed, exercise.id),
    missedWords: correct
      ? session.missedWords
      : exercise.wordIds.reduce(withItem, session.missedWords),
  };
}

/**
 * Chấm một bộ ba của E04. Ghép nhầm thì ghi từ của ô chữ vào danh sách cần ôn.
 * Ghép xong hết thì có kết quả: đúng nếu không nhầm lần nào.
 */
export function matchTriple(
  session: Session,
  exercises: readonly Exercise[],
  triple: Triple,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || exercise.type !== 'E04' || session.result) return session;
  const { hanzi, pinyin, meaning } = triple;
  const open = (id: string) => exercise.wordIds.includes(id) && !session.match.done.includes(id);
  if (!open(hanzi) || !open(pinyin) || !open(meaning)) return session;

  if (hanzi !== pinyin || hanzi !== meaning) {
    return {
      ...session,
      match: { ...session.match, wrong: withItem(session.match.wrong, hanzi) },
      missed: withItem(session.missed, exercise.id),
      missedWords: withItem(session.missedWords, hanzi),
      pairSlips: withItem(session.pairSlips, hanzi),
    };
  }
  const match = { ...session.match, done: [...session.match.done, hanzi] };
  const finished = match.done.length === exercise.wordIds.length;
  return {
    ...session,
    match,
    result: finished ? { choice: '', correct: match.wrong.length === 0 } : null,
  };
}

/** Chấm câu gõ pinyin (E15). word là từ đang hỏi. */
export function typeIn(
  session: Session,
  exercises: readonly Exercise[],
  word: { id: string; hanzi: string; pinyin: string },
  text: string,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || exercise.type !== 'E15' || exercise.wordId !== word.id) return session;
  if (session.result || text === '') return session;
  const correct = checkPinyin(word, text) === 'ok';
  return {
    ...session,
    result: { choice: text, correct },
    missed: correct ? session.missed : withItem(session.missed, exercise.id),
    missedWords: correct ? session.missedWords : withItem(session.missedWords, word.id),
  };
}
