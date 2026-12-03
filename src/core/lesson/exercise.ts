/** E01: thẻ giới thiệu từ mới (không chấm điểm). */
export type CardExercise = { id: string; type: 'E01'; wordId: string };

/** E02: chữ → chọn nghĩa. E03: nghĩa → chọn chữ. */
export type ChoiceExercise = {
  id: string;
  type: 'E02' | 'E03';
  wordId: string; // đáp án đúng
  options: string[]; // mã từ, gồm cả đáp án đúng
};

/** E08: nghe một từ → chọn chữ hoặc chọn nghĩa. */
export type ListenExercise = {
  id: string;
  type: 'E08';
  ask: 'hanzi' | 'meaning';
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

/**
 * E05: xếp mảnh thành câu tiếng Trung. E06: xếp mảnh thành câu dịch tiếng Việt.
 * E09: nghe câu rồi xếp lại bằng mảnh tiếng Trung (chính tả).
 * E18: đọc câu viết sai rồi xếp lại cho đúng (sentenceId là câu đúng).
 */
export type TileExercise = {
  id: string;
  type: 'E05' | 'E06' | 'E09' | 'E18';
  fix?: { wrong: string; why: string }; // chỉ E18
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

/**
 * E12: đọc theo mẫu, ghi âm, nghe lại rồi tự đánh giá. E13: đọc câu cho máy nhận dạng;
 * máy không dùng được thì làm như E12. Cả hai không tính vào độ chính xác.
 */
export type SpeakExercise = {
  id: string;
  type: 'E12' | 'E13';
  kind: 'word' | 'sentence';
  targetId: string; // mã từ hoặc mã câu cần đọc
  wordIds: string[]; // từ cần ôn nếu đọc chưa đạt
};

/** E14: tô theo một chữ của từ mới. Là câu luyện, không tính vào độ chính xác. */
export type WriteExercise = { id: string; type: 'E14'; char: string; wordId: string };

/** E15: nhìn chữ rồi gõ pinyin kèm số thanh. */
export type TypeExercise = { id: string; type: 'E15'; wordId: string };

/** Thẻ ngữ pháp trong bài (không chấm điểm). */
export type GrammarExercise = { id: string; type: 'NP'; grammarId: string };

export type Exercise =
  | CardExercise
  | GrammarExercise
  | ChoiceExercise
  | ListenExercise
  | MatchExercise
  | TileExercise
  | ClozeExercise
  | SpeakExercise
  | WriteExercise
  | TypeExercise;

/** Câu phải nghe mới làm được. */
export const isListening = (exercise: Exercise): boolean =>
  exercise.type === 'E08' || exercise.type === 'E09';

/** Câu phải nói mới làm được. */
export const isSpeaking = (exercise: Exercise): exercise is SpeakExercise =>
  exercise.type === 'E12' || exercise.type === 'E13';

/** Câu luyện (đọc theo, tô chữ): chỉ ghi đạt hay chưa, không tính điểm, không làm lại. */
export const isPractice = (exercise: Exercise): exercise is SpeakExercise | WriteExercise =>
  isSpeaking(exercise) || exercise.type === 'E14';

/** Thẻ chỉ để đọc: từ mới, ngữ pháp. */
export const isCard = (exercise: Exercise): exercise is CardExercise | GrammarExercise =>
  exercise.type === 'E01' || exercise.type === 'NP';

/** Câu máy chấm đúng sai và tính vào điểm; thẻ từ mới và câu luyện thì không. */
export const isGraded = (exercise: Exercise): boolean =>
  !isCard(exercise) && !isPractice(exercise);
