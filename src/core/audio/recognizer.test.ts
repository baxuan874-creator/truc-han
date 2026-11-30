import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createRecognizer,
  MAX_LISTEN_MS,
  readTranscripts,
  RESULT_TIMEOUT_MS,
  START_TIMEOUT_MS,
  type AsrOutcome,
  type RecognitionLike,
} from './recognizer';

function fake() {
  const log = { made: [] as RecognitionLike[], stopped: 0, aborted: 0 };
  const make = () => {
    const recognition: RecognitionLike = {
      lang: '',
      continuous: true,
      interimResults: true,
      maxAlternatives: 1,
      onstart: null,
      onresult: null,
      onerror: null,
      onend: null,
      start: () => undefined,
      stop: () => void log.stopped++,
      abort: () => void log.aborted++,
    };
    log.made.push(recognition);
    return recognition;
  };
  return { make, log, last: () => log.made[log.made.length - 1]! };
}

const result = (...texts: string[]) => ({ results: [texts.map((transcript) => ({ transcript }))] });

function run() {
  const mic = fake();
  const recognizer = createRecognizer(mic.make);
  const outcomes: AsrOutcome[] = [];
  const start = () => recognizer.start((o) => outcomes.push(o));
  return { ...mic, recognizer, outcomes, start };
}

describe('nhận dạng giọng nói', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('nghe tiếng phổ thông, trả các cách hiểu và tắt micro', () => {
    const { recognizer, outcomes, start, last, log } = run();
    start();
    expect(last().lang).toBe('zh-CN');
    expect(recognizer.get().status).toBe('starting');
    last().onstart?.();
    expect(recognizer.get().status).toBe('listening');
    last().onresult?.(result('你好', ' 您好 ', ''));
    expect(recognizer.get()).toEqual({
      status: 'done',
      transcripts: ['你好', '您好'],
      problem: null,
    });
    // Tin đến sau khi đã có kết quả thì bỏ.
    last().onend?.();
    last().onerror?.({ error: 'aborted' });
    expect(outcomes).toEqual(['ok']);
    expect(log.aborted).toBe(1);
  });

  it('đọc lại được sau khi có kết quả', () => {
    const { recognizer, start, last, log } = run();
    start();
    last().onresult?.(result('好'));
    start();
    expect(log.made.length).toBe(2);
    expect(recognizer.get()).toEqual({ status: 'starting', transcripts: [], problem: null });
  });

  it('đổi mã lỗi của trình duyệt, chỉ báo một lần', () => {
    for (const [code, problem] of [
      ['not-allowed', 'denied'],
      ['audio-capture', 'no-mic'],
      ['no-speech', 'no-speech'],
      ['network', 'network'],
      ['service-not-allowed', 'service'],
      ['language-not-supported', 'language'],
      ['aborted', 'failed'],
    ] as const) {
      const { recognizer, outcomes, start, last } = run();
      start();
      last().onerror?.({ error: code });
      last().onend?.();
      expect(recognizer.get().problem).toBe(problem);
      expect(outcomes).toEqual([problem]);
    }
  });

  it('kết thúc không kết quả: đã nghe là chưa nghe thấy, chưa nghe là dịch vụ không chạy', () => {
    const listened = run();
    listened.start();
    listened.last().onstart?.();
    listened.last().onend?.();
    expect(listened.outcomes).toEqual(['no-speech']);

    const silent = run();
    silent.start();
    silent.last().onend?.();
    expect(silent.outcomes).toEqual(['service']);
  });

  it('không thấy trình duyệt phản hồi thì hết giờ', () => {
    vi.useFakeTimers();
    const { outcomes, start } = run();
    start();
    vi.advanceTimersByTime(START_TIMEOUT_MS);
    expect(outcomes).toEqual(['timeout']);
  });

  it('nghe quá lâu thì tự dừng, không có kết quả thì hết giờ', () => {
    vi.useFakeTimers();
    const { recognizer, outcomes, start, last, log } = run();
    start();
    last().onstart?.();
    vi.advanceTimersByTime(MAX_LISTEN_MS);
    expect(recognizer.get().status).toBe('thinking');
    expect(log.stopped).toBe(1);
    vi.advanceTimersByTime(RESULT_TIMEOUT_MS);
    expect(outcomes).toEqual(['timeout']);
  });

  it('hủy thì không báo gì, kể cả khi hết giờ', () => {
    vi.useFakeTimers();
    const { recognizer, outcomes, start, last, log } = run();
    start();
    recognizer.cancel();
    last().onresult?.(result('好'));
    vi.advanceTimersByTime(START_TIMEOUT_MS);
    expect(recognizer.get().status).toBe('idle');
    expect(outcomes).toEqual([]);
    expect(log.aborted).toBe(1);
  });

  it('không tạo được bộ nhận dạng', () => {
    const none = createRecognizer(null);
    none.start();
    expect(none.get().problem).toBe('service');
    const broken = createRecognizer(() => {
      throw new Error('x');
    });
    broken.start();
    expect(broken.get().problem).toBe('failed');
  });

  it('nhiều đoạn thì nối thành một câu', () => {
    const parts = { results: [[{ transcript: '老师' }], [{ transcript: '好' }]] };
    expect(readTranscripts(parts)).toEqual(['老师好']);
  });
});
