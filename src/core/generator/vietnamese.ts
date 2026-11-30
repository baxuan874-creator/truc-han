// Mảnh ghép tiếng Việt cho E06: mỗi tiếng một mảnh.

const PUNCTUATION = /[.,!?…:;"“”()]/g;

/** "Chào các bạn!" → ["chào", "các", "bạn"]. Viết thường chữ đầu để không lộ mảnh đứng đầu. */
export function vietnameseTiles(sentence: string): string[] {
  const tiles = sentence.replace(PUNCTUATION, ' ').split(/\s+/).filter(Boolean);
  const first = tiles[0];
  if (first) tiles[0] = first.charAt(0).toLocaleLowerCase('vi') + first.slice(1);
  return tiles;
}

/** Tiếng đệm, xưng hô: thêm vào câu thường vẫn đúng nghĩa nên không dùng để gây nhiễu. */
export const FILLERS: readonly string[] = [
  'ạ', 'à', 'nhé', 'đâu', 'đấy', 'thế', 'vậy', 'thì', 'là', 'lắm', 'em', 'con', 'cháu',
  'thưa', 'chào', 'các', 'những', 'chúng', 'thầy/cô', 'ông/bà', 'anh/chị',
];
