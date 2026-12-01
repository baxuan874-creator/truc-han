// Các con số của phần viết chữ (docs/04 mục G).

/** Sai cùng một nét tới mức này thì nét đó được tô gợi ý. */
export const HINT_AFTER = 3;
/** Một chữ được tính là đạt khi tổng số lần sai không quá chừng này (và không cần gợi ý). */
export const PASS_MISTAKES = 3;
/** Tốc độ vẽ nét mẫu (1 là mặc định của hanzi-writer). */
export const STROKE_SPEED = 0.8;
/** Nghỉ giữa hai nét khi xem mẫu (mili giây). */
export const STROKE_GAP_MS = 500;
/** Độ dày nét ngón tay, tính theo ô chữ cỡ 1024. */
export const DRAWING_WIDTH = 40;
/** Lề trong ô chữ, theo tỉ lệ cạnh ô. */
export const PADDING_RATIO = 0.06;
