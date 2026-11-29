import styles from './summary.module.css';

type Props = {
  graded: number;
  firstTry: number;
  fixed: number;
  stillWrong: number;
  time?: string;
};

/** Điểm cuối bài: phần trăm, số câu đúng trên tổng và kết quả làm lại. */
export function ScoreStats({ graded, firstTry, fixed, stillWrong, time }: Props) {
  const percent = graded === 0 ? 0 : Math.round((firstTry / graded) * 100);
  return (
    <>
      <dl className={styles.stats}>
        {graded > 0 && (
          <div>
            <dt>Đúng ngay lần đầu</dt>
            <dd>{percent}%</dd>
            <dd className={styles.sub}>
              {firstTry}/{graded} câu
            </dd>
          </div>
        )}
        {time && (
          <div>
            <dt>Thời gian</dt>
            <dd>{time}</dd>
          </div>
        )}
      </dl>
      {fixed + stillWrong > 0 && (
        <ul className={styles.detail}>
          <li>✓ Sai rồi làm lại đúng: {fixed} câu</li>
          <li>✗ Vẫn chưa đúng: {stillWrong} câu</li>
        </ul>
      )}
    </>
  );
}
