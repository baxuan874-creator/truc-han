/** E01: thẻ giới thiệu từ mới (không chấm điểm). */
export type CardExercise = { id: string; type: 'E01'; wordId: string };

/** E02: chữ → chọn nghĩa. E03: nghĩa → chọn chữ. */
export type ChoiceExercise = {
  id: string;
  type: 'E02' | 'E03';
  wordId: string; // đáp án đúng
  options: string[]; // mã từ, gồm cả đáp án đúng
};

/** E04: ghép bộ ba chữ – pinyin – nghĩa. Ba danh sách cùng các mã từ, khác thứ tự. */
export type MatchExercise = {
  id: string;
  type: 'E04';
  wordIds: string[]; // thứ tự cột chữ
  pinyinOrder: string[];
  meaningOrder: string[];
};

export type Exercise = CardExercise | ChoiceExercise | MatchExercise;
