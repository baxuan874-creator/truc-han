export type TabId = 'hoc' | 'on' | 'luyen' | 'kho' | 'toi';

export type Tab = {
  id: TabId;
  path: string;
  label: string;
  title: string;
  intro: string;
  features: string[];
};

/** Thứ tự trong mảng là thứ tự trên thanh điều hướng dưới đáy. */
export const TABS: readonly Tab[] = [
  {
    id: 'hoc',
    path: '/',
    label: 'Học',
    title: 'Học',
    intro: 'Đường lộ trình đưa bạn đi từ số 0, từng bài ngắn một.',
    features: ['Bản đồ lộ trình', 'Bài học 5–8 phút', 'Thẻ ngữ pháp trong bài'],
  },
  {
    id: 'on',
    path: '/on',
    label: 'Ôn',
    title: 'Ôn tập',
    intro: 'Nhắc lại đúng lúc để từ đã học không bị quên.',
    features: ['Thẻ đến hạn', 'Sổ lỗi sai'],
  },
  {
    id: 'luyen',
    path: '/luyen',
    label: 'Luyện',
    title: 'Luyện tập',
    intro: 'Tập riêng từng kỹ năng bạn thấy còn yếu.',
    features: ['Phát âm', 'Viết chữ', 'Nghe', 'Trò chơi'],
  },
  {
    id: 'kho',
    path: '/kho',
    label: 'Kho',
    title: 'Kho tra cứu',
    intro: 'Nơi tra từ, xem ngữ pháp và đọc truyện.',
    features: ['Từ điển', 'Ngữ pháp', 'Truyện đọc'],
  },
  {
    id: 'toi',
    path: '/toi',
    label: 'Tôi',
    title: 'Tôi',
    intro: 'Theo dõi việc học và giữ dữ liệu của bạn an toàn.',
    features: ['Thống kê', 'Huy hiệu', 'Cài đặt', 'Sao lưu'],
  },
];
