import { useEffect } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import { questsOf } from '../../core/daily/quests';
import { STREAK, XP } from '../../core/daily/rules';
import { todayLine } from '../../core/mascot/mood';
import { MascotSays } from '../mascot/MascotSays';
import { GoalBar } from './GoalBar';
import { QuestList } from './QuestList';
import styles from './daily.module.css';
import { useDaily } from './useDaily';
import { WeekStrip } from './WeekStrip';

/** Trang "Hôm nay": mục tiêu, nhiệm vụ, chuỗi ngày và cách tính XP. */
export function TodayPage() {
  const { snapshot, failed } = useDaily();

  useEffect(() => {
    document.title = 'Hôm nay · Trúc Hán';
    window.scrollTo(0, 0);
  }, []);

  if (failed) return <p role="alert">⚠️ Không đọc được XP trên máy này.</p>;
  if (!snapshot) return <p role="status">Đang đếm XP…</p>;
  const { log, goal, streak, totalXp, today, week } = snapshot;

  return (
    <>
      <h1 className={pageStyles.title}>Hôm nay</h1>
      <p className={pageStyles.intro}>Tổng cộng ⭐ {totalXp} XP.</p>

      <div className={styles.greeting}>
        <MascotSays line={todayLine(snapshot)} />
      </div>
      <nav className={styles.shortcuts} aria-label="Phần thưởng">
        <Link to="/vuon" className={buttons.button}>
          🎋 Vườn trúc
        </Link>
        <Link to="/huy-hieu" className={buttons.button}>
          🏅 Huy hiệu
        </Link>
      </nav>

      <section className={styles.panel}>
        <GoalBar xp={log.xp} goal={goal} />
        <Link to="/toi" className={styles.link}>
          Đổi mục tiêu ở tab Tôi
        </Link>
      </section>

      <h2 className={styles.heading}>Nhiệm vụ ngày</h2>
      <QuestList quests={questsOf(log)} />

      <h2 className={styles.heading}>Chuỗi ngày</h2>
      <section className={styles.panel}>
        <p className={styles.gained}>🔥 {streak.days} ngày</p>
        <p>
          {streak.today
            ? '✓ Hôm nay đã tính vào chuỗi.'
            : 'Học xong một lượt hôm nay để giữ chuỗi.'}
        </p>
        <WeekStrip week={week} today={today} />
        <p>
          🛡 Lá chắn: {streak.shields}/{STREAK.maxShields}
        </p>
        <p className={styles.note}>
          Cứ {STREAK.daysPerShield} ngày trong chuỗi được 1 lá chắn. Nghỉ một ngày thì app tự dùng
          lá chắn để giữ chuỗi.
        </p>
      </section>

      <h2 className={styles.heading}>Cách tính XP</h2>
      <ul className={styles.rules}>
        <li>
          Bài mới: {XP.lesson} · học lại: {XP.lessonAgain}
        </li>
        <li>
          Qua kiểm tra unit: {XP.test} · qua lại: {XP.testAgain}
        </li>
        <li>Bài học hoặc kiểm tra đúng hết: thêm {XP.perfect}</li>
        <li>
          Ôn đủ {XP.cardsPerBonus} thẻ (tab Ôn, sổ lỗi): {XP.cardBonus}
        </li>
        <li>
          Ôn phần yếu: {XP.weak} · một lượt ở tab Luyện: {XP.practice}
        </li>
      </ul>
    </>
  );
}
