import { describe, expect, it } from 'vitest';
import { isListening, isSpeaking, type Exercise } from './exercise';
import { MAX_RETRIES } from './retry';
import { answer, arrange, matchTriple } from './grade';
import { advance, assess, MAX_STEP_MS, skipExercises, startSession, type Session } from './session';
import { parseSession } from './sessionParse';
import { formatDuration, progressOf, summarize } from './summary';

const skipListening = (s: Session, list: readonly Exercise[]) =>
  skipExercises(s, list, isListening);

const exercises: Exercise[] = [
  { id: 'card', type: 'E01', wordId: 'w1' },
  { id: 'q1', type: 'E02', wordId: 'w1', options: ['w1', 'w2'] },
  { id: 'q2', type: 'E03', wordId: 'w2', options: ['w2', 'w1'] },
];
const start = () => startSession('l1', exercises);
const next = (s: Session) => advance(s, exercises, 1000);

const pairs: Exercise[] = [
  {
    id: 'm',
    type: 'E04',
    wordIds: ['w1', 'w2'],
    pinyinOrder: ['w2', 'w1'],
    meaningOrder: ['w2', 'w1'],
  },
];
const all = (id: string) => ({ hanzi: id, pinyin: id, meaning: id });
const pair = (s: Session, id: string) => matchTriple(s, pairs, all(id));

describe('lượt làm bài', () => {
  it('thẻ từ mới qua ngay, không chấm', () => {
    expect(answer(start(), exercises, 'w1')).toEqual(start());
    expect(next(start()).queue).toEqual(['q1', 'q2']);
  });

  it('câu hỏi phải trả lời rồi mới đi tiếp, chỉ chấm một lần', () => {
    const asking = next(start());
    expect(next(asking)).toBe(asking);
    expect(answer(asking, exercises, 'la')).toBe(asking);
    const wrong = answer(asking, exercises, 'w2');
    expect(wrong.result).toEqual({ choice: 'w2', correct: false });
    expect(wrong.missedWords).toEqual(['w1']);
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
      graded: 2,
      firstTry: 1,
      fixed: 1,
      stillWrong: 0,
      spoken: { good: 0, total: 0 },
      written: { good: 0, total: 0 },
      reviewWordIds: ['w1'],
      elapsedMs: 4000,
    });
  });

  it(`câu sai chỉ quay lại ${MAX_RETRIES} lần rồi bài kết thúc`, () => {
    let s = next(start());
    s = next(answer(s, exercises, 'w2')); // q1 sai lần 1
    s = next(answer(s, exercises, 'w2')); // q2 đúng
    for (let i = 0; i < MAX_RETRIES; i++) {
      expect(s.queue).toEqual(['q1']);
      // Thoát giữa chừng rồi vào lại vẫn nhớ số lần đã làm lại.
      s = parseSession(JSON.stringify(s), 'l1', exercises) ?? start();
      s = next(answer(s, exercises, 'w2'));
    }
    expect(s.queue).toEqual([]);
    expect(s.gaveUp).toEqual(['q1']);
    expect(progressOf(s, exercises)).toBe(1);
    expect(summarize(s, exercises)).toMatchObject({
      accuracy: 50,
      graded: 2,
      firstTry: 1,
      fixed: 0,
      stillWrong: 1,
    });
  });

  it('đọc được bản lưu của phiên bản cũ', () => {
    const { retries, gaveUp, rated, ...old } = next(start());
    expect(parseSession(JSON.stringify(old), 'l1', exercises)).toEqual({
      ...old,
      retries,
      gaveUp,
      rated,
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
      JSON.stringify({ ...s, match: null }),
      JSON.stringify({ ...s, result: { choice: 1 } }),
    ];
    for (const text of bad) expect(parseSession(text, 'l1', exercises)).toBeNull();
    expect(parseSession(JSON.stringify(s), 'l1', exercises.slice(1))).toBeNull();
  });

  it('đổi mili giây sang phút:giây', () => {
    expect(formatDuration(65_000)).toBe('1:05');
  });
});

