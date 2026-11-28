import { describe, expect, it } from 'vitest';
import { TABS } from './tabs';

describe('thanh điều hướng', () => {
  it('có đúng 5 tab theo thứ tự thiết kế', () => {
    expect(TABS.map((tab) => tab.label)).toEqual(['Học', 'Ôn', 'Luyện', 'Kho', 'Tôi']);
  });

  it('mỗi tab có mã và đường dẫn riêng', () => {
    expect(new Set(TABS.map((tab) => tab.id)).size).toBe(TABS.length);
    expect(new Set(TABS.map((tab) => tab.path)).size).toBe(TABS.length);
  });

  it('tab đầu tiên là trang chủ', () => {
    expect(TABS[0]?.path).toBe('/');
  });
});
