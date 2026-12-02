import type { StoryLine } from '../../core/content/types';
import type { Settings } from '../../core/settings/settings';
import type { Piece, TokenPiece } from '../../core/story/tokens';
import { SoundButtons } from '../audio/SoundButtons';
import styles from './story.module.css';

type Props = {
  line: StoryLine;
  pieces: Piece[];
  settings: Settings;
  showMeaning: boolean;
  active: string | null; // từ đang được chọn, dạng "mã câu#số thứ tự"
  onPick: (key: string, piece: TokenPiece) => void;
};

/** Một câu trong truyện: từng từ là một nút chạm được. */
export function StoryLineView({ line, pieces, settings, showMeaning, active, onPick }: Props) {
  const color = (tone: number) =>
    settings.toneColors ? { color: `var(--tone-${tone === 5 ? 0 : tone})` } : undefined;
  return (
    <div className={styles.line}>
      {line.speaker && <p className={styles.speaker}>{line.speaker}</p>}
      <div className={styles.row}>
        <p lang="zh-CN" className={styles.zh}>
          {pieces.map((piece, index) => {
            if (piece.kind === 'punct') return <span key={index}>{piece.text}</span>;
            const key = `${line.id}#${index}`;
            const tone = piece.ruby?.[0]?.tone ?? 0;
            return (
              <button
                key={index}
                type="button"
                className={`${styles.token} ${active === key ? styles.on : ''}`}
                style={color(tone)}
                aria-pressed={active === key}
                onClick={() => onPick(key, piece)}
              >
                {settings.pinyinMode === 'always' && (
                  <span lang="zh-Latn" className={styles.reading}>
                    {piece.pinyin}
                  </span>
                )}
                {piece.text}
              </button>
            );
          })}
        </p>
        <SoundButtons text={line.zh} />
      </div>
      {showMeaning && <p className={styles.vi}>{line.vi}</p>}
    </div>
  );
}
