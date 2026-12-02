// Kết quả đọc truyện gần nhất. Để trong bảng meta (riêng máy này, không sao lưu);
// việc đọc truyện trong ngày thì đếm ở bảng daily (nhiệm vụ).
import { formatResult, parseResult, type StoryResult } from '../story/result';
import type { TrucHanDb } from './db';

const key = (storyId: string) => `story:${storyId}`;

export const saveResult = (db: TrucHanDb, storyId: string, result: StoryResult): Promise<unknown> =>
  db.meta.put({ key: key(storyId), value: formatResult(result) });

export async function loadResults(
  db: TrucHanDb,
  storyIds: readonly string[],
): Promise<Map<string, StoryResult>> {
  const rows = await db.meta.bulkGet(storyIds.map(key));
  const found = new Map<string, StoryResult>();
  rows.forEach((row, i) => {
    const result = row && parseResult(row.value);
    const id = storyIds[i];
    if (result && id) found.set(id, result);
  });
  return found;
}
