import { createContext } from 'react';
import type { Outfit } from '../../core/shop/items';

/** Đồ Trúc đang mặc, dùng chung cho mọi chỗ vẽ Trúc. */
export const OutfitContext = createContext<Outfit>({});
