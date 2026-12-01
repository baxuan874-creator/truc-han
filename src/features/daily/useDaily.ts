// Tình hình hôm nay cho thanh đầu trang và trang "Hôm nay".
import { useEffect, useState } from 'react';
import type { Snapshot } from '../../core/daily/snapshot';
import { loadSnapshot } from '../../core/db/dailyRepo';
import { db } from '../../core/db/db';
import { dayOf } from '../../core/srs/day';

const CHANGED = 'truc-han:daily';
/** Cứ chừng này mili giây xem đã sang ngày mới chưa. */
const CHECK_MS = 20_000;

/** Báo cho các chỗ đang hiện XP đọc lại (đổi mục tiêu, khôi phục sao lưu). */
export const announceDaily = (): void => {
  window.dispatchEvent(new Event(CHANGED));
};

/** Đọc lại khi quay về app, khi dữ liệu đổi, khi qua nửa đêm và khi refreshKey đổi. */
export function useDaily(refreshKey = '') {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let day = '';
    const refresh = () => {
      if (document.visibilityState === 'hidden') return;
      const now = new Date();
      day = dayOf(now);
      loadSnapshot(db, now)
        .then((next) => {
          if (!active) return;
          setSnapshot(next);
          setFailed(false);
        })
        .catch(() => active && setFailed(true));
    };
    refresh();
    const timer = window.setInterval(() => {
      if (dayOf(new Date()) !== day) refresh();
    }, CHECK_MS);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener(CHANGED, refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener(CHANGED, refresh);
    };
  }, [refreshKey]);

  return { snapshot, failed };
}
