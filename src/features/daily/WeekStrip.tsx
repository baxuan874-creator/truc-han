import type { WeekDay } from '../../core/daily/streak';
import { dayToDate, type Day } from '../../core/srs/day';
import styles from './daily.module.css';

const SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

const STATES = {
  studied: { icon: '🔥', text: 'đã học' },
  frozen: { icon: '🛡', text: 'lá chắn giữ' },
  missed: { icon: '–', text: 'nghỉ' },
  open: { icon: '○', text: 'chưa học' },
} as const;

/** Bảy ngày gần nhất. */
export function WeekStrip({ week, today }: { week: WeekDay[]; today: Day }) {
  return (
    <ol className={styles.week}>
      {week.map(({ day, state }) => {
        const name = SHORT[dayToDate(day).getUTCDay()];
        return (
          <li
            key={day}
            className={day === today ? styles.todayCell : undefined}
            aria-label={`${name} ${day.slice(8)}/${day.slice(5, 7)}: ${STATES[state].text}`}
          >
            <span aria-hidden="true">{name}</span>
            <span aria-hidden="true">{STATES[state].icon}</span>
          </li>
        );
      })}
    </ol>
  );
}
