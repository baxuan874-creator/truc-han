// Nạp mọi file trong content/ (Vite/Vitest đọc giúp, không cần thư viện thêm).
const raw = import.meta.glob<string>('../../content/**/*.{json,tsv}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const contentFiles: Record<string, string> = Object.fromEntries(
  Object.entries(raw).map(([path, text]) => [path.replace('../../content/', ''), text]),
);
