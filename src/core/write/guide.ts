// 8 nét cơ bản và quy tắc thứ tự nét, mỗi mục kèm một chữ mẫu để xem.

export type ExampleChar = { char: string; pinyin: string; hanViet: string; meaning: string };

const example = (char: string, pinyin: string, hanViet: string, meaning: string) => ({
  char,
  pinyin,
  hanViet,
  meaning,
});

const SHI = example('十', 'shí', 'thập', 'mười');
const REN = example('人', 'rén', 'nhân', 'người');
const SAN = example('三', 'sān', 'tam', 'ba');
const CHUAN = example('川', 'chuān', 'xuyên', 'sông');
const YUE = example('月', 'yuè', 'nguyệt', 'trăng, tháng');
const HUI = example('回', 'huí', 'hồi', 'về');
const XIAO = example('小', 'xiǎo', 'tiểu', 'nhỏ');
const LIU = example('六', 'liù', 'lục', 'sáu');
const XI = example('习', 'xí', 'tập', 'luyện tập');
const KOU = example('口', 'kǒu', 'khẩu', 'miệng');

export type BasicStroke = {
  hanzi: string;
  pinyin: string;
  name: string;
  how: string;
  example: ExampleChar;
};

export const BASIC_STROKES: readonly BasicStroke[] = [
  { hanzi: '横', pinyin: 'héng', name: 'Ngang', how: 'từ trái sang phải', example: SHI },
  { hanzi: '竖', pinyin: 'shù', name: 'Sổ', how: 'thẳng từ trên xuống', example: SHI },
  { hanzi: '撇', pinyin: 'piě', name: 'Phẩy', how: 'kéo xuống về bên trái', example: REN },
  { hanzi: '捺', pinyin: 'nà', name: 'Mác', how: 'kéo xuống về bên phải', example: REN },
  { hanzi: '点', pinyin: 'diǎn', name: 'Chấm', how: 'nét ngắn, đặt bút rồi nhấn', example: LIU },
  { hanzi: '提', pinyin: 'tí', name: 'Hất', how: 'từ dưới trái hất lên phải', example: XI },
  { hanzi: '折', pinyin: 'zhé', name: 'Gập', how: 'đổi hướng mà không nhấc tay', example: KOU },
  { hanzi: '钩', pinyin: 'gōu', name: 'Móc', how: 'cuối nét bật một móc ngắn', example: XIAO },
];

export type OrderRule = { title: string; example: ExampleChar };

export const ORDER_RULES: readonly OrderRule[] = [
  { title: 'Ngang trước, sổ sau', example: SHI },
  { title: 'Phẩy trước, mác sau', example: REN },
  { title: 'Trên trước, dưới sau', example: SAN },
  { title: 'Trái trước, phải sau', example: CHUAN },
  { title: 'Ngoài trước, trong sau', example: YUE },
  { title: 'Vào trước, đóng cửa sau', example: HUI },
  { title: 'Giữa trước, hai bên sau', example: XIAO },
];

export const GUIDE_CHARS: readonly ExampleChar[] = [
  ...new Map(
    [...BASIC_STROKES, ...ORDER_RULES].map(({ example: e }) => [e.char, e]),
  ).values(),
];
