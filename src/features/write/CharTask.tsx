import { useContext, useState, type ReactNode } from 'react';
import buttons from '../../app/button.module.css';
import {
  askHint,
  isFinished,
  isGood,
  quizStatus,
  startQuiz,
  strokeRight,
  strokeWrong,
} from '../../core/write/quiz';
import type { StrokeData } from '../../core/write/strokeData';
import lessonStyles from '../lesson/lesson.module.css';
import { RetriesLeft, RetryPlace, retryText } from '../lesson/retryNote';
import { useStrokeData } from './useStrokeData';
import { useWriter } from './useWriter';
import { WriteBoard } from './WriteBoard';
import styles from './write.module.css';

type Props = {
  char: string;
  recall: boolean; // true: tự viết (chấm cho tab Ôn); false: tô theo nét mờ
  header: ReactNode;
  failedBefore: boolean; // chữ trước trong cùng từ đã không đạt
  nextLabel: string;
  last: boolean;
  onDone: (good: boolean) => void;
  onSkip: () => void;
};

const SKIP = 'Bỏ qua câu viết';

/** Viết một chữ trong bài học hoặc lượt ôn: nội dung ở trên, nút ở đáy. */
export function CharTask(props: Props) {
  const { data, failed, retry } = useStrokeData(props.char);
  if (data) return <Writing {...props} data={data} />;
  return (
    <>
      <div className={lessonStyles.body}>
        {props.header}
        {failed ? (
          <p role="alert">⚠️ Chưa tải được nét chữ. Kiểm tra mạng rồi thử lại.</p>
        ) : (
          <p>Đang tải nét chữ…</p>
        )}
      </div>
      <div className={lessonStyles.footer}>
        {failed && (
          <button type="button" className={buttons.button} onClick={retry}>
            Thử lại
          </button>
        )}
        <button type="button" className={lessonStyles.skip} onClick={props.onSkip}>
          {SKIP}
        </button>
      </div>
    </>
  );
}

function Writing(props: Props & { data: StrokeData }) {
  const { char, recall, data, header, failedBefore, nextLabel, last, onDone, onSkip } = props;
  const total = data.strokes.length;
  const [peeked, setPeeked] = useState(false); // đã mở chữ mẫu khi đang tự viết
  const [run, setRun] = useState(0);
  const [quiz, setQuiz] = useState(() => startQuiz(total));
  const left = useContext(RetriesLeft);
  const place = useContext(RetryPlace);
  const blank = recall && !peeked;
  const writer = useWriter({
    char,
    data,
    mode: blank ? 'recall' : 'trace',
    run,
    onRight: (remaining) => setQuiz((q) => strokeRight(q, remaining)),
    onWrong: () => setQuiz(strokeWrong),
  });

  const finished = isFinished(quiz);
  const good = !peeked && isGood(quiz);
  const status = quizStatus(quiz);
  const reset = () => setQuiz(startQuiz(total));

  return (
    <>
      <div className={lessonStyles.body}>
        {header}
        <WriteBoard
          canvasRef={writer.ref}
          drawing
          label={blank ? 'Ô viết chữ' : `Ô viết chữ ${char}`}
        />
        <p className={`${styles.status} ${styles[status.tone]}`} role="status">
          {status.text}
          {finished && (
            <span className={good ? styles.right : styles.wrong}>
              <br />
              {good ? '✓ Đạt' : '✗ Chưa đạt'}
            </span>
          )}
          {finished && recall && last && (!good || failedBefore) && left !== null && (
            <span className={styles.plain}>
              <br />
              {retryText(left, place)}
            </span>
          )}
        </p>
      </div>
      <div className={lessonStyles.footer}>
        {!recall && (
          <button
            type="button"
            className={buttons.button}
            onClick={() => {
              reset();
              setRun((n) => n + 1);
            }}
          >
            ↺ Viết lại
          </button>
        )}
        {blank && !finished && (
          <div className={styles.pair}>
            <button
              type="button"
              className={buttons.button}
              onClick={() => {
                setQuiz(askHint);
                writer.highlight(quiz.done);
              }}
            >
              💡 Gợi ý
            </button>
            <button
              type="button"
              className={buttons.button}
              onClick={() => {
                reset();
                setPeeked(true);
              }}
            >
              👀 Xem mẫu
            </button>
          </div>
        )}
        {finished ? (
          <button
            type="button"
            className={`${buttons.button} ${buttons.primary}`}
            onClick={() => onDone(good)}
          >
            {nextLabel}
          </button>
        ) : (
          <button type="button" className={lessonStyles.skip} onClick={onSkip}>
            {SKIP}
          </button>
        )}
      </div>
    </>
  );
}
