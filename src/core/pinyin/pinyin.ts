// Xử lý pinyin có dấu: tách âm tiết, đổi sang dạng số.

const TONED: Record<string, string> = {
  a: 'āáǎà',
  e: 'ēéěè',
  i: 'īíǐì',
  o: 'ōóǒò',
  u: 'ūúǔù',
  ü: 'ǖǘǚǜ',
};

const INITIAL = '(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])';
// Vần dài đứng trước để thử trước.
const FINALS = (
  'iang iong uang ueng ang eng ing ong ian uan üan iao uai ' +
  'an en in un ün ai ei ao ou ia ie iu ua uo ui üe ue er a o e i u ü'
).split(' ');
const WITH_INITIAL = new RegExp(`^${INITIAL}$`);
const BARE_START = /^[aoe]/; // âm tiết không có phụ âm đầu

function plainChar(char: string): { base: string; tone: number } {
  for (const [base, marks] of Object.entries(TONED)) {
    const index = marks.indexOf(char);
    if (index >= 0) return { base, tone: index + 1 };
  }
  return { base: char, tone: 0 };
}

/** Bỏ dấu thanh (giữ ü) và chuyển chữ thường. */
export function stripTones(text: string): string {
  return [...text.normalize('NFC').toLowerCase()].map((c) => plainChar(c).base).join('');
}

/** Chữ thường, bỏ khoảng trắng và dấu câu; chỉ giữ chữ cái pinyin. */
export function compactPinyin(text: string): string {
  return text.normalize('NFC').toLowerCase().replace(/[^a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g, '');
}

function isSyllable(plain: string, first: boolean): boolean {
  return FINALS.some((final) => {
    if (!plain.endsWith(final)) return false;
    const head = plain.slice(0, plain.length - final.length);
    // Giữa từ, âm tiết bắt đầu bằng a, o, e phải có dấu ' đứng trước.
    if (head === '') return first || !BARE_START.test(final);
    return WITH_INITIAL.test(head);
  });
}

function splitChunk(chunk: string, start: number, first: boolean): string[] | null {
  if (start === chunk.length) return [];
  for (let end = Math.min(chunk.length, start + 6); end > start; end -= 1) {
    const part = chunk.slice(start, end);
    const plain = stripTones(part);
    const erhua = plain === 'r' && !first; // âm uốn lưỡi 儿
    if (!erhua && !isSyllable(plain, first)) continue;
    if ([...part].filter((c) => plainChar(c).tone > 0).length > 1) continue;
    const rest = splitChunk(chunk, end, false);
    if (rest) return [part, ...rest];
  }
  return null;
}

/** "nǐ hǎo" → ["nǐ", "hǎo"]. Trả về null nếu không phải pinyin hợp lệ. */
export function splitSyllables(text: string): string[] | null {
  const chunks = text.normalize('NFC').toLowerCase().split(/[^a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+/);
  const result: string[] = [];
  for (const chunk of chunks.filter(Boolean)) {
    const parts = splitChunk(chunk, 0, true);
    if (!parts) return null;
    result.push(...parts);
  }
  return result.length > 0 ? result : null;
}

/** Số thanh 1–4, thanh nhẹ là 5. */
export function toneOf(syllable: string): number {
  for (const char of syllable.normalize('NFC').toLowerCase()) {
    const { tone } = plainChar(char);
    if (tone > 0) return tone;
  }
  return 5;
}

/** "lǎoshī" → "lao3shi1". */
export function toNumbered(text: string): string | null {
  const syllables = splitSyllables(text);
  return syllables?.map((s) => `${stripTones(s)}${toneOf(s)}`).join('') ?? null;
}
