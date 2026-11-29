// Trạng thái một lượt làm bài. Hàm thuần: nhận trạng thái cũ, trả trạng thái mới.
import { isRecord } from '../settings/settings';
import type { Exercise } from './exercise';

/** Một bước chỉ tính tối đa chừng này, để lúc rời máy không bị cộng vào thời gian học. */
export const MAX_STEP_MS = 120_000;

export type Result = { choice: string; correct: boolean };

export type Session = {
  lessonId: string;
  signature: string; // danh sách bài tập; nội dung đổi thì bỏ bản lưu cũ
  queue: string[]; // mã bài tập còn lại, phần tử đầu là câu đang làm
  missed: string[]; // mã bài tập đã từng trả lời sai
  result: Result | null; // khác null khi đang hiện thanh phản hồi
  step: number;
  elapsedMs: number;
};

const signatureOf = (exercises: readonly Exercise[]) =>
  JSON.stringify(exercises.map((e) => (e.type === 'choice' ? [e.id, ...e.options] : [e.id])));

export function startSession(lessonId: string, exercises: readonly Exercise[]): Session {
  return {
    lessonId,
    signature: signatureOf(exercises),
    queue: exercises.map((e) => e.id),
    missed: [],
    result: null,
    step: 0,
    elapsedMs: 0,
  };
}

export function currentExercise(
  session: Session,
  exercises: readonly Exercise[],
): Exercise | null {
  return exercises.find((e) => e.id === session.queue[0]) ?? null;
}

/** Chấm câu đang làm. Đã chấm rồi hoặc câu không chấm điểm thì giữ nguyên. */
export function answer(
  session: Session,
  exercises: readonly Exercise[],
  choice: string,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || exercise.type !== 'choice' || session.result) return session;
  const correct = choice === exercise.wordId;
  const addMissed = !correct && !session.missed.includes(exercise.id);
  return {
    ...session,
    result: { choice, correct },
    missed: addMissed ? [...session.missed, exercise.id] : session.missed,
  };
}

/** Sang bước tiếp theo; câu sai được đưa về cuối hàng để làm lại. */
export function advance(
  session: Session,
  exercises: readonly Exercise[],
  spentMs: number,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || (exercise.type === 'choice' && !session.result)) return session;
  const rest = session.queue.slice(1);
  const retry = session.result?.correct === false;
  return {
    ...session,
    queue: retry ? [...rest, exercise.id] : rest,
    result: null,
    step: session.step + 1,
    elapsedMs: session.elapsedMs + Math.min(Math.max(spentMs, 0), MAX_STEP_MS),
  };
}

/** Phần đã xong, từ 0 đến 1. Trả lời sai không làm thanh tiến lên. */
export function progressOf(session: Session, exercises: readonly Exercise[]): number {
  if (exercises.length === 0) return 1;
  return (exercises.length - session.queue.length) / exercises.length;
}

export type Summary = {
  accuracy: number | null; // % câu đúng ngay lần đầu; null nếu bài không có câu chấm
  reviewWordIds: string[];
  elapsedMs: number;
};

export function summarize(session: Session, exercises: readonly Exercise[]): Summary {
  const graded = exercises.filter((e) => e.type === 'choice');
  const missed = graded.filter((e) => session.missed.includes(e.id));
  return {
    accuracy:
      graded.length === 0
        ? null
        : Math.round(((graded.length - missed.length) / graded.length) * 100),
    reviewWordIds: [...new Set(missed.map((e) => e.wordId))],
    elapsedMs: session.elapsedMs,
  };
}

const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;

/** Đọc bản lưu giữa chừng; hỏng, đã xong hoặc không khớp bài hiện tại thì trả null. */
export function parseSession(
  text: string,
  lessonId: string,
  exercises: readonly Exercise[],
): Session | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(raw)) return null;
  const { signature, queue, missed, result, step, elapsedMs } = raw;
  if (raw['lessonId'] !== lessonId || signature !== signatureOf(exercises)) return null;
  if (!isTextList(queue) || !isTextList(missed) || !isCount(step) || !isCount(elapsedMs)) {
    return null;
  }
  const known = new Set(exercises.map((e) => e.id));
  if (queue.length === 0 || !queue.every((id) => known.has(id))) return null;

  let saved: Result | null = null;
  if (isRecord(result)) {
    const { choice, correct } = result;
    if (typeof choice !== 'string' || typeof correct !== 'boolean') return null;
    saved = { choice, correct };
  }
  return { lessonId, signature, queue, missed, result: saved, step, elapsedMs };
}

/** 65000 → "1:05". */
export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
