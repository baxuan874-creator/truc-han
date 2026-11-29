// Giới hạn làm lại câu sai, dùng chung cho bài học và lượt luyện âm.

/** Câu sai được quay lại cuối bài tối đa chừng này lần (tính cả lần đầu là 3 lượt làm). */
export const MAX_RETRIES = 2;

/** Còn được quay lại mấy lần, biết số lần đã quay lại. */
export const retriesLeft = (used: number): number => Math.max(0, MAX_RETRIES - used);
