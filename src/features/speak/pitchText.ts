import type { Unmeasured } from '../../core/pitch/contour';

export const UNMEASURED: Record<Unmeasured, string> = {
  quiet: 'không nghe rõ giọng. Đọc to hơn, đưa điện thoại gần miệng hơn.',
  short: 'tiếng quá ngắn. Đọc chậm và kéo rõ từng âm.',
  unsteady: 'tiếng bị nhiễu. Tìm chỗ yên hơn rồi đọc lại.',
  split: 'chưa tách được hai âm tiết. Đọc lại, ngắt rất nhẹ giữa hai âm.',
};
