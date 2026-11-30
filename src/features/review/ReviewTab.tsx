import { useEffect } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import type { Tab } from '../../app/tabs';
import { dayLabel } from '../../core/srs/day';
import { forecast } from '../../core/srs/queue';
import { SRS } from '../../core/srs/rules';
import { CardSchedule } from './CardSchedule';
import styles from './review.module.css';
import { useOverview } from './useOverview';

/** Tab Ôn: số thẻ đến hạn và lịch sắp tới. Sổ lỗi sai thêm ở T17. */
export function ReviewTab({ tab }: { tab: Tab }) {
  const { overview, failed } = useOverview();
  useEffect(() => {
    document.title = `${tab.title} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [tab]);

  const renderCards = () => {
    if (failed) return <p role="alert">⚠️ Không đọc được thẻ ôn trên máy này.</p>;
    if (!overview) return <p>Đang đếm thẻ…</p>;
    const { cards, today, reviewed, plan } = overview;
    if (cards.length === 0) {
      return (
        <div className={styles.panel}>
          <p>Chưa có thẻ nào. Học xong một bài ở tab Học thì từ mới sẽ vào đây.</p>
          <p className={styles.note}>Bài bạn đã học trước đây: làm lại một lần để thêm thẻ.</p>
        </div>
      );
    }
    const ahead = forecast(cards, today);
    return (
      <>
        <div className={styles.panel}>
          <p className={styles.count}>
            <strong>{plan.queue.length}</strong> thẻ cần ôn hôm nay
          </p>
          {plan.queue.length > 0 ? (
            <Link to="/on/lam" className={`${buttons.button} ${buttons.primary}`}>
              Ôn ngay
            </Link>
          ) : (
            <p>
              {plan.held > 0
                ? '✓ Đã đủ giới hạn hôm nay.'
                : plan.muted > 0
                  ? 'Chỉ còn thẻ nghe đang tạm tắt.'
                  : '✓ Hôm nay không còn thẻ đến hạn.'}
            </p>
          )}
          {reviewed > 0 && <p className={styles.note}>Hôm nay đã ôn {reviewed} thẻ.</p>}
          {plan.held > 0 && (
            <p className={styles.note}>
              Còn {plan.held} thẻ để ngày sau (mỗi ngày tối đa {SRS.dailyLimit} thẻ).
            </p>
          )}
          {plan.muted > 0 && (
            <p className={styles.note}>🔇 {plan.muted} thẻ nghe đang tạm tắt.</p>
          )}
        </div>
        <h2 className={styles.heading}>{SRS.forecastDays} ngày tới</h2>
        {ahead.length === 0 ? (
          <p className={styles.note}>Chưa có thẻ nào hẹn trong {SRS.forecastDays} ngày tới.</p>
        ) : (
          <ul className={styles.days}>
            {ahead.map(({ day, count }) => (
              <li key={day}>
                <span>{dayLabel(day, today)}</span>
                <strong>{count} thẻ</strong>
              </li>
            ))}
          </ul>
        )}
        <CardSchedule cards={cards} today={today} />
      </>
    );
  };

  return (
    <>
      <h1 className={pageStyles.title}>{tab.title}</h1>
      <p className={pageStyles.intro}>{tab.intro}</p>
      {renderCards()}
      <ul className={pageStyles.list}>
        <li className={pageStyles.card}>
          <span>Sổ lỗi sai</span>
          <span className={pageStyles.badge}>Sắp có</span>
        </li>
      </ul>
    </>
  );
}
