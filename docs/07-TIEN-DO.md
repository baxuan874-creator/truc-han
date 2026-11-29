# 07. Tiến độ

## Hiện tại
- Việc tiếp theo: **xác nhận T04** (Actions xanh, thử làm sai dữ liệu thấy đỏ), đạt thì đánh [x] và làm **T05**
- Địa chỉ kho: `https://github.com/baxuan874-creator/truc-han`
- Địa chỉ app: `https://baxuan874-creator.github.io/truc-han/`
- Điện thoại đang dùng: Android, dùng app bằng **Cốc Cốc** (dữ liệu học nằm trong trình duyệt này)

## Quyết định đã chốt
- PWA trên GitHub Pages; React + TypeScript + Vite; không máy chủ.
- HSK 3.0 đề cương 2025; chữ giản thể; giao diện tiếng Việt.
- Tên tạm "Trúc Hán", linh vật gấu trúc đỏ.
- Nội dung sinh bài tập tự động.
- Dữ liệu: bản app đã phát hành thì không sửa `version(1)` trong `db.ts`; đổi cấu trúc phải thêm phiên bản mới. Đổi cấu trúc file sao lưu phải tăng `BACKUP_FORMAT`.
- Bảng `cards`, `attempts`, `lessonProgress`, `daily`, `notebook` thêm ở việc nào dùng tới; thêm bảng người học thì đưa luôn vào sao lưu.

- Nội dung: câu và tên riêng (`names`) nằm trong file unit; mã `s:hsk1-u01-001`, `g:hsk1-...`; thanh nhẹ trong mã từ ghi số 5.
- Pinyin được đối chiếu với danh sách đề cương và pinyin của từng từ; chưa dùng pinyin-pro.

## Danh sách việc ([ ] chưa, [~] đang, [x] xong)
- [x] T00
- [x] T01  [x] T02  [x] T03
- [~] T04  [ ] T05  [ ] T06  [ ] T07  [ ] T08
- [ ] T09  [ ] T10  [ ] T11  [ ] T12  [ ] T13  [ ] T14  [ ] T15
- [ ] T16  [ ] T17  [ ] T18  [ ] T19  [ ] T20
- [ ] T21  [ ] T22  [ ] T23  [ ] T24
- [ ] T25  [ ] T26  [ ] T27  [ ] T28  [ ] T29  → v1.0
- [ ] T30  [ ] T31  [ ] T32  [ ] T33  [ ] T34  [ ] T35
- [ ] T36  [ ] T37  [ ] T38  [ ] T39  [ ] T40  [ ] T41  [ ] T42

## Nội dung (số unit đã xong / đã soát)
(HSK1 unit 1 đang là bản mẫu draft, chưa tính.)
Phát âm 0/3 · HSK1 0/10 · HSK2 0/6 · HSK3 0/13 · HSK4 0/20 · HSK5 0/32 · HSK6 0/36

## File mã chính (đường dẫn – chức năng)
- `package.json` – thư viện, lệnh `check` và `build`
- `tsconfig.json`, `index.html` – cấu hình và trang gốc
- `vite.config.ts` – cấu hình đóng gói và PWA (tên, biểu tượng, file lưu offline)
- `src/main.tsx` – khởi động app
- `src/app/startApp.ts` – việc làm khi mở app (màu, xin giữ dữ liệu)
- `src/app/App.tsx` – chuyển trang (HashRouter)
- `src/app/Layout.tsx` – khung: đầu trang, nội dung, thanh dưới
- `src/app/NavBar.tsx`, `TabIcon.tsx` – thanh 5 tab và biểu tượng
- `src/app/tabs.ts` (+ `tabs.test.ts`) – danh sách tab
- `src/app/TabPage.tsx` – trang tạm của mỗi tab
- `src/app/UpdatePrompt.tsx` – thông báo "sẵn sàng offline" và "Có bản mới"
- `src/app/tokens.css`, `global.css` – màu sáng/tối, kiểu chung
- Kiểu dáng riêng: `src/app/*.module.css`
- `public/` – biểu tượng app (`favicon.svg` và 4 file PNG)
- `src/core/db/db.ts`, `settingsRepo.ts`, `persist.ts` – IndexedDB (`truc-han`), đọc ghi, giữ dữ liệu
- `src/core/settings/settings.ts`, `theme.ts` – kiểu cài đặt, đổi giao diện
- `src/core/backup/backup.ts`, `reminder.ts` (+ `backup.test.ts`) – xuất, nhập, nhắc sao lưu 7 ngày
- `src/core/content/types.ts` – kiểu dữ liệu từ, câu, ngữ pháp, bài, unit
- `src/core/pinyin/pinyin.ts` (+ test) – tách âm tiết, đổi pinyin sang dạng số
- `content/words/`, `grammar/`, `units/` – nội dung (hiện có HSK1 unit 1 mẫu, 12 từ, draft)
- `content/syllabus/hsk1.tsv` (+ `SOURCE.md`) – 300 mục từ HSK1 đề cương 2025
- `scripts/validate/` – kiểm tra nội dung: `schema`, `load`, `wordRules`, `sentenceRules`, `unitRules`, `validate`, `hanzi` (+ `content.test.ts`, `rules.test.ts`); chạy cùng `npm run check`
- `src/features/profile/` – trang Tôi: `ProfilePage`, `SettingsSection`, `BackupSection`, `ChoiceGroup`, `useSettings`, `useBackup`, `downloadFile`, `profile.module.css`

## Phiên bản thư viện
react 19.2.8 · react-dom 19.2.8 · react-router 8.5.3 · typescript 6.0.3 · vite 8.3.8 · vite-plugin-pwa 2.0.0 (MIT) · vitest 5.1.2 · dexie 4.4.7 (Apache-2.0) · fake-indexeddb 6.2.8 (chỉ để kiểm thử) · @types/react 19.2.17 · @types/react-dom 19.2.3 · @types/node 26.6.3
(Actions dùng Node 24.)

## Lỗi còn tồn
- Chưa có `package-lock.json` (file khóa phiên bản của thư viện phụ), nên Actions tự chọn phiên bản thư viện phụ mỗi lần cài.
- Kiểm tra chữ phồn thể mới dùng danh sách chữ hay gặp, chưa đầy đủ (hoàn thiện ở T25).
- Trang "Nguồn dữ liệu" trong app chưa có; phải ghi công harukicoder/hsk30 (MIT) trước khi hiển thị dữ liệu này.
- Unit mẫu chưa được soát (draft), mới có 2 bài, chưa đủ 5 bài; T27 soạn đủ.

## Nhật ký (ngày – việc – ghi chú ngắn)
- 29/11/2026 – T01 – đạt trên điện thoại.
- 29/11/2026 – T02 – giao PWA: biểu tượng, lưu offline, thông báo cập nhật; chưa chạy build, chờ Actions xanh và thử trên điện thoại.
- 29/11/2026 – T02 – người dùng báo đạt.
- 29/11/2026 – T03 – giao dữ liệu, cài đặt, sao lưu; chờ Actions xanh và thử trên điện thoại.
- 29/11/2026 – T03 – người dùng báo đạt.
- 29/11/2026 – T04 – giao mô hình dữ liệu, bộ kiểm tra, unit mẫu; chờ Actions xanh.
