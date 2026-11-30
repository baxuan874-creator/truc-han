// Quy ước của kho âm thanh (kho truc-han-audio): bản ghi người thật do scripts/audio/buildStore.ts
// chép, tiếng câu do scripts/audio/sentences.py tạo bằng Kokoro.
import type { Speed } from './speech';

/** Tốc độ phát bản ghi; chậm quá 0,75 thì tiếng bị méo. */
export const CLIP_RATES: Record<Speed, number> = { normal: 1, slow: 0.75 };

/**
 * Bỏ khoảng trắng và dấu câu hai đầu: "谢谢！" dùng được bản ghi của "谢谢".
 * clip_key trong sentences.py phải giống hệt.
 */
export const clipKey = (text: string): string =>
  text.normalize('NFC').replace(/^[\s“”"'‘’（(《]+|[\s。！？，、；：.!?,;:“”"'‘’）)》…]+$/g, '');

/** Âm tiết pinyin kèm số thanh ("hao3", "lv4"); từ chữ Hán không bao giờ có dạng này. */
export const isSyllableKey = (key: string): boolean => /^[a-z]+[1-5]$/.test(key);

export const clipPath = (key: string): string =>
  isSyllableKey(key) ? `syllables/${key}.mp3` : `words/${encodeURIComponent(key)}.mp3`;

const textsOf = (list: unknown): string[] =>
  Array.isArray(list) ? list.filter((item): item is string => typeof item === 'string') : [];

/** Tên file câu do sentences.py đặt; dạng khác thì bỏ qua. */
const SENTENCE_PATH = /^sentences\/[0-9a-f]{16}\.mp3$/;

/**
 * Đọc index.json thành bảng "chữ hoặc âm tiết → đường dẫn file"; null nếu file không đúng dạng.
 * Cùng một chữ có cả bản ghi người thật và tiếng tạo sẵn thì dùng bản người thật.
 */
export function parseIndex(data: unknown): ReadonlyMap<string, string> | null {
  if (typeof data !== 'object' || data === null) return null;
  const { version, words, syllables, sentences } = data as Record<string, unknown>;
  if (version !== 1 || !Array.isArray(words) || words.length === 0) return null;
  const clips = new Map<string, string>();
  if (typeof sentences === 'object' && sentences !== null) {
    for (const [key, path] of Object.entries(sentences)) {
      if (typeof path === 'string' && SENTENCE_PATH.test(path)) clips.set(key, path);
    }
  }
  for (const key of [...textsOf(words), ...textsOf(syllables)]) clips.set(key, clipPath(key));
  return clips;
}
