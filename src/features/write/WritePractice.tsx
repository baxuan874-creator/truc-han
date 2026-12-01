import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import { countWritten } from '../../core/db/dailyRepo';
import { db } from '../../core/db/db';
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
import { useWriter, type Mode } from './useWriter';
import { WriteBoard } from './WriteBoard';
import styles from './write.module.css';

const MODES: readonly { mode: Mode; label: string }[] = [
  { mode: 'watch', label: 'Xem nét' },
  { mode: 'trace', label: 'Tô theo' },
  { mode: 'recall', label: 'Tự viết' },
];

type Props = {
  char: string;
  next: string | null; // chữ tiếp theo trong danh sách
  data: StrokeData;
};

/** Ba bước viết một chữ: xem nét, tô theo, tự viết từ trí nhớ. */
export function WritePractice({ char, next, data }: Props) {
  const total = data.strokes.length;
  const [mode, setMode] = useState<Mode>('watch');
  const [run, setRun] = useState(0);
  const [quiz, setQuiz] = useState(() => startQuiz(total));
  const writer = useWriter({
    char,
    data,
    mode,
    run,
    onRight: (remaining) => setQuiz((q) => strokeRight(q, remaining)),
    onWrong: () => setQuiz(strokeWrong),
  });

  const open = (to: Mode) => {
    setMode(to);
    setRun(0);
    setQuiz(startQuiz(total));
  };
  const again = () => {
    setRun((n) => n + 1);
    setQuiz(startQuiz(total));
  };

  const finished = mode !== 'watch' && isFinished(quiz);
  // Tự viết đạt được tính vào nhiệm vụ viết chữ trong ngày.
  const passed = mode === 'recall' && isGood(quiz);
  useEffect(() => {
    // Không lưu được thì vẫn luyện tiếp, chỉ không tính nhiệm vụ.
    if (passed) countWritten(db, 1, new Date()).catch(() => {});
  }, [passed]);

  const status =
    mode !== 'watch'
      ? quizStatus(quiz)
      : {
          tone: 'plain' as const,
          text: writer.step > 0 ? `Nét ${writer.step}/${total}.` : `Chữ có ${total} nét.`,
        };

  return (
    <>
      <div className={styles.body}>
        <div className={styles.modes} role="group" aria-label="Bước luyện viết">
          {MODES.map((m) => (
            <button
              key={m.mode}
              type="button"
              className={`${styles.mode} ${m.mode === mode ? styles.on : ''}`}
              aria-pressed={m.mode === mode}
              onClick={() => open(m.mode)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <WriteBoard
          canvasRef={writer.ref}
          drawing={mode !== 'watch'}
          label={mode === 'recall' ? 'Ô viết chữ' : `Ô viết chữ ${char}`}
        />
        <p className={`${styles.status} ${styles[status.tone]}`} role="status">
          {status.text}
        </p>
      </div>
      <footer className={styles.footer}>
        {mode === 'watch' ? (
          <>
            <div className={styles.pair}>
              <button type="button" className={buttons.button} onClick={again}>
                ▶ Xem lại
              </button>
              <button
                type="button"
                className={buttons.button}
                disabled={writer.busy}
                onClick={writer.showNext}
              >
                Từng nét
              </button>
            </div>
            <button
              type="button"
              className={`${buttons.button} ${buttons.primary}`}
              onClick={() => open('trace')}
            >
              Tô theo
            </button>
          </>
        ) : (
          <>
            <div className={styles.pair}>
              <button type="button" className={buttons.button} onClick={again}>
                ↺ Viết lại
              </button>
              {mode === 'recall' && (
                <button
                  type="button"
                  className={buttons.button}
                  disabled={finished}
                  onClick={() => {
                    setQuiz(askHint);
                    writer.highlight(quiz.done);
                  }}
                >
                  💡 Gợi ý
                </button>
              )}
            </div>
            {finished && mode === 'trace' && (
              <button
                type="button"
                className={`${buttons.button} ${buttons.primary}`}
                onClick={() => open('recall')}
              >
                Tự viết
              </button>
            )}
            {finished && mode === 'recall' && (
              <Link
                to={next ? `/luyen/viet/${encodeURIComponent(next)}` : '/luyen/viet'}
                replace
                className={`${buttons.button} ${buttons.primary}`}
              >
                {next ? 'Chữ tiếp theo' : 'Về danh sách chữ'}
              </Link>
            )}
          </>
        )}
      </footer>
    </>
  );
}
