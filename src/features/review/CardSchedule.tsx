import { ALL_WORDS } from '../../core/content/repo';
import { KIND_LABELS, type StudyCard } from '../../core/srs/card';
import { dayLabel, type Day } from '../../core/srs/day';
import styles from './review.module.css';

const WORDS = new Map(ALL_WORDS.map((w) => [w.id, w]));

/** Danh sách từng thẻ và ngày hẹn, đóng sẵn. */
export function CardSchedule({ cards, today }: { cards: StudyCard[]; today: Day }) {
  const sorted = [...cards].sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id));
  return (
    <details className={styles.schedule}>
      <summary>Lịch từng thẻ ({cards.length})</summary>
      <ul className={styles.days}>
        {sorted.map((card) => (
          <li key={card.id}>
            <span>
              <span lang="zh-CN" className={styles.hanzi}>
                {WORDS.get(card.wordId)?.hanzi}
              </span>{' '}
              {KIND_LABELS[card.kind]}
            </span>
            <span>{card.due <= today ? 'Hôm nay' : dayLabel(card.due, today)}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}
