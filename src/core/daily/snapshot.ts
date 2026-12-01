// Tình hình tại một thời điểm và phần thưởng giữa hai thời điểm. Hàm thuần.
import type { Day } from '../srs/day';
import { emptyDay, type DayLog } from './log';
import { questsOf } from './quests';
import { lastWeek, streakOf, type Streak, type WeekDay } from './streak';

export type Snapshot = {
  today: Day;
  log: DayLog; // dòng của hôm nay
  streak: Streak;
  week: WeekDay[]; // bảy ngày gần nhất
  totalXp: number;
  goal: number;
};

export function snapshotOf(logs: readonly DayLog[], today: Day, goal: number): Snapshot {
  return {
    today,
    log: logs.find((log) => log.day === today) ?? emptyDay(today),
    streak: streakOf(logs, today),
    week: lastWeek(logs, today),
    totalXp: logs.reduce((sum, log) => sum + log.xp, 0),
    goal,
  };
}

export type Reward = {
  gained: number; // XP vừa nhận
  after: Snapshot;
  goalReached: boolean; // vừa đạt mục tiêu ngày
  streakUp: boolean; // vừa ghi thêm hôm nay vào chuỗi
  newShield: boolean;
  quests: string[]; // tên nhiệm vụ vừa hoàn thành
};

/** before: lúc bắt đầu lượt. Lượt kéo qua nửa đêm thì phần của hôm nay tính từ 0. */
export function rewardOf(before: Snapshot, after: Snapshot): Reward {
  const sameDay = before.today === after.today;
  const oldXp = sameDay ? before.log.xp : 0;
  const done = new Set(
    sameDay ? questsOf(before.log).flatMap((q) => (q.done ? q.id : [])) : [],
  );
  const streakUp = after.streak.today && !(sameDay && before.streak.today);
  return {
    gained: Math.max(0, after.log.xp - oldXp),
    after,
    goalReached: oldXp < after.goal && after.log.xp >= after.goal,
    streakUp,
    newShield: after.streak.shields > before.streak.shields,
    quests: questsOf(after.log).flatMap((q) => (q.done && !done.has(q.id) ? q.title : [])),
  };
}
