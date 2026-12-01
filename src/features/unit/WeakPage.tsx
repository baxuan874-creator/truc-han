import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { findUnit } from '../../core/content/repo';
import { weakPlan } from '../../core/db/plans';
import { weakId } from '../../core/path/progress';
import shared from '../lesson/lesson.module.css';
import { LessonPlayer } from '../lesson/LessonPlayer';
import { NoticeScreen } from '../lesson/NoticeScreen';
import { SummaryScreen } from '../lesson/SummaryScreen';
import { useGate } from '../lesson/useGate';
import { useLeave } from '../lesson/useLeave';

/** Bài ôn phần yếu của lần kiểm tra unit gần nhất. */
export function WeakPage() {
  const { unitId = '' } = useParams();
  const plan = useMemo(() => {
    const data = findUnit(unitId);
    return data && weakPlan(data);
  }, [unitId]);
  const gate = useGate(weakId(unitId), (path) =>
    path.some((u) => u.unit.id === unitId && (u.test?.weak.length ?? 0) > 0),
  );
  const leave = useLeave();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Ôn phần yếu · Trúc Hán';
    window.scrollTo(0, 0);
  }, [unitId]);

  if (!plan) return <NoticeScreen message="Không tìm thấy unit này." />;
  if (gate === 'loading') return <p className={shared.loading}>Đang mở bài…</p>;
  if (gate === 'locked') {
    return <NoticeScreen message="Chưa có phần nào cần ôn. Hãy làm bài kiểm tra trước." />;
  }
  return (
    <LessonPlayer
      key={unitId}
      plan={plan}
      onLeave={leave}
      renderEnd={(end) => (
        <SummaryScreen
          {...end}
          words={plan.data.known}
          title="💪 Ôn xong phần yếu!"
          next={{
            label: 'Làm lại bài kiểm tra',
            onClick: () => void navigate(`/kiem-tra/${unitId}`, { replace: true }),
          }}
          onLeave={leave}
        />
      )}
    />
  );
}
