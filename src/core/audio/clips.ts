// Quy ước của kho âm thanh (kho truc-han-audio), do scripts/audio/sentences.py tạo: từ và câu là
// tiếng Kokoro (giọng nữ), tên file là mã băm nên đổi chữ, giọng hay cách tạo thì tên đổi theo;
// âm tiết lẻ là bản ghi người thật (audio-cmn, tên file theo âm tiết), thiếu thì Kokoro bù.

export type Speed = 'normal' | 'slow';

/** Tốc độ phát; chậm quá 0,75 thì tiếng bị méo. */
export const CLIP_RATES: Record<Speed, number> = { normal: 1, slow: 0.75 };

/**
 * Bỏ khoảng trắng và dấu câu hai đầu: "谢谢！" dùng được tiếng của "谢谢".
 * clip_key trong sentences.py phải giống hệt.
 */
export const clipKey = (text: string): string =>
  text.normalize('NFC').replace(/^[\s“”"'‘’（(《]+|[\s。！？，、；：.!?,;:“”"'‘’）)》…]+$/g, '');

/** Âm tiết pinyin kèm số thanh ("hao3", "lv4"); từ chữ Hán không bao giờ có dạng này. */
export const isSyllableKey = (key: string): boolean => /^[a-z]+[1-5]$/.test(key);

/** Tên file do sentences.py đặt; dạng khác thì bỏ qua. */
const CLIP_PATH = /^(clips\/[0-9a-f]{16}|syllables\/([0-9a-f]{16}|[a-z]+[1-5]))\.mp3$/;
/** Index loại 1 (trước T24-a) chỉ dùng được phần câu. */
const LEGACY_SENTENCE_PATH = /^sentences\/[0-9a-f]{16}\.mp3$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function readPaths(list: unknown, allowed: RegExp): Map<string, string> {
  const found = new Map<string, string>();
  if (!isRecord(list)) return found;
  for (const [key, path] of Object.entries(list)) {
    if (typeof path === 'string' && allowed.test(path)) found.set(key, path);
  }
  return found;
}

/**
 * Đọc index.json thành bảng "chữ hoặc âm tiết → đường dẫn file"; null nếu file không đúng dạng.
 * Loại 2: `clips` gồm từ, câu và âm tiết. Loại 1 (kho cũ, chưa tạo lại): chỉ lấy `sentences`,
 * bản ghi người thật không còn dùng.
 */
export function parseIndex(data: unknown): ReadonlyMap<string, string> | null {
  if (!isRecord(data)) return null;
  const clips =
    data['version'] === 2
      ? readPaths(data['clips'], CLIP_PATH)
      : data['version'] === 1
        ? readPaths(data['sentences'], LEGACY_SENTENCE_PATH)
        : null;
  return clips && clips.size > 0 ? clips : null;
}
