import { useState } from 'react';
import buttons from '../../app/button.module.css';
import type { Word } from '../../core/content/types';
import type { ChoiceExercise, ListenExercise } from '../../core/lesson/exercise';
import type { Result } from '../../core/lesson/session';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { FeedbackBar } from './FeedbackBar';
import { HanziText } from './HanziText';
import styles from './lesson.module.css';
import { SkipListening } from './SkipListening';

type Props = {
  exercise: ChoiceExercise | ListenExercise;
  word: Word;
  options: Word[];
  result: Result | null;
  settings: Settings;
  onCheck: (wordId: string) => void;
  autoPlay: boolean; // E08: tự đọc khi vừa hiện câu
  onSkip: () => void; // E08: chưa nghe được
  onNext: () => void;
};

/** E02 (chữ → chọn nghĩa), E03 (nghĩa → chọn chữ) và E08 (nghe → chọn chữ hoặc nghĩa). */
export function ChoiceCheck(props: Props) {
  const { exercise, word, options, result, settings, autoPlay, onCheck, onSkip, onNext } = props;
  const [picked, setPicked] = useState<string | null>(null);
  const selected = result?.choice ?? picked;
  const listening = exercise.type === 'E08';
  const toHanzi = exercise.type === 'E08' ? exercise.ask === 'hanzi' : exercise.type === 'E03';
  // Chế độ "chạm mới hiện" và câu nghe: pinyin chỉ hiện sau khi đã chấm.
  const showPinyin =
    result !== null
      ? settings.pinyinMode !== 'hidden'
      : settings.pinyinMode === 'always' && !listening;
  const title = listening
    ? `Nghe và chọn ${toHanzi ? 'chữ' : 'nghĩa'}`
    : toHanzi
      ? 'Chọn chữ có nghĩa này'
      : 'Chữ này nghĩa là gì?';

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
        <h1 className={styles.prompt}>{title}</h1>
        {listening ? (
          <SoundButtons text={word.hanzi} large autoPlay={autoPlay} />
        ) : toHanzi ? (
          <p className={styles.question}>{word.vi[0]}</p>
        ) : (
          <>
            <HanziText zh={word.hanzi} pinyin={word.pinyin} settings={settings} size="large" />
            <SoundButtons text={word.hanzi} />
          </>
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
                  {showPinyin && (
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
          {listening && <SkipListening onSkip={onSkip} />}
        </div>
      )}
    </>
  );
}
