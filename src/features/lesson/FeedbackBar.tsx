import buttons from '../../app/button.module.css';
import type { Word } from '../../core/content/types';
import type { Settings } from '../../core/settings/settings';
import styles from './feedback.module.css';

type Props = {
  correct: boolean;
  word: Word;
  settings: Settings;
  onNext: () => void;
};

/** Thanh phản hồi dưới đáy: đúng/sai luôn có biểu tượng và chữ. */
export function FeedbackBar({ correct, word, settings, onNext }: Props) {
  return (
    <div className={`${styles.bar} ${correct ? styles.correct : styles.wrong}`} role="status">
      <p className={styles.verdict}>{correct ? '✓ Đúng rồi' : '✗ Chưa đúng'}</p>
      <p className={styles.answer}>
        {correct ? '' : 'Đáp án: '}
        <span lang="zh-CN">{word.hanzi}</span>
        {settings.pinyinMode === 'hidden' ? '' : ` ${word.pinyin}`} – {word.vi[0]}
      </p>
      {!correct && <p className={styles.again}>Câu này sẽ quay lại ở cuối bài.</p>}
      <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onNext}>
        Tiếp tục
      </button>
    </div>
  );
}
