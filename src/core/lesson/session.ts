// Trạng thái một lượt làm bài. Hàm thuần: nhận trạng thái cũ, trả trạng thái mới.
// Chấm câu ở grade.ts, tổng kết ở summary.ts, đọc bản lưu ở sessionParse.ts.
import { isCard, isPractice, type Exercise } from './exercise';
import { MAX_RETRIES } from './retry';
import { signatureOf } from './signature';

/** Một bước chỉ tính tối đa chừng này, để lúc rời máy không bị cộng vào thời gian học. */
export const MAX_STEP_MS = 120_000;

/** choice: mã từ đã chọn; E05, E06, E09, E18: vị trí các mảnh đã xếp ("2,0,1"); E04: để trống. */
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
  retries: Record<string, number>; // mã câu → số lần đã quay lại cuối bài
  gaveUp: string[]; // mã câu vẫn sai sau khi hết lượt làm lại
  rated: Record<string, boolean>; // câu luyện (E12–E14): đã đạt chưa
  pairSlips: string[]; // mã từ đã ghép nhầm ở E04, để ghi sổ lỗi
  skipped: string[]; // mã câu nghe, câu nói đã bỏ vì chưa làm được
  match: Match;
  result: Result | null; // khác null khi đang hiện thanh phản hồi
  step: number;
  elapsedMs: number;
};

export const withItem = (list: string[], item: string) =>
  list.includes(item) ? list : [...list, item];

export function startSession(lessonId: string, exercises: readonly Exercise[]): Session {
  return {
    lessonId,
    signature: signatureOf(exercises),
    queue: exercises.map((e) => e.id),
    missed: [],
    missedWords: [],
    retries: {},
    gaveUp: [],
    rated: {},
    pairSlips: [],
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

const stepOn = (session: Session, spentMs: number) => ({
  match: emptyMatch(),
  result: null,
  step: session.step + 1,
  elapsedMs: session.elapsedMs + Math.min(Math.max(spentMs, 0), MAX_STEP_MS),
});

/**
 * Sang bước tiếp theo. Câu sai được đưa về cuối hàng để làm lại, tối đa maxRetries lần
 * (bài kiểm tra: 0); hết lượt mà vẫn sai thì bỏ khỏi hàng. Câu luyện đi tiếp bằng assess.
 */
export function advance(
  session: Session,
  exercises: readonly Exercise[],
  spentMs: number,
  maxRetries: number = MAX_RETRIES,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || isPractice(exercise)) return session;
  if (!isCard(exercise) && !session.result) return session;
  const rest = session.queue.slice(1);
  const wrong = session.result?.correct === false;
  const used = session.retries[exercise.id] ?? 0;
  const retry = wrong && used < maxRetries;
  return {
    ...session,
    ...stepOn(session, spentMs),
    queue: retry ? [...rest, exercise.id] : rest,
    retries: retry ? { ...session.retries, [exercise.id]: used + 1 } : session.retries,
    gaveUp: wrong && !retry ? withItem(session.gaveUp, exercise.id) : session.gaveUp,
  };
}

/** Câu luyện: ghi lại kết quả rồi sang câu sau. Chưa đạt thì đưa từ vào danh sách cần ôn. */
export function assess(
  session: Session,
  exercises: readonly Exercise[],
  good: boolean,
  spentMs: number,
): Session {
  const exercise = currentExercise(session, exercises);
  if (!exercise || !isPractice(exercise)) return session;
  return {
    ...session,
    ...stepOn(session, spentMs),
    queue: session.queue.slice(1),
    rated: { ...session.rated, [exercise.id]: good },
    missedWords: good
      ? session.missedWords
      : ('wordIds' in exercise ? exercise.wordIds : [exercise.wordId]).reduce(
          withItem,
          session.missedWords,
        ),
  };
}

/**
 * Bỏ mọi câu còn lại thuộc loại không làm được lúc này (câu nghe, câu nói).
 * Câu đã chấm đang hiện phản hồi thì giữ để người học đọc xong.
 */
export function skipExercises(
  session: Session,
  exercises: readonly Exercise[],
  blocked: (exercise: Exercise) => boolean,
): Session {
  const ids = new Set(exercises.filter(blocked).map((e) => e.id));
  const head = session.queue[0];
  const keep = session.result ? head : undefined;
  const dropped = session.queue.filter((id) => ids.has(id) && id !== keep);
  if (dropped.length === 0) return session;
  const queue = session.queue.filter((id) => !dropped.includes(id));
  return {
    ...session,
    queue,
    skipped: dropped.reduce(withItem, session.skipped),
    step: queue[0] === head ? session.step : session.step + 1,
  };
}
