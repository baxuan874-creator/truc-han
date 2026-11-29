import { useCallback, useEffect, useRef, useState } from 'react';
import buttons from '../../app/button.module.css';
import { player } from '../../core/audio/player';
import type { Speed } from '../../core/audio/speech';
import styles from './sound.module.css';
import { useClip } from './useClip';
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
  const recorded = useClip(text);
  // Không có bản ghi lẫn giọng máy thì mới là không đọc được.
  const silent = status === 'unsupported' && !recorded;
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

  const help = inVoiceSettings ? 'Xem hướng dẫn bên dưới.' : 'Xem mục Giọng đọc ở tab Tôi.';
  // Mục Giọng đọc đã ghi sẵn tình trạng nên chỉ báo khi bấm mà không phát được.
  const problem = silent
    ? inVoiceSettings
      ? null
      : 'Trình duyệt này không đọc được thành tiếng.'
    : !inVoiceSettings && status === 'missing' && !recorded
      ? `Máy chưa có giọng tiếng Trung. ${help}`
      : failed
        ? `Chưa đọc được. ${help}`
        : null;

  // Nút nhỏ chỉ là phụ nên ẩn hẳn khi không dùng được.
  if (silent && !large) return null;

  return (
    <div className={styles.sound}>
      <div className={`${styles.row} ${large ? styles.large : styles.small}`}>
        {SPEEDS.map(({ speed, icon, label, name }) => (
          <button
            key={speed}
            type="button"
            className={`${buttons.button} ${styles.button}`}
            aria-label={name}
            disabled={silent}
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
