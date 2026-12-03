// Con số của các quy tắc sinh bài (docs/01, 02). Muốn bài dài, ngắn thì chỉ sửa ở đây.
export const RULES = {
  /** Số câu có chấm điểm mỗi bài (thẻ E01 không tính). */
  minGraded: 12,
  maxGraded: 16,
  /** Số từ cũ ôn nhanh đầu bài. */
  reviewWords: 3,
  /** Giới thiệu mấy từ rồi hỏi lại. */
  wordsPerStep: 2,
  /** Số lựa chọn của E02, E03. */
  options: 4,
  /** Số câu nghe một từ (E08) mỗi bài: ít nhất 1, còn chỗ thì đủ chừng này. */
  listenWords: 2,
  /** Số câu nói (E12, E13) cuối bài, không tính vào số câu chấm điểm. */
  speakItems: 2,
  /** Số chữ mới được tô (E14) sau phần giới thiệu, không tính vào số câu chấm điểm. */
  writeChars: 2,
  /** Số câu gõ pinyin (E15) mỗi bài, nằm trong số câu chấm điểm; hết chỗ thì bỏ. */
  typeWords: 1,
  /** Số câu sửa câu sai (E18) mỗi bài có ngữ pháp, nằm trong số câu chấm điểm. */
  fixItems: 2,
  /** Số cặp trong một câu E04. */
  pairs: 4,
  /** Không quá chừng này câu cùng dạng liên tiếp. */
  sameTypeRun: 2,
} as const;
