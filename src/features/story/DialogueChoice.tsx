import { useMemo, useState } from 'react';
import buttons from '../../app/button.module.css';
import type { StoryLine } from '../../core/content/types';
import type { Settings } from '../../core/settings/settings';
import { dialogueOptions } from '../../core/story/play';
import { SoundButtons } from '../audio/SoundButtons';
import styles from './story.module.css';

type Props = {
  line: StoryLine;
  step: number;
  steps: number;
  settings: Settings;
  onNext: (correct: boolean) => void;
};

/** E16: chọn lời thoại đúng. Chỉ chọn một lần, hiện đúng sai và nghĩa ngay. */
export function DialogueChoice({ line, step, steps, settings, onNext }: Props) {
  const options = useMemo(() => dialogueOptions(line), [line]);
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const correct = picked !== null && options[picked]?.correct === true;
  const showPinyin =
    settings.pinyinMode === 'always' || (settings.pinyinMode === 'tap' && answered);

  return (
    <section className={styles.choice}>
      <p className={styles.quizCount}>
        Chọn lời thoại {step}/{steps}
        {line.speaker ? ` · ${line.speaker} nói` : ''}
      </p>
      <h2 className={styles.ask}>{line.choice?.ask}</h2>
      <div className={styles.options}>
        {options.map((option, index) => {
          const look = !answered
            ? ''
            : option.correct
              ? styles.right
              : index === picked
                ? styles.mistake
                : '';
          const mark = !answered ? '' : option.correct ? '✓ ' : index === picked ? '✗ ' : '';
          return (
            <button
              key={option.zh}
              type="button"
              className={`${buttons.button} ${styles.option} ${look}`}
              aria-disabled={answered}
              onClick={() => !answered && setPicked(index)}
            >
              <span lang="zh-CN" className={styles.optionHanzi}>
                {mark}
                {option.zh}
              </span>
              {showPinyin && (
                <span lang="zh-Latn" className={styles.optionSmall}>
                  {option.pinyin}
                </span>
              )}
              {answered && <span className={styles.optionSmall}>{option.vi}</span>}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={styles.explain} role="status">
          <p>
            {correct ? '✓ Đúng rồi. ' : '✗ Chưa đúng. '}
            {line.choice?.why}
          </p>
          <SoundButtons text={line.zh} large autoPlay />
          <button
            type="button"
            className={`${buttons.button} ${buttons.primary}`}
            onClick={() => onNext(correct)}
          >
            Tiếp tục truyện
          </button>
        </div>
      )}
    </section>
  );
}
