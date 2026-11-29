// Chọn giọng đọc tiếng phổ thông trong các giọng có sẵn của máy.

export type VoiceInfo = { name: string; lang: string; localService: boolean; default: boolean };

/**
 * unsupported: trình duyệt không đọc được thành tiếng; unknown: chưa có danh sách giọng;
 * missing: có danh sách nhưng không có giọng phổ thông; ready: đã có giọng.
 */
export type VoiceStatus = 'unsupported' | 'unknown' | 'missing' | 'ready';

/** 0: phổ thông đại lục; 1: phổ thông Đài Loan (dự phòng); null: không dùng (kể cả Quảng Đông). */
export function mandarinRank(lang: string): number | null {
  // Android có máy ghi "zh_CN" thay vì "zh-CN".
  const [head, ...rest] = lang.toLowerCase().split(/[-_]/);
  if (head !== 'zh' && head !== 'cmn') return null;
  if (rest.some((part) => part === 'hk' || part === 'mo' || part === 'yue')) return null;
  return rest.includes('tw') || rest.includes('hant') ? 1 : 0;
}

/** Ưu tiên giọng đại lục, rồi giọng chạy được khi mất mạng, rồi giọng mặc định. */
export function pickVoice<T extends VoiceInfo>(voices: readonly T[]): T | null {
  const score = (v: T) =>
    (mandarinRank(v.lang) ?? 0) * 4 + (v.localService ? 0 : 2) + (v.default ? 0 : 1);
  const usable = voices.filter((v) => mandarinRank(v.lang) !== null);
  return usable.sort((a, b) => score(a) - score(b))[0] ?? null;
}
