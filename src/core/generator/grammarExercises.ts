// Thẻ ngữ pháp trong bài và E18 (sửa câu sai). Câu sai lấy từ content/grammar.
import type { GrammarEntry } from '../content/repo';
import type { GrammarFix, Sentence, Word } from '../content/types';
import type { GrammarExercise, TileExercise } from '../lesson/exercise';
import { shuffle } from './random';

export const grammarCards = (entries: readonly GrammarEntry[]): GrammarExercise[] =>
  entries.map(({ point }) => ({ id: `NP:${point.id}`, type: 'NP', grammarId: point.id }));

/** Mảnh của câu đúng, cộng những mảnh chỉ có trong câu sai (để người học phải loại ra). */
function tilesOf(right: readonly string[], wrong: readonly string[]): string[] {
  const left = [...right];
  const extra = wrong.filter((token) => {
    const at = left.indexOf(token);
    if (at < 0) return true;
    left.splice(at, 1);
    return false;
  });
  return [...right, ...extra];
}

/** Các mảnh đầu mà đã đúng sẵn thứ tự thì đẩy mảnh đầu xuống cuối. */
function unsolved(tiles: readonly string[], answer: readonly string[]): string[] {
  const result = [...tiles];
  const solved = () => answer.every((token, i) => result[i] === token);
  for (let turn = 1; turn < tiles.length && solved(); turn++) result.push(result.shift() ?? '');
  return result;
}

/** words: từ đã học, để biết từ nào cần ôn nếu làm sai. */
export function fixSentence(
  fix: GrammarFix,
  sentence: Sentence,
  words: readonly Word[],
  seed: string,
): TileExercise {
  const pieces = tilesOf(sentence.tokens, fix.wrong);
  const keys = pieces.map((_, i) => String(i));
  const mixed = shuffle(keys, seed).map((key) => pieces[Number(key)] ?? '');
  return {
    id: `E18:${sentence.id}`,
    type: 'E18',
    sentenceId: sentence.id,
    tiles: unsolved(mixed, sentence.tokens),
    answer: [...sentence.tokens],
    wordIds: words.filter((w) => sentence.tokens.includes(w.hanzi)).map((w) => w.id),
    fix: { wrong: withEnd(fix.wrong.join(''), sentence.zh), why: fix.why },
  };
}

/** Câu sai mang cùng dấu cuối câu với câu đúng. */
const withEnd = (text: string, model: string) => text + (/[。！？.!?]+$/.exec(model)?.[0] ?? '');

/** Mọi câu E18 làm được từ các câu đang có, xáo cố định theo seed. */
export function fixesFor(
  entries: readonly GrammarEntry[],
  sentences: readonly Sentence[],
  words: readonly Word[],
  seed: string,
): TileExercise[] {
  const made = new Map<string, TileExercise>();
  for (const { point } of entries) {
    for (const fix of point.fixes) {
      const sentence = sentences.find((s) => s.id === fix.right);
      if (!sentence) continue;
      const exercise = fixSentence(fix, sentence, words, `${seed}/E18/${sentence.id}`);
      made.set(exercise.id, exercise);
    }
  }
  return shuffle([...made.keys()], `${seed}/E18`).flatMap((id) => made.get(id) ?? []);
}
