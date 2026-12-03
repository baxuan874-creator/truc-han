// Tìm trong thư viện ngữ pháp: theo cấp và theo chữ gõ vào (không cần dấu tiếng Việt).
import type { GrammarEntry } from './repo';

/** Bỏ dấu, chữ thường, để "cam on" khớp "cảm ơn". Chữ Hán giữ nguyên. */
export const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim();

/** level null: mọi cấp. Tìm trong tên, công thức, giải thích, lỗi và câu ví dụ. */
export function searchGrammar(
  entries: readonly GrammarEntry[],
  level: number | null,
  query: string,
): GrammarEntry[] {
  const wanted = plain(query);
  return entries.filter(({ point, unit, examples }) => {
    if (level !== null && point.level !== level) return false;
    if (wanted === '') return true;
    const text = [
      point.title,
      point.pattern,
      point.explainVi,
      unit.title,
      ...point.mistakes,
      ...examples.flatMap((s) => [s.zh, s.pinyin, s.vi]),
    ].join('\n');
    return plain(text).includes(wanted);
  });
}
