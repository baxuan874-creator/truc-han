import styles from './type.module.css';

// Bàn phím trong app: bộ gõ tiếng Việt (Telex) sẽ biến "lao3s…" thành chữ có dấu.
// Pinyin không dùng chữ v nên phím đó là ü.
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcübnm'];
const TONES = ['1', '2', '3', '4', '5'];

type Props = {
  onKey: (key: string) => void;
  onDelete: () => void;
};

export function PinyinKeys({ onKey, onDelete }: Props) {
  const key = (char: string, extra = '') => (
    <button
      key={char}
      type="button"
      className={`${styles.key} ${extra}`}
      onClick={() => onKey(char)}
    >
      {char}
    </button>
  );
  return (
    <div className={styles.keys} role="group" aria-label="Bàn phím pinyin">
      {ROWS.map((row, i) => (
        <div key={row} className={styles.row}>
          {[...row].map((char) => key(char))}
          {i === ROWS.length - 1 && (
            <button
              type="button"
              className={`${styles.key} ${styles.erase}`}
              aria-label="Xóa một ký tự"
              onClick={onDelete}
            >
              ⌫
            </button>
          )}
        </div>
      ))}
      <div className={styles.row} role="group" aria-label="Số thanh điệu">
        {TONES.map((tone) => key(tone, styles.tone))}
      </div>
    </div>
  );
}
