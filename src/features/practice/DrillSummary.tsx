import type { ReactNode } from 'react';
import buttons from '../../app/button.module.css';
import type { Question } from '../../core/phonics/drills';
import type { Run } from '../../core/phonics/run';
import { resultLine } from '../../core/mascot/mood';
import { SoundButtons } from '../audio/SoundButtons';
import lesson from '../lesson/lesson.module.css';
import { ScoreStats } from '../lesson/ScoreStats';
import summary from '../lesson/summary.module.css';
import { Cheer } from '../mascot/Cheer';
import styles from './practice.module.css';

type Props = {
  run: Run;
  questions: Question[];
  reward: ReactNode; // XP, chuỗi, nhiệm vụ
  onAgain: () => void;
  onLeave: () => void;
};

export function DrillSummary({ run, questions, reward, onAgain, onLeave }: Props) {
  const review = run.missed.flatMap((index) => questions[index] ?? []);
  return (
    <>
      <div className={lesson.body}>
        <h1 className={summary.done}>🎉 Xong lượt luyện!</h1>
        <Cheer line={resultLine(questions.length - run.missed.length, questions.length)} />
        <ScoreStats
          graded={questions.length}
          firstTry={questions.length - run.missed.length}
          fixed={run.missed.length - run.gaveUp.length}
          stillWrong={run.gaveUp.length}
        />
        {reward}
        {review.length === 0 ? (
          <p className={summary.praise}>Bạn không sai câu nào. Tai thính lắm!</p>
        ) : (
          <div className={lesson.card}>
            <h2 className={lesson.label}>Âm cần nghe lại</h2>
            <ul className={summary.review}>
              {review.map((question) => (
                <li key={question.id} className={styles.missed}>
                  <span>
                    {question.word && <span lang="zh-CN">{question.word.hanzi} </span>}
                    <span lang="zh-Latn">{question.answer}</span>
                  </span>
                  <SoundButtons text={question.sound} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className={lesson.footer}>
        <button type="button" className={buttons.button} onClick={onAgain}>
          Luyện lượt mới
        </button>
        <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onLeave}>
          Về trang Luyện
        </button>
      </div>
    </>
  );
}
