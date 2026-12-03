// Sổ lỗi sai: mỗi mục là một từ hoặc một câu đã làm sai. Hàm thuần.
import type { Day } from '../srs/day';

export const NOTE = {
  /** Ôn đúng ở chừng này ngày khác nhau (không sai thêm) thì mục được coi là đã sửa. */
  clearDays: 2,
  /** Sai ở chừng này ngày thì là "hay quên": xem lại thẻ từ trước khi hỏi. */
  oftenMisses: 3,
  /** Số mục tối đa trong một lượt ôn từ lỗi. */
  roundSize: 12,
} as const;

/** word: sai về một từ. Các loại còn lại: sai khi xếp một câu, ghi đúng dạng đã sai. */
export const NOTE_TYPES = ['word', 'E05', 'E06', 'E09', 'E18'] as const;
export type NoteType = (typeof NOTE_TYPES)[number];

export type Mistake = {
  id: string; // mã từ (type word) hoặc mã câu
  type: NoteType;
};

/** Một dòng của bảng notebook. */
export type NoteEntry = Mistake & {
  misses: number; // số ngày có làm sai
  lastMiss: Day;
  clears: number; // số ngày ôn đúng kể từ lần sai gần nhất
  lastClear: Day | null;
};

/** Ghi một lần sai. Sai nhiều lần trong một ngày chỉ đếm một, nên ghi lại không bị cộng đôi. */
export const addMiss = (old: NoteEntry | undefined, mistake: Mistake, today: Day): NoteEntry => ({
  id: mistake.id,
  type: mistake.type,
  misses: old ? old.misses + (old.lastMiss === today ? 0 : 1) : 1,
  lastMiss: today,
  clears: 0,
  lastClear: null,
});

/** Ghi một lần ôn đúng; mỗi ngày chỉ tính một lần. */
export const addClear = (entry: NoteEntry, today: Day): NoteEntry =>
  entry.lastClear !== null && entry.lastClear >= today
    ? entry
    : { ...entry, clears: entry.clears + 1, lastClear: today };

/** Còn phải ôn. */
export const isOpen = (entry: NoteEntry): boolean => entry.clears < NOTE.clearDays;

/** Còn phải ôn và hôm nay chưa ôn đúng. */
export const isReady = (entry: NoteEntry, today: Day): boolean =>
  isOpen(entry) && (entry.lastClear === null || entry.lastClear < today);

export const isOften = (entry: NoteEntry): boolean => entry.misses >= NOTE.oftenMisses;

/** Mục sai nhiều đứng trước, rồi tới mục sai lâu nhất. */
export const byPriority = (a: NoteEntry, b: NoteEntry): number =>
  b.misses - a.misses || a.lastMiss.localeCompare(b.lastMiss) || a.id.localeCompare(b.id);
