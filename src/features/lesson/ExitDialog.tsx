import { useEffect, useRef } from 'react';
import buttons from '../../app/button.module.css';
import styles from './lesson.module.css';

type Props = {
  saved: boolean;
  message?: string; // thay câu nói về tiến độ, cho lượt luyện không lưu
  onStay: () => void;
  onLeave: () => void;
};

export function ExitDialog({ saved, message, onStay, onLeave }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby="exit-title" onClose={onStay}>
      <h2 id="exit-title" className={styles.prompt}>
        Thoát bài?
      </h2>
      <p>
        {message ??
          (saved
            ? 'Tiến độ đã được lưu, lần sau bạn học tiếp từ đây.'
            : 'Máy chưa lưu được tiến độ, thoát ra là phải học lại từ đầu.')}
      </p>
      <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onStay}>
        Học tiếp
      </button>
      <button type="button" className={buttons.button} onClick={onLeave}>
        Thoát
      </button>
    </dialog>
  );
}
