// Thanh cần đọc của một từ 1–2 âm tiết, đã tính biến điệu.
import { splitSyllables, toneOf } from '../pinyin/pinyin';

export type Expected = {
  marked: string; // pinyin chuẩn của âm tiết
  tone: number; // thanh đọc thật; 5 là thanh nhẹ
  written: number; // thanh viết trong pinyin
  final: boolean; // âm tiết cuối (thanh 3 đọc đủ được)
};

/** Trả về null khi không phải 1–2 âm tiết. */
export function expectedTones(zh: string, pinyin: string): Expected[] | null {
  const split = splitSyllables(pinyin);
  if (!split) return null;
  // Âm uốn lưỡi 儿 đọc liền vào âm trước ("nǎr" là một tiếng).
  const syllables: string[] = [];
  for (const part of split) {
    if (part === 'r' && syllables.length > 0) syllables[syllables.length - 1] += part;
    else syllables.push(part);
  }
  if (syllables.length > 2) return null;
  const chars = [...zh].filter((c) => /\p{Script=Han}/u.test(c));
  const tones = syllables.map(toneOf);
  return syllables.map((marked, i) => {
    const written = tones[i]!;
    const next = tones[i + 1];
    let tone = written;
    if (next !== undefined) {
      if (written === 3 && next === 3) tone = 2;
      if (chars[i] === '不' && written === 4 && next === 4) tone = 2;
      // 一: pinyin trong dữ liệu có thể ghi yī (chuẩn) nên đổi theo âm sau.
      if (chars[i] === '一' && written === 1 && chars[i + 1] !== '月' && next !== 5) {
        tone = next === 4 ? 2 : 4;
      }
    }
    return { marked, tone, written, final: i === syllables.length - 1 };
  });
}
