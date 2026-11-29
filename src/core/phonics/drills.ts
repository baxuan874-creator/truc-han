// Sinh câu luyện âm: E10 (nghe → chọn thanh điệu hoặc pinyin), E11 (phân biệt cặp âm).
// Cùng một seed cho ra cùng một lượt luyện.
import type { Word } from '../content/types';
import { shuffle } from '../generator/random';
import { splitSyllables, stripTones, toneOf } from '../pinyin/pinyin';
import { PAIR_GROUPS, type PairGroup } from './pairs';
import { audioKey, markTone, TONES } from './syllables';

export const DRILL_SIZE = 10;
/** Nhiều nhất chừng này câu E10 hỏi cả từ; còn lại hỏi âm tiết lẻ. */
export const DRILL_WORDS = 4;

/** Âm tiết quen thuộc dùng cho E10. */
export const TONE_SYLLABLES = (
  'ma ba da ta na ha yi wu yu shi zhi ji qi xi li fu du tu ge he ' +
  'fei hao mao you yan wan yang tang fang jiao xue qing'
).split(' ');

export type SoundOption = {
  label: string; // pinyin có dấu, không trùng trong một câu
  sound: string | null; // bản ghi để nghe so sánh; null với lựa chọn là cả từ
};

export type Question = {
  id: string;
  type: 'E10' | 'E11';
  sound: string; // đề bài: âm tiết "ma3" hoặc chữ Hán
  answer: string; // label của lựa chọn đúng
  options: SoundOption[];
  word?: Word; // E10 hỏi cả từ
};

const soundOption = (plain: string, tone: number): SoundOption => ({
  label: markTone(plain, tone),
  sound: audioKey(plain, tone),
});

function syllableQuestion(plain: string, tone: number): Question {
  const correct = soundOption(plain, tone);
  return {
    id: `E10:${plain}${tone}`,
    type: 'E10',
    sound: audioKey(plain, tone),
    answer: correct.label,
    options: TONES.map((t) => soundOption(plain, t)),
  };
}

const joinSyllables = (parts: readonly string[]) =>
  parts.map((part, i) => (i > 0 && /^[aoeāáǎàōóǒòēéěè]/.test(part) ? `'${part}` : part)).join('');

/** Hai thanh 3 liền nhau đọc thành 2+3, nghe không phân biệt được. */
const hasSandhi = (tones: readonly number[]) => tones.some((t, i) => t === 3 && tones[i + 1] === 3);

/**
 * E10 hỏi cả từ: chỉ nhận từ hai chữ, không biến điệu (không có 3+3, 一, 不).
 * Đáp án gây nhiễu đổi đúng một thanh; thanh nhẹ giữ nguyên. Từ không hợp trả null.
 */
export function wordQuestion(word: Word, seed: string): Question | null {
  if ([...word.hanzi].length !== 2 || /[一不]/.test(word.hanzi)) return null;
  const syllables = splitSyllables(word.pinyin);
  if (syllables?.length !== 2) return null;
  const plains = syllables.map(stripTones);
  const tones = syllables.map(toneOf);
  if (tones[0] === 5 || hasSandhi(tones)) return null;

  const labelOf = (list: readonly number[]) =>
    joinSyllables(plains.map((plain, i) => markTone(plain, list[i] ?? 5)));
  const answer = labelOf(tones);
  const wrong = tones.flatMap((tone, position) =>
    tone === 5
      ? []
      : TONES.filter((t) => t !== tone)
          .map((t) => tones.map((old, i) => (i === position ? t : old)))
          .filter((list) => !hasSandhi(list))
          .map(labelOf),
  );
  if (wrong.length < 3) return null;
  const labels = shuffle([answer, ...shuffle(wrong, seed).slice(0, 3)], `${seed}/thu-tu`);
  return {
    id: `E10:${word.id}`,
    type: 'E10',
    sound: word.hanzi,
    answer,
    options: labels.map((label) => ({ label, sound: null })),
    word,
  };
}

/** Âm tiết lẻ trước, cả từ sau (dễ → khó). Bốn thanh xuất hiện đều nhau. */
export function toneDrill(words: readonly Word[], seed: string): Question[] {
  const byId = new Map(words.map((w) => [w.id, w]));
  const asked = shuffle([...byId.keys()], seed)
    .flatMap((id) => byId.get(id) ?? [])
    .flatMap((word) => wordQuestion(word, `${seed}/${word.id}`) ?? [])
    .slice(0, DRILL_WORDS);
  const count = DRILL_SIZE - asked.length;
  const slots = shuffle(
    Array.from({ length: count }, (_, i) => i),
    `${seed}/thanh`,
  );
  const single = shuffle(TONE_SYLLABLES, `${seed}/am`)
    .slice(0, count)
    .map((plain, i) => syllableQuestion(plain, TONES[(slots[i] ?? 0) % TONES.length] ?? 1));
  return [...single, ...asked];
}

/** Mỗi câu một cặp và một thanh; đáp án nằm đều hai bên. */
export function pairDrill(group: PairGroup, seed: string): Question[] {
  const combos = group.pairs.flatMap((_, pair) => TONES.map((tone) => `${pair}:${tone}`));
  const sides = shuffle(
    Array.from({ length: DRILL_SIZE }, (_, i) => i),
    `${seed}/ben`,
  );
  return shuffle(combos, seed)
    .slice(0, DRILL_SIZE)
    .flatMap((combo, i) => {
      const [pair = 0, tone = 1] = combo.split(':').map(Number);
      const both = group.pairs[pair];
      if (!both) return [];
      const options = both.map((plain) => soundOption(plain, tone));
      const correct = options[(sides[i] ?? 0) % 2];
      if (!correct?.sound) return [];
      return [
        {
          id: `E11:${combo}`,
          type: 'E11' as const,
          sound: correct.sound,
          answer: correct.label,
          options,
        },
      ];
    });
}

export const TONE_DRILL_ID = 'thanh-dieu';

export type Drill = { title: string; tip: string; questions: Question[] };

/** Lượt luyện theo mã trên đường dẫn; null nếu mã lạ. */
export function buildDrill(id: string, words: readonly Word[], seed: string): Drill | null {
  if (id === TONE_DRILL_ID) {
    return { title: 'Nghe thanh điệu', tip: '', questions: toneDrill(words, seed) };
  }
  const group = PAIR_GROUPS.find((g) => g.id === id);
  return group ? { title: group.title, tip: group.tip, questions: pairDrill(group, seed) } : null;
}
