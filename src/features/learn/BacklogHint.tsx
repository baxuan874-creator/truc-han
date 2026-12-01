import { Link } from 'react-router';
import { BACKLOG } from '../../core/daily/rules';
import { useOverview } from '../review/useOverview';
import styles from './learn.module.css';

/** Thẻ đến hạn tồn nhiều thì khuyên ôn trước khi học bài mới. Chỉ khuyên, không khóa. */
export function BacklogHint() {
  const { overview } = useOverview();
  const waiting = overview ? overview.plan.queue.length + overview.plan.held : 0;
  if (waiting <= BACKLOG) return null;
  return (
    <p className={styles.backlog} role="status">
      📚 Đang tồn {waiting} thẻ đến hạn. Nên <Link to="/on">ôn bớt</Link> rồi mới học bài mới.
    </p>
  );
}
