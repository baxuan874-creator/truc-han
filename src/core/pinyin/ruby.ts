// Ghép từng chữ Hán với âm tiết pinyin để hiện pinyin trên chữ.
import { splitSyllables, toneOf } from './pinyin';

export type RubyPiece = {
  char: string;
  syllable: string | null; // null: dấu câu
  tone: number; // 1–4, thanh nhẹ 5, dấu câu 0
};

const HAN = /\p{Script=Han}/u;

/** Trả null khi số chữ và số âm tiết không khớp (khi đó hiện pinyin thành một dòng). */
export function alignRuby(hanzi: string, pinyin: string): RubyPiece[] | null {
  const syllables = splitSyllables(pinyin);
  const chars = [...hanzi];
  if (!syllables || chars.filter((c) => HAN.test(c)).length !== syllables.length) return null;
  let next = 0;
  return chars.map((char) => {
    if (!HAN.test(char)) return { char, syllable: null, tone: 0 };
    const syllable = syllables[next++] ?? '';
    return { char, syllable, tone: toneOf(syllable) };
  });
}
