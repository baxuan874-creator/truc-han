import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import { NOTE } from '../../core/notebook/entry';
import reviewStyles from '../review/review.module.css';
import { NoteRow } from './NoteRow';
import styles from './notebook.module.css';
import { useNotes, type Notes } from './useNotes';

function Status({ open, ready, round }: Notes) {
  if (open.length === 0) {
    return <p>Chưa có lỗi nào cần ôn. Câu làm sai trong bài học và thẻ quên sẽ vào đây.</p>;
  }
  return (
    <>
      <p className={reviewStyles.count}>
        <strong>{open.length}</strong> mục cần ôn lại
      </p>
      {round.length > 0 ? (
        <Link to="/on/loi" className={`${buttons.button} ${buttons.primary}`}>
          Ôn từ lỗi ({round.length} câu)
        </Link>
      ) : (
        <p>
          {ready === 0
            ? '✓ Hôm nay đã ôn đúng hết. Mai ôn tiếp.'
            : 'Chỉ còn câu nghe đang tạm tắt.'}
        </p>
      )}
      <p className={reviewStyles.note}>
        Ôn đúng ở {NOTE.clearDays} ngày khác nhau thì mục ra khỏi sổ.
      </p>
    </>
  );
}

/** Sổ lỗi sai trong tab Ôn. */
export function NotebookPanel() {
  const { notes, failed } = useNotes();
  return (
    <>
      <h2 className={reviewStyles.heading}>Sổ lỗi sai</h2>
      {failed ? (
        <p role="alert">⚠️ Không đọc được sổ lỗi trên máy này.</p>
      ) : !notes ? (
        <p>Đang mở sổ…</p>
      ) : (
        <>
          <div className={reviewStyles.panel}>
            <Status {...notes} />
            {notes.fixed > 0 && (
              <p className={reviewStyles.note}>✓ Đã sửa xong {notes.fixed} mục.</p>
            )}
          </div>
          {notes.open.length > 0 && (
            <details className={reviewStyles.schedule}>
              <summary>Xem danh sách lỗi ({notes.open.length})</summary>
              <ul className={styles.list}>
                {notes.open.map((entry) => (
                  <NoteRow key={entry.id} entry={entry} settings={notes.settings} />
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </>
  );
}
