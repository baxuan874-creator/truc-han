// Đổi chữ Hán bất kỳ sang pinyin bằng pinyin-pro (MIT). Chỉ dùng để so câu máy nghe được;
// pinyin hiện cho người học vẫn lấy từ nội dung đã soát.
import type { ToPinyin } from './heard';

/** Thư viện kèm từ điển khá nặng nên khi cần mới nạp. Nạp lỗi thì chỉ so theo chữ. */
export async function loadToPinyin(): Promise<ToPinyin> {
  try {
    const { pinyin } = await import('pinyin-pro');
    return (hanzi) => pinyin(hanzi, { toneType: 'none', type: 'array' });
  } catch {
    return () => [];
  }
}
