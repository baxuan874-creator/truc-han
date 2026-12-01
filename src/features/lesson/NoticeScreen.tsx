import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import styles from './lesson.module.css';

/** Màn báo không làm được bài (không có, còn khóa), kèm nút về lộ trình. */
export function NoticeScreen({ message }: { message: string }) {
  return (
    <div className={styles.missing}>
      <p>{message}</p>
      <Link to="/" replace className={buttons.button}>
        Về trang Học
      </Link>
    </div>
  );
}
