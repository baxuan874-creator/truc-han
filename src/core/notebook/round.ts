// Tạo lượt ôn từ sổ lỗi: chọn mục và sinh câu hỏi, ưu tiên hỏi kiểu khác nhau mỗi lần.
import type { LessonData } from '../content/repo';
import type { Sentence, Word } from '../content/types';
import { fixesFor } from '../generator/grammarExercises';
import { shuffle } from '../generator/random';
import {
  canDictate,
  canOrderChinese,
  canOrderVietnamese,
  cloze,
  dictation,
  orderChinese,
  orderVietnamese,
} from '../generator/sentenceExercises';
import { choiceFor, listenFor } from '../generator/wordExercises';
import type {
  ChoiceExercise,
  ClozeExercise,
  ListenExercise,
  TileExercise,
} from '../lesson/exercise';
import type { Day } from '../srs/day';
import { byPriority, isOften, isReady, NOTE, type NoteEntry } from './entry';

export type NoteExercise = ChoiceExercise | ListenExercise | ClozeExercise | TileExercise;

export type NoteItem = {
  entry: NoteEntry;
  exercise: NoteExercise;
  word: Word | null; // đáp án của câu hỏi về từ
  sentence: Sentence | null; // câu dùng trong câu hỏi
  known: Word[]; // từ đã học tới bài chứa mục này
  relearn: { example: Sentence | undefined } | null; // từ hay quên: xem lại trước
};

/** home: bài dạy từ hoặc chứa câu đó; null nếu nội dung không còn. */
export type Content = {
  words: readonly Word[];
  home: (id: string) => LessonData | null;
};

const WORD_TYPES = ['E02', 'E07', 'E03', 'E08'] as const;

const isListen = (item: NoteItem) =>
  item.exercise.type === 'E08' || item.exercise.type === 'E09';

function sentenceItem(entry: NoteEntry, content: Content, seed: string): NoteItem | null {
  const home = content.home(entry.id);
  const sentence = home?.sentences.find((s) => s.id === entry.id);
  if (!home || !sentence) return null;
  const { known, sentences } = home;
  let exercise: TileExercise | null = null;
  if (entry.type === 'E05' && canOrderChinese(sentence)) {
    exercise = orderChinese(sentence, known, seed);
  } else if (entry.type === 'E06' && canOrderVietnamese(sentence)) {
    exercise = orderVietnamese(sentence, sentences, known, seed);
  } else if (entry.type === 'E09' && canDictate(sentence)) {
    exercise = dictation(sentence, known, seed);
  } else if (entry.type === 'E18') {
    exercise = fixesFor(home.grammar ?? [], [sentence], known, seed)[0] ?? null;
  }
  return exercise && { entry, exercise, word: null, sentence, known, relearn: null };
}

/**
 * Câu hỏi về một từ. Dạng bắt đầu đổi theo số lần sai và số lần đã ôn đúng.
 * used: các câu đã dùng trong lượt, để câu này không lộ đáp án câu khác.
 */
function wordItem(
  entry: NoteEntry,
  content: Content,
  used: Set<string>,
  listenOff: boolean,
  seed: string,
): NoteItem | null {
  const home = content.home(entry.id);
  const word = home?.words.find((w) => w.id === entry.id);
  if (!home || !word) return null;
  const { known } = home;
  const examples = shuffle(
    home.sentences.filter((s) => s.tokens.includes(word.hanzi)).map((s) => s.id),
    `${seed}/vi-du`,
  ).flatMap((id) => home.sentences.find((s) => s.id === id) ?? []);
  const pools = [known, content.words];

  const make = (type: (typeof WORD_TYPES)[number]) => {
    if (type === 'E08') return listenOff ? null : listenFor('meaning', word, pools, seed);
    if (type !== 'E07') return choiceFor(type, word, pools, seed);
    for (const sentence of examples) {
      if (used.has(sentence.id)) continue;
      const made = cloze(sentence, [word], known, seed);
      if (!made) continue;
      const { rank: _, ...exercise } = made;
      return exercise;
    }
    return null;
  };

  const start = (entry.misses + entry.clears) % WORD_TYPES.length;
  for (let i = 0; i < WORD_TYPES.length; i++) {
    const type = WORD_TYPES[(start + i) % WORD_TYPES.length];
    const exercise = type && make(type);
    if (!exercise) continue;
    let sentence: Sentence | null = null;
    if (exercise.type === 'E07') {
      sentence = examples.find((s) => s.id === exercise.sentenceId) ?? null;
      used.add(exercise.sentenceId);
    }
    // Ví dụ trên thẻ xem lại phải khác câu sắp hỏi.
    const example = examples.find((s) => !used.has(s.id));
    const relearn = isOften(entry) ? { example } : null;
    return { entry, exercise, word, sentence, known, relearn };
  }
  return null;
}

/** Các mục ôn trong lượt này, đã xáo. Mục sai nhiều được chọn trước. */
export function buildRound(
  entries: readonly NoteEntry[],
  content: Content,
  today: Day,
  listenOff: boolean,
): NoteItem[] {
  const ready = entries.filter((e) => isReady(e, today)).sort(byPriority);
  // Câu đã nằm trong sổ thì không dùng làm đề điền từ.
  const used = new Set(ready.filter((e) => e.type !== 'word').map((e) => e.id));
  const items: NoteItem[] = [];
  for (const entry of ready) {
    if (items.length >= NOTE.roundSize) break;
    const seed = `loi/${today}/${entry.id}`;
    const item =
      entry.type === 'word'
        ? wordItem(entry, content, used, listenOff, seed)
        : sentenceItem(entry, content, seed);
    if (item && !(listenOff && isListen(item))) items.push(item);
  }
  const byId = new Map(items.map((i) => [i.entry.id, i]));
  return shuffle([...byId.keys()], `loi/${today}`).flatMap((id) => byId.get(id) ?? []);
}

export const listeningIds = (items: Iterable<NoteItem>): Set<string> =>
  new Set([...items].filter(isListen).map((i) => i.entry.id));
