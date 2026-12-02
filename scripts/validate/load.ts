// Đọc các file trong content/ (đường dẫn → nội dung chữ) thành dữ liệu có kiểu.
import type { GrammarPoint, Story, UnitFile, Word } from '../../src/core/content/types';
import { grammarFile, storyFile, unitFile, wordFile, type Check } from './schema';

export type SyllabusEntry = { word: string; pinyin: string };
export type Content = {
  words: Word[];
  grammar: GrammarPoint[];
  units: UnitFile[];
  stories: Story[];
  syllabus: Map<number, SyllabusEntry[]>; // cấp → danh sách từ của đề cương
};

function parseTsv(raw: string): SyllabusEntry[] {
  return raw
    .split('\n')
    .slice(1)
    .map((line) => line.replace(/\r$/, '').split('\t'))
    .filter((cells) => cells[0])
    .map((cells) => ({ word: cells[0] ?? '', pinyin: cells[1] ?? '' }));
}

function parseJson(path: string, raw: string, check: Check, errors: string[]): unknown {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    errors.push(`${path}: file JSON hỏng (${(error as Error).message})`);
    return undefined;
  }
  const before = errors.length;
  check(value, path, errors);
  return errors.length === before ? value : undefined;
}

/** `files`: khóa là đường dẫn tính từ content/, ví dụ "units/hsk1-u01.json". */
export function loadContent(files: Record<string, string>): { content: Content; errors: string[] } {
  const content: Content = { words: [], grammar: [], units: [], stories: [], syllabus: new Map() };
  const errors: string[] = [];
  for (const [path, raw] of Object.entries(files).sort(([a], [b]) => a.localeCompare(b))) {
    const syllabusLevel = /^syllabus\/hsk(\d)\.tsv$/.exec(path)?.[1];
    if (syllabusLevel) {
      content.syllabus.set(Number(syllabusLevel), parseTsv(raw));
    } else if (/^words\/[^/]+\.json$/.test(path)) {
      const value = parseJson(path, raw, wordFile, errors) as Word[] | undefined;
      content.words.push(...(value ?? []));
    } else if (/^grammar\/[^/]+\.json$/.test(path)) {
      const value = parseJson(path, raw, grammarFile, errors) as GrammarPoint[] | undefined;
      content.grammar.push(...(value ?? []));
    } else if (/^units\/[^/]+\.json$/.test(path)) {
      const value = parseJson(path, raw, unitFile, errors) as UnitFile | undefined;
      if (value) {
        if (path !== `units/${value.id}.json`) errors.push(`${path}: tên file phải là ${value.id}.json`);
        content.units.push(value);
      }
    } else if (/^stories\/[^/]+\.json$/.test(path)) {
      const value = parseJson(path, raw, storyFile, errors) as Story | undefined;
      if (value) {
        if (path !== `stories/${value.id}.json`) errors.push(`${path}: tên file phải là ${value.id}.json`);
        content.stories.push(value);
      }
    } else if (path.endsWith('.json') || path.endsWith('.tsv')) {
      errors.push(`${path}: file nằm sai chỗ`);
    }
  }
  return { content, errors };
}
