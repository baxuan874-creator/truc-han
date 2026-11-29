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