describe('ghép cặp (E04)', () => {
  const begin = () => startSession('l2', pairs);

  it('ghép đúng hết thì đúng, xong bài', () => {
    const one = pair(begin(), 'w1');
    expect(one.result).toBeNull();
    expect(advance(one, pairs, 0)).toBe(one);
    expect(pair(one, 'w1')).toBe(one); // cặp đã xong
    const two = pair(one, 'w2');
    expect(two.result).toEqual({ choice: '', correct: true });
    expect(advance(two, pairs, 0).queue).toEqual([]);
  });

  it.each([
    { hanzi: 'w1', pinyin: 'w2', meaning: 'w1' },
    { hanzi: 'w1', pinyin: 'w1', meaning: 'w2' },
  ])('nhầm một ô là sai, câu lặp lại và làm lại từ đầu: %o', (triple) => {
    const wrong = matchTriple(begin(), pairs, triple);
    expect(wrong.match).toEqual({ done: [], wrong: ['w1'] });
    const finished = pair(pair(wrong, 'w1'), 'w2');
    expect(finished.result?.correct).toBe(false);
    const again = advance(finished, pairs, 0);
    expect(again.queue).toEqual(['m']);
    expect(again.match).toEqual({ done: [], wrong: [] });
    const fixed = advance(pair(pair(again, 'w1'), 'w2'), pairs, 0);
    expect(summarize(fixed, pairs)).toMatchObject({
      accuracy: 0,
      reviewWordIds: ['w1'],
      elapsedMs: 0,
    });
  });

  it('thoát giữa chừng vẫn giữ cặp đã ghép và lần nhầm', () => {
    const s = matchTriple(pair(begin(), 'w1'), pairs, {
      hanzi: 'w2',
      pinyin: 'w2',
      meaning: 'w2',
    });
    expect(parseSession(JSON.stringify(s), 'l2', pairs)).toEqual(s);
  });
});

describe('xếp mảnh (E05, E06) và điền chỗ trống (E07)', () => {
  const list: Exercise[] = [
    {
      id: 't',
      type: 'E05',
      sentenceId: 's1',
      tiles: ['好', '你', '我', '好'],
      answer: ['你', '好'],
      wordIds: ['w1', 'w2'],
    },
    { id: 'c', type: 'E07', sentenceId: 's2', blank: 0, wordId: 'w1', options: ['w1', 'w2'] },
  ];
  const begin = () => startSession('l3', list);

  it('đúng thứ tự thì đúng, mảnh trùng chữ dùng cái nào cũng được', () => {
    for (const picks of [[1, 0], [1, 3]]) {
      expect(arrange(begin(), list, picks).result?.correct).toBe(true);
    }
  });

  it.each([{ picks: [0, 1] }, { picks: [1] }, { picks: [1, 0, 2] }])(
    'sai thì câu quay lại cuối bài: %o',
    ({ picks }) => {
      const wrong = arrange(begin(), list, picks);
      expect(wrong.result).toEqual({ choice: picks.join(','), correct: false });
      expect(wrong.missedWords).toEqual(['w1', 'w2']);
      expect(advance(wrong, list, 0).queue).toEqual(['c', 't']);
      expect(parseSession(JSON.stringify(wrong), 'l3', list)).toEqual(wrong);
    },
  );

  it('bỏ qua lựa chọn không hợp lệ và chỉ chấm một lần', () => {
    const s = begin();
    for (const picks of [[], [1, 1], [9]]) expect(arrange(s, list, picks)).toBe(s);
    const done = arrange(s, list, [1, 0]);
    expect(arrange(done, list, [0])).toBe(done);
    expect(answer(s, list, 'w1')).toBe(s);
  });

  it('E07 chấm như câu chọn đáp án', () => {
    const asking = advance(arrange(begin(), list, [1, 0]), list, 0);
    expect(arrange(asking, list, [0])).toBe(asking);
    expect(answer(asking, list, 'w1').result?.correct).toBe(true);
    expect(answer(asking, list, 'w2').missedWords).toEqual(['w1']);
  });
});

