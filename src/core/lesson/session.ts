// Trạng thái một lượt làm bài. Hàm thuần: nhận trạng thái cũ, trả trạng thái mới.
import { isRecord } from '../settings/settings';
import { isListening, type Exercise } from './exercise';

/** Một bước chỉ tính tối đa chừng này, để lúc rời máy không bị cộng vào thời gian học. */
export const MAX_STEP_MS = 120_000;

/** choice: mã từ đã chọn; E05, E06, E09: vị trí các mảnh đã xếp ("2,0,1"); E04: để trống. */
export type Result = { choice: string; correct: boolean };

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
  skipped: string[]; // mã câu nghe đã bỏ vì chưa nghe được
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
      if ('tiles' in e) return [e.id, e.tiles, e.answer];
      if (e.type === 'E07') return [e.id, e.blank, ...e.options];
      if (e.type === 'E08') return [e.id, e.ask, ...e.options];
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
    skipped: [],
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

/** Chấm câu chọn đáp án (E02, E03, E07, E08). Đã chấm rồi hoặc câu dạng khác thì giữ nguyên. */
export function answer(
  session: Session,
  exercises: readonly Exercise[],
  choice: string,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || !('options' in exercise)) return session;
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
 * Chấm câu xếp mảnh (E05, E06, E09). picks là vị trí các mảnh theo thứ tự đã xếp.
 * So theo chữ trên mảnh, nên hai mảnh giống nhau đổi chỗ vẫn đúng.
 */
export function arrange(
  session: Session,
  exercises: readonly Exercise[],
  picks: readonly number[],
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || !('tiles' in exercise)) return session;
  if (session.result || picks.length === 0 || new Set(picks).size !== picks.length) return session;
  if (!picks.every((i) => exercise.tiles[i] !== undefined)) return session;
  const correct =
    picks.length === exercise.answer.length &&
    picks.every((i, position) => exercise.tiles[i] === exercise.answer[position]);
  return {
    ...session,
    result: { choice: picks.join(','), correct },
    missed: correct ? session.missed : withItem(session.missed, exercise.id),
    missedWords: correct
      ? session.missedWords
      : exercise.wordIds.reduce(withItem, session.missedWords),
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

/**
 * Bỏ mọi câu nghe còn lại. Câu đã chấm đang hiện phản hồi thì giữ để người học đọc xong.
 */
export function skipListening(session: Session, exercises: readonly Exercise[]): Session {
  const listening = new Set(exercises.filter(isListening).map((e) => e.id));
  const head = session.queue[0];
  const keep = session.result ? head : undefined;
  const dropped = session.queue.filter((id) => listening.has(id) && id !== keep);
  if (dropped.length === 0) return session;
  const queue = session.queue.filter((id) => !dropped.includes(id));
  return {
    ...session,
    queue,
    skipped: dropped.reduce(withItem, session.skipped),
    step: queue[0] === head ? session.step : session.step + 1,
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
  // Câu bỏ qua khi chưa trả lời lần nào thì không tính; đã sai rồi mới bỏ thì vẫn tính.
  const graded = exercises.filter(
    (e) =>
      e.type !== 'E01' && (!session.skipped.includes(e.id) || session.missed.includes(e.id)),
  );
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
  const skipped = raw['skipped'] ?? [];
  if (raw['lessonId'] !== lessonId || signature !== signatureOf(exercises)) return null;
  if (!isTextList(queue) || !isTextList(missed) || !isTextList(missedWords)) return null;
  if (!isTextList(skipped)) return null;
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
    skipped,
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
