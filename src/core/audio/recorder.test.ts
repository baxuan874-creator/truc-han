import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRecorder, MAX_RECORD_MS, type Mic, type MicRecorder } from './recorder';

function fakeMic(data = 'am') {
  const log = { released: 0, recorders: [] as MicRecorder[] };
  const mic: Mic = {
    open: async () => ({ getTracks: () => [{ stop: () => log.released++ }] }),
    record: () => {
      const recorder: MicRecorder = {
        mimeType: 'audio/webm',
        ondataavailable: null,
        onstop: null,
        onerror: null,
        start: () => undefined,
        stop: () => {
          recorder.ondataavailable?.({ data: new Blob([data]) });
          recorder.onstop?.();
        },
      };
      log.recorders.push(recorder);
      return recorder;
    },
  };
  return { mic, log };
}

describe('ghi âm', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('ghi, dừng, có bản ghi và tắt micro; ghi lại được', async () => {
    const { mic, log } = fakeMic();
    const recorder = createRecorder(mic);
    await recorder.start();
    expect(recorder.get().status).toBe('recording');
    recorder.stop();
    expect(recorder.get().status).toBe('ready');
    expect(recorder.get().clip?.type).toBe('audio/webm');
    expect(log.released).toBe(1);
    await recorder.start();
    expect(recorder.get()).toEqual({ status: 'recording', clip: null, problem: null });
  });

  it('quên bấm dừng thì tự dừng', async () => {
    vi.useFakeTimers();
    const recorder = createRecorder(fakeMic().mic);
    await recorder.start();
    vi.advanceTimersByTime(MAX_RECORD_MS);
    expect(recorder.get().status).toBe('ready');
  });

  it('bản ghi rỗng thì báo chưa thu được tiếng', async () => {
    const recorder = createRecorder(fakeMic('').mic);
    await recorder.start();
    recorder.stop();
    expect(recorder.get()).toEqual({ status: 'idle', clip: null, problem: 'empty' });
  });

  it('hủy giữa chừng thì tắt micro, không giữ bản ghi', async () => {
    const { mic, log } = fakeMic();
    const recorder = createRecorder(mic);
    await recorder.start();
    recorder.cancel();
    expect(log.released).toBe(1);
    expect(recorder.get()).toEqual({ status: 'idle', clip: null, problem: null });

    const waiting = recorder.start();
    recorder.cancel(); // rời câu khi còn đang hỏi quyền
    await waiting;
    expect(log.released).toBe(2);
    expect(log.recorders.length).toBe(1);
    expect(recorder.get().status).toBe('idle');
  });

  it.each([
    ['NotAllowedError', 'denied'],
    ['NotFoundError', 'no-mic'],
    ['NotReadableError', 'busy'],
    ['Khac', 'failed'],
  ])('lỗi %s báo là %s', async (name, problem) => {
    const error = Object.assign(new Error('x'), { name });
    const recorder = createRecorder({ ...fakeMic().mic, open: () => Promise.reject(error) });
    await recorder.start();
    expect(recorder.get()).toEqual({ status: 'idle', clip: null, problem });
  });

  it('trình duyệt không hỗ trợ thì báo ngay', async () => {
    const recorder = createRecorder(null);
    await recorder.start();
    expect(recorder.get().problem).toBe('unsupported');
  });
});
