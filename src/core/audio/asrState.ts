// Máy chấm (E13) đang bật, tắt hay phải ẩn. Riêng từng máy, từng trình duyệt.
import { isRecord } from '../settings/settings';
import type { AsrOutcome, AsrProblem } from './recognizer';

export type AsrPref = {
  enabled: boolean | null; // null: chưa hỏi người học
  fails: number; // số lần liên tiếp dịch vụ không chạy
  lastProblem: AsrProblem | null; // để hiện ở tab Tôi khi cần tìm lỗi
};

export const DEFAULT_ASR: AsrPref = { enabled: null, fails: 0, lastProblem: null };

/** Dịch vụ không chạy liên tiếp chừng này lần thì tự ẩn máy chấm. */
export const FAIL_LIMIT = 2;

export function afterOutcome(pref: AsrPref, outcome: AsrOutcome, online: boolean): AsrPref {
  if (outcome === 'ok') return { ...pref, fails: 0, lastProblem: null };
  const next = { ...pref, lastProblem: outcome };
  // Trình duyệt từ chối hẳn thì ẩn ngay.
  if (outcome === 'service' || outcome === 'language') return { ...next, fails: FAIL_LIMIT };
  // Mất mạng thì lỗi mạng và chờ quá lâu không phải lỗi của trình duyệt.
  if (online && (outcome === 'network' || outcome === 'timeout')) {
    return { ...next, fails: Math.min(FAIL_LIMIT, pref.fails + 1) };
  }
  return next;
}

export type AsrMode = 'unsupported' | 'broken' | 'ask' | 'off' | 'on';

export function asrMode(supported: boolean, pref: AsrPref): AsrMode {
  if (!supported) return 'unsupported';
  if (pref.fails >= FAIL_LIMIT) return 'broken';
  if (pref.enabled === null) return 'ask';
  return pref.enabled ? 'on' : 'off';
}

const PROBLEMS: readonly AsrProblem[] = [
  'denied',
  'no-mic',
  'no-speech',
  'network',
  'service',
  'language',
  'timeout',
  'failed',
];

/** Đọc bản lưu; hỏng hoặc chưa có thì trả mặc định. */
export function parseAsr(text: string | undefined): AsrPref {
  let raw: unknown;
  try {
    raw = JSON.parse(text ?? '');
  } catch {
    return DEFAULT_ASR;
  }
  if (!isRecord(raw)) return DEFAULT_ASR;
  const { enabled, fails, lastProblem } = raw;
  return {
    enabled: typeof enabled === 'boolean' ? enabled : null,
    fails: typeof fails === 'number' && fails > 0 ? Math.min(fails, FAIL_LIMIT) : 0,
    lastProblem: PROBLEMS.find((p) => p === lastProblem) ?? null,
  };
}

/** Giữ một bản dùng chung cho mọi màn; load chỉ chạy một lần. */
export function createAsrStore(
  load: () => Promise<AsrPref>,
  save: (pref: AsrPref) => Promise<void>,
) {
  let current: AsrPref | null = null; // null: đang đọc
  let loading = false;
  const listeners = new Set<() => void>();

  const set = (next: AsrPref) => {
    current = next;
    listeners.forEach((listener) => listener());
  };

  return {
    get: (): AsrPref | null => current,
    load(): void {
      if (loading) return;
      loading = true;
      load()
        .catch(() => DEFAULT_ASR)
        .then((pref) => {
          // Đã đổi trong lúc đang đọc thì giữ bản mới.
          if (!current) set(pref);
        });
    },
    update(change: (pref: AsrPref) => AsrPref): void {
      set(change(current ?? DEFAULT_ASR));
      // Không lưu được thì chỉ mất lựa chọn ở lần mở sau.
      if (current) save(current).catch(() => undefined);
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
