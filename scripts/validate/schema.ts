// Kiểm tra cấu trúc: thiếu trường, sai kiểu, thừa trường (gõ nhầm tên).

export type Check = (value: unknown, path: string, errors: string[]) => void;
type Field = { check: Check; optional: boolean };

const req = (check: Check): Field => ({ check, optional: false });
const opt = (check: Check): Field => ({ check, optional: true });

const integer: Check = (v, path, errors) => {
  if (!Number.isInteger(v)) errors.push(`${path}: phải là số nguyên`);
};
const text: Check = (v, path, errors) => {
  if (typeof v !== 'string' || v.trim() === '') errors.push(`${path}: phải là chữ, không để trống`);
};
const bool: Check = (v, path, errors) => {
  if (typeof v !== 'boolean') errors.push(`${path}: phải là true hoặc false`);
};
const oneOf =
  (...allowed: unknown[]): Check =>
  (v, path, errors) => {
    if (!allowed.includes(v)) errors.push(`${path}: chỉ nhận ${allowed.join(', ')}`);
  };
const list =
  (item: Check, min = 0): Check =>
  (v, path, errors) => {
    if (!Array.isArray(v)) errors.push(`${path}: phải là danh sách [ ]`);
    else if (v.length < min) errors.push(`${path}: cần ít nhất ${min} mục`);
    else v.forEach((x, i) => item(x, `${path}[${i}]`, errors));
  };
const object =
  (fields: Record<string, Field>): Check =>
  (v, path, errors) => {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) {
      errors.push(`${path}: phải là đối tượng { }`);
      return;
    }
    const record = v as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      if (!Object.hasOwn(fields, key)) errors.push(`${path}: có trường lạ "${key}"`);
    }
    for (const [key, field] of Object.entries(fields)) {
      if (record[key] !== undefined) field.check(record[key], `${path}.${key}`, errors);
      else if (!field.optional) errors.push(`${path}: thiếu trường "${key}"`);
    }
  };

const level = req(oneOf(1, 2, 3, 4, 5, 6, 7));
const status = req(oneOf('draft', 'checked'));
const ids = list(text);

const word = object({
  id: req(text), hanzi: req(text), pinyin: req(text), hanViet: opt(text),
  pos: req(list(text, 1)), vi: req(list(text, 1)), measure: opt(list(text, 1)),
  level, audio: opt(text), mustWrite: opt(bool), status,
});
const sentenceFields = {
  id: req(text), zh: req(text), tokens: req(list(text, 1)), pinyin: req(text),
  vi: req(text), audio: opt(text), source: req(text), status,
};
const sentence = object(sentenceFields);
const grammar = object({
  id: req(text), level, title: req(text), pattern: req(text), explainVi: req(text),
  examples: req(list(text, 3)), mistakes: req(list(text, 1)),
  fixes: req(list(object({ wrong: req(list(text, 2)), right: req(text), why: req(text) }), 3)),
});
const lesson = object({
  id: req(text), title: req(text), newWords: req(ids), grammar: req(ids),
  sentences: req(list(text, 1)),
  dialogue: opt(list(object({ speaker: req(text), sentence: req(text) }), 2)),
});
const properName = object({ zh: req(text), pinyin: req(text), vi: req(text) });

export const wordFile = list(word, 1);
export const grammarFile = list(grammar);
export const unitFile = object({
  id: req(text), level, title: req(text), mission: req(text),
  lessons: req(list(lesson, 1)), storyId: opt(text), cultureNote: opt(text),
  names: opt(list(properName)), sentences: req(list(sentence, 1)),
});

const wrongLine = object({
  zh: req(text), tokens: req(list(text, 1)), pinyin: req(text), vi: req(text),
});
const storyChoice = object({ ask: req(text), wrong: req(list(wrongLine, 1)), why: req(text) });
const storyLine = object({ ...sentenceFields, speaker: opt(text), choice: opt(storyChoice) });
const question = object({
  id: req(text), ask: req(text), options: req(list(text, 2)), answer: req(integer), why: req(text),
});
export const storyFile = object({
  id: req(text), unitId: req(text), title: req(text), intro: req(text),
  names: opt(list(properName)), lines: req(list(storyLine, 4)), questions: req(list(question, 2)),
});
