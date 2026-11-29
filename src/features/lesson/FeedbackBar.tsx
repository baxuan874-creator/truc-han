import buttons from '../../app/button.module.css';
import type { Word } from '../../core/content/types';
import type { Settings } from '../../core/settings/settings';
import styles from './feedback.module.css';

type Props = {
  correct: boolean;
  verdict: string;
  words: Word[]; // đáp án cần nhắc lại; để trống nếu không cần
  settings: Settings;
  onNext: () => void;
};

/** Thanh phản hồi dưới đáy: đúng/sai luôn có biểu tượng và chữ. */
export function FeedbackBar({ correct, verdict, words, settings, onNext }: Props) {
  return (
    <div className={`${styles.bar} ${correct ? styles.correct : styles.wrong}`} role="status">
      <p className={styles.verdict}>
        {correct ? '✓' : '✗'} {verdict}
      </p>
      {words.length > 0 && (
        <div className={styles.answers}>
          {words.map((word) => (
            <p key={word.id} className={styles.answer}>
              {correct ? '' : 'Đáp án: '}
              <span lang="zh-CN">{word.hanzi}</span>
              {settings.pinyinMode === 'hidden' ? '' : ` ${word.pinyin}`} – {word.vi[0]}
            </p>
          ))}
        </div>
      )}
      {!correct && <p className={styles.again}>Câu này sẽ quay lại ở cuối bài.</p>}
      <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onNext}>
        Tiếp tục
      </button>
    </div>
  );
}
