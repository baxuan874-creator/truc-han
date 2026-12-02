import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import buttons from '../../app/button.module.css';
import type { Speed } from '../../core/audio/clips';
import { clipLibrary, player } from '../../core/audio/player';
import styles from './sound.module.css';
import { useClip } from './useClip';

type Props = {
  text: string; // chữ Hán cần đọc, hoặc âm tiết dạng "hao3"
  large?: boolean; // nút to có chữ, dùng khi tiếng đọc là đề bài
  autoPlay?: boolean; // tự đọc một lần khi vừa hiện
};

const SPEEDS: readonly { speed: Speed; icon: string; label: string; name: string }[] = [
  { speed: 'normal', icon: '🔊', label: 'Nghe', name: 'Nghe' },
  { speed: 'slow', icon: '🐢', label: 'Chậm', name: 'Nghe chậm' },
];

/** Hai nút nghe thường và nghe chậm. Tiếng lấy từ kho âm thanh (giọng Kokoro). */
export function SoundButtons({ text, large = false, autoPlay = false }: Props) {
  const found = useClip(text);
  const status = useSyncExternalStore(clipLibrary.subscribe, clipLibrary.status);
  // Kho đã mở mà không có tiếng: chưa tạo (chạy Actions kho âm thanh) hoặc câu mới thêm.
  const missing = status === 'ready' && !found;
  const [failed, setFailed] = useState(false);
  const auto = useRef(autoPlay);

  const play = useCallback(
    (speed: Speed) => {
      setFailed(false);
      player.speak(text, speed, () => setFailed(true));
    },
    [text],
  );

  useEffect(() => {
    if (auto.current) play('normal');
  }, [play]);

  const problem = missing
    ? 'Chưa có tiếng cho nội dung này.'
    : failed
      ? 'Chưa phát được. Kiểm tra mạng rồi thử lại.'
      : null;

  // Nút nhỏ chỉ là phụ nên ẩn hẳn khi không có tiếng.
  if (missing && !large) return null;

  return (
    <div className={styles.sound}>
      <div className={`${styles.row} ${large ? styles.large : styles.small}`}>
        {SPEEDS.map(({ speed, icon, label, name }) => (
          <button
            key={speed}
            type="button"
            className={`${buttons.button} ${styles.button}`}
            aria-label={name}
            disabled={missing}
            onClick={() => play(speed)}
          >
            <span aria-hidden="true">{icon}</span>
            {large && <span>{label}</span>}
          </button>
        ))}
      </div>
      {large && problem && (
        <p className={styles.problem} role="alert">
          ⚠️ {problem}
        </p>
      )}
    </div>
  );
}
