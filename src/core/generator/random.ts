// Xáo trộn cố định theo chuỗi, để học tiếp vẫn thấy đúng thứ tự cũ.

/** Số giả ngẫu nhiên cố định theo chuỗi. */
function hash(text: string): number {
  let value = 2166136261;
  for (const char of text) {
    value = Math.imul(value ^ (char.codePointAt(0) ?? 0), 16777619);
  }
  // Trộn thêm để các chuỗi gần giống nhau không ra thứ tự giống nhau.
  value = Math.imul(value ^ (value >>> 16), 2246822507);
  return (value ^ (value >>> 13)) >>> 0;
}

export function shuffle<T extends string | number>(items: readonly T[], seed: string): T[] {
  return [...items].sort((a, b) => hash(`${seed}/${a}`) - hash(`${seed}/${b}`));
}
