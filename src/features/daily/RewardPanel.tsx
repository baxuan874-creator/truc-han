import type { Reward } from '../../core/daily/snapshot';
import { NewBadges } from '../badges/NewBadges';
import styles from './daily.module.css';
import { GoalBar } from './GoalBar';

/** Phần thưởng cuối lượt: XP, mục tiêu, chuỗi ngày, lá chắn, nhiệm vụ, huy hiệu mới. */
export function RewardPanel({ reward }: { reward: Reward }) {
  const { gained, after, goalReached, streakUp, newShield, quests } = reward;
  return (
    <section className={styles.reward} role="status">
      <p className={styles.gained}>⭐ +{gained} XP</p>
      <GoalBar xp={after.log.xp} goal={after.goal} />
      <ul className={styles.news}>
        {goalReached && <li>🎯 Vừa đạt mục tiêu ngày!</li>}
        {streakUp && <li>🔥 Chuỗi {after.streak.days} ngày.</li>}
        {newShield && <li>🛡 Được thêm 1 lá chắn.</li>}
        {quests.map((title) => (
          <li key={title}>✓ Xong nhiệm vụ: {title}</li>
        ))}
      </ul>
      <NewBadges />
    </section>
  );
}
