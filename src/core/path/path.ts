// Đường lộ trình: bài nào đã xong, đang học, còn khóa (docs/01, 03). Hàm thuần.
import type { Lesson, Unit } from '../content/types';
import { cardId, type StudyCard } from '../srs/card';
import { testId, type Progress } from './progress';

export type NodeStatus = 'done' | 'current' | 'locked';

export type PathNode = {
  id: string; // mã bài, hoặc testId(mã unit)
  status: NodeStatus;
} & ({ kind: 'lesson'; lesson: Lesson; number: number } | { kind: 'test' });

export type PathUnit = {
  unit: Unit;
  nodes: PathNode[];
  test: Progress | undefined;
};

/**
 * Bài đã xong: có dòng kết quả, hoặc mọi từ mới đã có thẻ đọc. Thẻ chỉ được tạo khi
 * học xong bài, nên cách sau nhận ra cả bài học trước khi có bảng lessonProgress.
 */
function lessonDone(
  lesson: Lesson,
  progress: ReadonlyMap<string, Progress>,
  cards: ReadonlySet<string>,
): boolean {
  if (progress.has(lesson.id)) return true;
  return (
    lesson.newWords.length > 0 && lesson.newWords.every((id) => cards.has(cardId(id, 'read')))
  );
}

/**
 * Bài mở khi mọi chặng đứng trước đã xong; bài kiểm tra chỉ xong khi đạt.
 * Bài đã học rồi thì luôn mở để học lại.
 */
export function buildPath(
  units: readonly Unit[],
  progress: readonly Progress[],
  cards: readonly Pick<StudyCard, 'id'>[],
): PathUnit[] {
  const rows = new Map(progress.map((row) => [row.id, row]));
  const cardIds = new Set(cards.map((card) => card.id));
  let open = true; // mọi chặng trước đó đã xong
  const status = (done: boolean): NodeStatus => {
    const result = done ? 'done' : open ? 'current' : 'locked';
    open = open && done;
    return result;
  };
  return units.map((unit) => {
    const lessons: PathNode[] = unit.lessons.map((lesson, index) => ({
      id: lesson.id,
      kind: 'lesson',
      lesson,
      number: index + 1,
      status: status(lessonDone(lesson, rows, cardIds)),
    }));
    const test = rows.get(testId(unit.id));
    const last: PathNode = {
      id: testId(unit.id),
      kind: 'test',
      status: status(Boolean(test?.passedDay)),
    };
    return { unit, nodes: [...lessons, last], test };
  });
}

export const findNode = (path: readonly PathUnit[], id: string): PathNode | undefined =>
  path.flatMap((u) => u.nodes).find((node) => node.id === id);

/** Unit trượt bài kiểm tra gần nhất và chưa đạt lần nào thì có bài ôn phần yếu. */
export const needsReview = (test: Progress | undefined): boolean =>
  Boolean(test && !test.passedDay && test.weak.length > 0);
