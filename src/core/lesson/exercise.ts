/** E01: thẻ giới thiệu từ mới (không chấm điểm). */
export type CardExercise = { id: string; type: 'E01'; wordId: string };

/** Câu thử "chữ → chọn nghĩa" để chạy thanh phản hồi; T06 thay bằng E02–E04. */
export type ChoiceExercise = {
  id: string;
  type: 'choice';
  wordId: string; // đáp án đúng
  options: string[]; // mã từ, gồm cả đáp án đúng
};

export type Exercise = CardExercise | ChoiceExercise;
