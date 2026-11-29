import { useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import buttons from '../../app/button.module.css';
import { findLesson } from '../../core/content/repo';
import styles from './lesson.module.css';
import { LessonPlayer } from './LessonPlayer';

/** Trang làm bài, toàn màn hình (không có thanh tab). */
export function LessonPage() {
  const { lessonId = '' } = useParams();
  const data = useMemo(() => findLesson(lessonId), [lessonId]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.title = `${data?.lesson.title ?? 'Bài học'} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [data]);

  // Vào từ trong app thì quay lại; mở thẳng bằng đường dẫn thì về trang Học.
  const leave = () => {
    if (location.key === 'default') void navigate('/', { replace: true });
    else void navigate(-1);
  };

  if (!data) {
    return (
      <div className={styles.missing}>
        <p>Không tìm thấy bài học này.</p>
        <Link to="/" replace className={buttons.button}>
          Về trang Học
        </Link>
      </div>
    );
  }
  return <LessonPlayer key={lessonId} data={data} onLeave={leave} />;
}
