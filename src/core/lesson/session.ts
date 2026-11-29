// Trạng thái một lượt làm bài. Hàm thuần: nhận trạng thái cũ, trả trạng thái mới.
import { isRecord } from '../settings/settings';
import type { Exercise } from './exercise';

/** Một bước chỉ tính tối đa chừng này, để lúc rời máy không bị cộng vào thời gian học. */
export const MAX_STEP_MS = 120_000;

export type Result = { choice: string; correct: boolean }; // E04: choice để trống

/** Một lần chạm đủ ba ô của E04: mã từ đứng sau mỗi ô. */
export type Triple = { hanzi: string; pinyin: string; meaning: string };

/** Tiến độ của câu ghép cặp đang làm. */
export type Match = { done: string[]; wrong: string[] };

const emptyMatch = (): Match => ({ done: [], wrong: [] });

export type Session = {
  lessonId: string;
  signature: string; // danh sách bài tập; nội dung đổi thì bỏ bản lưu cũ
  queue: string[]; // mã bài tập còn lại, phần tử đầu là câu đang làm
  missed: string[]; // mã bài tập đã từng trả lời sai
  missedWords: string[]; // mã từ cần ôn
  match: Match;
  result: Result | null; // khác null khi đang hiện thanh phản hồi
  step: number;
  elapsedMs: number;
};

const signatureOf = (exercises: readonly Exercise[]) =>
  JSON.stringify(
    exercises.map((e) => {
      if (e.type === 'E01') return [e.id];
      if (e.type === 'E04') return [e.id, ...e.wordIds, ...e.pinyinOrder, ...e.meaningOrder];
      return [e.id, ...e.options];
    }),
  );

const withItem = (list: string[], item: string) =>
  list.includes(item) ? list : [...list, item];

export function startSession(lessonId: string, exercises: readonly Exercise[]): Session {
  return {
    lessonId,
    signature: signatureOf(exercises),
    queue: exercises.map((e) => e.id),
    missed: [],
    missedWords: [],
    match: emptyMatch(),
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

/** Chấm câu chọn đáp án (E02, E03). Đã chấm rồi hoặc câu dạng khác thì giữ nguyên. */
export function answer(
  session: Session,
  exercises: readonly Exercise[],
  choice: string,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || (exercise.type !== 'E02' && exercise.type !== 'E03')) return session;
  if (session.result || !exercise.options.includes(choice)) return session;
  const correct = choice === exercise.wordId;
  return {
    ...session,
    result: { choice, correct },
    missed: correct ? session.missed : withItem(session.missed, exercise.id),
    missedWords: correct ? session.missedWords : withItem(session.missedWords, exercise.wordId),
  };
}

/**
 * Chấm một bộ ba của E04. Ghép nhầm thì ghi từ của ô chữ vào danh sách cần ôn.
 * Ghép xong hết thì có kết quả: đúng nếu không nhầm lần nào.
 */
export function matchTriple(
  session: Session,
  exercises: readonly Exercise[],
  triple: Triple,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || exercise.type !== 'E04' || session.result) return session;
  const { hanzi, pinyin, meaning } = triple;
  const open = (id: string) => exercise.wordIds.includes(id) && !session.match.done.includes(id);
  if (!open(hanzi) || !open(pinyin) || !open(meaning)) return session;

  if (hanzi !== pinyin || hanzi !== meaning) {
    return {
      ...session,
      match: { ...session.match, wrong: withItem(session.match.wrong, hanzi) },
      missed: withItem(session.missed, exercise.id),
      missedWords: withItem(session.missedWords, hanzi),
    };
  }
  const match = { ...session.match, done: [...session.match.done, hanzi] };
  const finished = match.done.length === exercise.wordIds.length;
  return {
    ...session,
    match,
    result: finished ? { choice: '', correct: match.wrong.length === 0 } : null,
  };
}

/** Sang bước tiếp theo; câu sai được đưa về cuối hàng để làm lại. */
export function advance(
  session: Session,
  exercises: readonly Exercise[],
  spentMs: number,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || (exercise.type !== 'E01' && !session.result)) return session;
  const rest = session.queue.slice(1);
  const retry = session.result?.correct === false;
  return {
    ...session,
    queue: retry ? [...rest, exercise.id] : rest,
    match: emptyMatch(),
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
  const graded = exercises.filter((e) => e.type !== 'E01');
  const missed = graded.filter((e) => session.missed.includes(e.id));
  return {
    accuracy:
      graded.length === 0
        ? null
        : Math.round(((graded.length - missed.length) / graded.length) * 100),
    reviewWordIds: session.missedWords,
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
  const { signature, queue, missed, missedWords, match, result, step, elapsedMs } = raw;
  if (raw['lessonId'] !== lessonId || signature !== signatureOf(exercises)) return null;
  if (!isTextList(queue) || !isTextList(missed) || !isTextList(missedWords)) return null;
  if (!isCount(step) || !isCount(elapsedMs) || !isRecord(match)) return null;
  const { done, wrong } = match;
  if (!isTextList(done) || !isTextList(wrong)) return null;
  const known = new Set(exercises.map((e) => e.id));
  if (queue.length === 0 || !queue.every((id) => known.has(id))) return null;

  let saved: Result | null = null;
  if (isRecord(result)) {
    const { choice, correct } = result;
    if (typeof choice !== 'string' || typeof correct !== 'boolean') return null;
    saved = { choice, correct };
  }
  return {
    lessonId,
    signature,
    queue,
    missed,
    missedWords,
    match: { done, wrong },
    result: saved,
    step,
    elapsedMs,
  };
}

/** 65000 → "1:05". */
export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
