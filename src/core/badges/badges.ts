// Huy hiệu: tính lại từ dữ liệu đang có nên không cần bảng riêng. Hàm thuần.
import type { DayLog } from '../daily/log';
import { streakOf } from '../daily/streak';
import type { PathUnit } from '../path/path';
import { testId, type Progress } from '../path/progress';
import type { StudyCard } from '../srs/card';
import type { Day } from '../srs/day';

export type BadgeStats = {
  lessons: number; // bài đã học xong
  tests: number; // unit đã đạt kiểm tra
  streak: number; // chuỗi ngày dài nhất
  xp: number;
  words: number; // từ đã có thẻ ôn
  cards: number; // lượt ôn thẻ
  perfect: number; // lượt đúng hết
  listened: number;
  spoken: number;
};

export type Badge = {
  id: string; // đã lưu trên máy người học: không đổi mã cũ
  icon: string;
  title: string;
  task: string;
  metric: keyof BadgeStats;
  target: number;
};

const badge = (
  metric: keyof BadgeStats,
  target: number,
  icon: string,
  title: string,
  task: string,
): Badge => ({ id: `${metric}-${target}`, metric, target, icon, title, task });

export const BADGES: readonly Badge[] = [
  badge('lessons', 1, '🌱', 'Bước đầu tiên', 'Học xong 1 bài'),
  badge('lessons', 10, '📖', 'Chăm học', 'Học xong 10 bài'),
  badge('lessons', 50, '📚', 'Mọt sách', 'Học xong 50 bài'),
  badge('tests', 1, '🏮', 'Qua cửa ải', 'Đạt kiểm tra 1 unit'),
  badge('tests', 5, '🏯', 'Vượt năm ải', 'Đạt kiểm tra 5 unit'),
  badge('streak', 3, '🔥', 'Nhóm lửa', 'Chuỗi 3 ngày'),
  badge('streak', 7, '🗓️', 'Trọn một tuần', 'Chuỗi 7 ngày'),
  badge('streak', 30, '🌕', 'Trọn một tháng', 'Chuỗi 30 ngày'),
  badge('xp', 100, '⭐', 'Trăm điểm', 'Có tổng 100 XP'),
  badge('xp', 500, '🌟', 'Năm trăm điểm', 'Có tổng 500 XP'),
  badge('xp', 2000, '💫', 'Hai nghìn điểm', 'Có tổng 2000 XP'),
  badge('words', 10, '🧩', 'Mười từ đầu', 'Học 10 từ'),
  badge('words', 100, '🧠', 'Trăm từ', 'Học 100 từ'),
  badge('words', 300, '🎓', 'Vốn từ HSK1', 'Học 300 từ'),
  badge('cards', 100, '🔁', 'Ôn bền', 'Ôn 100 lượt thẻ'),
  badge('cards', 1000, '♾️', 'Nhớ dai', 'Ôn 1000 lượt thẻ'),
  badge('perfect', 5, '🎯', 'Không trượt phát nào', 'Có 5 lượt đúng hết'),
  badge('listened', 100, '👂', 'Tai thính', 'Nghe đúng 100 câu'),
  badge('spoken', 50, '🎙️', 'Dạn miệng', 'Đọc đạt 50 câu nói'),
];

type Source = {
  logs: readonly DayLog[];
  progress: readonly Progress[];
  path: readonly PathUnit[];
  cards: readonly Pick<StudyCard, 'wordId' | 'kind'>[];
  today: Day;
};

export function badgeStats({ logs, progress, path, cards, today }: Source): BadgeStats {
  const sum = (key: 'xp' | 'cards' | 'perfect' | 'listened' | 'spoken') =>
    logs.reduce((total, log) => total + log[key], 0);
  // Chỉ đếm dòng kiểm tra (không đếm bài học), kể cả unit đã đổi nội dung.
  const testPrefix = testId('');
  return {
    lessons: path
      .flatMap((u) => u.nodes)
      .filter((node) => node.kind === 'lesson' && node.status === 'done').length,
    tests: progress.filter((row) => row.id.startsWith(testPrefix) && row.passedDay).length,
    streak: streakOf(logs, today).best,
    xp: sum('xp'),
    words: new Set(cards.filter((c) => c.kind === 'read').map((c) => c.wordId)).size,
    cards: sum('cards'),
    perfect: sum('perfect'),
    listened: sum('listened'),
    spoken: sum('spoken'),
  };
}

export type BadgeState = Badge & { value: number; earned: boolean };

export const badgesOf = (stats: BadgeStats): BadgeState[] =>
  BADGES.map((item) => {
    const value = Math.min(stats[item.metric], item.target);
    return { ...item, value, earned: value >= item.target };
  });

/** Đọc danh sách mã huy hiệu đã báo; dữ liệu hỏng thì coi như chưa báo gì. */
export function parseSeen(text: string | undefined): string[] {
  try {
    const raw: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(raw) ? raw.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}
