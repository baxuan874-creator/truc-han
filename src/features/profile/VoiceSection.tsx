import type { VoiceStatus } from '../../core/audio/voices';
import { SoundButtons } from '../audio/SoundButtons';
import { useVoice } from '../audio/useVoice';
import styles from './profile.module.css';

const SAMPLE = '你好！谢谢老师！';

const STATUS: Record<VoiceStatus, string> = {
  ready: '✓ Máy đã có giọng tiếng Trung',
  unknown: 'Trình duyệt chưa cho biết có giọng nào. Hãy bấm nghe thử.',
  missing: '⚠️ Máy chưa có giọng tiếng Trung.',
  unsupported: '⚠️ Trình duyệt này không đọc được thành tiếng.',
};

/** Thử giọng đọc của máy và cách xử lý khi không nghe được. */
export function VoiceSection() {
  const { status, name } = useVoice();

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Giọng đọc</h2>
      <p className={styles.note}>
        Giọng của điện thoại dùng khi bạn chọn “Máy đọc”, và cho câu, từ chưa có tiếng thu sẵn.
      </p>
      <p>
        {STATUS[status]}
        {name ? `: ${name}` : ''}
      </p>
      <p lang="zh-CN">{SAMPLE}</p>
      <SoundButtons text={SAMPLE} source="machine" large inVoiceSettings />
      <details>
        <summary>Không nghe thấy tiếng Trung?</summary>
        <ol className={styles.note}>
          <li>Tăng âm lượng phần đa phương tiện và tắt Bluetooth nếu đang nối thiết bị khác.</li>
          <li>
            Trong Cài đặt của điện thoại Android, tìm “chuyển văn bản thành giọng nói” (tên mục tùy
            máy), chọn công cụ của Google rồi tải dữ liệu giọng Tiếng Trung (Trung Quốc).
          </li>
          <li>Đóng hẳn trình duyệt rồi mở lại app.</li>
          <li>
            Vẫn im thì có thể trình duyệt này không hỗ trợ. Thử mở app bằng Chrome. Mỗi trình duyệt
            giữ dữ liệu học riêng, muốn chuyển thì sao lưu rồi nhập lại.
          </li>
        </ol>
      </details>
    </section>
  );
}
