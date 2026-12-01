import { useEffect, useRef, useState } from 'react';
import type { Round } from '../../core/daily/log';
import type { Reward, Snapshot } from '../../core/daily/snapshot';
import { recordRound } from '../../core/db/dailyRepo';
import { db } from '../../core/db/db';
import styles from './daily.module.css';
import { RewardPanel } from './RewardPanel';

type Props = {
  round: Round | null; // null: lượt không được tính
  since?: Snapshot; // tình hình lúc bắt đầu lượt
};

/**
 * Đặt ở màn kết thúc của lượt ôn và lượt luyện: ghi lượt đúng một lần rồi hiện thưởng.
 * (Bài học, kiểm tra, ôn phần yếu ghi cùng kết quả bài ở core/db/plans.ts.)
 */
export function RoundReward({ round, since }: Props) {
  const [reward, setReward] = useState<Reward | null>(null);
  const [failed, setFailed] = useState(false);
  const sent = useRef(false);

  useEffect(() => {
    if (!round || sent.current) return;
    sent.current = true;
    recordRound(db, round, new Date(), since)
      .then(setReward)
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <p className={styles.failed} role="alert">
        ⚠️ Chưa lưu được XP trên máy này.
      </p>
    );
  }
  return reward && <RewardPanel reward={reward} />;
}
