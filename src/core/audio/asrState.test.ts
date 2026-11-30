import { describe, expect, it } from 'vitest';
import {
  afterOutcome,
  asrMode,
  createAsrStore,
  DEFAULT_ASR,
  FAIL_LIMIT,
  parseAsr,
  type AsrPref,
} from './asrState';

const on: AsrPref = { ...DEFAULT_ASR, enabled: true };

describe('trạng thái máy chấm', () => {
  it('chưa hỏi, bật, tắt, không hỗ trợ', () => {
    expect(asrMode(true, DEFAULT_ASR)).toBe('ask');
    expect(asrMode(true, on)).toBe('on');
    expect(asrMode(true, { ...on, enabled: false })).toBe('off');
    expect(asrMode(false, on)).toBe('unsupported');
  });

  it('trình duyệt từ chối thì ẩn ngay', () => {
    expect(asrMode(true, afterOutcome(on, 'service', true))).toBe('broken');
    expect(asrMode(true, afterOutcome(on, 'language', true))).toBe('broken');
  });

  it('lỗi mạng khi đang có mạng, liên tiếp đủ số lần mới ẩn', () => {
    let pref = on;
    for (let i = 1; i < FAIL_LIMIT; i++) pref = afterOutcome(pref, 'network', true);
    expect(asrMode(true, pref)).toBe('on');
    expect(asrMode(true, afterOutcome(pref, 'timeout', true))).toBe('broken');
    expect(afterOutcome(pref, 'ok', true)).toEqual(on);
  });

  it('mất mạng, im lặng, chưa cho quyền thì không tính là hỏng', () => {
    expect(afterOutcome(on, 'network', false).fails).toBe(0);
    expect(afterOutcome(on, 'no-speech', true).fails).toBe(0);
    expect(afterOutcome(on, 'denied', true)).toEqual({ ...on, lastProblem: 'denied' });
  });

  it('đọc bản lưu, hỏng thì dùng mặc định', () => {
    const saved: AsrPref = { enabled: false, fails: 1, lastProblem: 'network' };
    expect(parseAsr(JSON.stringify(saved))).toEqual(saved);
    expect(parseAsr(undefined)).toEqual(DEFAULT_ASR);
    expect(parseAsr('{')).toEqual(DEFAULT_ASR);
    expect(parseAsr('{"enabled":"x","fails":99,"lastProblem":"y"}')).toEqual({
      enabled: null,
      fails: FAIL_LIMIT,
      lastProblem: null,
    });
  });

  it('kho dùng chung chỉ đọc một lần và lưu khi đổi', async () => {
    let reads = 0;
    const saved: AsrPref[] = [];
    const store = createAsrStore(
      async () => {
        reads++;
        return on;
      },
      async (pref) => void saved.push(pref),
    );
    expect(store.get()).toBeNull();
    store.load();
    store.load();
    await Promise.resolve();
    await Promise.resolve();
    expect(reads).toBe(1);
    expect(store.get()).toEqual(on);
    store.update((pref) => ({ ...pref, enabled: false }));
    expect(saved).toEqual([{ ...on, enabled: false }]);
  });
});
