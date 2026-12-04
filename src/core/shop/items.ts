// Đồ bán trong vườn: trang trí (T24-e3) và đồ mặc cho Trúc (T24-e4).
// Mã đã phát hành thì không đổi vì máy người học lưu theo mã. Giá muốn đổi thì sửa ở đây.

export type Slot = 'head' | 'face' | 'neck';

export const DECOR = [
  { id: 'd-flowers', name: 'Khóm hoa', price: 20 },
  { id: 'd-mushrooms', name: 'Cụm nấm', price: 30 },
  { id: 'd-fence', name: 'Hàng rào tre', price: 50 },
  { id: 'd-kite', name: 'Con diều', price: 80 },
  { id: 'd-tea', name: 'Bàn trà', price: 100 },
  { id: 'd-lamp', name: 'Đèn đá', price: 150 },
  { id: 'd-windmill', name: 'Chong chóng', price: 200 },
  { id: 'd-rainbow', name: 'Cầu vồng', price: 300 },
] as const;

export const WEAR = [
  { id: 'w-scarf-red', name: 'Khăn đỏ', price: 30, slot: 'neck' },
  { id: 'w-scarf-pink', name: 'Khăn hồng', price: 30, slot: 'neck' },
  { id: 'w-bow', name: 'Nơ cài đầu', price: 40, slot: 'head' },
  { id: 'w-bell', name: 'Chuông vàng', price: 60, slot: 'neck' },
  { id: 'w-glasses', name: 'Kính tròn', price: 70, slot: 'face' },
  { id: 'w-beanie', name: 'Mũ len', price: 80, slot: 'head' },
  { id: 'w-wreath', name: 'Vòng hoa', price: 90, slot: 'head' },
  { id: 'w-shades', name: 'Kính râm', price: 100, slot: 'face' },
  { id: 'w-nonla', name: 'Nón lá', price: 120, slot: 'head' },
  { id: 'w-crown', name: 'Vương miện', price: 500, slot: 'head' },
] as const satisfies readonly { id: string; name: string; price: number; slot: Slot }[];

export const SLOT_NAMES: Record<Slot, string> = { head: 'Trên đầu', face: 'Trên mặt', neck: 'Ở cổ' };

export type DecorId = (typeof DECOR)[number]['id'];
export type WearId = (typeof WEAR)[number]['id'];
export type ItemId = DecorId | WearId;
export type Item = { id: ItemId; name: string; price: number; slot?: Slot };

const ALL: readonly Item[] = [...DECOR, ...WEAR];

export const itemOf = (id: string): Item | undefined => ALL.find((item) => item.id === id);

/** Trúc đang mặc gì; chỗ để trống là không mặc. */
export type Outfit = Partial<Record<Slot, WearId>>;
