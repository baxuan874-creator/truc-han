/// <reference types="node" />
// Tạo kho âm thanh từ hugolpz/audio-cmn. Chạy trong Actions của kho truc-han-audio:
//   node app/scripts/audio/buildStore.ts <thư mục audio-cmn> <thư mục kết quả>
// Chỉ dùng thư viện có sẵn của Node nên không cần npm install.
import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Ít hơn mức này nghĩa là nguồn đã đổi cấu trúc hoặc tải thiếu. */
export const MINIMUM = { words: 8000, syllables: 1600 };

/** Chỉ lấy tên toàn chữ Hán; mẫu câu kiểu "从_到_" không dùng tới. */
export const wordName = (file: string): string | null =>
  /^cmn-(\p{Script=Han}+)\.mp3$/u.exec(file.normalize('NFC'))?.[1] ?? null;

/** Âm tiết kèm số thanh, ví dụ "hao3"; "lv4" là lǜ. */
export const syllableName = (file: string): string | null =>
  /^cmn-(_?[a-z]+[1-5])\.mp3$/.exec(file)?.[1] ?? null;

function copyGroup(from: string, to: string, nameOf: (file: string) => string | null): string[] {
  mkdirSync(to, { recursive: true });
  const names: string[] = [];
  for (const file of readdirSync(from)) {
    const name = nameOf(file);
    if (name === null) continue;
    copyFileSync(join(from, file), join(to, `${name}.mp3`));
    names.push(name);
  }
  return names.sort();
}

const CREDITS = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kho âm thanh Trúc Hán</title>
</head>
<body>
<h1>Kho âm thanh Trúc Hán</h1>
<p>Bản ghi lấy từ <a href="https://github.com/hugolpz/audio-cmn">hugolpz/audio-cmn</a>,
giấy phép CC BY-SA
(kho nguồn không ghi số phiên bản).</p>
<ul>
<li>Từ và chữ: Yue Tan (bộ Shtooka cmn-caen-tan).</li>
<li>Âm tiết: Chen Wang.</li>
<li>Nén và đặt tên file: Hugo Lopez.</li>
</ul>
<p>Thay đổi ở đây: chép bản 64 kbps và bỏ tiền tố "cmn-" trong tên file; không sửa âm thanh.</p>
<h2>Tiếng đọc câu</h2>
<p>Máy tạo bằng
<a href="https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh">Kokoro-82M-v1.1-zh</a>
(giấy phép Apache 2.0; dữ liệu tiếng Trung do LongMaoData cung cấp).
<a href="nghe-thu.html">Trang nghe thử</a></p>
</body>
</html>
`;

export function buildStore(source: string, out: string, minimum = MINIMUM) {
  const words = copyGroup(join(source, '64k', 'hsk'), join(out, 'words'), wordName);
  const syllables = copyGroup(join(source, '64k', 'syllabs'), join(out, 'syllables'), syllableName);
  if (words.length < minimum.words || syllables.length < minimum.syllables) {
    throw new Error(`Thiếu file: ${words.length} từ, ${syllables.length} âm tiết.`);
  }
  writeFileSync(join(out, 'index.json'), JSON.stringify({ version: 1, words, syllables }));
  writeFileSync(join(out, 'index.html'), CREDITS);
  return { words: words.length, syllables: syllables.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [source, out] = process.argv.slice(2);
  if (!source || !out) throw new Error('Cách dùng: buildStore.ts <nguồn> <kết quả>');
  const done = buildStore(source, out);
  console.log(`Đã chép ${done.words} từ và ${done.syllables} âm tiết.`);
}
