// Quy ước của kho bản ghi người thật (kho truc-han-audio, xem scripts/audio/buildStore.ts).
import type { Speed } from './speech';

/** Tốc độ phát bản ghi; chậm quá 0,75 thì tiếng bị méo. */
export const CLIP_RATES: Record<Speed, number> = { normal: 1, slow: 0.75 };

/** Bỏ khoảng trắng và dấu câu hai đầu: "谢谢！" dùng được bản ghi của "谢谢". */
export const clipKey = (text: string): string =>
  text.normalize('NFC').replace(/^[\s“”"'‘’（(《]+|[\s。！？，、；：.!?,;:“”"'‘’）)》…]+$/g, '');

export const wordPath = (key: string): string => `words/${encodeURIComponent(key)}.mp3`;

/** Danh sách từ có bản ghi trong index.json; null nếu file không đúng dạng. */
export function parseIndex(data: unknown): ReadonlySet<string> | null {
  if (typeof data !== 'object' || data === null) return null;
  const { version, words } = data as { version?: unknown; words?: unknown };
  if (version !== 1 || !Array.isArray(words) || words.length === 0) return null;
  return new Set(words.filter((word): word is string => typeof word === 'string'));
}
