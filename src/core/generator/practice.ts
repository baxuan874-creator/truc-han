// Đếm số lần mỗi từ đã được luyện, để câu sau ưu tiên từ còn ít được luyện.
import type { Word } from '../content/types';
import { shuffle } from './random';

export type Practice = {
  count: (wordId: string) => number;
  add: (wordIds: readonly string[]) => void;
  /** Xếp từ ít được luyện lên trước; bằng nhau thì xáo theo seed. */
  leastFirst: (words: readonly Word[], seed: string) => Word[];
};

export function trackPractice(): Practice {
  const counts = new Map<string, number>();
  const count = (id: string) => counts.get(id) ?? 0;
  return {
    count,
    add: (ids) => ids.forEach((id) => counts.set(id, count(id) + 1)),
    leastFirst: (words, seed) => {
      const byId = new Map(words.map((w) => [w.id, w]));
      return shuffle([...byId.keys()], seed)
        .flatMap((id) => byId.get(id) ?? [])
        .sort((a, b) => count(a.id) - count(b.id));
    },
  };
}
