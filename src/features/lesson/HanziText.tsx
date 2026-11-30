import { useState } from 'react';
import type { Range } from '../../core/lesson/blank';
import { alignRuby } from '../../core/pinyin/ruby';
import type { Settings } from '../../core/settings/settings';
import styles from './hanzi.module.css';

type Props = {
  zh: string;
  pinyin: string;
  settings: Settings;
  size?: 'large' | 'normal';
  blank?: Range | null; // các chữ bị che để người học điền (E07)
};

/**
 * Chữ Hán kèm pinyin. Cài đặt "luôn hiện" hoặc "chạm mới hiện" quyết định lúc đầu,
 * mỗi lần chạm thì đổi giữa hiện và ẩn; "ẩn" thì không bao giờ hiện.
 */
export function HanziText({ zh, pinyin, settings, size = 'normal', blank }: Props) {
  const [toggled, setToggled] = useState(false);
  const mode = settings.pinyinMode;
  const hidden = (mode === 'tap') !== toggled;
  const pieces = alignRuby(zh, pinyin);
  const color = (tone: number) =>
    settings.toneColors ? { color: `var(--tone-${tone === 5 ? 0 : tone})` } : undefined;
  const className = `${styles.text} ${size === 'large' ? styles.large : ''}`;

  const gap = (key: number) => (
    <span key={key} className={styles.blank} aria-label="chỗ trống">
      ？
    </span>
  );
  const inBlank = (index: number) => !!blank && index >= blank.start && index < blank.end;
  // Chữ không kèm pinyin, thay đoạn bị che bằng một ô trống.
  const plain = blank ? (
    <span lang="zh-CN">
      {[...zh].slice(0, blank.start)}
      {gap(0)}
      {[...zh].slice(blank.end)}
    </span>
  ) : (
    <span lang="zh-CN">{zh}</span>
  );

  const content =
    mode === 'hidden' ? (
      plain
    ) : pieces ? (
      <span lang="zh-CN">
        {pieces.map((piece, index) =>
          inBlank(index) ? (
            index === blank?.start && gap(index)
          ) : piece.syllable === null ? (
            <span key={index}>{piece.char}</span>
          ) : (
            <ruby key={index} style={color(piece.tone)}>
              {piece.char}
              <rt lang="zh-Latn" className={hidden ? styles.veiled : styles.reading}>
                {piece.syllable}
              </rt>
            </ruby>
          ),
        )}
      </span>
    ) : (
      <>
        {plain}
        {/* Dòng pinyin cả câu sẽ lộ đáp án nên bỏ khi đang che chữ. */}
        {!blank && <span className={hidden ? styles.veiled : styles.line}>{pinyin}</span>}
      </>
    );

  if (mode === 'hidden') return <div className={className}>{content}</div>;
  return (
    <button
      type="button"
      className={`${className} ${styles.tap}`}
      aria-pressed={!hidden}
      onClick={() => setToggled(!toggled)}
    >
      {content}
      {(hidden || mode === 'tap') && (
        <span className={styles.hint}>Chạm để {hidden ? 'xem' : 'ẩn'} pinyin</span>
      )}
    </button>
  );
}
