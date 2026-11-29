import { useState } from 'react';
import { alignRuby } from '../../core/pinyin/ruby';
import type { Settings } from '../../core/settings/settings';
import styles from './hanzi.module.css';

type Props = {
  zh: string;
  pinyin: string;
  settings: Settings;
  size?: 'large' | 'normal';
};

/** Chữ Hán kèm pinyin theo cài đặt: luôn hiện, chạm mới hiện hoặc ẩn. */
export function HanziText({ zh, pinyin, settings, size = 'normal' }: Props) {
  const [revealed, setRevealed] = useState(false);
  const mode = settings.pinyinMode;
  const hidden = mode === 'tap' && !revealed;
  const pieces = alignRuby(zh, pinyin);
  const color = (tone: number) =>
    settings.toneColors ? { color: `var(--tone-${tone === 5 ? 0 : tone})` } : undefined;
  const className = `${styles.text} ${size === 'large' ? styles.large : ''}`;

  const content =
    mode === 'hidden' ? (
      <span lang="zh-CN">{zh}</span>
    ) : pieces ? (
      <span lang="zh-CN">
        {pieces.map((piece, index) =>
          piece.syllable === null ? (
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
        <span lang="zh-CN">{zh}</span>
        <span className={hidden ? styles.veiled : styles.line}>{pinyin}</span>
      </>
    );

  if (!hidden) return <div className={className}>{content}</div>;
  return (
    <button type="button" className={`${className} ${styles.tap}`} onClick={() => setRevealed(true)}>
      {content}
      <span className={styles.hint}>Chạm để xem pinyin</span>
    </button>
  );
}
