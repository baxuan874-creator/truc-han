import { useState } from 'react';
import buttons from '../../app/button.module.css';
import type { Word } from '../../core/content/types';
import type { Result } from '../../core/lesson/session';
import type { Settings } from '../../core/settings/settings';
import { FeedbackBar } from './FeedbackBar';
import { HanziText } from './HanziText';
import styles from './lesson.module.css';

type Props = {
  word: Word;
  options: Word[];
  result: Result | null;
  settings: Settings;
  onCheck: (wordId: string) => void;
  onNext: () => void;
};

export function ChoiceCheck({ word, options, result, settings, onCheck, onNext }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const selected = result?.choice ?? picked;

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
        <h1 className={styles.prompt}>Chữ này nghĩa là gì?</h1>
        <HanziText zh={word.hanzi} pinyin={word.pinyin} settings={settings} size="large" />
        <div className={styles.options}>
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`${buttons.button} ${look(option.id)}`}
              aria-pressed={option.id === selected}
              aria-disabled={result !== null}
              onClick={() => !result && setPicked(option.id)}
            >
              {mark(option.id)}
              {option.vi[0]}
            </button>
          ))}
        </div>
      </div>
      {result ? (
        <FeedbackBar correct={result.correct} word={word} settings={settings} onNext={onNext} />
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
