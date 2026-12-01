import buttons from '../../app/button.module.css';
import type { Word } from '../../core/content/types';
import type { Reward } from '../../core/daily/snapshot';
import { formatDuration, type Summary } from '../../core/lesson/summary';
import { resultLine } from '../../core/mascot/mood';
import { RewardPanel } from '../daily/RewardPanel';
import { Cheer } from '../mascot/Cheer';
import shared from './lesson.module.css';
import { ScoreStats } from './ScoreStats';
import styles from './summary.module.css';

type Props = {
  summary: Summary;
  words: Word[];
  addedCards: number; // thẻ ôn vừa tạo
  reward: Reward | null;
  mistakes: readonly unknown[]; // mục ghi vào sổ lỗi sai
  title?: string;
  next?: { label: string; onClick: () => void }; // nút chính thay cho "Về trang Học"
  onRestart: () => void;
  onLeave: () => void;
};

/** Màn kết thúc: Trúc, điểm, phần thưởng, từ cần ôn. */
export function SummaryScreen(props: Props) {
  const { summary, words, addedCards, reward, title, next, onRestart, onLeave } = props;
  const noted = props.mistakes.length;
  const review = words.filter((word) => summary.reviewWordIds.includes(word.id));
  return (
    <>
      <div className={shared.body}>
        <h1 className={styles.done}>{title ?? '🎉 Hoàn thành bài!'}</h1>
        <Cheer line={resultLine(summary.firstTry, summary.graded)} />
        <ScoreStats
          graded={summary.graded}
          firstTry={summary.firstTry}
          fixed={summary.fixed}
          stillWrong={summary.stillWrong}
          time={formatDuration(summary.elapsedMs)}
        />
        {reward && <RewardPanel reward={reward} />}
        {summary.spoken.total > 0 && (
          <p className={styles.praise}>
            🎙 Phần nói: đạt {summary.spoken.good}/{summary.spoken.total} câu.
          </p>
        )}
        {summary.written.total > 0 && (
          <p className={styles.praise}>
            ✍️ Phần viết: đạt {summary.written.good}/{summary.written.total} chữ.
          </p>
        )}
        {addedCards > 0 && (
          <p className={styles.praise}>
            📚 Đã thêm {addedCards} thẻ vào tab Ôn, hẹn ôn từ ngày mai.
          </p>
        )}
        {noted > 0 && (
          <p className={styles.praise}>📒 {noted} mục sai đã vào sổ lỗi sai ở tab Ôn.</p>
        )}
        {review.length === 0 ? (
          <p className={styles.praise}>Không có từ nào cần ôn. Giỏi lắm!</p>
        ) : (
          <div className={shared.card}>
            <h2 className={shared.label}>Từ cần ôn</h2>
            <ul className={styles.review}>
              {review.map((word) => (
                <li key={word.id}>
                  <span lang="zh-CN" className={styles.reviewHanzi}>
                    {word.hanzi}
                  </span>
                  <span>
                    {word.pinyin} – {word.vi[0]}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className={shared.footer}>
        <button type="button" className={buttons.button} onClick={onRestart}>
          {next ? 'Ôn lại lần nữa' : 'Học lại bài này'}
        </button>
        {next && (
          <button type="button" className={buttons.button} onClick={onLeave}>
            Về trang Học
          </button>
        )}
        <button
          type="button"
          className={`${buttons.button} ${buttons.primary}`}
          onClick={next?.onClick ?? onLeave}
        >
          {next?.label ?? 'Về trang Học'}
        </button>
      </div>
    </>
  );
}
