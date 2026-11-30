// Bản dịch câu phải sát chữ Hán: không thêm xưng hô, tiếng đệm mà tiếng Trung không có.
// Người học ghép từng tiếng (E06) nên một chữ thêm vào cũng làm họ bị chấm sai.
import type { Sentence, Word } from '../../src/core/content/types';
import { vietnameseTiles } from '../../src/core/generator/vietnamese';
import type { Report } from './report';

/** Chữ Hán → mọi nghĩa của nó. */
export type Glosses = Map<string, string[]>;

/** Chỉ được dùng khi nghĩa của một từ trong câu có chính tiếng đó (vd. 你 có nghĩa "em"). */
const ADDED = new Set([
  'ạ', 'à', 'nhé', 'đâu', 'đấy', 'lắm', 'thưa', 'xin', 'em', 'con', 'cháu',
]);

const tilesOf = (text: string) =>
  vietnameseTiles(text).map((tile) => tile.toLocaleLowerCase('vi'));

export function glossesOf(words: readonly Word[]): Glosses {
  const glosses: Glosses = new Map();
  for (const word of words) {
    glosses.set(word.hanzi, [...(glosses.get(word.hanzi) ?? []), ...word.vi]);
  }
  return glosses;
}

export function checkTranslation(sentence: Sentence, glosses: Glosses, report: Report): void {
  const allowed = new Set(
    sentence.tokens.flatMap((token) => (glosses.get(token) ?? []).flatMap(tilesOf)),
  );
  const extra = tilesOf(sentence.vi).filter((tile) => ADDED.has(tile) && !allowed.has(tile));
  if (extra.length === 0) return;
  report.errors.push(
    `Câu ${sentence.id} "${sentence.zh}": bản dịch thêm "${extra.join('", "')}" mà chữ Hán không có`,
  );
}
