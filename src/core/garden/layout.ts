// Chỗ cắm cây trong cảnh. Cảnh rộng ra theo số cây, người học vuốt ngang để xem.

/** Bề ngang một màn hình của cảnh (đơn vị vẽ). */
export const VIEW = 360;

/** Bốn chỗ ở màn đầu chừa giữa cho Trúc: [x, y]. */
const FIRST: readonly (readonly [number, number])[] = [
  [4, 78],
  [48, 66],
  [258, 68],
  [300, 82],
];

export const spotOf = (index: number): readonly [number, number] => {
  const first = FIRST[index];
  if (first) return first;
  const k = index - FIRST.length;
  return [366 + k * 62, k % 2 === 0 ? 82 : 66];
};

export function sceneWidth(count: number): number {
  if (count <= FIRST.length) return VIEW;
  return spotOf(count - 1)[0] + 66;
}
