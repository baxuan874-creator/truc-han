import { describe, expect, it } from 'vitest';
import type { Exercise } from './exercise';
import {
  advance,
  answer,
  formatDuration,
  MAX_STEP_MS,
  parseSession,
  progressOf,
  startSession,
  summarize,
  type Session,
} from './session';

const exercises: Exercise[] = [
  { id: 'card', type: 'E01', wordId: 'w1' },
  { id: 'q1', type: 'choice', wordId: 'w1', options: ['w1', 'w2'] },
  { id: 'q2', type: 'choice', wordId: 'w2', options: ['w2', 'w1'] },
];
const start = () => startSession('l1', exercises);
const next = (s: Session) => advance(s, exercises, 1000);

describe('lượt làm bài', () => {
  it('thẻ từ mới qua ngay, không chấm', () => {
    expect(answer(start(), exercises, 'w1')).toEqual(start());
    expect(next(start()).queue).toEqual(['q1', 'q2']);
  });

  it('câu hỏi phải trả lời rồi mới đi tiếp, chỉ chấm một lần', () => {
    const asking = next(start());
    expect(next(asking)).toBe(asking);
    const wrong = answer(asking, exercises, 'w2');
    expect(wrong.result).toEqual({ choice: 'w2', correct: false });
    expect(answer(wrong, exercises, 'w1')).toBe(wrong);
  });

  it('câu sai quay lại cuối hàng, thanh tiến độ đứng yên', () => {
    const after = next(answer(next(start()), exercises, 'w2'));
    expect(after.queue).toEqual(['q2', 'q1']);
    expect(progressOf(after, exercises)).toBeCloseTo(1 / 3);
  });

  it('làm hết bài: độ chính xác tính theo lần đầu', () => {
    let s = next(start());
    s = next(answer(s, exercises, 'w2')); // q1 sai
    s = next(answer(s, exercises, 'w2')); // q2 đúng
    s = next(answer(s, exercises, 'w1')); // q1 làm lại, đúng
    expect(s.queue).toEqual([]);
    expect(progressOf(s, exercises)).toBe(1);
    expect(summarize(s, exercises)).toEqual({
      accuracy: 50,
      reviewWordIds: ['w1'],
      elapsedMs: 4000,
    });
  });

  it('không cộng quá thời gian tối đa của một bước', () => {
    expect(advance(start(), exercises, 3_600_000).elapsedMs).toBe(MAX_STEP_MS);
    expect(advance(start(), exercises, -5).elapsedMs).toBe(0);
  });

  it('đọc lại bản lưu, kể cả lúc đang hiện phản hồi', () => {
    const s = answer(next(start()), exercises, 'w2');
    expect(parseSession(JSON.stringify(s), 'l1', exercises)).toEqual(s);
  });

  it('bỏ bản lưu hỏng, đã xong hoặc lệch nội dung', () => {
    const s = start();
    const bad = [
      'x',
      '{}',
      JSON.stringify({ ...s, queue: [] }),
      JSON.stringify({ ...s, queue: ['la'] }),
      JSON.stringify({ ...s, result: { choice: 1 } }),
    ];
    for (const text of bad) expect(parseSession(text, 'l1', exercises)).toBeNull();
    expect(parseSession(JSON.stringify(s), 'l1', exercises.slice(1))).toBeNull();
  });

  it('đổi mili giây sang phút:giây', () => {
    expect(formatDuration(65_000)).toBe('1:05');
  });
});
