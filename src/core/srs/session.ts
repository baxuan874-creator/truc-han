// Trạng thái một lượt ôn. Hàm thuần. Mỗi câu trả lời đầu tiên được lưu ngay,
// nên không cần lưu lượt ôn giữa chừng.
import { MAX_RETRIES } from '../lesson/retry';
import { MAX_STEP_MS, type Result } from '../lesson/session';

export type ReviewSession = {
  cards: string[]; // mọi thẻ của lượt này
  queue: string[]; // thẻ còn lại, phần tử đầu là thẻ đang làm
  missed: string[]; // thẻ trả lời sai ở lần đầu
  retries: Record<string, number>;
  gaveUp: string[]; // vẫn sai sau khi hết lượt làm lại
  result: Result | null;
  step: number;
  elapsedMs: number;
};

export const startReview = (ids: readonly string[]): ReviewSession => ({
  cards: [...ids],
  queue: [...ids],
  missed: [],
  retries: {},
  gaveUp: [],
  result: null,
  step: 0,
  elapsedMs: 0,
});

/** Thẻ đang làm có phải lần trả lời đầu tiên không: chỉ lần này mới đổi lịch ôn. */
export const isFirstTry = (session: ReviewSession): boolean =>
  !session.missed.includes(session.queue[0] ?? '');

export function gradeReview(session: ReviewSession, result: Result): ReviewSession {
  const id = session.queue[0];
  if (id === undefined || session.result) return session;
  const missed =
    result.correct || session.missed.includes(id) ? session.missed : [...session.missed, id];
  return { ...session, result, missed };
}

/** Sang thẻ sau. Thẻ sai quay lại cuối lượt, tối đa MAX_RETRIES lần. */
export function nextCard(session: ReviewSession, spentMs: number): ReviewSession {
  const [id, ...rest] = session.queue;
  if (id === undefined || !session.result) return session;
  const used = session.retries[id] ?? 0;
  const wrong = !session.result.correct;
  const retry = wrong && used < MAX_RETRIES;
  return {
    ...session,
    queue: retry ? [...rest, id] : rest,
    retries: retry ? { ...session.retries, [id]: used + 1 } : session.retries,
    gaveUp: wrong && !retry ? [...session.gaveUp, id] : session.gaveUp,
    result: null,
    step: session.step + 1,
    elapsedMs: session.elapsedMs + Math.min(Math.max(spentMs, 0), MAX_STEP_MS),
  };
}

/**
 * Bỏ các thẻ chưa làm được lúc này (thẻ nghe). Thẻ chưa trả lời lần nào thì không tính,
 * vẫn đến hạn; thẻ đã sai rồi mới bỏ thì vẫn tính là sai.
 */
export function dropCards(session: ReviewSession, ids: ReadonlySet<string>): ReviewSession {
  const head = session.queue[0];
  const dropped = session.queue.filter((id) => ids.has(id) && !(session.result && id === head));
  if (dropped.length === 0) return session;
  const queue = session.queue.filter((id) => !dropped.includes(id));
  return {
    ...session,
    queue,
    cards: session.cards.filter((id) => !dropped.includes(id) || session.missed.includes(id)),
    gaveUp: [...session.gaveUp, ...dropped.filter((id) => session.missed.includes(id))],
    step: queue[0] === head ? session.step : session.step + 1,
  };
}

export function reviewSummary(session: ReviewSession) {
  const graded = session.cards.length;
  const missed = session.missed.length;
  const stillWrong = session.gaveUp.length;
  return { graded, firstTry: graded - missed, fixed: missed - stillWrong, stillWrong };
}

export const reviewProgress = (session: ReviewSession): number =>
  session.cards.length === 0 ? 1 : 1 - session.queue.length / session.cards.length;
