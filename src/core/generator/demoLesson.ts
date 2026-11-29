// Bài giả cho T05–T07: giới thiệu từng cặp từ, hỏi lại (E02–E04) rồi làm câu (E05–E07).
// T08 thay bằng bộ sinh theo quy tắc.
import { shortMeaning } from '../content/meaning';
import type { LessonData } from '../content/repo';
import type { Word } from '../content/types';
import type { ChoiceExercise, Exercise, MatchExercise } from '../lesson/exercise';
import { shuffle } from './random';
import {
  canOrderChinese,
  canOrderVietnamese,
  cloze,
  orderChinese,
  orderVietnamese,
} from './sentenceExercises';

const OPTION_COUNT = 4;
const GROUP_SIZE = 2;
const PAIR_COUNT = 4;
const SENTENCE_ROUNDS = 2; // số câu mỗi dạng E05–E07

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

/** Mỗi câu chỉ dùng một lần. Xen kẽ điền chỗ trống, xếp tiếng Trung, dịch sang tiếng Việt. */
function sentenceBlock({ lesson, words, sentences, known }: LessonData): Exercise[] {
  const seed = (type: string, id: string) => `${lesson.id}/${type}/${id}`;
  const byId = new Map(sentences.map((s) => [s.id, s]));
  const mixed = shuffle([...byId.keys()], `${lesson.id}/cau`).flatMap((id) => byId.get(id) ?? []);
  const used = new Set<string>();
  const take = <T>(list: T[], idOf: (item: T) => string) => {
    const picked = list.filter((item) => !used.has(idOf(item))).slice(0, SENTENCE_ROUNDS);
    for (const item of picked) used.add(idOf(item));
    return picked;
  };

  // E05 kén câu nhất nên chọn trước, ưu tiên câu dài.
  const chinese = take(
    mixed
      .filter(canOrderChinese)
      .sort((a, b) => Number(b.tokens.length > 2) - Number(a.tokens.length > 2)),
    (s) => s.id,
  ).map((s) => orderChinese(s, known, seed('E05', s.id)));
  const vietnamese = take(mixed.filter(canOrderVietnamese), (s) => s.id).map((s) =>
    orderVietnamese(s, sentences, known, seed('E06', s.id)),
  );
  const blanks = take(
    mixed
      .flatMap((s) => cloze(s, words, known, seed('E07', s.id)) ?? [])
      .sort((a, b) => a.rank - b.rank),
    (e) => e.sentenceId,
  ).map(({ rank: _, ...exercise }) => exercise);

  return Array.from({ length: SENTENCE_ROUNDS }, (_, i) =>
    [blanks[i], chinese[i], vietnamese[i]].flatMap((e) => e ?? []),
  ).flat();
}

export function buildDemoLesson(data: LessonData): Exercise[] {
  const { words } = data;
  const lessonId = data.lesson.id;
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
  result.push(...sentenceBlock(data));
  if (words.length > PAIR_COUNT) {
    add(matchFor('E04:cuoi', words.slice(-PAIR_COUNT), `${lessonId}/cuoi`));
  }
  return result;
}
