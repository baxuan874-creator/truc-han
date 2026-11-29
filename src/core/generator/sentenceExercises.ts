// Sinh E05–E07 và E09 từ câu của bài. Câu chỉ được có một đáp án đúng.
import { soundOf } from '../audio/sound';
import type { Sentence, Word } from '../content/types';
import { tokenRange } from '../lesson/blank';
import type { ClozeExercise, TileExercise } from '../lesson/exercise';
import { shuffle } from './random';
import { FILLERS, vietnameseTiles } from './vietnamese';

const EXTRA_TILES = 2;
const OPTION_COUNT = 4;
const MAX_VI_TILES = 8;
/** Có dấu phẩy thì thường đảo được hai vế (老师，再见 / 再见，老师) nên không cho xếp. */
const COMMA = /[,，、；;]/;
const FUNCTION_WORDS = ['phó từ', 'trợ từ', 'hậu tố', 'lượng từ'];

/** Từ dễ thay cho nhau: câu có từ bên trái thì không đưa từ bên phải ra gây nhiễu. */
const SWAPPABLE: Record<string, string[]> = {
  你: ['您'],
  您: ['你'],
  老师: ['你', '您'],
};

export const canOrderChinese = (s: Sentence) => s.tokens.length >= 2 && !COMMA.test(s.zh);

/** Nghe thì biết thứ tự nên câu có dấu phẩy vẫn dùng được. */
export const canDictate = (s: Sentence) => s.tokens.length >= 2;

export const canOrderVietnamese = (s: Sentence) => {
  const count = vietnameseTiles(s.vi).length;
  return count >= 2 && count <= MAX_VI_TILES && !COMMA.test(s.vi);
};

/** Các từ khác chữ với từ trong câu và không dễ thay cho từ nào trong câu. */
function distractorWords(sentence: Sentence, known: readonly Word[]): Word[] {
  const banned = new Set(sentence.tokens.flatMap((t) => [t, ...(SWAPPABLE[t] ?? [])]));
  return known.filter((word) => {
    if (banned.has(word.hanzi)) return false;
    banned.add(word.hanzi); // chữ đồng hình chỉ lấy một
    return true;
  });
}

const wordIdsOf = (sentence: Sentence, known: readonly Word[]) => [
  ...new Set(sentence.tokens.flatMap((t) => known.find((w) => w.hanzi === t)?.id ?? [])),
];

/** Xáo mảnh; nếu mấy mảnh đầu đã đúng sẵn thứ tự đáp án thì xoay đi một ô. */
function bank(answer: string[], extra: string[], seed: string): string[] {
  const all = [...answer, ...extra];
  const mixed = shuffle([...all.keys()], seed).map((i) => all[i] ?? '');
  while (all.length > 1 && answer.every((tile, i) => mixed[i] === tile)) {
    mixed.push(mixed.shift() ?? '');
    if (new Set(mixed).size === 1) break;
  }
  return mixed;
}

export function orderChinese(
  sentence: Sentence,
  known: readonly Word[],
  seed: string,
): TileExercise {
  const extra = shuffle(
    distractorWords(sentence, known).map((w) => w.hanzi),
    `${seed}/nhieu`,
  ).slice(0, EXTRA_TILES);
  return {
    id: `E05:${sentence.id}`,
    type: 'E05',
    sentenceId: sentence.id,
    tiles: bank(sentence.tokens, extra, `${seed}/xep`),
    answer: [...sentence.tokens],
    wordIds: wordIdsOf(sentence, known),
  };
}

/** E09: như E05 nhưng đề là tiếng đọc, nên mảnh nhiễu không được đọc giống mảnh đúng. */
export function dictation(sentence: Sentence, known: readonly Word[], seed: string): TileExercise {
  const inSentence = (w: Word) => sentence.tokens.includes(w.hanzi);
  const sounds = new Set(known.filter(inSentence).map((w) => soundOf(w.pinyin)));
  const usable = known.filter((w) => inSentence(w) || !sounds.has(soundOf(w.pinyin)));
  return { ...orderChinese(sentence, usable, seed), id: `E09:${sentence.id}`, type: 'E09' };
}

/** Mảnh nhiễu tiếng Việt lấy từ các câu khác, trừ tiếng trùng nghĩa với từ trong câu. */
export function orderVietnamese(
  sentence: Sentence,
  sentences: readonly Sentence[],
  known: readonly Word[],
  seed: string,
): TileExercise {
  const answer = vietnameseTiles(sentence.vi);
  const meanings = known
    .filter((w) => sentence.tokens.includes(w.hanzi))
    .flatMap((w) => w.vi.flatMap(vietnameseTiles));
  const banned = new Set(
    [...answer, ...meanings, ...FILLERS].map((t) => t.toLocaleLowerCase('vi')),
  );
  const pool = new Set(
    sentences
      .flatMap((s) => vietnameseTiles(s.vi))
      .map((t) => t.toLocaleLowerCase('vi'))
      .filter((t) => !banned.has(t)),
  );
  const extra = shuffle([...pool], `${seed}/nhieu`).slice(0, EXTRA_TILES);
  return {
    id: `E06:${sentence.id}`,
    type: 'E06',
    sentenceId: sentence.id,
    tiles: bank(answer, extra, `${seed}/xep`),
    answer,
    wordIds: wordIdsOf(sentence, known),
  };
}

/** Chọn từ để che: ưu tiên từ ngữ pháp mới học, sau đó tới từ mới khác. */
function blankOf(sentence: Sentence, words: readonly Word[], seed: string) {
  if (sentence.tokens.length < 2) return null;
  const spots = shuffle([...sentence.tokens.keys()], seed).flatMap((index) => {
    const word = words.find((w) => w.hanzi === sentence.tokens[index]);
    if (!word || !tokenRange(sentence.zh, sentence.tokens, index)) return [];
    const rank = word.pos.some((p) => FUNCTION_WORDS.includes(p)) ? 0 : 1;
    return [{ index, word, rank }];
  });
  return spots.sort((a, b) => a.rank - b.rank)[0] ?? null;
}

/** words: từ mới của bài (chỉ che các từ này); known: nguồn đáp án gây nhiễu. */
export function cloze(
  sentence: Sentence,
  words: readonly Word[],
  known: readonly Word[],
  seed: string,
): (ClozeExercise & { rank: number }) | null {
  const spot = blankOf(sentence, words, `${seed}/che`);
  if (!spot) return null;
  const others = shuffle(
    distractorWords(sentence, known).map((w) => w.id),
    `${seed}/chon`,
  ).slice(0, OPTION_COUNT - 1);
  if (others.length === 0) return null;
  return {
    id: `E07:${sentence.id}`,
    type: 'E07',
    sentenceId: sentence.id,
    blank: spot.index,
    wordId: spot.word.id,
    options: shuffle([spot.word.id, ...others], `${seed}/xep`),
    rank: spot.rank,
  };
}
