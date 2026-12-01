// Chấm pinyin người học gõ ở E15: chữ cái kèm số thanh, ví dụ "lao3shi1".
import { splitSyllables, stripTones, toneOf } from './pinyin';

type Syllable = { letters: string; tone: number }; // thanh nhẹ là 5

/** ok: đúng; tones: đúng chữ cái nhưng sai hoặc thiếu số thanh; letters: sai chữ cái. */
export type TypedMark = 'ok' | 'tones' | 'letters';

type Target = { hanzi: string; pinyin: string };

function syllablesOf(pinyin: string): Syllable[] | null {
  const parts = splitSyllables(pinyin);
  return parts && parts.map((p) => ({ letters: stripTones(p), tone: toneOf(p) }));
}

/** Từ này chấm được bằng cách gõ không. */
export const canType = (word: Target): boolean => syllablesOf(word.pinyin) !== null;

/** "lǎoshī" → "lao3 shi1"; không tách được thì trả chuỗi rỗng. */
export const numberedAnswer = (pinyin: string): string =>
  syllablesOf(pinyin)
    ?.map((s) => `${s.letters}${s.tone}`)
    .join(' ') ?? '';

/** Chữ thường, gộp v và u: thành ü, bỏ khoảng trắng và dấu '. */
export const cleanTyped = (text: string): string =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/u:|v/g, 'ü')
    .replace(/[\s'’]/g, '');

/**
 * Các số thanh được chấp nhận cho từng âm tiết. 不 và 一 đổi thanh theo âm sau nên
 * ghi thanh gốc (bu4, yi1) hay thanh đọc đều đúng.
 */
function allowedTones(word: Target, syllables: readonly Syllable[]): number[][] {
  const chars = [...word.hanzi];
  const aligned = chars.length === syllables.length;
  return syllables.map(({ tone }, i) => {
    const base = !aligned ? null : chars[i] === '不' ? 4 : chars[i] === '一' ? 1 : null;
    return base === null || base === tone ? [tone] : [tone, base];
  });
}

export function checkPinyin(word: Target, typed: string): TypedMark {
  const syllables = syllablesOf(word.pinyin);
  if (!syllables) return 'letters';
  const input = cleanTyped(typed);
  const letters = syllables.map((s) => s.letters).join('');
  if (input.replace(/[0-9]/g, '') !== letters) return 'letters';

  const allowed = allowedTones(word, syllables);
  let at = 0;
  for (const [i, syllable] of syllables.entries()) {
    if (!input.startsWith(syllable.letters, at)) return 'tones'; // số chen giữa âm tiết
    at += syllable.letters.length;
    const digits = /^[0-9]*/.exec(input.slice(at))?.[0] ?? '';
    at += digits.length;
    const tones = allowed[i] ?? [];
    // Thanh nhẹ gõ 5, 0 hoặc không gõ số đều được.
    const neutral = tones.includes(5) && (digits === '' || digits === '0');
    if (!neutral && !(digits.length === 1 && tones.includes(Number(digits)))) return 'tones';
  }
  return at === input.length ? 'ok' : 'tones';
}

/** Có hai thanh 3 đứng liền nhau: lúc đọc âm trước thành thanh 2 nhưng vẫn ghi 3. */
export function hasThirdPair(pinyin: string): boolean {
  const syllables = syllablesOf(pinyin) ?? [];
  return syllables.some((s, i) => s.tone === 3 && syllables[i + 1]?.tone === 3);
}
