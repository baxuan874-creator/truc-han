// Ba loại lượt làm bài chạy trong cùng trình làm bài: bài học, kiểm tra unit, ôn phần yếu.
// Mỗi loại khác nhau ở cách sinh câu, số lần làm lại và việc ghi khi làm xong.
import type { LessonData } from '../content/repo';
import { sessionRound } from '../daily/rounds';
import type { Reward } from '../daily/snapshot';
import { buildLesson } from '../generator/lessonBuilder';
import { buildTest } from '../generator/testBuilder';
import { buildWeakReview } from '../generator/weakBuilder';
import type { Exercise } from '../lesson/exercise';
import { mistakesOf } from '../lesson/mistakes';
import { MAX_RETRIES } from '../lesson/retry';
import { reviewedWords } from '../lesson/reviewed';
import type { Session } from '../lesson/session';
import { summarize } from '../lesson/summary';
import { isPass, testId, weakId } from '../path/progress';
import { recordLesson } from './cardRepo';
import type { TrucHanDb } from './db';
import { openLesson } from './lessonOpen';
import { recordTest, recordWeak } from './progressRepo';
import { loadSession } from './sessionRepo';

export type Opened = {
  review: string[]; // từ đến hạn lúc mở bài (chỉ bài học dùng)
  exercises: Exercise[];
  session: Session | null; // bản lưu giữa chừng
};

export type Finished = {
  added: number; // thẻ ôn mới tạo
  reward: Reward | null; // XP, chuỗi, nhiệm vụ vừa đạt
};

export type Plan = {
  id: string; // khóa lưu giữa chừng
  data: LessonData;
  maxRetries: number;
  open: (db: TrucHanDb, now: Date) => Promise<Opened>;
  /** Câu hỏi dùng khi không mở được dữ liệu trên máy. */
  fallback: () => Exercise[];
  /** Ghi kết quả lượt vừa xong. */
  finish: (db: TrucHanDb, exercises: Exercise[], session: Session, now: Date) => Promise<Finished>;
};

const scoreOf = (exercises: Exercise[], session: Session) => {
  const { firstTry, graded } = summarize(session, exercises);
  return { correct: firstTry, total: graded };
};

export function lessonPlan(data: LessonData): Plan {
  const { id } = data.lesson;
  return {
    id,
    data,
    maxRetries: MAX_RETRIES,
    open: (db, now) => openLesson(db, data, now),
    fallback: () => buildLesson(data),
    finish: (db, exercises, session, now) =>
      recordLesson(
        db,
        data.words,
        reviewedWords(data, exercises, session),
        now,
        mistakesOf(exercises, session),
        // Bài học chỉ cần làm xong là qua, không đòi điểm.
        { id, ...scoreOf(exercises, session), passed: true, weak: [] },
        sessionRound('lesson', exercises, session),
      ),
  };
}

/** Mở lượt không có phần ôn nhanh: sinh câu rồi đọc bản lưu. */
async function openPlain(db: TrucHanDb, id: string, exercises: Exercise[]): Promise<Opened> {
  return { review: [], exercises, session: await loadSession(db, id, exercises) };
}

/** data: cả unit (findUnit). Mỗi câu chỉ làm một lần. */
export function testPlan(data: LessonData): Plan {
  const id = testId(data.unit.id);
  return {
    id,
    data: { ...data, lesson: { ...data.lesson, id } },
    maxRetries: 0,
    open: async (db) => {
      const row = await db.lessonProgress.get(id);
      return openPlain(db, id, buildTest(data, row?.times ?? 0));
    },
    fallback: () => buildTest(data, 0),
    finish: async (db, exercises, session, now) => {
      const score = scoreOf(exercises, session);
      const mistakes = mistakesOf(exercises, session);
      const passed = isPass(score.correct, score.total);
      const outcome = { id, ...score, passed, weak: mistakes };
      const round = sessionRound('test', exercises, session);
      return { added: 0, reward: await recordTest(db, outcome, mistakes, round, now) };
    },
  };
}

export function weakPlan(data: LessonData): Plan {
  const id = weakId(data.unit.id);
  return {
    id,
    data: { ...data, lesson: { ...data.lesson, id, title: 'Ôn phần yếu' } },
    maxRetries: MAX_RETRIES,
    open: async (db) => {
      const row = await db.lessonProgress.get(testId(data.unit.id));
      return openPlain(db, id, buildWeakReview(data, row?.weak ?? []));
    },
    fallback: () => [],
    finish: async (db, exercises, session, now) => {
      const round = sessionRound('weak', exercises, session);
      const mistakes = mistakesOf(exercises, session);
      return { added: 0, reward: await recordWeak(db, mistakes, round, now) };
    },
  };
}
