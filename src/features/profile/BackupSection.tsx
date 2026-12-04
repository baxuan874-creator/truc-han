import type { ChangeEvent } from 'react';
import { backupStatus } from '../../core/backup/reminder';
import styles from './profile.module.css';
import { useBackup } from './useBackup';

export function BackupSection({ onRestored }: { onRestored: () => Promise<void> }) {
  const backup = useBackup(onRestored);
  const status = backup.last === undefined ? null : backupStatus(backup.last, new Date());

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Xóa lựa chọn để chọn lại cùng một file vẫn chạy.
    event.target.value = '';
    if (file) void backup.chooseFile(file);
  };

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Sao lưu</h2>
      {status && (
        <p className={status.due ? styles.warning : styles.note}>
          {status.due ? '⚠️ ' : '✓ '}
          {status.text}
        </p>
      )}
      <button
        type="button"
        className={`${styles.button} ${styles.primary}`}
        onClick={() => void backup.exportFile()}
      >
        Tạo file sao lưu
      </button>
      <label className={styles.button}>
        Chọn file để khôi phục
        {/* Không lọc đuôi file: vài máy Android làm mờ file .json. */}
        <input className={styles.radio} type="file" onChange={pick} />
      </label>

      {backup.pending && (
        <div className={styles.confirm}>
          <p>
            File tạo lúc {new Date(backup.pending.createdAt).toLocaleString('vi-VN')}. Khôi phục sẽ
            thay dữ liệu hiện tại bằng dữ liệu trong file.
          </p>
          <p>
            {backup.pending.tables.cards
              ? `File có ${backup.pending.tables.cards.length} thẻ ôn.`
              : 'File cũ không có thẻ ôn: thẻ đang có trên máy được giữ nguyên.'}
          </p>
          <p>
            {backup.pending.tables.notebook
              ? `File có ${backup.pending.tables.notebook.length} mục trong sổ lỗi sai.`
              : 'File cũ không có sổ lỗi sai: sổ đang có trên máy được giữ nguyên.'}
          </p>
          <p>
            {backup.pending.tables.lessonProgress
              ? 'File có kết quả bài học và kiểm tra trên lộ trình.'
              : 'File cũ không có kết quả kiểm tra: kết quả đang có trên máy được giữ nguyên.'}
          </p>
          <p>
            {backup.pending.tables.daily
              ? 'File có XP và chuỗi ngày.'
              : 'File cũ không có XP: XP và chuỗi ngày đang có trên máy được giữ nguyên.'}
          </p>
          <p>
            {backup.pending.tables.items
              ? `File có ${backup.pending.tables.items.length} món đồ đổi bằng lá trúc.`
              : 'File cũ không có đồ trong vườn: đồ đang có trên máy được giữ nguyên.'}
          </p>
          <button type="button" className={styles.button} onClick={backup.cancelRestore}>
            Hủy
          </button>
          <button
            type="button"
            className={`${styles.button} ${styles.primary}`}
            onClick={() => void backup.confirmRestore()}
          >
            Khôi phục
          </button>
        </div>
      )}

      <p role="status">{backup.message}</p>
    </section>
  );
}
