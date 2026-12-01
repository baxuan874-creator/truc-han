// Tình hình một lượt tô hoặc tự viết một chữ. Thư viện chấm nét, đây chỉ đếm và đặt lời.
import { HINT_AFTER } from './rules';

export type Quiz = {
  total: number; // số nét của chữ
  done: number; // số nét đã viết đúng
  misses: number; // số lần sai ở nét đang viết
  mistakes: number; // tổng số lần sai
  hints: number; // số lần bấm nút gợi ý
  last: 'start' | 'right' | 'wrong';
};

export const startQuiz = (total: number): Quiz => ({
  total,
  done: 0,
  misses: 0,
  mistakes: 0,
  hints: 0,
  last: 'start',
});

export const isFinished = (quiz: Quiz): boolean => quiz.total > 0 && quiz.done >= quiz.total;

/** remaining: số nét còn lại sau nét vừa viết đúng. */
export const strokeRight = (quiz: Quiz, remaining: number): Quiz => ({
  ...quiz,
  done: quiz.total - remaining,
  misses: 0,
  last: 'right',
});

export const strokeWrong = (quiz: Quiz): Quiz => ({
  ...quiz,
  misses: quiz.misses + 1,
  mistakes: quiz.mistakes + 1,
  last: 'wrong',
});

export const askHint = (quiz: Quiz): Quiz =>
  isFinished(quiz) ? quiz : { ...quiz, hints: quiz.hints + 1 };

export type Status = { tone: 'plain' | 'right' | 'wrong'; text: string };

export function quizStatus(quiz: Quiz): Status {
  if (isFinished(quiz)) {
    const result = quiz.mistakes === 0 ? 'không sai lần nào' : `sai ${quiz.mistakes} lần`;
    const hints = quiz.hints === 0 ? '' : `, bấm gợi ý ${quiz.hints} lần`;
    return { tone: 'right', text: `✓ Viết xong chữ: ${result}${hints}.` };
  }
  const next = `nét ${quiz.done + 1}/${quiz.total}`;
  if (quiz.last === 'wrong') {
    const hint = quiz.misses >= HINT_AFTER ? ' Nhìn nét gợi ý màu cam.' : '';
    return { tone: 'wrong', text: `✗ Chưa đúng, viết lại ${next}.${hint}` };
  }
  if (quiz.last === 'right') return { tone: 'right', text: `✓ Đúng. Viết tiếp ${next}.` };
  return { tone: 'plain', text: `Viết ${next}.` };
}
