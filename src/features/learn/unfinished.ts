import { findLesson, UNITS } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { loadReview, loadSession } from '../../core/db/sessionRepo';
import { buildLesson } from '../../core/generator/lessonBuilder';

/** Mã các bài đang làm dở. */
export async function loadUnfinished(): Promise<Set<string>> {
  const ids = UNITS.flatMap((unit) => unit.lessons.map((lesson) => lesson.id));
  const found = await Promise.all(
    ids.map(async (id) => {
      const data = findLesson(id);
      if (!data) return null;
      const review = await loadReview(db, id);
      if (!review) return null;
      const session = await loadSession(db, id, buildLesson(data, review));
      // Mới mở bài mà chưa làm gì thì chưa tính là đang dở.
      return session && (session.step > 0 || session.result) ? id : null;
    }),
  );
  return new Set(found.filter((id): id is string => id !== null));
}
