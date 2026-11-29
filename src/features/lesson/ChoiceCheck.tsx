import { useState } from 'react';
import buttons from '../../app/button.module.css';
import type { Word } from '../../core/content/types';
import type { ChoiceExercise } from '../../core/lesson/exercise';
import type { Result } from '../../core/lesson/session';
import type { Settings } from '../../core/settings/settings';
import { FeedbackBar } from './FeedbackBar';
import { HanziText } from './HanziText';
import styles from './lesson.module.css';

type Props = {
  type: ChoiceExercise['type'];
  word: Word;
  options: Word[];
  result: Result | null;
  settings: Settings;
  onCheck: (wordId: string) => void;
  onNext: () => void;
};

/** E02 (chữ → chọn nghĩa) và E03 (nghĩa → chọn chữ). */
export function ChoiceCheck(props: Props) {
  const { type, word, options, result, settings, onCheck, onNext } = props;
  const [picked, setPicked] = useState<string | null>(null);
  const selected = result?.choice ?? picked;
  const toHanzi = type === 'E03';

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
        <h1 className={styles.prompt}>
          {toHanzi ? 'Chọn chữ có nghĩa này' : 'Chữ này nghĩa là gì?'}
        </h1>
        {toHanzi ? (
          <p className={styles.question}>{word.vi[0]}</p>
        ) : (
          <HanziText zh={word.hanzi} pinyin={word.pinyin} settings={settings} size="large" />
        )}
        <div className={toHanzi ? styles.tiles : styles.options}>
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`${buttons.button} ${toHanzi ? styles.tile : ''} ${look(option.id)}`}
              aria-pressed={option.id === selected}
              aria-disabled={result !== null}
              onClick={() => !result && setPicked(option.id)}
            >
              {toHanzi ? (
                <>
                  <span lang="zh-CN" className={styles.tileHanzi}>
                    {mark(option.id)}
                    {option.hanzi}
                  </span>
                  {/* Chế độ "chạm mới hiện": chỉ hiện sau khi đã chấm. */}
                  {(settings.pinyinMode === 'always' ||
                    (settings.pinyinMode === 'tap' && result)) && (
                    <span lang="zh-Latn" className={styles.tilePinyin}>
                      {option.pinyin}
                    </span>
                  )}
                </>
              ) : (
                <>
                  {mark(option.id)}
                  {option.vi[0]}
                </>
              )}
            </button>
          ))}
        </div>
      </div>
      {result ? (
        <FeedbackBar
          verdict={result.correct ? 'Đúng rồi' : 'Chưa đúng'}
          correct={result.correct}
          words={[word]}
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
