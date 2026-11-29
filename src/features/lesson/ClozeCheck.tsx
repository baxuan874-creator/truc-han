import { useState } from 'react';
import buttons from '../../app/button.module.css';
import type { Sentence, Word } from '../../core/content/types';
import { tokenRange } from '../../core/lesson/blank';
import type { ClozeExercise } from '../../core/lesson/exercise';
import type { Result } from '../../core/lesson/session';
import type { Settings } from '../../core/settings/settings';
import { FeedbackBar } from './FeedbackBar';
import { HanziText } from './HanziText';
import styles from './lesson.module.css';

type Props = {
  exercise: ClozeExercise;
  sentence: Sentence;
  word: Word; // đáp án đúng
  options: Word[];
  result: Result | null;
  settings: Settings;
  onCheck: (wordId: string) => void;
  onNext: () => void;
};

/** E07: chọn từ điền vào chỗ trống. */
export function ClozeCheck(props: Props) {
  const { exercise, sentence, word, options, result, settings, onCheck, onNext } = props;
  const [picked, setPicked] = useState<string | null>(null);
  const selected = result?.choice ?? picked;
  const blank = result ? null : tokenRange(sentence.zh, sentence.tokens, exercise.blank);

  const mark = (id: string) => {
    if (!result) return '';
    if (id === word.id) return '✓ ';
    return id === result.choice ? '✗ ' : '';
  };
  const look = (id: string) => {
    if (result && id === word.id) return styles.right;
    if (result && id === result.choice) return styles.mistake;
    return id === selected ? styles.picked : '';
  };

  return (
    <>
      <div className={styles.body}>
        <h1 className={styles.prompt}>Điền vào chỗ trống</h1>
        <HanziText zh={sentence.zh} pinyin={sentence.pinyin} settings={settings} blank={blank} />
        <p className={styles.question}>{sentence.vi}</p>
        <div className={styles.tiles}>
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`${buttons.button} ${styles.tile} ${look(option.id)}`}
              aria-pressed={option.id === selected}
              aria-disabled={result !== null}
              onClick={() => !result && setPicked(option.id)}
            >
              <span lang="zh-CN" className={styles.tileHanzi}>
                {mark(option.id)}
                {option.hanzi}
              </span>
              {(settings.pinyinMode === 'always' || (settings.pinyinMode === 'tap' && result)) && (
                <span lang="zh-Latn" className={styles.tilePinyin}>
                  {option.pinyin}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      {result ? (
        <FeedbackBar
          verdict={result.correct ? 'Đúng rồi' : 'Chưa đúng'}
          correct={result.correct}
          sentence={sentence}
          settings={settings}
          onNext={onNext}
        />
      ) : (
        <div className={styles.footer}>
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
