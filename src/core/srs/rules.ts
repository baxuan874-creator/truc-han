// Con số của việc ôn tập (docs/03). Muốn đổi thì chỉ sửa ở đây.
export const SRS = {
  /** Số thẻ tối đa ở tab Ôn mỗi ngày. */
  dailyLimit: 60,
  /** Mức nhớ mong muốn: càng cao thì ôn càng dày. */
  retention: 0.9,
  /** Thẻ đọc được hẹn cách ít nhất chừng này ngày thì mở thẻ nhớ – nói và thẻ viết. */
  recallAfterDays: 7,
  /** Tab Ôn xem trước lịch bao nhiêu ngày. */
  forecastDays: 7,
} as const;
