// Truyện nào đọc được: khi đã học xong mọi bài của unit chứa nó. Hàm thuần.
import type { Story, Unit } from '../content/types';
import type { PathUnit } from '../path/path';
import { cardId } from '../srs/card';

/** Dùng trên trang Kho: unit của truyện đã học xong mọi bài (không cần qua kiểm tra). */
export function storyUnlocked(path: readonly PathUnit[], story: Pick<Story, 'unitId'>): boolean {
  const unit = path.find((item) => item.unit.id === story.unitId);
  return !!unit && unit.nodes.every((node) => node.kind === 'test' || node.status === 'done');
}

/**
 * Dùng khi giao nhiệm vụ ngày: đếm truyện mà mọi từ mới của unit đã có thẻ đọc
 * (thẻ chỉ được tạo khi học xong bài).
 */
export function countReadable(
  units: readonly Unit[],
  stories: readonly Story[],
  cardIds: ReadonlySet<string>,
): number {
  return stories.filter((story) => {
    const unit = units.find((u) => u.id === story.unitId);
    return (
      !!unit &&
      unit.lessons.every(
        (lesson) =>
          lesson.newWords.length > 0 &&
          lesson.newWords.every((id) => cardIds.has(cardId(id, 'read'))),
      )
    );
  }).length;
}
