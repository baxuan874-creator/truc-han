// Đổi kết quả của từng loại lượt làm bài thành một Round để ghi vào sổ ngày.
import { isGraded, isListening, type Exercise } from '../lesson/exercise';
import type { Session } from '../lesson/session';
import { summarize } from '../lesson/summary';
import type { Run } from '../phonics/run';
import type { ReviewSession } from '../srs/session';
import { longestRun, type Round, type RoundKind } from './log';

/** Bài học, kiểm tra unit, ôn phần yếu. */
export function sessionRound(
  kind: 'lesson' | 'test' | 'weak',
  exercises: readonly Exercise[],
  session: Session,
): Round {
  const { graded, firstTry, spoken, written, elapsedMs } = summarize(session, exercises);
  const answered = exercises.filter(
    (e) => isGraded(e) && (!session.skipped.includes(e.id) || session.missed.includes(e.id)),
  );
  const right = answered.map((e) => !session.missed.includes(e.id));
  return {
    kind,
    graded,
    correct: firstTry,
    bestRun: longestRun(right),
    ms: elapsedMs,
    listened: answered.filter((e, i) => right[i] && isListening(e)).length,
    spoken: spoken.good,
    written: written.good,
  };
}

/** Lượt ôn ở tab Ôn và lượt ôn từ lỗi. listening: mã các thẻ nghe. */
export function reviewRound(
  kind: Extract<RoundKind, 'review' | 'notebook'>,
  session: ReviewSession,
  listening: ReadonlySet<string>,
): Round | null {
  if (session.cards.length === 0) return null;
  const right = session.cards.map((id) => !session.missed.includes(id));
  return {
    kind,
    graded: session.cards.length,
    correct: right.filter(Boolean).length,
    bestRun: longestRun(right),
    ms: session.elapsedMs,
    listened: session.cards.filter((id, i) => right[i] && listening.has(id)).length,
  };
}

/** Lượt luyện âm: mọi câu đều là câu nghe. */
export function drillRound(run: Run, count: number, ms: number): Round {
  const right = Array.from({ length: count }, (_, i) => !run.missed.includes(i));
  const correct = right.filter(Boolean).length;
  return { kind: 'drill', graded: count, correct, bestRun: longestRun(right), ms, listened: correct };
}

/** Lượt luyện nói. null: bỏ qua quá nửa lượt nên không tính. */
export function speakRoundResult(ratings: readonly (boolean | null)[], ms: number): Round | null {
  const rated = ratings.filter((r) => r !== null).length;
  if (rated === 0 || rated * 2 < ratings.length) return null;
  const spoken = ratings.filter((r) => r === true).length;
  return { kind: 'speak', graded: 0, correct: 0, bestRun: 0, ms, spoken };
}
