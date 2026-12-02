import buttons from '../../app/button.module.css';
import type { Settings } from '../../core/settings/settings';
import type { TokenPiece } from '../../core/story/tokens';
import { SoundButtons } from '../audio/SoundButtons';
import styles from './story.module.css';

/** Bảng tra nghĩa hiện dưới truyện khi chạm một từ. */
export function WordSheet({
  piece,
  settings,
  onClose,
}: {
  piece: TokenPiece;
  settings: Settings;
  onClose: () => void;
}) {
  const { word, name } = piece;
  const meaning = word ? word.vi.join('; ') : name ? `${name.vi} (tên riêng)` : null;
  return (
    <aside className={styles.sheet} role="status">
      <div className={styles.sheetHead}>
        <span lang="zh-CN" className={styles.sheetHanzi}>
          {piece.text}
        </span>
        <SoundButtons text={piece.text} />
        <button type="button" className={`${buttons.button} ${styles.close}`} onClick={onClose}>
          Đóng
        </button>
      </div>
      {settings.pinyinMode !== 'hidden' && (
        <p lang="zh-Latn" className={styles.sheetPinyin}>
          {piece.pinyin}
          {word?.hanViet ? ` · ${word.hanViet}` : ''}
        </p>
      )}
      <p className={styles.sheetMeaning}>{meaning ?? 'Chưa có nghĩa cho từ này.'}</p>
    </aside>
  );
}
