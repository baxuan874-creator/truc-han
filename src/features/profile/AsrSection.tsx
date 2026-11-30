import type { AsrMode } from '../../core/audio/asrState';
import { ASR_PRIVACY, ASR_PROBLEMS } from '../speak/asrText';
import { useAsr } from '../speak/useAsr';
import styles from './profile.module.css';

const STATUS: Record<AsrMode, string> = {
  unsupported: '⚠️ Trình duyệt này không hỗ trợ. Phần nói dùng ghi âm.',
  broken: '⚠️ Đã tự ẩn vì dịch vụ nhận dạng không chạy. Phần nói dùng ghi âm.',
  ask: 'Chưa bật.',
  off: 'Đang tắt.',
  on: '✓ Đang bật.',
};

const ACTIONS: Record<AsrMode, { label: string; enable: boolean } | null> = {
  unsupported: null,
  broken: { label: 'Thử lại chấm bằng máy', enable: true },
  ask: { label: 'Bật chấm bằng máy', enable: true },
  off: { label: 'Bật chấm bằng máy', enable: true },
  on: { label: 'Tắt chấm bằng máy', enable: false },
};

/** Bật, tắt nhận dạng giọng nói và xem vì sao nó không chạy. */
export function AsrSection() {
  const { mode, lastProblem, enable } = useAsr();
  if (!mode) return null;
  const action = ACTIONS[mode];

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Chấm đọc bằng máy</h2>
      <p>{STATUS[mode]}</p>
      {lastProblem && mode !== 'unsupported' && (
        <p className={styles.note}>
          Lỗi gần nhất ({lastProblem}): {ASR_PROBLEMS[lastProblem]}
        </p>
      )}
      <p className={styles.note}>{ASR_PRIVACY}</p>
      {action && (
        <button type="button" className={styles.button} onClick={() => enable(action.enable)}>
          {action.label}
        </button>
      )}
    </section>
  );
}
