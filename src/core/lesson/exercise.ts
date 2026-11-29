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

/** E05: xếp mảnh thành câu tiếng Trung. E06: xếp mảnh thành câu dịch tiếng Việt. */
export type TileExercise = {
  id: string;
  type: 'E05' | 'E06';
  sentenceId: string;
  tiles: string[]; // mảnh đã xáo, gồm cả mảnh gây nhiễu
  answer: string[]; // các mảnh đúng, đúng thứ tự
  wordIds: string[]; // từ cần ôn nếu làm sai
};

/** E07: điền một từ vào chỗ trống trong câu. */
export type ClozeExercise = {
  id: string;
  type: 'E07';
  sentenceId: string;
  blank: number; // vị trí trong tokens của câu
  wordId: string; // đáp án đúng
  options: string[]; // mã từ, gồm cả đáp án đúng
};

export type Exercise =
  | CardExercise
  | ChoiceExercise
  | MatchExercise
  | TileExercise
  | ClozeExercise;
