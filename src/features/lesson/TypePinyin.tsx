import { useState } from 'react';
import buttons from '../../app/button.module.css';
import type { Word } from '../../core/content/types';
import type { Result } from '../../core/lesson/session';
import { checkPinyin, hasThirdPair, numberedAnswer } from '../../core/pinyin/typed';
import type { Settings } from '../../core/settings/settings';
import { FeedbackBar } from './FeedbackBar';
import styles from './lesson.module.css';
import { PinyinKeys } from './PinyinKeys';
import own from './type.module.css';

/** Đủ cho từ dài nhất; chặn bấm giữ làm tràn khung. */
const MAX_LENGTH = 40;
/** Gửi đi khi người học bấm "Chưa nhớ": luôn bị chấm sai. */
const GIVE_UP = '?';

type Props = {
  word: Word;
  ask: 'hanzi' | 'meaning'; // nhìn chữ (bài học) hay chỉ nhìn nghĩa (thẻ nhớ)
  result: Result | null;
  settings: Settings;
  onCheck: (text: string) => void;
  onNext: () => void;
};

function verdictOf(word: Word, result: Result): string {
  if (result.correct) return 'Đúng rồi';
  if (result.choice === GIVE_UP) return 'Xem đáp án';
  if (checkPinyin(word, result.choice) !== 'tones') return 'Chưa đúng chữ cái';
  return hasThirdPair(word.pinyin)
    ? 'Sai số thanh (hai thanh 3 liền nhau vẫn ghi 3)'
    : 'Đúng chữ cái, sai số thanh';
}

/** E15: gõ pinyin kèm số thanh. */
export function TypePinyin({ word, ask, result, settings, onCheck, onNext }: Props) {
  const [text, setText] = useState('');
  const shown = result ? (result.choice === GIVE_UP ? '' : result.choice) : text;
  const look = result ? (result.correct ? styles.right : styles.mistake) : '';

  return (
    <>
      <div className={styles.body}>
        <h1 className={styles.prompt}>
          {ask === 'hanzi' ? 'Gõ pinyin kèm số thanh' : 'Gõ pinyin của từ có nghĩa này'}
        </h1>
        {ask === 'hanzi' && (
          <p lang="zh-CN" className={own.hanzi}>
            {word.hanzi}
          </p>
        )}
        <p className={ask === 'meaning' ? styles.question : own.meaning}>{word.vi[0]}</p>
        <output className={`${own.answer} ${look}`} aria-label="Pinyin đã gõ" lang="zh-Latn">
          {shown || <span className={own.empty}>ví dụ: ni3</span>}
        </output>
        <p className={own.note}>
          {result
            ? `Cách gõ đúng: ${numberedAnswer(word.pinyin)}`
            : 'Gõ số ngay sau mỗi âm tiết. Thanh nhẹ ghi 5 hoặc bỏ trống.'}
        </p>
      </div>
      {result ? (
        <FeedbackBar
          verdict={verdictOf(word, result)}
          correct={result.correct}
          words={[word]}
          // Đáp án của câu này chính là pinyin nên luôn hiện.
          settings={{ ...settings, pinyinMode: 'always' }}
          onNext={onNext}
        />
      ) : (
        <div className={`${styles.footer} ${own.footer}`}>
          <PinyinKeys
            onKey={(key) => setText((t) => (t.length < MAX_LENGTH ? t + key : t))}
            onDelete={() => setText((t) => t.slice(0, -1))}
          />
          <div className={own.actions}>
            <button type="button" className={buttons.button} onClick={() => onCheck(GIVE_UP)}>
              Chưa nhớ
            </button>
            <button
              type="button"
              className={`${buttons.button} ${buttons.primary}`}
              disabled={text === ''}
              onClick={() => onCheck(text)}
            >
              Kiểm tra
            </button>
          </div>
        </div>
      )}
    </>
  );
}
