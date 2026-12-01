import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import buttons from '../../app/button.module.css';
import { findUnit } from '../../core/content/repo';
import { testPlan } from '../../core/db/plans';
import { TEST_RULES } from '../../core/generator/testRules';
import { findNode } from '../../core/path/path';
import { PASS, testId } from '../../core/path/progress';
import shared from '../lesson/lesson.module.css';
import { LessonPlayer } from '../lesson/LessonPlayer';
import { NoticeScreen } from '../lesson/NoticeScreen';
import { useGate } from '../lesson/useGate';
import { useLeave } from '../lesson/useLeave';
import { TestSummary } from './TestSummary';

/** Bài kiểm tra unit: màn giới thiệu, rồi làm bài toàn màn hình. */
export function TestPage() {
  const { unitId = '' } = useParams();
  // run tăng mỗi lần làm lại, để lấy đề mới.
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(false);
  const plan = useMemo(() => {
    const data = findUnit(unitId);
    return data && testPlan(data);
  }, [unitId, run]);
  const id = testId(unitId);
  const gate = useGate(id, (path) => findNode(path, id)?.status !== 'locked');
  const leave = useLeave();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Kiểm tra unit · Trúc Hán';
    window.scrollTo(0, 0);
  }, [unitId, run]);

  if (!plan) return <NoticeScreen message="Không tìm thấy unit này." />;
  if (gate === 'loading') return <p className={shared.loading}>Đang mở bài…</p>;
  if (gate === 'locked') {
    return <NoticeScreen message="🔒 Học xong các bài trong unit rồi mới kiểm tra được." />;
  }
  if (!started) {
    return (
      <div className={shared.screen}>
        <div className={shared.body}>
          <h1 className={shared.prompt}>🏯 Kiểm tra: {plan.data.unit.title}</h1>
          <ul>
            <li>Tối đa {TEST_RULES.questions} câu, trộn các dạng đã học.</li>
            <li>
              Đúng từ <strong>{PASS.percent}%</strong> trở lên là đạt.
            </li>
            <li>Mỗi câu chỉ làm một lần, câu sai không quay lại.</li>
            <li>Câu nghe đã bỏ qua thì không tính điểm.</li>
          </ul>
        </div>
        <div className={shared.footer}>
          <button type="button" className={buttons.button} onClick={leave}>
            Để sau
          </button>
          <button
            type="button"
            className={`${buttons.button} ${buttons.primary}`}
            onClick={() => setStarted(true)}
          >
            Làm bài
          </button>
        </div>
      </div>
    );
  }
  return (
    <LessonPlayer
      key={`${unitId}/${run}`}
      plan={plan}
      onLeave={leave}
      renderEnd={({ summary, mistakes, reward }) => (
        <TestSummary
          data={plan.data}
          summary={summary}
          mistakes={mistakes}
          reward={reward}
          onReview={() => void navigate(`/on-unit/${unitId}`, { replace: true })}
          onRetake={() => setRun((n) => n + 1)}
          onLeave={leave}
        />
      )}
    />
  );
}
