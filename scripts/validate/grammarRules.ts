// Luật cho điểm ngữ pháp: ví dụ có thật, câu sai (E18) dùng từ đã học và khác câu đúng.
import type { GrammarPoint, Sentence, UnitFile, Word } from '../../src/core/content/types';
import type { Content } from './load';
import { checkUnique, type Report } from './report';

/** Dấu ngắt giữa câu làm câu có thể đúng theo nhiều thứ tự. */
const PAUSE = /[，、；,;]/;
const END = /[。！？.!?]+$/;

type Home = { sentences: Sentence[]; learned: Set<string> };

function checkFixes(point: GrammarPoint, home: Home, report: Report): void {
  const error = (message: string) => report.errors.push(`${point.id}: ${message}`);
  const real = new Set(home.sentences.map((s) => s.tokens.join('')));
  for (const fix of point.fixes) {
    const wrong = fix.wrong.join('');
    const right = home.sentences.find((s) => s.id === fix.right);
    if (!right) {
      error(`câu đúng ${fix.right} phải là câu của bài dạy điểm ngữ pháp này`);
      continue;
    }
    if (right.tokens.length < 2 || PAUSE.test(right.zh.replace(END, ''))) {
      error(`câu đúng ${fix.right} phải có từ 2 từ và không có dấu ngắt giữa câu`);
    }
    if (wrong === right.tokens.join('')) error(`câu sai "${wrong}" giống hệt câu đúng`);
    else if (real.has(wrong)) error(`câu sai "${wrong}" lại là một câu đúng trong bài`);
    const unknown = fix.wrong.filter((t) => !home.learned.has(t));
    if (unknown.length > 0) error(`câu sai "${wrong}" có từ chưa học: ${unknown.join(' ')}`);
  }
}

/** Các bài theo thứ tự học, kèm câu của bài và những từ đã học tới lúc đó. */
function homesOf(units: readonly UnitFile[], words: readonly Word[]): Map<string, Home> {
  const hanzi = new Map(words.map((w) => [w.id, w.hanzi]));
  const learned = new Set<string>();
  const homes = new Map<string, Home>();
  const ordered = [...units].sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
  for (const unit of ordered) {
    for (const lesson of unit.lessons) {
      for (const id of lesson.newWords) learned.add(hanzi.get(id) ?? '');
      const sentences = unit.sentences.filter((s) => lesson.sentences.includes(s.id));
      for (const id of lesson.grammar) {
        if (!homes.has(id)) homes.set(id, { sentences, learned: new Set(learned) });
      }
    }
  }
  return homes;
}

export function checkGrammar({ grammar, units, words }: Content, report: Report): void {
  checkUnique(grammar.map((g) => g.id), 'mã ngữ pháp', report);
  // Sổ lỗi nhận ra câu E18 qua mã câu đúng, nên mỗi câu chỉ dùng cho một câu sai.
  checkUnique(grammar.flatMap((g) => g.fixes.map((f) => f.right)), 'câu đúng của câu sai', report);
  const sentences = new Set(units.flatMap((u) => u.sentences.map((s) => s.id)));
  const homes = homesOf(units, words);
  for (const point of grammar) {
    for (const id of point.examples) {
      if (!sentences.has(id)) report.errors.push(`${point.id}: ví dụ ${id} không tồn tại`);
    }
    const home = homes.get(point.id);
    if (home) checkFixes(point, home, report);
    else report.errors.push(`${point.id}: chưa bài nào dạy điểm ngữ pháp này`);
  }
}
