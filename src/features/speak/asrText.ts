import type { AsrProblem } from '../../core/audio/recognizer';

export const ASR_PROBLEMS: Record<AsrProblem, string> = {
  denied:
    'App chưa được phép dùng micro. Chạm biểu tượng ổ khóa cạnh địa chỉ trang, cho phép Micro rồi thử lại.',
  'no-mic': 'Không dùng được micro. Tắt cuộc gọi hoặc app đang ghi âm rồi thử lại.',
  'no-speech': 'Máy chưa nghe thấy gì. Đọc to và gần micro hơn.',
  network: 'Không nối được dịch vụ nhận dạng. Kiểm tra mạng rồi thử lại.',
  service: 'Trình duyệt này không cho dùng dịch vụ nhận dạng.',
  language: 'Dịch vụ nhận dạng ở đây không hiểu tiếng Trung.',
  timeout: 'Dịch vụ nhận dạng không phản hồi.',
  failed: 'Nhận dạng bị lỗi. Hãy thử lại.',
};

export const ASR_PRIVACY =
  'Khi chấm bằng máy, âm thanh có thể được gửi tới dịch vụ của trình duyệt (ví dụ Google) và cần mạng.';
