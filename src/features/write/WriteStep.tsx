import { useState } from 'react';
import type { Word } from '../../core/content/types';
import { describeChar } from '../../core/write/chars';
import { SoundButtons } from '../audio/SoundButtons';
import lessonStyles from '../lesson/lesson.module.css';
import { CharTask } from './CharTask';
import styles from './write.module.css';

type Props = {
  word: Word;
  /** trace: tô theo một chữ trong bài; recall: tự viết lần lượt các chữ của từ. */
  mode: 'trace' | 'recall';
  chars: readonly string[];
  /** passed: chữ nào cũng đạt; good: số chữ đạt. */
  onDone: (passed: boolean, good: number) => void;
  onSkip: () => void;
};

/**
 * E14. Khi tự viết, đầu trang chỉ ghi nghĩa và pinyin của cả từ, không ghi chữ Hán
 * để không thành chép lại.
 */
export function WriteStep({ word, mode, chars, onDone, onSkip }: Props) {
  const [index, setIndex] = useState(0);
  const [good, setGood] = useState(0);
  const char = chars[index];
  if (char === undefined) return null;
  const recall = mode === 'recall';
  const last = index === chars.length - 1;
  const info = describeChar(char, word);

  const header = (
    <>
      <h1 className={lessonStyles.prompt}>{recall ? 'Tự viết từ này' : 'Tô theo chữ'}</h1>
      <div className={styles.task}>
        <div>
          <p className={styles.reading}>
            {recall ? word.pinyin : [info.pinyin, info.hanViet].filter(Boolean).join(' · ')}
          </p>
          <p className={styles.meaning}>
            {recall ? (
              <>
                {word.vi[0]}
                {chars.length > 1 && ` · chữ ${index + 1}/${chars.length}`}
              </>
            ) : info.from ? (
              <>
                trong từ <span lang="zh-Latn">{info.from.pinyin}</span>: {info.meaning}
              </>
            ) : (
              info.meaning
            )}
          </p>
        </div>
        {/* Chữ đứng trong từ ghép có thể đọc khác khi đứng riêng nên phát cả từ. */}
        <SoundButtons key={word.id} text={word.hanzi} />
      </div>
    </>
  );

  return (
    <CharTask
      key={index}
      char={char}
      recall={recall}
      header={header}
      failedBefore={good < index}
      last={last}
      nextLabel={last ? 'Tiếp tục' : 'Chữ tiếp theo'}
      onSkip={onSkip}
      onDone={(passed) => {
        const total = good + (passed ? 1 : 0);
        setGood(total);
        if (last) onDone(total === chars.length, total);
        else setIndex(index + 1);
      }}
    />
  );
}
