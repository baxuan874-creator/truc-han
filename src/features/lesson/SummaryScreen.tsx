import buttons from '../../app/button.module.css';
import type { Word } from '../../core/content/types';
import { formatDuration, type Summary } from '../../core/lesson/summary';
import shared from './lesson.module.css';
import { ScoreStats } from './ScoreStats';
import styles from './summary.module.css';

type Props = {
  summary: Summary;
  words: Word[];
  addedCards: number; // thẻ ôn vừa tạo
  noted: number; // mục ghi vào sổ lỗi sai
  onRestart: () => void;
  onLeave: () => void;
};

/** Màn kết thúc. XP thêm ở T19, linh vật ở T20. */
export function SummaryScreen({ summary, words, addedCards, noted, onRestart, onLeave }: Props) {
  const review = words.filter((word) => summary.reviewWordIds.includes(word.id));
  return (
    <>
      <div className={shared.body}>
        <h1 className={styles.done}>🎉 Hoàn thành bài!</h1>
        <ScoreStats
          graded={summary.graded}
          firstTry={summary.firstTry}
          fixed={summary.fixed}
          stillWrong={summary.stillWrong}
          time={formatDuration(summary.elapsedMs)}
        />
        {summary.spoken.total > 0 && (
          <p className={styles.praise}>
            🎙 Phần nói: đạt {summary.spoken.good}/{summary.spoken.total} câu.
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
          Học lại bài này
        </button>
        <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onLeave}>
          Về trang Học
        </button>
      </div>
    </>
  );
}
