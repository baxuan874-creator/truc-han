// Tách câu trong truyện thành từng từ để chạm tra nghĩa. Hàm thuần.
import type { ProperName, Sentence, Word } from '../content/types';
import { alignRuby, type RubyPiece } from '../pinyin/ruby';
import { splitSyllables, stripTones } from '../pinyin/pinyin';

/** Một từ trong câu, kèm đoạn pinyin của riêng nó và nghĩa (từ vựng hoặc tên riêng). */
export type TokenPiece = {
  kind: 'token';
  text: string;
  pinyin: string; // đoạn pinyin của từ này, ví dụ "lǎoshī"
  ruby: RubyPiece[] | null; // pinyin trên từng chữ; null thì hiện cả đoạn trên cả từ
  word?: Word;
  name?: ProperName;
};
export type PunctPiece = { kind: 'punct'; text: string };
export type Piece = TokenPiece | PunctPiece;

type Candidate = { pinyin: string; word?: Word; name?: ProperName };

const candidatesOf = (
  token: string,
  words: readonly Word[],
  names: readonly ProperName[],
): Candidate[] => [
  ...words.filter((w) => w.hanzi === token).map((word) => ({ pinyin: word.pinyin, word })),
  ...names.filter((n) => n.zh === token).map((name) => ({ pinyin: name.pinyin, name })),
];

/**
 * Chia câu thành từ và dấu câu theo đúng thứ tự trong câu.
 * Từ đồng hình (nhiều cách đọc): chọn cách đọc khớp với pinyin của câu.
 */
export function piecesOf(
  line: Pick<Sentence, 'zh' | 'tokens' | 'pinyin'>,
  words: readonly Word[],
  names: readonly ProperName[],
): Piece[] {
  const actual = splitSyllables(line.pinyin) ?? [];
  const pieces: Piece[] = [];
  let rest = line.zh;
  let position = 0;
  for (const text of line.tokens) {
    const candidates = candidatesOf(text, words, names);
    const sized = candidates.map((candidate) => {
      const expected = splitSyllables(candidate.pinyin) ?? [];
      const got = actual.slice(position, position + expected.length);
      const letters =
        got.length === expected.length &&
        expected.every((s, i) => stripTones(s) === stripTones(got[i] ?? ''));
      return { candidate, size: expected.length, got, letters };
    });
    const best = sized.find((c) => c.letters) ?? sized[0];
    const size = best?.size ?? [...text].length;
    const chunk = actual.slice(position, position + size).join('');
    position += size;

    const at = rest.indexOf(text);
    if (at > 0) pieces.push({ kind: 'punct', text: rest.slice(0, at) });
    if (at >= 0) rest = rest.slice(at + text.length);
    const token: TokenPiece = { kind: 'token', text, pinyin: chunk, ruby: alignRuby(text, chunk) };
    if (best?.candidate.word) token.word = best.candidate.word;
    if (best?.candidate.name) token.name = best.candidate.name;
    pieces.push(token);
  }
  if (rest !== '') pieces.push({ kind: 'punct', text: rest });
  return pieces;
}
