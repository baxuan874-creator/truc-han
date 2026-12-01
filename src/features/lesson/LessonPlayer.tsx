import { useEffect, useState, type ReactNode } from 'react';
import { isPaused } from '../../core/audio/listenPause';
import { player } from '../../core/audio/player';
import type { Plan } from '../../core/db/plans';
import { mistakesOf } from '../../core/lesson/mistakes';
import type { Mistake } from '../../core/notebook/entry';
import type { Reward } from '../../core/daily/snapshot';
import { retriesLeft } from '../../core/lesson/retry';
import { currentExercise } from '../../core/lesson/session';
import { progressOf, summarize, type Summary } from '../../core/lesson/summary';
import { ExitDialog } from './ExitDialog';
import styles from './lesson.module.css';
import { LessonStep } from './LessonStep';
import { RetriesLeft } from './retryNote';
import { SummaryScreen } from './SummaryScreen';
import { TopBar } from './TopBar';
import { useLesson } from './useLesson';

/** Số liệu cho màn kết thúc. */
export type End = {
  summary: Summary;
  mistakes: Mistake[];
  addedCards: number;
  reward: Reward | null; // null khi chưa ghi xong
  onRestart: () => void; // làm lại đúng các câu vừa làm
};

type Props = {
  plan: Plan;
  onLeave: () => void;
  renderEnd?: (end: End) => ReactNode; // bỏ qua thì dùng màn tổng kết bài học
};

export function LessonPlayer({ plan, onLeave, renderEnd }: Props) {
  const { data } = plan;
  const lesson = useLesson(plan);
  const { state, saved, record, restart } = lesson;
  const [leaving, setLeaving] = useState(false);

  // Rời bài thì ngừng đọc.
  useEffect(() => () => player.stop(), []);

  if (!state) return <p className={styles.loading}>Đang mở bài…</p>;
  const { session, exercises, pauses } = state;
  const quiet = isPaused(pauses.listen, Date.now());
  const mute = isPaused(pauses.speak, Date.now());
  const exercise = currentExercise(session, exercises);
  const renderStep = () => {
    if (exercise) {
      return (
        <LessonStep
          data={data}
          lesson={lesson}
          state={state}
          exercise={exercise}
          quiet={quiet}
        />
      );
    }
    const end: End = {
      summary: summarize(session, exercises),
      mistakes: mistakesOf(exercises, session),
      addedCards: record.added,
      reward: record.reward,
      onRestart: restart,
    };
    return renderEnd ? (
      renderEnd(end)
    ) : (
      <SummaryScreen {...end} words={data.known} onLeave={onLeave} />
    );
  };

  return (
    <div className={styles.screen}>
      <TopBar
        progress={progressOf(session, exercises)}
        onExit={() => (exercise ? setLeaving(true) : onLeave())}
      />
      {!saved && (
        <p className={styles.warning} role="alert">
          ⚠️ Chưa lưu được tiến độ trên máy này.
        </p>
      )}
      {quiet && exercise && (
        <p className={styles.notice} role="status">
          🔇 Câu nghe đang tắt trong 15 phút.
        </p>
      )}
      {mute && exercise && (
        <p className={styles.notice} role="status">
          🤐 Câu nói đang tắt trong 15 phút.
        </p>
      )}
      <RetriesLeft
        value={
          plan.maxRetries === 0 ? null : retriesLeft(session.retries[exercise?.id ?? ''] ?? 0)
        }
      >
        {renderStep()}
      </RetriesLeft>
      {leaving && <ExitDialog saved={saved} onStay={() => setLeaving(false)} onLeave={onLeave} />}
    </div>
  );
}
