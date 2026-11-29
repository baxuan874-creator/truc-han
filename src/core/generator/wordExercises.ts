// Sinh E02–E04 từ danh sách từ. Mỗi câu chỉ được có một đáp án đúng.
import { shortMeaning } from '../content/meaning';
import type { Word } from '../content/types';
import type { ChoiceExercise, MatchExercise } from '../lesson/exercise';
import { shuffle } from './random';
import { RULES } from './rules';

const meaningsOf = (word: Word) => word.vi.map((m) => shortMeaning(m).toLocaleLowerCase('vi'));

const sharesMeaning = (a: Word, b: Word) => {
  const mine = new Set(meaningsOf(a));
  return meaningsOf(b).some((m) => mine.has(m));
};

/**
 * Hai từ không được đứng chung trong một câu chọn đáp án nếu trùng nghĩa.
 * E03 hỏi chữ nên còn phải khác chữ. E02 hỏi nghĩa nên chữ, âm trùng không sao.
 */
const clashes = (type: ChoiceExercise['type'], a: Word, b: Word) =>
  a.id === b.id || sharesMeaning(a, b) || (type === 'E03' && a.hanzi === b.hanzi);

/** pools: nguồn đáp án gây nhiễu, nhóm đứng trước được lấy trước. */
export function choiceFor(
  type: ChoiceExercise['type'],
  word: Word,
  pools: readonly (readonly Word[])[],
  seed: string,
): ChoiceExercise | null {
  const picked = [word];
  for (const pool of pools) {
    const byId = new Map(pool.map((w) => [w.id, w]));
    for (const id of shuffle([...byId.keys()], `${seed}/chon`)) {
      const other = byId.get(id);
      if (!other || picked.length >= RULES.options) continue;
      if (!picked.some((p) => clashes(type, p, other))) picked.push(other);
    }
  }
  if (picked.length < 2) return null;
  const options = shuffle(
    picked.map((w) => w.id),
    `${seed}/xep`,
  );
  return { id: `${type}:${word.id}`, type, wordId: word.id, options };
}

/** Giữ lại các từ khác nhau ở cả ba cột (chữ, pinyin, nghĩa). */
function distinct(words: readonly Word[]): Word[] {
  const kept: Word[] = [];
  for (const word of words) {
    const clash = kept.some(
      (k) => k.hanzi === word.hanzi || k.pinyin === word.pinyin || sharesMeaning(k, word),
    );
    if (!clash) kept.push(word);
  }
  return kept;
}

/** Xáo một cột; nếu trùng thứ tự cột cần tránh thì xoay đi một ô. */
function column(ids: string[], seed: string, avoid: string[]): string[] {
  const mixed = shuffle(ids, seed);
  const same = mixed.every((id, index) => id === avoid[index]);
  return same ? [...mixed.slice(1), ...mixed.slice(0, 1)] : mixed;
}

/** words: xếp theo thứ tự ưu tiên; lấy tối đa số cặp cho phép. */
export function matchFor(id: string, words: readonly Word[], seed: string): MatchExercise | null {
  const ids = distinct(words)
    .slice(0, RULES.pairs)
    .map((w) => w.id);
  if (ids.length < 2) return null;
  const wordIds = shuffle(ids, `${seed}/chu`);
  return {
    id,
    type: 'E04',
    wordIds,
    pinyinOrder: column(ids, `${seed}/pinyin`, wordIds),
    meaningOrder: column(ids, `${seed}/nghia`, wordIds),
  };
}
