// Chữ nào cần dữ liệu nét và dữ liệu nằm ở file nào.
// App và bước đóng gói (scripts/strokes) dùng chung nên file này không đọc gì từ Vite.
import { GUIDE_CHARS } from './guide';

const HAN = /\p{Script=Han}/u;

export const hanChars = (text: string): string[] => [...text].filter((c) => HAN.test(c));

/** Tên file theo mã Unicode để đường dẫn không chứa chữ Hán: 好 → strokes/597d.json. */
export const strokeFile = (char: string): string =>
  `strokes/${(char.codePointAt(0) ?? 0).toString(16)}.json`;

type UnitLike = { lessons: readonly { newWords: readonly string[] }[] };
type WordLike = { id: string; hanzi: string };

/** Mọi chữ của từ mới trong các bài, cộng chữ mẫu ở phần hướng dẫn; không trùng. */
export function writingChars(units: readonly UnitLike[], words: readonly WordLike[]): string[] {
  const hanzi = new Map(words.map((w) => [w.id, w.hanzi]));
  const taught = units
    .flatMap((u) => u.lessons)
    .flatMap((l) => l.newWords)
    .flatMap((id) => hanChars(hanzi.get(id) ?? ''));
  return [...new Set([...taught, ...GUIDE_CHARS.map((e) => e.char)])];
}