describe('câu nghe (E08, E09)', () => {
  const list: Exercise[] = [
    { id: 'n', type: 'E08', ask: 'meaning', wordId: 'w1', options: ['w1', 'w2'] },
    { id: 'q', type: 'E02', wordId: 'w2', options: ['w2', 'w1'] },
    {
      id: 'x',
      type: 'E09',
      sentenceId: 's1',
      tiles: ['好', '你', '我'],
      answer: ['你', '好'],
      wordIds: ['w1'],
    },
  ];
  const begin = () => startSession('l4', list);

  it('chấm E08 như câu chọn, E09 như câu xếp mảnh', () => {
    expect(answer(begin(), list, 'w1').result?.correct).toBe(true);
    const last = { ...begin(), queue: ['x'] };
    expect(arrange(last, list, [1, 0]).result?.correct).toBe(true);
  });

  it('chưa nghe được: bỏ mọi câu nghe, không tính vào độ chính xác', () => {
    const skipped = skipListening(begin(), list);
    expect(skipped.queue).toEqual(['q']);
    expect(skipped.skipped).toEqual(['n', 'x']);
    expect(skipped.step).toBe(1);
    expect(skipListening(skipped, list)).toBe(skipped);
    const done = advance(answer(skipped, list, 'w2'), list, 0);
    expect(done.queue).toEqual([]);
    expect(summarize(done, list).accuracy).toBe(100);
    expect(parseSession(JSON.stringify(skipped), 'l4', list)).toEqual(skipped);
  });

  it('câu đang hiện phản hồi được giữ; đã sai rồi mới bỏ thì vẫn tính', () => {
    const wrong = answer(begin(), list, 'w2');
    const kept = skipListening(wrong, list);
    expect(kept.queue).toEqual(['n', 'q']);
    expect(kept.result).toEqual(wrong.result);
    expect(kept.step).toBe(wrong.step);
    const later = skipListening(advance(kept, list, 0), list);
    expect(later.queue).toEqual(['q']);
    const done = advance(answer(later, list, 'w2'), list, 0);
    expect(summarize(done, list).accuracy).toBe(50);
  });
});

describe('đọc theo (E12)', () => {
  const list: Exercise[] = [
    { id: 'q', type: 'E02', wordId: 'w1', options: ['w1', 'w2'] },
    { id: 'a', type: 'E12', kind: 'word', targetId: 'w1', wordIds: ['w1'] },
    { id: 'b', type: 'E12', kind: 'sentence', targetId: 's1', wordIds: ['w2'] },
  ];
  const asked = () => advance(answer(startSession('l5', list), list, 'w1'), list, 0);

  it('tự đánh giá rồi đi tiếp, không tính vào độ chính xác', () => {
    const first = asked();
    expect(advance(first, list, 0)).toBe(first);
    expect(answer(first, list, 'w1')).toBe(first);
    const second = assess(first, list, true, 1000);
    expect(parseSession(JSON.stringify(second), 'l5', list)).toEqual(second);
    const done = assess(second, list, false, 1000);
    expect(done.queue).toEqual([]);
    expect(summarize(done, list)).toMatchObject({
      accuracy: 100,
      graded: 1,
      spoken: { good: 1, total: 2 },
      reviewWordIds: ['w2'],
    });
  });

  it('chỉ chấm được câu đọc theo', () => {
    const s = startSession('l5', list);
    expect(assess(s, list, true, 0)).toBe(s);
  });

  it('chưa nói được: bỏ mọi câu đọc theo còn lại', () => {
    const skipped = skipExercises(asked(), list, isSpeaking);
    expect(skipped.queue).toEqual([]);
    expect(summarize(skipped, list)).toMatchObject({ accuracy: 100, spoken: { total: 0 } });
  });
});

describe('đọc cho máy nghe (E13)', () => {
  const sentence = { id: 'b', kind: 'sentence', targetId: 's1', wordIds: ['w2'] } as const;
  const list: Exercise[] = [{ ...sentence, type: 'E13', wordIds: ['w2'] }];

  it('đi tiếp bằng kết quả đọc, không tính vào độ chính xác', () => {
    const s = startSession('l6', list);
    expect(advance(s, list, 0)).toBe(s);
    const done = assess(s, list, false, 0);
    expect(summarize(done, list)).toMatchObject({
      accuracy: null,
      spoken: { good: 0, total: 1 },
      reviewWordIds: ['w2'],
    });
    expect(skipExercises(s, list, isSpeaking).queue).toEqual([]);
  });

  it('bài lưu dở từ bản trước (câu này còn là E12) vẫn mở lại được', () => {
    const old: Exercise[] = [{ ...sentence, type: 'E12', wordIds: ['w2'] }];
    const saved = JSON.stringify(startSession('l6', old));
    expect(parseSession(saved, 'l6', list)).not.toBeNull();
  });
});
