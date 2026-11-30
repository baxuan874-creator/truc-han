import type { RecordProblem } from '../../core/audio/recorder';

export const RECORD_PROBLEMS: Record<RecordProblem, string> = {
  unsupported: 'Trình duyệt này không ghi âm được.',
  denied:
    'App chưa được phép dùng micro. Chạm biểu tượng ổ khóa cạnh địa chỉ trang, cho phép Micro rồi thử lại.',
  'no-mic': 'Không tìm thấy micro trên máy.',
  busy: 'Micro đang bận. Tắt cuộc gọi hoặc app đang ghi âm rồi thử lại.',
  empty: 'Chưa thu được tiếng. Hãy thử lại.',
  failed: 'Ghi âm bị lỗi. Hãy thử lại.',
};
