// Những lỗi của một lượt làm bài sẽ ghi vào sổ lỗi sai. Chỉ tính câu máy chấm.
import type { Mistake } from '../notebook/entry';
import type { Exercise } from './exercise';
import type { Session } from './session';

/**
 * Câu chọn đáp án, gõ pinyin và ghép cặp: ghi từ bị sai. Câu xếp mảnh: ghi cả câu,
 * không đổ lỗi cho từng từ trong câu. Câu luyện (đọc theo, tô chữ) không ghi.
 */
export function mistakesOf(exercises: readonly Exercise[], session: Session): Mistake[] {
  const found = new Map<string, Mistake>();
  const add = (mistake: Mistake) => found.set(mistake.id, mistake);
  for (const e of exercises) {
    if (!session.missed.includes(e.id)) continue;
    if (
      e.type === 'E02' ||
      e.type === 'E03' ||
      e.type === 'E07' ||
      e.type === 'E08' ||
      e.type === 'E15'
    ) {
      add({ id: e.wordId, type: 'word' });
    } else if (e.type === 'E05' || e.type === 'E06' || e.type === 'E09' || e.type === 'E18') {
      add({ id: e.sentenceId, type: e.type });
    }
  }
  for (const id of session.pairSlips) add({ id, type: 'word' });
  return [...found.values()];
}
