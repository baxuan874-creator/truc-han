import { findLesson, findUnit, UNITS } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { lessonPlan, testPlan, weakPlan, type Plan } from '../../core/db/plans';
import { startedIds } from '../../core/db/sessionRepo';

function plans(): Plan[] {
  return UNITS.flatMap((unit) => {
    const whole = findUnit(unit.id);
    const lessons = unit.lessons.flatMap((l) => {
      const data = findLesson(l.id);
      return data ? [lessonPlan(data)] : [];
    });
    return whole ? [...lessons, testPlan(whole), weakPlan(whole)] : lessons;
  });
}

/** Mã các lượt đang làm dở. Chỉ dựng câu hỏi cho những lượt có bản lưu. */
export async function loadUnfinished(): Promise<Set<string>> {
  const all = plans();
  const started = await startedIds(
    db,
    all.map((p) => p.id),
  );
  const found = await Promise.all(
    all
      .filter((p) => started.has(p.id))
      .map(async (plan) => {
        const { session } = await plan.open(db, new Date());
        // Mới mở mà chưa làm gì thì chưa tính là đang dở.
        return session && (session.step > 0 || session.result) ? plan.id : null;
      }),
  );
  return new Set(found.filter((id): id is string => id !== null));
}
