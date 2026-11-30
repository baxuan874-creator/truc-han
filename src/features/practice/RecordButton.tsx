import buttons from '../../app/button.module.css';
import { RECORD_PROBLEMS } from '../speak/recordText';
import speak from '../speak/speak.module.css';
import type { useRecorder } from '../speak/useRecorder';

/** Nút ghi âm kèm báo lỗi, dùng ở trang thanh điệu. */
export function RecordButton({ state, start, stop, playFailed }: ReturnType<typeof useRecorder>) {
  const { status, problem } = state;
  const recording = status === 'recording';
  const label = {
    idle: '🎙 Nhấn để đọc',
    starting: 'Đang mở micro…',
    recording: '⏹ Đọc xong, nhấn để dừng',
    saving: 'Đang lưu bản ghi…',
    ready: '🎙 Đọc lại',
  }[status];

  return (
    <>
      <button
        type="button"
        className={`${buttons.button} ${speak.mic} ${recording ? speak.live : ''}`}
        disabled={status === 'starting' || status === 'saving'}
        onClick={recording ? stop : start}
      >
        {label}
      </button>
      {problem && (
        <p className={speak.problem} role="alert">
          ⚠️ {RECORD_PROBLEMS[problem]}
        </p>
      )}
      {playFailed && (
        <p className={speak.problem} role="alert">
          ⚠️ Chưa phát được bản ghi của bạn.
        </p>
      )}
    </>
  );
}
