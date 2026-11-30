import { useState } from 'react';
import buttons from '../../app/button.module.css';
import type { Word } from '../../core/content/types';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { HanziText } from '../lesson/HanziText';
import lessonStyles from '../lesson/lesson.module.css';

type Props = {
  word: Word;
  settings: Settings;
  onRate: (remembered: boolean) => void;
};

/** Thẻ lật: nhìn nghĩa, tự nói từ tiếng Trung, xem đáp án rồi tự đánh giá. */
export function RecallCard({ word, settings, onRate }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={lessonStyles.body}>
        <h1 className={lessonStyles.prompt}>Nói từ này bằng tiếng Trung</h1>
        <p className={lessonStyles.question}>{word.vi[0]}</p>
        {open && (
          <div className={lessonStyles.card}>
            <HanziText zh={word.hanzi} pinyin={word.pinyin} settings={settings} size="large" />
            <SoundButtons text={word.hanzi} autoPlay />
          </div>
        )}
      </div>
      <div className={lessonStyles.footer}>
        {open ? (
          <>
            <button type="button" className={buttons.button} onClick={() => onRate(false)}>
              ✗ Chưa nhớ
            </button>
            <button
              type="button"
              className={`${buttons.button} ${buttons.primary}`}
              onClick={() => onRate(true)}
            >
              ✓ Nhớ được
            </button>
          </>
        ) : (
          <button
            type="button"
            className={`${buttons.button} ${buttons.primary}`}
            onClick={() => setOpen(true)}
          >
            Xem đáp án
          </button>
        )}
      </div>
    </>
  );
}
