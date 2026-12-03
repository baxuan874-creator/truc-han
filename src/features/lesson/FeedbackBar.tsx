import { useContext } from 'react';
import buttons from '../../app/button.module.css';
import type { Sentence, Word } from '../../core/content/types';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import styles from './feedback.module.css';
import { RetriesLeft, RetryPlace, retryText } from './retryNote';

type Props = {
  correct: boolean;
  verdict: string;
  words?: Word[]; // từ cần nhắc lại; bỏ qua nếu không cần
  sentence?: Sentence; // câu đáp án của E05–E07, E09, E18
  note?: string; // giải thích ngắn (E18)
  settings: Settings;
  onNext: () => void;
};

/** Thanh phản hồi dưới đáy: đúng/sai luôn có biểu tượng và chữ. */
export function FeedbackBar(props: Props) {
  const { correct, verdict, words = [], sentence, note, settings, onNext } = props;
  const left = useContext(RetriesLeft);
  const place = useContext(RetryPlace);
  return (
    <div className={`${styles.bar} ${correct ? styles.correct : styles.wrong}`} role="status">
      <p className={styles.verdict}>
        {correct ? '✓' : '✗'} {verdict}
      </p>
      {(sentence || words.length > 0) && (
        <div className={styles.answers}>
          {sentence && (
            <div className={styles.row}>
              <p className={styles.answer}>
                {correct ? '' : 'Đáp án: '}
                <span lang="zh-CN">{sentence.zh}</span>
                {settings.pinyinMode === 'hidden' ? '' : ` ${sentence.pinyin}`} – {sentence.vi}
              </p>
              <SoundButtons text={sentence.zh} />
            </div>
          )}
          {words.map((word) => (
            <div key={word.id} className={styles.row}>
              <p className={styles.answer}>
                {correct ? '' : 'Đáp án: '}
                <span lang="zh-CN">{word.hanzi}</span>
                {settings.pinyinMode === 'hidden' ? '' : ` ${word.pinyin}`} – {word.vi[0]}
              </p>
              <SoundButtons text={word.hanzi} />
            </div>
          ))}
        </div>
      )}
      {note && <p className={styles.explain}>💡 {note}</p>}
      {!correct && left !== null && <p className={styles.again}>{retryText(left, place)}</p>}
      <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onNext}>
        Tiếp tục
      </button>
    </div>
  );
}
