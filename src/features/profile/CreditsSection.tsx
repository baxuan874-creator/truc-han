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
      <p className={styles.note}>
        Giọng đọc từ và câu: máy tạo sẵn bằng{' '}
        <a
          href="https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh"
          target="_blank"
          rel="noreferrer"
        >
          Kokoro-82M-v1.1-zh
        </a>{' '}
        (giấy phép Apache 2.0; dữ liệu tiếng Trung do LongMaoData cung cấp).
      </p>
      <p className={styles.note}>
        Âm tiết pinyin lẻ: bản ghi người thật từ{' '}
        <a href="https://github.com/hugolpz/audio-cmn" target="_blank" rel="noreferrer">
          hugolpz/audio-cmn
        </a>{' '}
        (giấy phép CC BY-SA). Âm tiết: Chen Wang; nén và đặt tên file: Hugo Lopez. Chỉ chép bản
        64 kbps và đổi tên file, không sửa âm thanh; âm nào nguồn thiếu thì máy đọc bù.
      </p>
      <p className={styles.note}>
        Đổi chữ Hán sang pinyin khi chấm đọc:{' '}
        <a href="https://github.com/zh-lx/pinyin-pro" target="_blank" rel="noreferrer">
          zh-lx/pinyin-pro
        </a>{' '}
        (giấy phép MIT).
      </p>
      <p className={styles.note}>
        Tính lịch ôn tập (FSRS):{' '}
        <a
          href="https://github.com/open-spaced-repetition/ts-fsrs"
          target="_blank"
          rel="noreferrer"
        >
          open-spaced-repetition/ts-fsrs
        </a>{' '}
        (giấy phép MIT).
      </p>
      <p className={styles.note}>
        Vẽ và chấm nét chữ:{' '}
        <a href="https://github.com/chanind/hanzi-writer" target="_blank" rel="noreferrer">
          chanind/hanzi-writer
        </a>{' '}
        (giấy phép MIT, © David Chanin).
      </p>
      <p className={styles.note}>
        Dữ liệu nét chữ:{' '}
        <a href="https://github.com/chanind/hanzi-writer-data" target="_blank" rel="noreferrer">
          hanzi-writer-data
        </a>
        , lấy từ dự án Make Me a Hanzi và phông chữ của Arphic Technology (© 1999), theo{' '}
        <a href="./strokes/ARPHICPL.TXT" target="_blank" rel="noreferrer">
          Arphic Public License
        </a>
        .
      </p>
      <p className={styles.note}>Câu ví dụ và nghĩa tiếng Việt: bản nháp do Claude soạn.</p>
    </section>
  );
}
