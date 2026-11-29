/** Vị trí [start, end) tính theo chữ (ký tự) trong câu. */
export type Range = { start: number; end: number };

/** Tìm chỗ của từ thứ index trong câu (câu có dấu câu xen giữa các từ). */
export function tokenRange(zh: string, tokens: readonly string[], index: number): Range | null {
  const chars = [...zh];
  let from = 0;
  for (let i = 0; i <= index; i++) {
    const token = [...(tokens[i] ?? '')];
    if (token.length === 0) return null;
    while (from < chars.length && !token.every((c, k) => chars[from + k] === c)) from++;
    if (from >= chars.length) return null;
    if (i === index) return { start: from, end: from + token.length };
    from += token.length;
  }
  return null;
}
