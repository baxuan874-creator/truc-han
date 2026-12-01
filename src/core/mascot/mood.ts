// Trúc nói gì, vẻ mặt nào. Hàm thuần.
import type { Snapshot } from '../daily/snapshot';

/** chao: vẫy tay; vui: mừng; buon: buồn; co-vu: cổ vũ (docs/02). */
export type Mood = 'chao' | 'vui' | 'buon' | 'co-vu';

export const MOOD_RULES = {
  /** Đúng từ chừng này phần trăm thì Trúc mừng. */
  happy: 80,
  /** Từ chừng này phần trăm thì cổ vũ; thấp hơn thì Trúc buồn theo. */
  cheer: 50,
} as const;

export type Line = { mood: Mood; text: string };

/** Lời cuối một lượt: correct trên total câu đúng ngay lần đầu. */
export function resultLine(correct: number, total: number): Line {
  if (total === 0) return { mood: 'co-vu', text: 'Xong một lượt rồi. Trúc đi cùng bạn!' };
  if (correct >= total) return { mood: 'vui', text: 'Đúng hết! Trúc phục bạn quá.' };
  if (correct * 100 >= total * MOOD_RULES.happy) {
    return { mood: 'vui', text: 'Tốt lắm! Trúc vui cùng bạn.' };
  }
  if (correct * 100 >= total * MOOD_RULES.cheer) {
    return { mood: 'co-vu', text: 'Khá rồi! Ôn thêm chút nữa là chắc.' };
  }
  return { mood: 'buon', text: 'Lượt này khó nhỉ. Làm lại một lần, Trúc đợi bạn.' };
}

export function testLine(passed: boolean, correct: number, total: number): Line {
  if (passed) return { mood: 'vui', text: 'Qua ải rồi! Đi tiếp thôi.' };
  if (total > 0 && correct * 100 < total * MOOD_RULES.cheer) {
    return { mood: 'buon', text: 'Chưa qua, không sao. Ôn lại rồi thử tiếp nhé.' };
  }
  return { mood: 'co-vu', text: 'Sắp được rồi! Ôn phần yếu rồi thử lại.' };
}

/** Lời chào ở trang "Hôm nay". */
export function todayLine({ log, goal, streak }: Snapshot): Line {
  if (log.xp >= goal) return { mood: 'vui', text: 'Hôm nay đạt mục tiêu rồi. Giỏi quá!' };
  if (streak.today) {
    return { mood: 'co-vu', text: `Còn ${goal - log.xp} XP nữa là đạt mục tiêu.` };
  }
  if (streak.days > 0) {
    return { mood: 'chao', text: `Học một lượt để giữ chuỗi ${streak.days} ngày nhé!` };
  }
  return { mood: 'chao', text: 'Chào bạn! Mình học một bài nhé.' };
}
