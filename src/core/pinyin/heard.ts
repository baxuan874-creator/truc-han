// So câu máy nghe được với câu mẫu theo âm tiết, không xét thanh điệu
// (máy nhận dạng thường tự sửa thanh nên so thanh sẽ không đúng).
import { spellNumbers } from './digits';
import { stripTones } from './pinyin';
import { alignRuby } from './ruby';

/** Pinyin không dấu, mỗi chữ Hán một âm tiết; không đọc được thì trả danh sách rỗng. */
export type ToPinyin = (hanzi: string) => string[];

export type TargetUnit = { char: string; syllable: string; marked: string };
type HeardUnit = { char: string; syllable: string; fromDigit: boolean };

export type Verdict = 'ok' | 'close' | 'miss';

export type SpeechMatch = {
  text: string; // cách hiểu của máy được đem so
  hits: boolean[]; // theo từng chữ của câu mẫu: máy có nghe ra không
  matched: number;
  extra: number; // số chữ máy nghe thấy thừa
  verdict: Verdict;
};

/** Máy hay thêm một tiếng đệm (啊, 的) nên cho phép thừa chừng này chữ. */
const EXTRA_ALLOWED = 1;
/** Nghe ra từ chừng này phần câu thì coi là gần đúng. */
const CLOSE_SHARE = 0.6;

const HAN = /\p{Script=Han}/u;
const plain = (syllable: string) => stripTones(syllable).replace(/v/g, 'ü');

export function targetUnits(zh: string, pinyin: string): TargetUnit[] {
  const aligned = alignRuby(zh, pinyin);
  // Không ghép được pinyin thì chỉ so theo chữ.
  const pieces = aligned ?? [...zh].map((char) => ({ char, syllable: '' }));
  return pieces
    .filter((p) => HAN.test(p.char))
    .map((p) => ({
      char: p.char,
      syllable: plain(p.syllable ?? ''),
      marked: p.syllable ?? '',
    }));
}

function heardUnits(text: string, toPinyin: ToPinyin): HeardUnit[] {
  const chars = spellNumbers(text).filter((c) => HAN.test(c.char));
  const syllables = toPinyin(chars.map((c) => c.char).join(''));
  const usable = syllables.length === chars.length;
  return chars.map((c, i) => ({ ...c, syllable: usable ? plain(syllables[i] ?? '') : '' }));
}

function same(target: TargetUnit, heard: HeardUnit): boolean {
  if (target.char === heard.char) return true;
  // "2" đọc là èr hay liǎng đều viết như nhau.
  if (heard.fromDigit && heard.char === '二' && target.char === '两') return true;
  return target.syllable !== '' && target.syllable === heard.syllable;
}

/** Ghép hai dãy theo chuỗi con chung dài nhất, giữ đúng thứ tự. */
function align(target: readonly TargetUnit[], heard: readonly HeardUnit[]): boolean[] {
  // best[i][j]: số chữ ghép được nhiều nhất từ target[i] và heard[j] trở đi.
  const best = Array.from({ length: target.length + 1 }, () =>
    new Array<number>(heard.length + 1).fill(0),
  );
  const at = (i: number, j: number) => best[i]?.[j] ?? 0;
  const fits = (i: number, j: number) => {
    const t = target[i];
    const h = heard[j];
    return !!t && !!h && same(t, h);
  };
  for (let i = target.length - 1; i >= 0; i--) {
    for (let j = heard.length - 1; j >= 0; j--) {
      const row = best[i];
      if (!row) continue;
      row[j] = Math.max(at(i + 1, j), at(i, j + 1), fits(i, j) ? at(i + 1, j + 1) + 1 : 0);
    }
  }
  const hits = target.map(() => false);
  for (let i = 0, j = 0; i < target.length && j < heard.length; ) {
    if (fits(i, j) && at(i, j) === at(i + 1, j + 1) + 1) {
      hits[i] = true;
      i++;
      j++;
    } else if (at(i + 1, j) >= at(i, j + 1)) i++;
    else j++;
  }
  return hits;
}

function judge(matched: number, total: number, extra: number): Verdict {
  if (total > 0 && matched === total && extra <= EXTRA_ALLOWED) return 'ok';
  return total > 0 && matched / total >= CLOSE_SHARE ? 'close' : 'miss';
}

/** Chọn cách hiểu khớp nhất: nhiều chữ đúng hơn, rồi ít chữ thừa hơn, rồi đứng trước. */
export function matchSpeech(
  target: readonly TargetUnit[],
  transcripts: readonly string[],
  toPinyin: ToPinyin,
): SpeechMatch {
  let best: SpeechMatch | null = null;
  for (const text of transcripts) {
    const heard = heardUnits(text, toPinyin);
    const hits = align(target, heard);
    const matched = hits.filter(Boolean).length;
    const extra = heard.length - matched;
    const better =
      !best || matched > best.matched || (matched === best.matched && extra < best.extra);
    if (better) {
      best = { text, hits, matched, extra, verdict: judge(matched, target.length, extra) };
    }
  }
  return (
    best ?? { text: '', hits: target.map(() => false), matched: 0, extra: 0, verdict: 'miss' }
  );
}
