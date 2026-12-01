// Số liệu của lượt làm bài: thanh tiến độ và màn tổng kết.
import { isGraded, isSpeaking, type Exercise } from './exercise';
import type { Session } from './session';

/** Phần đã xong, từ 0 đến 1. Trả lời sai chưa làm thanh tiến lên cho tới khi hết lượt làm lại. */
export function progressOf(session: Session, exercises: readonly Exercise[]): number {
  if (exercises.length === 0) return 1;
  return (exercises.length - session.queue.length) / exercises.length;
}

type Tally = { good: number; total: number };

/** Đếm kết quả các câu luyện thuộc một loại. */
function tally(
  session: Session,
  exercises: readonly Exercise[],
  match: (exercise: Exercise) => boolean,
): Tally {
  const ratings = exercises.filter(match).flatMap((e) => session.rated[e.id] ?? []);
  return { good: ratings.filter(Boolean).length, total: ratings.length };
}

export type Summary = {
  accuracy: number | null; // % câu đúng ngay lần đầu; null nếu bài không có câu chấm
  graded: number; // số câu được tính điểm
  firstTry: number; // đúng ngay lần đầu
  fixed: number; // sai rồi làm lại đúng
  stillWrong: number; // chưa lần nào đúng
  spoken: Tally; // câu đọc theo đã tự đánh giá
  written: Tally; // chữ đã tô
  reviewWordIds: string[];
  elapsedMs: number;
};

export function summarize(session: Session, exercises: readonly Exercise[]): Summary {
  // Câu bỏ qua khi chưa trả lời lần nào thì không tính; đã sai rồi mới bỏ thì vẫn tính.
  const graded = exercises.filter(
    (e) => isGraded(e) && (!session.skipped.includes(e.id) || session.missed.includes(e.id)),
  );
  const missed = graded.filter((e) => session.missed.includes(e.id));
  const stillWrong = missed.filter(
    (e) => session.gaveUp.includes(e.id) || session.skipped.includes(e.id),
  ).length;
  const firstTry = graded.length - missed.length;
  return {
    accuracy: graded.length === 0 ? null : Math.round((firstTry / graded.length) * 100),
    graded: graded.length,
    firstTry,
    fixed: missed.length - stillWrong,
    stillWrong,
    spoken: tally(session, exercises, isSpeaking),
    written: tally(session, exercises, (e) => e.type === 'E14'),
    reviewWordIds: session.missedWords,
    elapsedMs: session.elapsedMs,
  };
}

/** 65000 → "1:05". */
export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
