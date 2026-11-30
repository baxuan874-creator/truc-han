import { describe, expect, it } from 'vitest';
import { MAX_RETRIES } from '../lesson/retry';
import {
  dropCards,
  gradeReview,
  isFirstTry,
  nextCard,
  reviewProgress,
  reviewSummary,
  startReview,
  type ReviewSession,
} from './session';

const reply = (s: ReviewSession, correct: boolean) =>
  nextCard(gradeReview(s, { choice: '', correct }), 1000);

describe('lượt ôn', () => {
  it('đúng thì qua, hết thẻ là xong', () => {
    const done = reply(reply(startReview(['a', 'b']), true), true);
    expect(done.queue).toEqual([]);
    expect(reviewProgress(done)).toBe(1);
    expect(reviewSummary(done)).toEqual({ graded: 2, firstTry: 2, fixed: 0, stillWrong: 0 });
  });

  it('sai thì quay lại cuối lượt, lần làm lại không đổi lịch', () => {
    const again = reply(startReview(['a', 'b']), false);
    expect(again.queue).toEqual(['b', 'a']);
    const back = reply(again, true);
    expect(isFirstTry(back)).toBe(false);
    expect(reviewSummary(reply(back, true))).toMatchObject({ firstTry: 1, fixed: 1 });
  });

  it('sai quá giới hạn thì thôi', () => {
    let session = startReview(['a']);
    for (let i = 0; i <= MAX_RETRIES; i++) session = reply(session, false);
    expect(session.queue).toEqual([]);
    expect(reviewSummary(session)).toMatchObject({ graded: 1, stillWrong: 1 });
  });

  it('bỏ thẻ nghe: chưa trả lời thì không tính, đã sai thì vẫn tính', () => {
    const start = reply(startReview(['nghe1', 'doc', 'nghe2']), false);
    const dropped = dropCards(start, new Set(['nghe1', 'nghe2']));
    expect(dropped.queue).toEqual(['doc']);
    expect(reviewSummary(dropped)).toEqual({ graded: 2, firstTry: 1, fixed: 0, stillWrong: 1 });
  });
});
