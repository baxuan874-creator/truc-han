import type { ReactNode } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import { UNITS } from '../../core/content/repo';
import { totalDrops, type Drops } from '../../core/garden/water';
import { formatDuration } from '../../core/lesson/summary';
import { dayLabel, type Day } from '../../core/srs/day';
import { resultLine } from '../../core/mascot/mood';
import { reviewSummary, type ReviewSession } from '../../core/srs/session';
import { Cheer } from '../mascot/Cheer';
import lessonStyles from '../lesson/lesson.module.css';
import { ScoreStats } from '../lesson/ScoreStats';
import summaryStyles from '../lesson/summary.module.css';
import styles from './review.module.css';

type Props = {
  session: ReviewSession;
  nextDue: Record<string, Day>;
  today: Day;
  drops: Drops; // giọt nước tưới được trong lượt
  reward: ReactNode; // XP, chuỗi, nhiệm vụ
  onLeave: () => void;
};

/** Kết thúc lượt ôn: điểm, XP và ngày gặp lại các thẻ vừa ôn. */
export function ReviewSummary({ session, nextDue, today, drops, reward, onLeave }: Props) {
  const counts = new Map<Day, number>();
  for (const day of Object.values(nextDue)) counts.set(day, (counts.get(day) ?? 0) + 1);
  const days = [...counts].sort(([a], [b]) => a.localeCompare(b));
  const score = reviewSummary(session);
  return (
    <>
      <div className={lessonStyles.body}>
        <h1 className={summaryStyles.done}>🎉 Ôn xong!</h1>
        <Cheer line={resultLine(score.firstTry, score.graded)} />
        {session.cards.length > 0 && (
          <ScoreStats {...score} time={formatDuration(session.elapsedMs)} />
        )}
        {reward}
        {totalDrops(drops) > 0 && (
          <div className={styles.panel}>
            <p>
              💧 Tưới được {totalDrops(drops)} giọt:{' '}
              {UNITS.flatMap((unit, index) =>
                drops[unit.id] ? `Unit ${index + 1} +${drops[unit.id]}` : [],
              ).join(', ')}
            </p>
            <Link to="/vuon" className={buttons.button}>
              Ra vườn xem cây
            </Link>
          </div>
        )}
        {days.length > 0 && (
          <>
            <h2 className={lessonStyles.label}>Lịch gặp lại</h2>
            <ul className={styles.days}>
              {days.map(([day, count]) => (
                <li key={day}>
                  <span>{dayLabel(day, today)}</span>
                  <strong>{count} thẻ</strong>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className={lessonStyles.footer}>
        <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onLeave}>
          Về tab Ôn
        </button>
      </div>
    </>
  );
}
