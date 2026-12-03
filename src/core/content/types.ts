// Mô hình dữ liệu nội dung bài học (docs/05). File JSON trong content/ theo đúng kiểu này.

export type Level = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 7 = nhóm 7–9
export type Status = 'draft' | 'checked';

export type Word = {
  id: string; // "w:老师|lao3shi1" (thanh nhẹ ghi số 5)
  hanzi: string;
  pinyin: string;
  hanViet?: string;
  pos: string[];
  vi: string[];
  measure?: string[];
  level: Level;
  audio?: string;
  mustWrite?: boolean;
  status: Status;
};

export type Sentence = {
  id: string; // "s:hsk1-u01-001"
  zh: string;
  tokens: string[]; // các từ trong câu, không gồm dấu câu
  pinyin: string;
  vi: string;
  audio?: string;
  source: string;
  status: Status;
};

export type GrammarPoint = {
  id: string; // "g:hsk1-..."
  level: Level;
  title: string;
  pattern: string;
  explainVi: string;
  examples: string[]; // mã câu
  mistakes: string[];
  fixes: GrammarFix[]; // câu luyện sửa câu sai (E18)
};

/** Một câu viết sai để người học xếp lại cho đúng. */
export type GrammarFix = {
  wrong: string[]; // các từ của câu sai, đúng thứ tự sai
  right: string; // mã câu đúng
  why: string; // giải thích ngắn, hiện sau khi chấm
};

export type DialogueLine = { speaker: string; sentence: string };

export type Lesson = {
  id: string; // "hsk1-u01-l1"
  title: string;
  newWords: string[];
  grammar: string[];
  sentences: string[];
  dialogue?: DialogueLine[];
};

export type Unit = {
  id: string; // "hsk1-u01"
  level: Level;
  title: string;
  mission: string;
  lessons: Lesson[];
  storyId?: string;
  cultureNote?: string;
};

/** Tên riêng được phép xuất hiện trong câu dù không nằm trong danh sách từ. */
export type ProperName = { zh: string; pinyin: string; vi: string };

/** Một file content/units/*.json: unit kèm các câu và tên riêng của nó. */
export type UnitFile = Unit & { names?: ProperName[]; sentences: Sentence[] };

/** Một lời thoại sai trong chỗ chọn lời thoại. */
export type WrongLine = Pick<Sentence, 'zh' | 'tokens' | 'pinyin' | 'vi'>;

/** Chỗ người học chọn lời thoại (E16). Đáp án đúng chính là câu mang chỗ chọn này. */
export type StoryChoice = {
  ask: string; // tình huống bằng tiếng Việt: người này muốn nói gì
  wrong: WrongLine[]; // 1–3 lời thoại không hợp
  why: string; // giải thích ngắn, hiện sau khi chọn
};

/** Một câu trong truyện. speaker là tên người nói (chữ tiếng Việt), có thể bỏ trống. */
export type StoryLine = Sentence & { speaker?: string; choice?: StoryChoice };

/** Câu hỏi hiểu bài (E17). answer là vị trí của đáp án đúng trong options. */
export type StoryQuestion = {
  id: string; // "q1"
  ask: string;
  options: string[];
  answer: number;
  why: string; // giải thích ngắn, chỉ ra câu trong truyện
};

/** Một file content/stories/*.json. Mỗi unit có tối đa một truyện (Unit.storyId). */
export type Story = {
  id: string; // "hsk1-u01-t1"
  unitId: string;
  title: string;
  intro: string; // vài chữ tiếng Việt dẫn vào truyện
  names?: ProperName[];
  lines: StoryLine[]; // mã câu "s:hsk1-u01-t1-01"
  questions: StoryQuestion[];
};
