import { useState } from 'react';
import buttons from '../../app/button.module.css';
import { player } from '../../core/audio/player';
import type { Question, SoundOption } from '../../core/phonics/drills';
import { SoundButtons } from '../audio/SoundButtons';
import feedback from '../lesson/feedback.module.css';
import lesson from '../lesson/lesson.module.css';
import { retryText } from '../lesson/retryNote';
import styles from './practice.module.css';

type Props = {
  question: Question;
  tip: string; // mẹo của nhóm cặp âm, hiện khi trả lời sai
  choice: string | null; // khác null khi đã chấm
  onCheck: (label: string) => void;
  retriesLeft: number;
  onNext: () => void;
};

const titleOf = (question: Question) => {
  if (question.type === 'E11') return 'Bạn nghe thấy âm nào?';
  return question.word ? 'Nghe từ và chọn pinyin' : 'Nghe và chọn thanh điệu';
};

/** E10, E11. Chấm xong thì chạm vào từng ô để nghe so sánh. */
export function DrillQuestion(props: Props) {
  const { question, tip, choice, retriesLeft, onCheck, onNext } = props;
  const [picked, setPicked] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const graded = choice !== null;
  const correct = choice === question.answer;
  const { word } = question;
  const comparable = question.options.some((option) => option.sound !== null);

  const tap = (option: SoundOption) => {
    if (!graded) return setPicked(option.label);
    if (!option.sound) return;
    setFailed(false);
    player.speak(option.sound, 'normal', () => setFailed(true));
  };

  const look = (label: string) => {
    if (graded && label === question.answer) return lesson.right;
    if (graded && label === choice) return lesson.mistake;
    return !graded && label === picked ? lesson.picked : '';
  };
  const mark = (label: string) => {
    if (!graded) return '';
    if (label === question.answer) return '✓ ';
    return label === choice ? '✗ ' : '';
  };

  return (
    <>
      <div className={lesson.body}>
        <h1 className={lesson.prompt}>{titleOf(question)}</h1>
        <SoundButtons text={question.sound} large autoPlay />
        <div className={lesson.tiles}>
          {question.options.map((option) => (
            <button
              key={option.label}
              type="button"
              lang="zh-Latn"
              className={`${buttons.button} ${styles.answerTile} ${look(option.label)}`}
              aria-pressed={option.label === (choice ?? picked)}
              onClick={() => tap(option)}
            >
              {mark(option.label)}
              {option.label}
              {graded && option.sound && (
                <span className={styles.speaker} aria-hidden="true">
                  🔊
                </span>
              )}
            </button>
          ))}
        </div>
        {graded && comparable && (
          <p className={styles.hint}>Chạm vào từng ô để nghe và so sánh.</p>
        )}
        {failed && (
          <p className={styles.problem} role="alert">
            ⚠️ Chưa mở được bản ghi. Kiểm tra mạng rồi chạm lại.
          </p>
        )}
      </div>
      {graded ? (
        <div
          className={`${feedback.bar} ${correct ? feedback.correct : feedback.wrong}`}
          role="status"
        >
          <p className={feedback.verdict}>{correct ? '✓ Đúng rồi' : '✗ Chưa đúng'}</p>
          <p className={feedback.answer}>
            {correct ? '' : 'Đáp án: '}
            {word && <span lang="zh-CN">{word.hanzi} </span>}
            <span lang="zh-Latn">{question.answer}</span>
            {word && ` – ${word.vi[0]}`}
          </p>
          {!correct && tip && <p className={feedback.again}>💡 {tip}</p>}
          {!correct && <p className={feedback.again}>{retryText(retriesLeft, 'lượt')}</p>}
          <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onNext}>
            Tiếp tục
          </button>
        </div>
      ) : (
        <div className={lesson.footer}>
          <button
            type="button"
            className={`${buttons.button} ${buttons.primary}`}
            disabled={picked === null}
            onClick={() => picked !== null && onCheck(picked)}
          >
            Kiểm tra
          </button>
        </div>
      )}
    </>
  );
}
