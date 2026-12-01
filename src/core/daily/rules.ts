// Con số của XP, chuỗi ngày và nhiệm vụ (docs/01). Muốn đổi thì chỉ sửa ở đây.
export const XP = {
  /** Học xong một bài lần đầu. */
  lesson: 10,
  /** Học lại bài đã xong. */
  lessonAgain: 5,
  /** Qua bài kiểm tra unit lần đầu. Trượt thì không có XP. */
  test: 10,
  /** Qua lại bài kiểm tra đã đạt. */
  testAgain: 5,
  /** Cộng thêm khi bài học hoặc bài kiểm tra đúng hết ngay lần đầu. */
  perfect: 5,
  /** Xong bài ôn phần yếu. */
  weak: 5,
  /** Xong một lượt luyện ở tab Luyện. */
  practice: 5,
  /** Cứ đủ chừng này thẻ trong ngày (tab Ôn và sổ lỗi, tính lần trả lời đầu) thì cộng XP. */
  cardsPerBonus: 10,
  cardBonus: 5,
} as const;

export const STREAK = {
  /** Cứ chừng này ngày liên tục trong chuỗi thì được 1 lá chắn. */
  daysPerShield: 7,
  maxShields: 2,
} as const;

export const QUESTS = {
  /** Số nhiệm vụ mỗi ngày. */
  perDay: 3,
  /** Lượt "đúng hết" phải có ít nhất chừng này câu được tính điểm. */
  perfectMin: 5,
} as const;

/** Thẻ đến hạn nhiều hơn chừng này thì trang Học khuyên ôn trước khi học bài mới. */
export const BACKLOG = 60;
