import styles from './profile.module.css';

/** Ghi công nguồn dữ liệu; thêm dòng khi dùng thêm nguồn mới. */
export function CreditsSection() {
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Nguồn dữ liệu</h2>
      <p className={styles.note}>
        Danh sách từ và cấp HSK1:{' '}
        <a href="https://github.com/harukicoder/hsk30" target="_blank" rel="noreferrer">
          harukicoder/hsk30
        </a>{' '}
        (giấy phép MIT, © 2026 Alvaro Serrano).
      </p>
      <p className={styles.note}>Câu ví dụ và nghĩa tiếng Việt: bản nháp do Claude soạn.</p>
    </section>
  );
}
