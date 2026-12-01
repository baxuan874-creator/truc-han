// Kiểm tra chặng đã mở chưa trước khi cho làm bài.
import { useEffect, useState } from 'react';
import { UNITS } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { loadPath } from '../../core/db/progressRepo';
import type { PathUnit } from '../../core/path/path';

export type Gate = 'loading' | 'open' | 'locked';

/**
 * Chỉ kiểm tra một lần cho mỗi key, để đang làm bài không bị đổi màn.
 * Không đọc được dữ liệu thì vẫn cho học (trình làm bài sẽ báo lỗi lưu).
 */
export function useGate(key: string, allows: (path: PathUnit[]) => boolean): Gate {
  const [result, setResult] = useState<{ key: string; gate: Gate }>({ key, gate: 'loading' });

  useEffect(() => {
    let active = true;
    loadPath(db, UNITS)
      .then((path): Gate => (allows(path) ? 'open' : 'locked'))
      .catch((): Gate => 'open')
      .then((gate) => {
        if (active) setResult({ key, gate });
      });
    return () => {
      active = false;
    };
  }, [key]);

  return result.key === key ? result.gate : 'loading';
}
