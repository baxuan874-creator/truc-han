// Mở một bài: chọn từ ôn đầu bài, sinh câu, đọc bản lưu giữa chừng.
import type { LessonData } from '../content/repo';
import { buildLesson } from '../generator/lessonBuilder';
import { dayOf } from '../srs/day';
import { dueWordIds } from '../srs/queue';
import { loadCards } from './cardRepo';
import type { TrucHanDb } from './db';
import { loadReview, loadSession } from './sessionRepo';

/** Bài đang dở dùng lại từ ôn đã chọn; bài mở mới lấy các từ đến hạn hôm nay. */
export async function openLesson(db: TrucHanDb, data: LessonData, now: Date) {
  const saved = await loadReview(db, data.lesson.id);
  const review = saved ?? dueWordIds(await loadCards(db), dayOf(now));
  const exercises = buildLesson(data, review);
  const session = await loadSession(db, data.lesson.id, exercises);
  return { review, exercises, session };
}
