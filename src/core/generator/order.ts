import { RULES } from './rules';

/** Đổi chỗ để không quá số câu cùng dạng liên tiếp; hết cách đổi thì giữ nguyên. */
export function spreadTypes<T extends { type: string }>(items: readonly T[]): T[] {
  const left = [...items];
  const result: T[] = [];
  while (left.length > 0) {
    const tail = result.slice(-RULES.sameTypeRun);
    const blocked =
      tail.length === RULES.sameTypeRun && tail.every((e) => e.type === tail[0]?.type)
        ? tail[0]?.type
        : undefined;
    const index = Math.max(
      0,
      left.findIndex((e) => e.type !== blocked),
    );
    result.push(...left.splice(index, 1));
  }
  return result;
}
