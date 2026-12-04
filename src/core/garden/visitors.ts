// Thú ghé thăm theo chuỗi ngày (T24-e4). Đang giữ chuỗi đủ dài thì thú ghé vườn;
// đã từng đạt (chuỗi dài nhất) thì ở mãi trong sổ sưu tầm. Tính lại từ bảng daily. Hàm thuần.
import type { Day } from '../srs/day';

export const VISITORS = [
  { id: 'sparrow', name: 'Chim sẻ', days: 2, say: 'Chíp chíp! Mai gặp lại nhé.', note: 'Dậy sớm, thích đậu gần người chăm học.' },
  { id: 'butterfly', name: 'Bướm vàng', days: 3, say: 'Bướm lượn một vòng quanh bạn.', note: 'Chỉ bay tới khi vườn có người ghé đều.' },
  { id: 'rabbit', name: 'Thỏ trắng', days: 5, say: 'Thỏ vểnh tai nghe bạn đọc.', note: 'Tai thính, mê nghe đọc tiếng Trung.' },
  { id: 'frog', name: 'Ếch xanh', days: 7, say: 'Ộp ộp! Một tuần liền rồi đó.', note: 'Vị khách của tuần học đầu tiên.' },
  { id: 'squirrel', name: 'Sóc nâu', days: 10, say: 'Sóc khoe hạt dẻ để dành.', note: 'Tích hạt mỗi ngày, giống bạn tích chữ.' },
  { id: 'cat', name: 'Mèo mướp', days: 14, say: 'Meo… cho ngồi học ké với.', note: 'Khó tính, hai tuần mới chịu làm quen.' },
  { id: 'turtle', name: 'Rùa nhỏ', days: 21, say: 'Chậm mà chắc, bạn nhé.', note: 'Bạn của người học bền bỉ.' },
  { id: 'crane', name: 'Hạc trắng', days: 30, say: 'Hạc xòe cánh chúc mừng bạn.', note: 'Trong văn hóa Trung Hoa, hạc tượng trưng cho sống lâu.' },
  { id: 'panda', name: 'Gấu trúc lớn', days: 50, say: 'Cho xin một đốt trúc nào!', note: 'Vị khách quý nhất của vườn trúc.' },
] as const;

export type Visitor = (typeof VISITORS)[number];
export type VisitorId = Visitor['id'];

export const VISIT = {
  /** Cùng lúc trong vườn tối đa chừng này con. */
  max: 3,
} as const;

export const metVisitors = (best: number): Visitor[] => VISITORS.filter((v) => best >= v.days);

export const nextVisitor = (days: number): Visitor | undefined => VISITORS.find((v) => days < v.days);

/**
 * Thú có mặt hôm nay. Con mới nhất luôn tới; các chỗ còn lại thay phiên theo ngày.
 */
export function visitorsOn(days: number, today: Day): Visitor[] {
  const open = metVisitors(days);
  if (open.length <= VISIT.max) return open;
  const newest = open[open.length - 1] as Visitor;
  const others = open.slice(0, -1);
  const turn = Math.floor(Date.parse(`${today}T00:00:00Z`) / 86_400_000);
  const picked = Array.from(
    { length: VISIT.max - 1 },
    (_, i) => others[(turn + i) % others.length] as Visitor,
  );
  return [...picked, newest];
}
