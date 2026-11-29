import { THEMES, type ThemeSetting } from './settings';

// Bản chép nhỏ để đổi màu ngay khi mở app; nơi lưu chính vẫn là IndexedDB.
const CACHE_KEY = 'truc-han:theme';
const BAR_COLORS = { light: '#FFFDF8', dark: '#121A1C' } as const;

export function applyTheme(theme: ThemeSetting): void {
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset['theme'];
  else root.dataset['theme'] = theme;

  // Màu thanh trạng thái của điện thoại.
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const own = meta.media.includes('dark') ? 'dark' : 'light';
    meta.content = BAR_COLORS[theme === 'system' ? own : theme];
  });

  try {
    localStorage.setItem(CACHE_KEY, theme);
  } catch {
    // Trình duyệt chặn localStorage thì bỏ qua.
  }
}

export function readCachedTheme(): ThemeSetting {
  try {
    const value = localStorage.getItem(CACHE_KEY);
    return THEMES.find((theme) => theme === value) ?? 'system';
  } catch {
    return 'system';
  }
}
