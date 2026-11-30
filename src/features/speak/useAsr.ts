import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { afterOutcome, asrMode, createAsrStore, FAIL_LIMIT } from '../../core/audio/asrState';
import { browserRecognition, type AsrOutcome } from '../../core/audio/recognizer';
import { loadAsr, saveAsr } from '../../core/db/asrRepo';
import { db } from '../../core/db/db';

const store = createAsrStore(
  () => loadAsr(db),
  (pref) => saveAsr(db, pref),
);

const watchOnline = (listener: () => void) => {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
};

/** Máy chấm đang ở chế độ nào. mode là null khi còn đang đọc dữ liệu. */
export function useAsr() {
  useEffect(() => store.load(), []);
  const pref = useSyncExternalStore(store.subscribe, store.get);
  const online = useSyncExternalStore(watchOnline, () => navigator.onLine);
  const mode = pref && asrMode(browserRecognition() !== null, pref);

  /** Bật hoặc tắt; bật thì xóa số lần lỗi cũ để thử lại từ đầu. */
  const enable = useCallback((enabled: boolean) => {
    store.update((old) => ({
      enabled,
      fails: enabled ? 0 : Math.min(old.fails, FAIL_LIMIT),
      lastProblem: enabled ? null : old.lastProblem,
    }));
  }, []);

  const report = useCallback((outcome: AsrOutcome) => {
    store.update((old) => afterOutcome(old, outcome, navigator.onLine));
  }, []);

  return { mode, online, lastProblem: pref?.lastProblem ?? null, enable, report };
}
