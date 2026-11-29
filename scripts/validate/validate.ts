// Gộp mọi luật kiểm tra nội dung (docs/05).
import type { Content } from './load';
import { checkUnique, type Report } from './report';
import { checkUnits } from './unitRules';
import { checkWords } from './wordRules';

/** Số unit của mỗi cấp (docs/03). Đủ số unit thì phải dạy hết từ của cấp. */
const UNITS_PER_LEVEL: Record<number, number> = { 1: 10, 2: 6, 3: 13, 4: 20, 5: 32, 6: 36 };

function checkGrammar({ grammar, units }: Content, report: Report): void {
  checkUnique(grammar.map((g) => g.id), 'mã ngữ pháp', report);
  const sentences = new Set(units.flatMap((u) => u.sentences.map((s) => s.id)));
  for (const point of grammar) {
    for (const id of point.examples) {
      if (!sentences.has(id)) report.errors.push(`${point.id}: ví dụ ${id} không tồn tại`);
    }
  }
}

function checkCompleteLevels(content: Content, taught: Set<string>, report: Report): void {
  const learned = new Set(content.words.filter((w) => taught.has(w.id)).map((w) => w.hanzi));
  for (const [level, entries] of content.syllabus) {
    const count = content.units.filter((u) => u.level === level).length;
    if (count < (UNITS_PER_LEVEL[level] ?? Infinity)) continue;
    const missing = entries.filter((e) => !learned.has(e.word)).map((e) => e.word);
    if (missing.length > 0) {
      report.errors.push(
        `Cấp ${level} đủ unit nhưng còn thiếu ${missing.length} từ: ${missing.slice(0, 20).join(' ')}`,
      );
    }
  }
}

export function validateContent(content: Content): Report {
  const report: Report = { errors: [], warnings: [] };
  checkWords(content, report);
  const taught = checkUnits(content, report);
  checkGrammar(content, report);
  checkCompleteLevels(content, taught, report);
  return report;
}
