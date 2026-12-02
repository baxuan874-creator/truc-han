// Ba nhiệm vụ mỗi ngày, chọn ngẫu nhiên nhưng cố định theo ngày.
import { shuffle } from '../generator/random';
import type { Day } from '../srs/day';
import type { DayLog } from './log';
import { QUESTS } from './rules';

type Metric = Extract<
  keyof DayLog,
  | 'lessons'
  | 'correct'
  | 'bestRun'
  | 'perfect'
  | 'practice'
  | 'listened'
  | 'spoken'
  | 'written'
  | 'stories'
  | 'cards'
>;

export type Quest = {
  id: string;
  title: string;
  metric: Metric;
  target: number;
  /** Cùng nhóm thì không xuất hiện trong cùng một ngày. */
  group: string;
};

export const QUEST_LIST: readonly Quest[] = [
  { id: 'lesson1', title: 'Học xong 1 bài', metric: 'lessons', target: 1, group: 'lesson' },
  { id: 'lesson2', title: 'Học xong 2 bài', metric: 'lessons', target: 2, group: 'lesson' },
  { id: 'correct30', title: 'Trả lời đúng 30 câu', metric: 'correct', target: 30, group: 'correct' },
  {
    id: 'run10',
    title: 'Đúng 10 câu liên tiếp trong một lượt',
    metric: 'bestRun',
    target: 10,
    group: 'run',
  },
  { id: 'perfect1', title: 'Có 1 lượt đúng hết', metric: 'perfect', target: 1, group: 'perfect' },
  { id: 'practice1', title: 'Làm 1 lượt ở tab Luyện', metric: 'practice', target: 1, group: 'practice' },
  { id: 'listen5', title: 'Nghe đúng 5 câu', metric: 'listened', target: 5, group: 'listen' },
  { id: 'speak3', title: 'Đọc đạt 3 câu nói', metric: 'spoken', target: 3, group: 'speak' },
  { id: 'write5', title: 'Viết đạt 5 chữ', metric: 'written', target: 5, group: 'write' },
  { id: 'story1', title: 'Đọc xong 1 truyện', metric: 'stories', target: 1, group: 'story' },
  { id: 'cards10', title: 'Ôn 10 thẻ', metric: 'cards', target: 10, group: 'cards' },
];

/**
 * dueCards: số thẻ đến hạn lúc chọn; thiếu thì không giao nhiệm vụ ôn thẻ.
 * readableStories: số truyện đã mở đọc; chưa có thì không giao nhiệm vụ đọc truyện.
 */
export function pickQuests(day: Day, dueCards: number, readableStories = 0): string[] {
  const open = QUEST_LIST.filter(
    (q) =>
      (q.metric !== 'cards' || dueCards >= q.target) &&
      (q.metric !== 'stories' || readableStories >= q.target),
  );
  const picked: Quest[] = [];
  for (const id of shuffle(open.map((q) => q.id), `nhiem-vu/${day}`)) {
    const quest = open.find((q) => q.id === id);
    if (!quest || picked.some((p) => p.group === quest.group)) continue;
    picked.push(quest);
    if (picked.length === QUESTS.perDay) break;
  }
  return picked.map((q) => q.id);
}

export type QuestState = Quest & { value: number; done: boolean };

/** Tiến độ các nhiệm vụ đã giao trong ngày; mã lạ (bản app khác) thì bỏ qua. */
export function questsOf(log: DayLog): QuestState[] {
  return log.quests.flatMap((id) => {
    const quest = QUEST_LIST.find((q) => q.id === id);
    if (!quest) return [];
    const value = Math.min(log[quest.metric], quest.target);
    return [{ ...quest, value, done: value >= quest.target }];
  });
}
