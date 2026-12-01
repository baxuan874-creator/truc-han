// Con số của bài kiểm tra unit và bài ôn phần yếu.
export const TEST_RULES = {
  /** Số câu của bài kiểm tra (docs/03). Điểm đạt ở core/path/progress.ts. */
  questions: 20,
  /** Số câu mỗi dạng; còn thiếu thì bù bằng câu hỏi từ E02, E03. */
  listenWords: 4, // E08
  sentences: { E05: 3, E09: 3, E07: 3, E06: 3 },
  /** Bài ôn phần yếu: số từ, và tổng số câu có chấm tối đa. */
  weakWords: 8,
  weakGraded: 16,
} as const;
