// Bài giả cho T05–T07: giới thiệu từng cặp từ rồi hỏi lại (E02–E04). T08 thay bằng bộ sinh theo quy tắc.
import { shortMeaning } from '../content/meaning';
import type { Word } from '../content/types';
import type { ChoiceExercise, Exercise, MatchExercise } from '../lesson/exercise';

const OPTION_COUNT = 4;
const GROUP_SIZE = 2;
const PAIR_COUNT = 4;

/** Số giả ngẫu nhiên cố định theo chuỗi, để học tiếp vẫn thấy đúng thứ tự cũ. */
function hash(text: string): number {
  let value = 2166136261;
  for (const char of text) {
    value = Math.imul(value ^ (char.codePointAt(0) ?? 0), 16777619);
  }
  // Trộn thêm để các chuỗi gần giống nhau không ra thứ tự giống nhau.
  value = Math.imul(value ^ (value >>> 16), 2246822507);
  return (value ^ (value >>> 13)) >>> 0;
}

function shuffle(ids: string[], seed: string): string[] {
  return [...ids].sort((a, b) => hash(`${seed}/${a}`) - hash(`${seed}/${b}`));
}

/** Giữ lại các từ khác nhau ở mọi trường được hỏi, để chỉ có một đáp án đúng. */
function distinct(words: readonly Word[]): Word[] {
  const kept: Word[] = [];
  for (const word of words) {
    const clash = kept.some(
      (other) =>
        other.hanzi === word.hanzi ||
        other.pinyin === word.pinyin ||
        shortMeaning(other.vi[0] ?? '') === shortMeaning(word.vi[0] ?? ''),
    );
    if (!clash) kept.push(word);
  }
  return kept;
}

function choiceFor(
  type: ChoiceExercise['type'],
  word: Word,
  words: readonly Word[],
  seed: string,
): ChoiceExercise | null {
  const byId = new Map(words.map((w) => [w.id, w]));
  const picked = [word];
  for (const id of shuffle([...byId.keys()], `${seed}/chon`)) {
    const other = byId.get(id);
    if (!other || picked.length >= OPTION_COUNT) continue;
    // E02 hỏi nghĩa nên chữ hay âm trùng không sao, chỉ cần nghĩa khác nhau.
    const clash = picked.some(
      (p) => p.id === id || p.vi[0] === other.vi[0] || (type === 'E03' && p.hanzi === other.hanzi),
    );
    if (!clash) picked.push(other);
  }
  if (picked.length < 2) return null;
  const options = shuffle(
    picked.map((w) => w.id),
    `${seed}/xep`,
  );
  return { id: `${type}:${word.id}`, type, wordId: word.id, options };
}

/** Xáo một cột; nếu trùng thứ tự cột cần tránh thì xoay đi một ô. */
function column(ids: string[], seed: string, avoid: string[]): string[] {
  const mixed = shuffle(ids, seed);
  const same = mixed.every((id, index) => id === avoid[index]);
  return same ? [...mixed.slice(1), ...mixed.slice(0, 1)] : mixed;
}

function matchFor(id: string, words: readonly Word[], seed: string): MatchExercise | null {
  const ids = distinct(words).map((w) => w.id);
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

export function buildDemoLesson(lessonId: string, words: readonly Word[]): Exercise[] {
  const result: Exercise[] = [];
  const add = (exercise: Exercise | null) => exercise && result.push(exercise);
  const ask = (type: ChoiceExercise['type'], word: Word) =>
    add(choiceFor(type, word, words, `${lessonId}/${type}/${word.id}`));
  // Từ đứng đầu cặp hỏi E02 trước, E03 sau; từ thứ hai thì ngược lại.
  const typeOf = (index: number, round: number) =>
    (index + round) % 2 === 0 ? 'E02' : 'E03';

  for (let start = 0; start < words.length; start += GROUP_SIZE) {
    const group = words.slice(start, start + GROUP_SIZE);
    for (const word of group) {
      add({ id: `E01:${word.id}`, type: 'E01', wordId: word.id });
    }
    group.forEach((word, i) => ask(typeOf(start + i, 0), word));
  }

  add(matchFor('E04:dau', words.slice(0, PAIR_COUNT), `${lessonId}/dau`));
  words.forEach((word, i) => ask(typeOf(i, 1), word));
  if (words.length > PAIR_COUNT) {
    add(matchFor('E04:cuoi', words.slice(-PAIR_COUNT), `${lessonId}/cuoi`));
  }
  return result;
}
