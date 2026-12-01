import buttons from '../../app/button.module.css';
import type { LessonData } from '../../core/content/repo';
import type { Reward } from '../../core/daily/snapshot';
import { testLine } from '../../core/mascot/mood';
import { formatDuration, type Summary } from '../../core/lesson/summary';
import type { Mistake } from '../../core/notebook/entry';
import { isPass, needed, PASS } from '../../core/path/progress';
import { RewardPanel } from '../daily/RewardPanel';
import { Cheer } from '../mascot/Cheer';
import shared from '../lesson/lesson.module.css';
import { ScoreStats } from '../lesson/ScoreStats';
import styles from '../lesson/summary.module.css';

type Props = {
  data: LessonData; // cả unit
  summary: Summary;
  mistakes: Mistake[];
  reward: Reward | null;
  onReview: () => void;
  onRetake: () => void;
  onLeave: () => void;
};

/** Kết quả bài kiểm tra: đạt hay chưa, phần cần ôn. */
export function TestSummary(props: Props) {
  const { data, summary, mistakes, reward, onReview, onRetake, onLeave } = props;
  const { graded, firstTry, elapsedMs } = summary;
  const passed = isPass(firstTry, graded);
  const weak = mistakes.flatMap((m) => {
    const word = data.known.find((w) => w.id === m.id);
    const sentence = data.sentences.find((s) => s.id === m.id);
    const item = word
      ? { zh: word.hanzi, note: `${word.pinyin} – ${word.vi[0]}` }
      : sentence && { zh: sentence.zh, note: sentence.vi };
    return item ? [{ key: m.id, ...item }] : [];
  });

  const canReview = !passed && weak.length > 0;

  return (
    <>
      <div className={shared.body}>
        <h1 className={styles.done}>{passed ? '🏆 Đạt!' : '✗ Chưa đạt'}</h1>
        <Cheer line={testLine(passed, firstTry, graded)} />
        <p className={styles.praise} role="status">
          {passed
            ? 'Bạn đã qua unit này.'
            : graded === 0
              ? 'Chưa có câu nào được tính điểm.'
              : `Cần đúng ít nhất ${needed(graded)}/${graded} câu (${PASS.percent}%).`}
        </p>
        <ScoreStats
          graded={graded}
          firstTry={firstTry}
          fixed={0}
          stillWrong={0}
          time={formatDuration(elapsedMs)}
        />
        {reward && <RewardPanel reward={reward} />}
        {weak.length > 0 && (
          <div className={shared.card}>
            <h2 className={shared.label}>Phần cần ôn</h2>
            <ul className={styles.review}>
              {weak.map((item) => (
                <li key={item.key}>
                  <span lang="zh-CN" className={styles.reviewHanzi}>
                    {item.zh}
                  </span>
                  <span>{item.note}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className={shared.footer}>
        {!passed && (
          <button type="button" className={buttons.button} onClick={onRetake}>
            Làm lại bài kiểm tra
          </button>
        )}
        {canReview && (
          <button type="button" className={buttons.button} onClick={onLeave}>
            Về trang Học
          </button>
        )}
        <button
          type="button"
          className={`${buttons.button} ${buttons.primary}`}
          onClick={canReview ? onReview : onLeave}
        >
          {canReview ? 'Ôn phần yếu' : 'Về trang Học'}
        </button>
      </div>
    </>
  );
}
