import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router';
import { findLesson } from '../../core/content/repo';
import { lessonPlan } from '../../core/db/plans';
import { findNode } from '../../core/path/path';
import styles from './lesson.module.css';
import { LessonPlayer } from './LessonPlayer';
import { NoticeScreen } from './NoticeScreen';
import { useGate } from './useGate';
import { useLeave } from './useLeave';

/** Trang làm bài, toàn màn hình (không có thanh tab). */
export function LessonPage() {
  const { lessonId = '' } = useParams();
  const plan = useMemo(() => {
    const data = findLesson(lessonId);
    return data && lessonPlan(data);
  }, [lessonId]);
  const gate = useGate(lessonId, (path) => findNode(path, lessonId)?.status !== 'locked');
  const leave = useLeave();

  useEffect(() => {
    document.title = `${plan?.data.lesson.title ?? 'Bài học'} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [plan]);

  if (!plan) return <NoticeScreen message="Không tìm thấy bài học này." />;
  if (gate === 'loading') return <p className={styles.loading}>Đang mở bài…</p>;
  if (gate === 'locked') {
    return <NoticeScreen message="🔒 Bài này chưa mở. Hãy học xong các chặng trước đó." />;
  }
  return <LessonPlayer key={lessonId} plan={plan} onLeave={leave} />;
}
