// Luật cho unit: mã, thứ tự học từ, ngữ pháp, hội thoại, số lần lặp từ mới.
import type { Sentence, UnitFile, Word } from '../../src/core/content/types';
import type { Content } from './load';
import { checkUnique, type Report } from './report';
import { checkSentence, type Readings } from './sentenceRules';
import { checkOrphanStories, checkStoriesOf } from './storyRules';
import { checkTranslation, glossesOf, type Glosses } from './translationRules';

const MIN_USES = 3;

type State = {
  words: Map<string, Word>;
  glosses: Glosses;
  grammar: Set<string>;
  /** Cộng dồn qua các unit theo thứ tự học. */
  readings: Readings;
  taught: Set<string>;
};

function addReading(readings: Readings, zh: string, pinyin: string): void {
  readings.set(zh, [...(readings.get(zh) ?? []), pinyin]);
}

function checkUnit(unit: UnitFile, state: State, report: Report): void {
  const error = (message: string) => report.errors.push(`${unit.id}: ${message}`);
  if (!new RegExp(`^hsk${unit.level}-u\\d{2}$`).test(unit.id)) {
    error(`mã unit phải có dạng hsk${unit.level}-u01`);
  }
  checkUnique(unit.lessons.map((l) => l.id), 'mã bài', report);
  for (const sentence of unit.sentences) checkTranslation(sentence, state.glosses, report);
  const byId = new Map<string, Sentence>(unit.sentences.map((s) => [s.id, s]));
  const sentenceId = new RegExp(`^s:${unit.id}-\\d{3}$`);
  for (const id of byId.keys()) {
    if (!sentenceId.test(id)) error(`mã câu ${id} phải có dạng s:${unit.id}-001`);
  }
  // Tên riêng chỉ có hiệu lực trong unit khai báo nó.
  const names: Readings = new Map((unit.names ?? []).map((n) => [n.zh, [n.pinyin]]));
  const introduced: Word[] = [];
  const used = new Set<string>();

  for (const lesson of unit.lessons) {
    if (!lesson.id.startsWith(`${unit.id}-l`)) error(`mã bài ${lesson.id} sai dạng`);
    for (const id of lesson.newWords) {
      const word = state.words.get(id);
      if (!word) {
        error(`${lesson.id} dùng mã từ không tồn tại: ${id}`);
        continue;
      }
      if (word.level !== unit.level) error(`${id} thuộc cấp ${word.level}, unit cấp ${unit.level}`);
      if (state.taught.has(id)) error(`${id} đã được dạy là từ mới trước đó`);
      state.taught.add(id);
      introduced.push(word);
      addReading(state.readings, word.hanzi, word.pinyin);
    }
    for (const id of lesson.grammar) {
      if (!state.grammar.has(id)) error(`${lesson.id} dùng ngữ pháp không tồn tại: ${id}`);
    }
    for (const id of lesson.sentences) {
      const sentence = byId.get(id);
      if (!sentence) error(`${lesson.id} dùng câu không tồn tại: ${id}`);
      else if (used.has(id)) error(`câu ${id} nằm trong hai bài (hoặc lặp trong một bài)`);
      else checkSentence(sentence, new Map([...state.readings, ...names]), report);
      used.add(id);
    }
    for (const line of lesson.dialogue ?? []) {
      if (!used.has(line.sentence)) {
        error(`hội thoại ${lesson.id} dùng câu ${line.sentence} chưa có ở bài này hoặc bài trước`);
      }
    }
  }
  for (const id of byId.keys()) {
    if (!used.has(id)) error(`câu ${id} không thuộc bài nào`);
  }
  for (const word of introduced) {
    const uses = new Set(
      unit.sentences.filter((s) => s.tokens.includes(word.hanzi)).map((s) => s.zh),
    ).size;
    if (uses < MIN_USES) {
      error(`từ mới "${word.hanzi}" mới có trong ${uses} câu, cần ít nhất ${MIN_USES}`);
    }
  }
}

export function checkUnits(
  { units, words, grammar, stories }: Content,
  report: Report,
): Set<string> {
  checkUnique(units.map((u) => u.id), 'mã unit', report);
  checkUnique(
    [...units.flatMap((u) => u.sentences), ...stories.flatMap((s) => s.lines)].map((s) => s.id),
    'mã câu',
    report,
  );
  checkUnique(stories.map((s) => s.id), 'mã truyện', report);
  const state: State = {
    words: new Map(words.map((w) => [w.id, w])),
    glosses: glossesOf(words),
    grammar: new Set(grammar.map((g) => g.id)),
    readings: new Map(),
    taught: new Set(),
  };
  const ordered = [...units].sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
  for (const unit of ordered) {
    checkUnit(unit, state, report);
    checkStoriesOf(unit, stories, state, report);
  }
  checkOrphanStories(units, stories, report);
  return state.taught;
}
