import { markTone, TONES } from '../../core/phonics/syllables';
import styles from './practice.module.css';
import type { useSyllable } from './useSyllable';

type Props = ReturnType<typeof useSyllable> & {
  selected: string;
  colored: boolean; // cài đặt "Màu thanh điệu"
};

/** Khung dính trên thanh tab: bốn thanh của âm đang chọn. */
export function TonePanel(props: Props) {
  const { selected, colored, tone, slow, failed, playTone, toggleSlow } = props;
  return (
    <div className={styles.panel} role="group" aria-label={`Bốn thanh của ${selected}`}>
      <div className={styles.tones}>
        {TONES.map((t) => (
          <button
            key={t}
            type="button"
            lang="zh-Latn"
            className={`${styles.chip} ${styles.tone} ${t === tone ? styles.on : ''}`}
            style={colored ? { color: `var(--tone-${t})` } : undefined}
            aria-pressed={t === tone}
            onClick={() => playTone(t)}
          >
            {markTone(selected, t)}
          </button>
        ))}
        <button
          type="button"
          className={`${styles.chip} ${slow ? styles.on : ''}`}
          aria-label="Nghe chậm"
          aria-pressed={slow}
          onClick={toggleSlow}
        >
          🐢
        </button>
      </div>
      {failed && (
        <p className={styles.problem} role="alert">
          ⚠️ Chưa mở được bản ghi. Kiểm tra mạng rồi chạm lại.
        </p>
      )}
    </div>
  );
}
