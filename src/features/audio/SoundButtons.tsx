import { useCallback, useEffect, useRef, useState } from 'react';
import buttons from '../../app/button.module.css';
import { speaker, type Speed } from '../../core/audio/speech';
import styles from './sound.module.css';
import { useVoice } from './useVoice';

type Props = {
  text: string; // chữ Hán cần đọc
  large?: boolean; // nút to có chữ, dùng khi tiếng đọc là đề bài
  autoPlay?: boolean; // tự đọc một lần khi vừa hiện
  inVoiceSettings?: boolean; // đặt ngay trong mục Giọng đọc, nơi đã ghi sẵn tình trạng
};

const SPEEDS: readonly { speed: Speed; icon: string; label: string; name: string }[] = [
  { speed: 'normal', icon: '🔊', label: 'Nghe', name: 'Nghe' },
  { speed: 'slow', icon: '🐢', label: 'Chậm', name: 'Nghe chậm' },
];

/** Hai nút nghe thường và nghe chậm. */
export function SoundButtons(props: Props) {
  const { text, large = false, autoPlay = false, inVoiceSettings = false } = props;
  const { status } = useVoice();
  const [failed, setFailed] = useState(false);
  const auto = useRef(autoPlay);

  const play = useCallback(
    (speed: Speed) => {
      setFailed(false);
      speaker.speak(text, speed, () => setFailed(true));
    },
    [text],
  );

  useEffect(() => {
    if (auto.current) play('normal');
  }, [play]);

  const help = inVoiceSettings ? 'Xem hướng dẫn bên dưới.' : 'Xem mục Giọng đọc ở tab Tôi.';
  const missing = !inVoiceSettings && status === 'missing';
  const problem =
    !inVoiceSettings && status === 'unsupported'
      ? 'Trình duyệt này không đọc được thành tiếng.'
      : missing
        ? `Máy chưa có giọng tiếng Trung. ${help}`
        : failed && status !== 'unsupported'
          ? `Chưa đọc được. ${help}`
          : null;

  // Nút nhỏ chỉ là phụ nên ẩn hẳn khi không dùng được.
  if (status === 'unsupported' && !large) return null;

  return (
    <div className={styles.sound}>
      <div className={`${styles.row} ${large ? styles.large : styles.small}`}>
        {SPEEDS.map(({ speed, icon, label, name }) => (
          <button
            key={speed}
            type="button"
            className={`${buttons.button} ${styles.button}`}
            aria-label={name}
            disabled={status === 'unsupported'}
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
