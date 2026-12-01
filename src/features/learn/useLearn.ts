// Dữ liệu của trang Học: đường lộ trình và những chặng đang làm dở.
import { useEffect, useState } from 'react';
import { UNITS } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { loadPath } from '../../core/db/progressRepo';
import { buildPath, type PathUnit } from '../../core/path/path';
import { loadUnfinished } from './unfinished';

export type Learn = {
  path: PathUnit[];
  unfinished: ReadonlySet<string>; // mã bài, mã kiểm tra, mã ôn phần yếu
  failed: boolean; // không đọc được dữ liệu trên máy
};

/** Không đọc được dữ liệu thì mở hết, để vẫn học được. */
const openAll = (): PathUnit[] =>
  buildPath(UNITS, [], []).map((u) => ({
    ...u,
    nodes: u.nodes.map((node) => ({ ...node, status: 'current' as const })),
  }));

/** null: đang đọc. */
export function useLearn(): Learn | null {
  const [learn, setLearn] = useState<Learn | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([loadPath(db, UNITS), loadUnfinished()])
      .then(([path, unfinished]) => {
        if (active) setLearn({ path, unfinished, failed: false });
      })
      .catch(() => {
        if (active) setLearn({ path: openAll(), unfinished: new Set(), failed: true });
      });
    return () => {
      active = false;
    };
  }, []);

  return learn;
}

