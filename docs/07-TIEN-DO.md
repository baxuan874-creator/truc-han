# 07. Tiến độ

## Hiện tại
- Việc tiếp theo: **xác nhận T20** (Actions xanh; có Trúc ở tab Học và màn kết thúc; mở được Vườn trúc và Huy hiệu), đạt thì đánh [x] và làm **T21**
- Kho âm thanh: `https://github.com/baxuan874-creator/truc-han-audio` (trang: `https://baxuan874-creator.github.io/truc-han-audio/`)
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
- Pinyin được đối chiếu với danh sách đề cương và pinyin của từng từ; pinyin-pro chỉ dùng để đổi chữ máy nghe được ở E13 (T13), không dùng để kiểm tra nội dung.
- Bài đang làm dở lưu ở bảng `meta` (khóa `session:<mã bài>`), riêng máy này, không vào sao lưu; chưa đổi cấu trúc dữ liệu.
- Câu sai quay về cuối bài tối đa **2 lần** (làm tối đa 3 lượt, con số ở `lesson/retry.ts`), áp dụng cả lượt luyện âm; "đúng ngay lần đầu" tính theo lượt trả lời đầu tiên. Cuối bài hiện %, số câu đúng/tổng, số câu làm lại đúng và vẫn chưa đúng (đổi ở T12 theo yêu cầu người dùng).
- E04: mỗi cột chạm một ô, đủ ba ô thì chấm ngay; nhầm một lần là tính sai cả câu. Cột pinyin luôn hiện (là đề bài), nghĩa bỏ phần trong ngoặc.
- E05, E06: chạm mảnh để thêm, chạm lại để bỏ; có 2 mảnh gây nhiễu; E06 mỗi tiếng Việt một mảnh. Câu có dấu phẩy chưa đưa vào E05, E06 vì có thể đúng nhiều thứ tự.
- E07: che một từ mới của bài (ưu tiên từ ngữ pháp), 3–4 lựa chọn, kèm nghĩa tiếng Việt của câu.
- Sinh bài (T08, con số ở `generator/rules.ts`): mỗi bài 12–16 câu chấm điểm (thẻ E01 không tính). Thứ tự: ôn tối đa 3 từ cũ → giới thiệu từng cặp từ rồi hỏi → ghép cặp → E07 → E06 → E05. Mỗi từ mới được luyện ít nhất 2 lần (kiểm thử tới 10 từ mới/bài); không quá 2 câu cùng dạng liền nhau; hai nghĩa trùng nhau không cùng làm lựa chọn.
- Âm thanh (T09): giọng máy `speechSynthesis` tiếng phổ thông (ưu tiên đại lục, không dùng giọng Quảng Đông); thường 1.0, chậm 0.6. Tự đọc ở E01, E08, E09.
- E08: nghe một từ, chọn nghĩa hoặc chữ; không có hai lựa chọn đọc giống nhau; không hỏi riêng trợ từ, hậu tố (máy dễ đọc sai khi đứng một mình). E09: nghe câu rồi xếp mảnh chữ Hán, nhận cả câu có dấu phẩy.
- Câu nghe: pinyin chỉ hiện sau khi chấm. Mỗi bài 1–2 câu E08 và 1–2 câu E09, vẫn trong 12–16 câu.
- "Hiện chưa nghe được": bỏ câu nghe còn lại, tắt tự đọc 15 phút (bảng `meta`, khóa `listenPausedUntil`, không vào sao lưu); câu bỏ qua chưa trả lời thì không tính điểm.
- Kho bản ghi (T10): kho riêng `truc-han-audio` tự chép trọn bộ 64 kbps từ `hugolpz/audio-cmn` (cố định ở commit `f759a0f`), không đưa file âm thanh vào kho app. File đặt tên theo chữ Hán (`words/老师.mp3`) và âm tiết (`syllables/hao3.mp3`), không theo mã nội dung như file 04, để thêm bài mới không phải tạo lại kho. Câu tạo bằng Kokoro đặt tên theo mã băm (xem T15).
- Phát âm thanh (`core/audio/player.ts`): có bản ghi trùng cả chuỗi (bỏ dấu câu hai đầu) thì phát bản ghi, chậm 0.75; không có, lỗi hoặc chờ quá 2,5 giây thì dùng giọng máy. Câu nhiều từ dùng giọng máy.
- File đã nghe được giữ trong Cache API (`truc-han-audio-v1`), có nút "Tải để nghe offline" ở tab Tôi; không đổi cấu trúc dữ liệu người học. Khóa học nhiều unit thì đổi sang tải theo unit.
- Người đọc / máy đọc (T11): cài đặt `voiceSource` (mặc định người đọc). Người đọc: bản ghi, thiếu thì giọng máy. Máy đọc: giọng điện thoại cho từ và câu. Âm tiết lẻ luôn là bản ghi người thật vì giọng máy chỉ đọc được chữ Hán. File sao lưu lên loại 2, vẫn nhập được file loại 1.
- Bảng pinyin (T11): chọn nhóm phụ âm đầu, chạm âm nghe thanh 1, đổi thanh ở khung dưới; có đủ bốn thanh cho mọi âm dù vài tổ hợp không có chữ thật. Bản ghi jù trong kho nguồn tên là `jv4`.
- E10, E11 (T11): lượt 10 câu ở tab Luyện, câu sai quay lại cuối (tối đa 2 lần), không lưu giữa chừng, chưa tính XP; đưa vào bài học khi làm chặng phát âm (T26). E10: 6–10 âm tiết lẻ, tối đa 4 từ hai chữ (bỏ từ có 3+3, 一, 不; thanh nhẹ giữ nguyên). E11: 6 nhóm cặp âm, hai âm trong cặp cùng thanh, chấm xong chạm ô để nghe so sánh.
- E12 (T12): mỗi bài thêm 2 câu đọc theo ở cuối (1 từ, 1 câu), ngoài 12–16 câu chấm điểm; người học tự đánh giá "giống / chưa giống", không tính vào %, chưa giống thì từ mới vào danh sách cần ôn. Câu sai làm lại vẫn xếp sau cùng, tức là sau câu đọc theo.
- Ghi âm (T12): MediaRecorder, tối đa 15 giây, chỉ giữ trong bộ nhớ (không lưu, không gửi đi), sang câu khác là xóa. "Hiện chưa nói được" tắt câu nói 15 phút (bảng `meta`, khóa `speakPausedUntil`, không vào sao lưu).
- Tab Luyện có lượt "Đọc theo" 8 câu (`#/luyen/doc`), không lưu, chưa tính XP.
- Đường cao độ và gợi ý thanh để T14. Dòng "đọc thành" (biến điệu) trên thẻ câu và mẹo đặt lưỡi chưa làm.
- E13 (T13): câu đọc theo dạng **câu** cuối mỗi bài chuyển thành E13, câu đọc theo dạng từ vẫn là E12; tổng số câu nói không đổi. Kết quả không tính vào %; đọc đạt một lần là đạt, có nút "Máy nghe sai, mình đọc đúng"; chưa đạt thì từ mới vào danh sách cần ôn.
- So kết quả E13 (`pinyin/heard.ts`): so từng chữ theo âm tiết **bỏ thanh điệu** (chữ đồng âm tính đúng), chữ số đổi sang chữ Hán, chọn cách hiểu khớp nhất trong 3 cách của máy. Đạt khi nghe ra đủ chữ và thừa tối đa 1 chữ; gần đúng từ 60%.
- E13 hỏi đồng ý một lần trước khi dùng vì âm thanh có thể được gửi tới dịch vụ của trình duyệt. Bật tắt ở tab Tôi. Lưu ở bảng `meta` (khóa `asr`), riêng máy này, không vào sao lưu; chưa đổi cấu trúc dữ liệu.
- Tự ẩn (con số ở `audio/asrState.ts`): không có API, hoặc trình duyệt từ chối dịch vụ, hoặc 2 lần liên tiếp lỗi mạng / không phản hồi khi đang có mạng → câu E13 làm bằng ghi âm như E12, lượt "Đọc cho máy nghe" bị ẩn; "Thử lại" ở tab Tôi. Mất mạng thì tạm dùng ghi âm. Không ghi âm và nhận dạng cùng lúc (tránh tranh micro).
- Tab Luyện thêm lượt "Đọc cho máy nghe" 8 câu (`#/luyen/may-nghe`), không lưu, chưa tính XP.
- Bản dịch câu (yêu cầu người dùng, 30/11): **bám sát chữ Hán**, không thêm xưng hô (em, con, cháu) hay tiếng đệm (ạ, à, nhé, đâu, đấy, lắm, thưa, xin) khi chữ Hán không có. Quy ước: 你 = bạn, 您 = ông/bà, 老师 = thầy/cô, 呢 = "còn … thì sao", 很 = rất (riêng câu tự nói mình khỏe thì "khỏe", xem ngữ pháp 呢). `scripts/validate/translationRules.ts` chặn các tiếng trên nếu nghĩa của từ trong câu không có tiếng đó. E06 cũng không đưa "chào" làm mảnh gây nhiễu ("chào tạm biệt" cũng đúng).
- Pinyin (yêu cầu người dùng, 30/11): chạm vào câu chữ Hán để hiện, chạm lần nữa để ẩn. "Luôn hiện" và "Chạm mới hiện" chỉ khác trạng thái lúc đầu; "Ẩn" thì không hiện. Sang câu mới trở về theo cài đặt. Pinyin trên mảnh và ô lựa chọn không đổi theo lần chạm.
- Chấp nhận nhiều cách dịch đúng (người dùng đồng ý, 30/11): một câu được có thêm các bản dịch đúng khác, bài dịch (E06) chấm đúng nếu khớp một trong số đó. Mọi bản dịch vẫn theo quy tắc bám sát chữ Hán. Làm ở việc **T26-b**, trước T27; chưa làm.
- Không làm nút "Báo lỗi" trong app (người dùng quyết, 30/11; thay bước 5 của quy trình nội dung ở file 05): thấy sai thì gửi ảnh chụp màn hình cho Claude.
- Đường cao độ (T14, `core/pitch/`): đo ngay trên máy bằng YIN, khung 40ms bước 10ms; chỉ cho từ **1–2 âm tiết** ở E12 và trang `#/luyen/thanh`. Mẫu là hình vẽ chuẩn của thanh (thang 1–5, file 04), không đo từ tiếng mẫu. Chỉ khuyên, không chấm điểm, không đổi kết quả tự đánh giá; không đủ rõ thì báo "chưa đo được". Thanh cần đọc đã tính biến điệu 3+3, 不, 一 và ghi "đọc thành" trong lời khuyên.
- Hiệu chỉnh giọng (T14): nút ở trang "Đọc thanh điệu" (đọc mā má mǎ mà), chưa bắt buộc ở lần đầu như file 04 (chờ người dùng ý kiến). Chưa hiệu chỉnh thì chỉ so dáng. Lưu ở bảng `meta` (khóa `voice`), riêng máy này, không vào sao lưu; chưa đổi cấu trúc dữ liệu.
- Tiếng câu (T15): `scripts/audio/sentences.py` chạy trong Actions của kho `truc-han-audio`, model `hexgrad/Kokoro-82M-v1.1-zh` cố định ở commit `01e7505`, giọng app `zf_001` (nữ), tốc độ 0.9, MP3 64 kbps. Tên file `sentences/<mã băm 16 ký tự>.mp3`; mã đổi khi đổi chữ, giọng, tốc độ hay model nên máy không phát nhầm file cũ. `index.json` vẫn loại 1, thêm mục `sentences` (khóa là câu bỏ dấu câu hai đầu). Chữ đã có bản ghi người thật thì dùng bản người thật.
- "Người đọc" (mặc định) gồm cả tiếng câu Kokoro; "Máy đọc" vẫn chỉ dùng giọng điện thoại.
- Thêm hoặc sửa câu trong kho app xong phải vào kho `truc-han-audio` → Actions → "Tao kho am thanh" → Run workflow (không tự chạy).
- Ôn tập (T16, `core/srs/`, con số ở `srs/rules.ts`): ts-fsrs 5.4.2 (chưa dùng bản 6.x vì mới ra, đổi nhiều cách dùng), mức nhớ mong muốn 90%, không dùng bước học vài phút, không xáo ngẫu nhiên khoảng cách. Lịch tính theo **ngày giờ máy**: thẻ hẹn ngày nào thì cả ngày đó đều ôn được.
- Thẻ tạo khi **học xong bài**, hẹn ngày hôm sau: thẻ nhìn chữ → nghĩa (E02) và nghe → nghĩa (E08; trợ từ, hậu tố không có thẻ nghe). Thẻ nhớ – nói (thẻ lật, tự đánh giá) mở khi thẻ đọc được hẹn cách ít nhất 7 ngày. Thẻ viết để T22. Học lại bài không đổi lịch thẻ đã có.
- Chấm thẻ: đúng = "Nhớ" (Good), sai = "Quên" (Again). Chỉ lần trả lời đầu tiên đổi lịch và được lưu ngay; câu sai làm lại cuối lượt tối đa 2 lần.
- Tab Ôn tối đa 60 thẻ/ngày, thẻ hẹn lâu nhất trước; lượt ôn ở `#/on/lam`, chưa tính XP.
- Ôn nhanh đầu bài: hỏi trước các từ cũ có thẻ đọc đến hạn (tối đa 3), thiếu thì lấy từ cũ khác; kết quả đổi lịch thẻ đọc khi học xong bài, không tính vào giới hạn 60. Từ ôn của bài đang dở lưu ở bảng `meta` (khóa `review:<mã bài>`).
- Dữ liệu lên `version(2)`: thêm bảng `cards` và `attempts` (mỗi dòng là một lần trả lời làm đổi lịch). File sao lưu lên loại 3; khôi phục file cũ hơn thì giữ nguyên thẻ đang có trên máy.
- Sổ lỗi sai (T17, `core/notebook/`, con số ở `entry.ts`): ghi câu máy chấm sai trong bài học (ghi khi **học xong bài**) và thẻ quên ở tab Ôn. Câu chọn đáp án, ghép cặp ghi **từ**; câu xếp mảnh (E05, E06, E09) ghi **cả câu** và hỏi lại đúng dạng đó. Câu đọc theo và lượt luyện ở tab Luyện không ghi.
- Mục ra khỏi sổ khi ôn đúng ngay lần đầu ở **2 ngày khác nhau** (trong sổ lỗi), sai lại thì đếm lại. "Sai N ngày": nhiều lần sai trong một ngày đếm một. Từ sai từ 3 ngày là "hay quên": xem lại thẻ từ (Hán Việt, câu ví dụ) trước khi hỏi.
- Lượt ôn từ lỗi (`#/on/loi`) tối đa 12 câu, mục sai nhiều được chọn trước; câu hỏi về từ đổi dạng E02, E07, E03, E08 theo số lần. Không đổi lịch FSRS, chưa tính XP, không lưu giữa chừng (kết quả lần đầu lưu ngay).
- Dữ liệu lên `version(3)`: thêm bảng `notebook`. File sao lưu lên loại 4; khôi phục file cũ hơn thì giữ sổ đang có trên máy.
- Lộ trình và mở khóa (T18, `core/path/`): đi tuần tự bài 1 → bài 2 → … → kiểm tra unit → unit sau. Bài học chỉ cần học xong là qua; kiểm tra phải đúng ngay **từ 80%** (không làm tròn lên). Đã đạt hoặc đã học thì luôn mở lại được; lần sau làm kém không khóa lại. Bài học xong trước T18 được nhận ra khi mọi từ mới của bài đã có thẻ.
- Kiểm tra unit (`#/kiem-tra/<mã unit>`, con số ở `generator/testRules.ts`): 20 câu trộn E02–E09 (1 ghép cặp, 4 nghe từ, 3 câu mỗi dạng E05, E06, E07, E09, còn lại E02, E03); không có câu nói. Mỗi câu làm một lần, vẫn hiện đúng/sai ngay. Mỗi lần làm lại ra đề khác; thoát giữa chừng thì làm tiếp đề đó. Câu nghe bỏ qua không tính điểm. Câu sai vào sổ lỗi; không đổi lịch FSRS, chưa tính XP. Truyện ngắn thêm ở T23.
- Ôn phần yếu (`#/on-unit/<mã unit>`): hiện khi chưa đạt; tối đa 8 từ (xem thẻ, hỏi nghĩa, hỏi chữ) cộng câu sai làm lại đúng dạng, tổng tối đa 16 câu chấm. Không bắt buộc ôn trước khi kiểm tra lại.
- Dữ liệu lên `version(4)`: thêm bảng `lessonProgress`. File sao lưu lên loại 5; khôi phục file cũ hơn thì giữ kết quả đang có trên máy.
- XP (T19, `core/daily/`, con số ở `daily/rules.ts`): bài mới 10, học lại 5; qua kiểm tra unit lần đầu 10, qua lại 5, trượt 0; bài học hoặc kiểm tra đúng hết ngay lần đầu +5; ôn phần yếu 5; một lượt ở tab Luyện 5; cứ 10 thẻ trả lời lần đầu trong ngày (tab Ôn và sổ lỗi gộp chung) +5. Tài liệu chỉ quy định bài mới, đúng hết, ôn 10 thẻ; các mức còn lại Claude đặt thêm, người dùng muốn đổi thì sửa ở `rules.ts`. Bài xong trước T19 không được tính bù XP.
- Chuỗi ngày: ngày có ít nhất một lượt làm xong hoặc có XP thì được tính, không cần đạt mục tiêu. Cứ 7 ngày trong chuỗi được 1 lá chắn, giữ tối đa 2, tự dùng cho ngày nghỉ (ngày được giữ không cộng vào số ngày); nghỉ quá số lá chắn thì làm lại từ đầu. Chuỗi không lưu sẵn, tính lại từ bảng `daily`. Ngày theo giờ máy; lượt kéo qua nửa đêm tính cho ngày lúc làm xong.
- Nhiệm vụ ngày: 3 việc khác nhóm, chọn cố định theo ngày từ 9 việc (`daily/quests.ts`), lưu trong dòng của ngày; việc "Ôn 10 thẻ" chỉ giao khi đầu ngày có từ 10 thẻ đến hạn. Làm xong không cộng thêm XP. Nhiệm vụ viết chữ, đọc truyện thêm ở T22, T23.
- Lượt ôn, ôn từ lỗi, luyện tập chỉ tính khi làm đến màn kết thúc (riêng XP và chuỗi từ mỗi 10 thẻ tính ngay). Lượt luyện nói bỏ qua quá nửa không tính. Trang "Đọc thanh điệu" không tính.
- Thanh 🔥 ⭐ 🎯 ở đầu mọi trang có tab, chạm mở `#/hom-nay`. Mục "HSK1 ▾" ở phác thảo chưa làm. Chế độ "Thử thách" 3 tim chưa làm.
- Thẻ đến hạn trên 60: tab Học khuyên ôn trước, không khóa bài.
- Dữ liệu lên `version(5)`: thêm bảng `daily`. File sao lưu lên loại 6; khôi phục file cũ hơn thì giữ XP và chuỗi đang có trên máy.
- Linh vật (T20, `features/mascot/`): Trúc vẽ SVG riêng, 4 vẻ chào, vui, buồn, cổ vũ. Cuối lượt đúng ngay lần đầu từ 80% thì vui, từ 50% thì cổ vũ, thấp hơn thì buồn (con số ở `core/mascot/mood.ts`). Ở tab Học đứng cạnh chặng đang học; trang Hôm nay có lời chào.
- Huy hiệu (T20, `core/badges/`): 19 huy hiệu, tính lại từ `daily`, `lessonProgress`, `cards` nên không thêm bảng. Huy hiệu chuỗi tính theo chuỗi dài nhất; XP và các bộ đếm chỉ có từ T19. Huy hiệu đã báo lưu ở bảng `meta` (khóa `badgesSeen`), riêng máy này, không vào sao lưu (khôi phục sang máy khác thì được báo lại). Mã huy hiệu đã phát hành thì không đổi. Trang `#/huy-hieu`, vào từ tab Tôi và trang Hôm nay.
- Vườn trúc (T20, `core/garden/`, con số ở `garden.ts`): mỗi unit một cây; lớn theo số bài đã học (đất trống → mầm → non → lớn), đạt kiểm tra thì nở hoa. Màu theo tỉ lệ thẻ quá hạn của unit (hẹn trước hôm nay): tới 20% xanh tốt, tới 50% hơi khát, hơn nữa lá úa; cây không chết. Cảnh vật mở theo tổng XP: 50 đá, 150 đèn lồng, 300 ao sen, 600 cầu gỗ, 1000 đình, 2000 trăng. Các mốc này và danh sách huy hiệu do Claude đặt, người dùng muốn đổi thì sửa. Trang `#/vuon`.
- Hiệu ứng (T20): mưa lá trúc khi lượt đạt từ 80% hoặc đạt kiểm tra, điểm và XP nảy lên, huy hiệu mới đóng dấu, chữ "đúng" nảy nhẹ. Máy bật giảm chuyển động thì tắt hết. Không thêm âm thanh.

## Danh sách việc ([ ] chưa, [~] đang, [x] xong)
- [x] T00
- [x] T01  [x] T02  [x] T03
- [x] T04  [x] T05  [x] T06  [x] T07  [x] T08
- [x] T09  [x] T10  [x] T11  [x] T12  [x] T13  [x] T14  [x] T15
- [x] T16  [x] T17  [x] T18  [x] T19  [~] T20
- [ ] T21  [ ] T22  [ ] T23  [ ] T24
- [ ] T25  [ ] T26  [ ] T26-b (nhiều cách dịch đúng)  [ ] T27  [ ] T28  [ ] T29  → v1.0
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
- `scripts/validate/` – kiểm tra nội dung: `schema`, `load`, `wordRules`, `sentenceRules`, `unitRules`, `validate`, `hanzi`, `translationRules` (+ `content.test.ts`, `rules.test.ts`); chạy cùng `npm run check`
- `src/features/profile/` – trang Tôi: `ProfilePage`, `SettingsSection`, `BackupSection`, `CreditsSection`, `ChoiceGroup`, `useSettings`, `useBackup`, `downloadFile`, `profile.module.css`
- `src/app/button.module.css` – nút nổi dùng chung
- `src/core/content/repo.ts` – nạp nội dung vào app, tìm bài
- `src/core/lesson/exercise.ts`, `session.ts` (+ test) – kiểu bài tập, trạng thái lượt làm bài; `retry` (giới hạn làm lại), `summary` (tổng kết), `sessionParse`, `signature` (đọc bản lưu)
- `src/core/generator/lessonBuilder.ts` (+ test) – bộ sinh bài theo quy tắc; `rules.ts` (con số), `order.ts`, `practice.ts`
- `src/core/generator/wordExercises.ts` (+ test) – sinh E02–E04, E08
- `src/core/generator/sentencePicker.ts`, `sentenceExercises.ts` (+ test), `vietnamese.ts`, `random.ts` – chọn câu, sinh E05–E07, E09, mảnh tiếng Việt, xáo trộn
- `src/core/generator/testData.ts` – nội dung giả cho kiểm thử
- `src/core/lesson/blank.ts` – tìm chỗ trống trong câu
- `src/core/content/meaning.ts` – nghĩa rút gọn cho ô hẹp
- `src/core/pinyin/ruby.ts` (+ test) – ghép pinyin lên từng chữ
- `src/core/db/sessionRepo.ts` (+ test) – lưu bài đang làm dở
- `src/core/audio/` – dịch vụ âm thanh: `speech` (đọc thường, chậm), `voices` (chọn giọng), `sound` (so âm), `listenPause` (+ `speech.test.ts`)
- `src/core/db/listenRepo.ts` – lúc hết tạm tắt câu nghe, câu nói
- `src/core/audio/recorder.ts` (+ test) – ghi âm
- `src/core/generator/speakExercises.ts` – sinh E12, E13; `src/core/phonics/speakRound.ts` (+ test) – lượt đọc theo, lượt đọc cho máy nghe
- `src/features/speak/` – `SpeakStep` (chọn màn cho câu nói), `SpeakPanel` (E12), `AsrPanel`, `AsrConsent`, `AsrResult` (E13), `useRecorder`, `useRecognizer`, `useAsr`, `asrText`, `speak.module.css`
- `src/core/audio/recognizer.ts` (+ test) – nhận dạng giọng nói; `asrState.ts` (+ test) – bật, tắt, tự ẩn; `src/core/db/asrRepo.ts` – lưu trạng thái
- `src/core/pinyin/heard.ts` (+ test), `digits.ts`, `toPinyin.ts` – so câu máy nghe được
- `src/features/profile/AsrSection.tsx` – mục "Chấm đọc bằng máy" ở tab Tôi
- `src/core/pitch/` – `yin` (đo cao độ), `contour` (đường từng âm tiết), `expected` (thanh cần đọc, biến điệu), `tones` (dáng mẫu, lời khuyên), `voice` (hiệu chỉnh), `analyze` (gộp) (+ `pitch.test.ts`); `src/core/db/voiceRepo.ts`
- `src/features/speak/PitchPanel.tsx`, `PitchChart.tsx`, `useDecoded.ts`, `useVoiceProfile.ts`, `pitchText.ts`, `recordText.ts`, `pitch.module.css` – biểu đồ và gợi ý thanh
- `src/features/practice/TonePage.tsx`, `ToneTrainer.tsx`, `Calibration.tsx`, `RecordButton.tsx` – trang đọc thanh điệu (`#/luyen/thanh`)
- `src/features/practice/SpeakPage.tsx`, `SpeakPlayer.tsx` – hai lượt luyện nói ở tab Luyện
- `src/features/lesson/ScoreStats.tsx` (điểm cuối bài), `retryNote.ts` (báo còn mấy lần làm lại)
- `src/features/audio/` – `SoundButtons` (🔊 🐢), `useVoice`, `sound.module.css`
- `src/core/audio/player.ts` – chọn bản ghi hay giọng máy; `clipLibrary.ts` (kho bản ghi), `clipStore.ts` (lưu offline), `clips.ts` (+ `clips.test.ts`)
- `scripts/audio/buildStore.ts` (+ test) – tạo kho âm thanh, chạy trong Actions của kho `truc-han-audio`
- `src/features/audio/useClip.ts`, `src/features/profile/ClipSection.tsx` – mục "Âm thanh thu sẵn" ở tab Tôi
- `scripts/audio/sentences.py`, `requirements.txt` – tạo tiếng câu bằng Kokoro và trang nghe thử
- `src/features/profile/VoiceSection.tsx` – thử giọng đọc ở tab Tôi
- `src/core/audio/voiceSource.ts` – lựa chọn người đọc hay máy đọc đang dùng
- `src/core/phonics/` – `syllables` (bảng âm, đặt dấu thanh, tên bản ghi), `pairs` (cặp âm dễ nhầm), `drills` (sinh E10, E11), `run` (lượt luyện) (+ `phonics.test.ts`)
- `src/features/practice/` – tab Luyện: `PracticePage`; bảng pinyin (`#/luyen/bang-pinyin`): `PinyinTablePage`, `TonePanel`, `ToneGuide`, `useSyllable`; luyện âm (`#/luyen/nghe/<mã>`): `DrillPage`, `DrillPlayer`, `DrillQuestion`, `DrillSummary`
- `src/features/learn/` – tab Học: `LearnPage`, `UnitPath`, `PathStep`, `useLearn`, `unfinished`
- `src/core/path/` – `progress` (kết quả, điểm đạt), `path` (mở khóa) (+ `path.test.ts`); `core/db/progressRepo.ts` (+ test)
- `src/core/daily/` – XP, chuỗi, nhiệm vụ: `rules` (con số), `log` (sổ ngày, cộng XP), `streak` (chuỗi, lá chắn), `quests`, `snapshot` (tình hình, phần thưởng), `rounds` (đổi lượt làm bài thành kết quả) (+ `daily.test.ts`); `core/db/dailyRepo.ts` (+ test)
- `src/features/daily/` – `StatusBar` (đầu trang), trang `#/hom-nay` (`TodayPage`, `QuestList`, `WeekStrip`), thưởng cuối lượt (`RewardPanel`, `RoundReward`, `GoalBar`), `useDaily`; `features/learn/BacklogHint.tsx`
- `src/core/mascot/mood.ts` (+ test) – vẻ mặt và lời của Trúc; `src/features/mascot/` – `Mascot` (SVG), `MascotSays`, `Cheer`
- `src/core/badges/badges.ts` (+ test), `core/db/badgeRepo.ts` (+ test) – huy hiệu; `src/features/badges/` – `BadgesPage`, `BadgeCard`, `NewBadges`, `useBadges`
- `src/core/garden/garden.ts` (+ test), `core/db/gardenRepo.ts` – vườn trúc; `src/features/garden/` – `GardenPage`, `GardenScene`, `Bamboo`, `PlantCard`
- `src/features/effects/Confetti.tsx` – mưa lá trúc
- `src/core/db/plans.ts` – ba loại lượt làm bài (bài học, kiểm tra, ôn phần yếu)
- `src/core/generator/testBuilder.ts`, `weakBuilder.ts`, `testRules.ts` (+ `testBuilder.test.ts`) – sinh đề kiểm tra và bài ôn phần yếu
- `src/features/unit/` – `TestPage`, `TestSummary`, `WeakPage`
- `src/features/lesson/` – trình làm bài (đường dẫn `#/bai/<mã bài>`): `LessonPage`, `LessonPlayer`, `useLesson`, `useOpenPlan`, `useGate`, `useLeave`, `NoticeScreen`, `TopBar`, `WordCard` (E01), `ChoiceCheck` (E02, E03, E08), `MatchPairs` (E04), `TileOrder` (E05, E06, E09; `tiles.module.css`), `SkipListening`, `ClozeCheck` (E07), `FeedbackBar`, `ExitDialog`, `SummaryScreen`, `HanziText` (mỗi phần có file `.module.css`)
- `src/core/srs/` – ôn tập: `day` (ngày), `rules` (con số), `card`, `scheduler` (FSRS), `queue` (chọn thẻ, lịch), `session` (lượt ôn), `exercise`, `parse` (+ `srs.test.ts`, `session.test.ts`)
- `src/core/db/cardRepo.ts` (+ test) – ghi thẻ, chấm thẻ, ghi bài đã học; `lessonOpen.ts` – mở bài với từ đến hạn; `src/core/lesson/reviewed.ts` (+ test)
- `src/features/review/` – tab Ôn: `ReviewTab`, `CardSchedule`, `useOverview`; lượt ôn: `ReviewPage`, `ReviewPlayer`, `useReview`, `RecallCard`, `ReviewSummary`
- `src/core/notebook/` – sổ lỗi: `entry` (mục, quy tắc), `parse`, `round` (sinh lượt ôn) (+ `notebook.test.ts`); `core/lesson/mistakes.ts` (lỗi của lượt làm bài); `core/db/noteRepo.ts` (+ test)
- `src/features/notebook/` – `NotebookPanel`, `NoteRow` (ở tab Ôn), `useNotes`; lượt ôn từ lỗi: `NotebookPage`, `NotebookPlayer`, `useNoteRound`, `NotebookSummary`

## Phiên bản thư viện
react 19.2.8 · react-dom 19.2.8 · react-router 8.5.3 · typescript 6.0.3 · vite 8.3.8 · vite-plugin-pwa 2.0.0 (MIT) · vitest 5.1.2 · dexie 4.4.7 (Apache-2.0) · ts-fsrs 5.4.2 (MIT) · pinyin-pro 3.29.4 (MIT) · fake-indexeddb 6.2.8 (chỉ để kiểm thử) · @types/react 19.2.17 · @types/react-dom 19.2.3 · @types/node 26.6.3
(Actions dùng Node 24.)
Kho âm thanh (Python 3.12): torch 2.8.0 bản CPU · kokoro 0.9.4 (Apache-2.0) · misaki[zh] 0.9.4 · transformers 4.57.1 · huggingface_hub 0.36.2

## Lỗi còn tồn
- Bài học xong trước T16 chưa có thẻ: làm lại bài một lần để thêm.
- Thẻ tồn nhiều mới chỉ khuyên ôn trước, chưa tự giảm bài mới. Từ hay quên đã được xem lại bằng Hán Việt, câu khác trong sổ lỗi, nhưng chưa có mẹo nhớ (cần thêm vào nội dung).
- Đổi mã từ trong nội dung thì thẻ cũ của từ đó bị ẩn.
- `LessonPlayer.tsx` gần 200 dòng, tách phần chọn màn câu hỏi khi sửa lần tới.
- Lỗi của bài học trước T17 không có trong sổ; bài bỏ dở chỉ ghi lỗi khi học xong.
- Lượt ôn quên ở tab Ôn rồi làm đúng trong sổ lỗi không đổi lịch thẻ.
- Trong bài chưa có thẻ ngữ pháp, hội thoại (file 03).
- Chưa nghe soát bản ghi: cần nghe kỹ 呢, 们. Từ 不客气 không có bản ghi (dùng giọng máy).
- Chưa nghe soát bản ghi âm tiết (nhất là cặp u/ü, -n/-ng). Âm tiết chỉ nghe offline được sau khi đã nghe một lần (nút tải ở tab Tôi chỉ tải từ).
- Gợi ý phát âm trong bảng pinyin là so sánh gần đúng, chưa được người bản ngữ soát.
- Bản ghi đặt tên theo chữ Hán nên chữ đa âm (了, 长, 行, 还…) có thể đọc khác âm trong bài; soát khi thêm unit (T25, T27).
- Chưa có nút xóa bản ghi đã lưu; bản ghi người thật đã lưu không tự tải lại nếu kho đổi file cùng tên. File câu cũ vẫn nằm trên máy sau khi đổi giọng.
- Thư viện phụ của Kokoro (numpy, spacy…) chưa cố định phiên bản.
- Câu rất ngắn Kokoro có thể đọc kém; hai câu chỉ khác dấu câu cuối dùng chung một file.
- `session.ts` (hơn 200 dòng) và `lesson.module.css` hơi dài, tách tiếp khi sửa lần tới.
- Câu dài đọc bằng giọng máy nên "Mẫu rồi mình" phụ thuộc máy có báo đọc xong.
- E13 không chấm thanh điệu. Câu rất ngắn máy dễ nghe sai.
- T14 mới thử bằng tiếng giả, chưa thử với giọng người thật; các ngưỡng ở `pitch/tones.ts` có thể phải chỉnh theo máy thật.
- Câu từ 3 âm tiết chưa có đường cao độ. Từ hai âm tiết đọc liền, không có chỗ nhỏ tiếng thì báo "chưa tách được".
- Chưa có `package-lock.json` (file khóa phiên bản của thư viện phụ), nên Actions tự chọn phiên bản thư viện phụ mỗi lần cài.
- Kiểm tra chữ phồn thể mới dùng danh sách chữ hay gặp, chưa đầy đủ (hoàn thiện ở T25).
- "Nguồn dữ liệu" mới là một mục nhỏ ở tab Tôi; bổ sung khi thêm nguồn.
- Unit mẫu chưa được soát (draft), mới có 2 bài, chưa đủ 5 bài; T27 soạn đủ.
- Bản dịch unit 1 vừa sửa theo kiểu bám sát, chưa được người bản ngữ soát. 老师好 và 老师，您好 hiện cùng dịch là "Chào thầy/cô!".

- Unit chưa đủ 20 câu hỏi khác nhau thì đề kiểm tra ngắn hơn. Bỏ qua câu nghe làm đề ít câu tính điểm hơn.
- Chưa có cách nhảy unit (kiểm tra xếp lớp, T35).
- Chỉnh đồng hồ máy tới hoặc lùi làm XP rơi vào ngày khác; app không chống gian lận.
- Thời gian lượt luyện ở tab Luyện tính cả lúc ngồi chờ (chưa hiển thị ở đâu).

- Vườn trúc: cảnh chỉ vẽ 4 cây mới nhất, đủ mọi cây ở danh sách bên dưới. Chưa có sổ tay chữ Hán, câu chuyện xuyên suốt, thẻ văn hóa (docs/01).
- Biểu tượng huy hiệu là emoji nên hình khác nhau giữa các máy.
- `daily.module.css` gần 200 dòng, tách phần thưởng ra khi sửa lần tới.

## Nhật ký (ngày – việc – ghi chú ngắn)
- 29/11/2026 – T01 – đạt trên điện thoại.
- 29/11/2026 – T02 – giao PWA: biểu tượng, lưu offline, thông báo cập nhật; chưa chạy build, chờ Actions xanh và thử trên điện thoại.
- 29/11/2026 – T02 – người dùng báo đạt.
- 29/11/2026 – T03 – giao dữ liệu, cài đặt, sao lưu; chờ Actions xanh và thử trên điện thoại.
- 29/11/2026 – T03 – người dùng báo đạt.
- 29/11/2026 – T04 – giao mô hình dữ liệu, bộ kiểm tra, unit mẫu; chờ Actions xanh.
- 29/11/2026 – T04 – người dùng báo đạt.
- 29/11/2026 – T05 – giao trình làm bài, E01, bài giả; chờ Actions xanh và thử trên điện thoại.
- 29/11/2026 – T05 – người dùng báo đạt.
- 29/11/2026 – T06 – giao E02–E04; đã chạy kiểm thử phần tính và thử giao diện trên Chromium giả lập, chưa chạy đủ `npm run check`; chờ Actions xanh và thử trên điện thoại.
- 29/11/2026 – T06 – người dùng báo đạt.
- 29/11/2026 – T07 – giao E05–E07; đã chạy kiểm thử phần tính và thử giao diện trên Chromium giả lập, chưa chạy đủ `npm run check` và build; chờ Actions xanh và thử trên điện thoại.
- 29/11/2026 – T07 – người dùng báo đạt.
- 29/11/2026 – T08 – giao bộ sinh bài theo quy tắc; đã chạy kiểm thử phần sinh bài và lượt làm bài bằng công cụ chạy thay thế (không có Vitest), kiểm tra kiểu riêng bộ sinh; chưa chạy `npm run check`, build, giao diện; chờ Actions xanh và thử trên điện thoại.
- 29/11/2026 – T08 – Actions đỏ do lỗi kiểu ở file kiểm thử sinh bài (lần trước chưa kiểm tra kiểu file này); đã sửa, đã kiểm tra kiểu bộ sinh gồm cả file kiểm thử; chờ Actions xanh.
- 29/11/2026 – T08 – người dùng báo đạt.
- 29/11/2026 – T09 – giao giọng máy, E08, E09, nút chưa nghe được; kiểm thử bằng bun (không có Vitest, bỏ 2 file kiểm thử cần fake-indexeddb), kiểm tra kiểu bằng khai báo thay thế, thử giao diện trên Chromium với giọng giả; chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 29/11/2026 – T09 – người dùng báo đạt.
- 29/11/2026 – T10 – giao kho âm thanh và phát bản ghi người thật; đã chạy script tạo kho với dữ liệu thật, kiểm thử mới bằng bun, kiểm tra kiểu phần `core/audio` và script (TypeScript 6.0.2), thử mục âm thanh trên Chromium (không phải toàn app); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 30/11/2026 – T10 – người dùng báo đạt.
- 30/11/2026 – T11 – giao chọn người đọc / máy đọc, bảng pinyin, E10, E11; kiểm thử bằng bun (không có Vitest, bỏ 2 file kiểm thử cần fake-indexeddb), kiểm tra kiểu bằng TypeScript 6.0.3 với khai báo thay thế, đối chiếu đủ tên bản ghi âm tiết với kho nguồn, thử giao diện trên Chromium (bộ chuyển trang, cơ sở dữ liệu, giọng đọc và âm thanh đều giả); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 30/11/2026 – T11 – người dùng báo đạt.
- 30/11/2026 – T12 – giao ghi âm đọc theo (E12), giới hạn làm lại 2 lần, điểm cuối bài; 401 kiểm thử đạt bằng bun (không có Vitest, bỏ 2 file kiểm thử cần fake-indexeddb), kiểm tra kiểu bằng TypeScript 6.0.3 với khai báo thay thế, thử giao diện trên Chromium với micro giả (bộ chuyển trang, cơ sở dữ liệu giả, không có giọng đọc); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 30/11/2026 – T12 – người dùng báo đạt.
- 30/11/2026 – T13 – giao nhận dạng giọng nói (E13), tự ẩn nếu không hỗ trợ; 431 kiểm thử đạt bằng bun, 1 kiểm thử dùng pinyin-pro thật không chạy được vì chưa cài thư viện (bỏ 2 file kiểm thử cần fake-indexeddb); kiểm tra kiểu bằng TypeScript 6.0.3 với khai báo thay thế (không phát sinh lỗi mới so với bản T12); thử giao diện trên Chromium với bộ nhận dạng giả (bộ chuyển trang, cơ sở dữ liệu, pinyin-pro giả); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 30/11/2026 – T13 – Actions đỏ: 3 kiểm thử phát âm thanh (có từ trước) chờ bản ghi tải chưa đủ lâu; kiểm tra kiểu và 437 kiểm thử khác đạt. Đã sửa cách chờ (giả lập tải chậm thì bản cũ trượt, bản mới đạt). Cùng bản này: chạm ẩn hiện pinyin, dịch sát chữ Hán. Chạy bằng bun và Chromium giả lập, chưa chạy `npm run check`, build; chờ Actions xanh.
- 30/11/2026 – T13 – người dùng báo đạt (ảnh máy thật: đọc 您 chưa đúng, máy nghe ra 你; người dùng xác nhận mình đọc sai, không phải lỗi).
- 30/11/2026 – T14 – giao đường cao độ, gợi ý thanh, hiệu chỉnh giọng; 20 kiểm thử mới đạt bằng bun; kiểm thử cũ cho kết quả như trước khi sửa (một số không chạy được vì chưa cài thư viện); kiểm tra kiểu file mới bằng TypeScript 6.0.3 với khai báo thay thế; thử giao diện trên Chromium với micro giả (bộ chuyển trang, cơ sở dữ liệu giả); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 30/11/2026 – T14 – người dùng báo đạt.
- 30/11/2026 – T15 – giao tạo tiếng câu bằng Kokoro và phát trong app; script chạy thử với giọng giả và ffmpeg thật, 2 kiểm thử mới đạt bằng bun (các kiểm thử không chạy được vì chưa cài thư viện giống bản trước), kiểm tra kiểu phần `core/audio` bằng TypeScript 7.0.2 với khai báo thay thế; chưa chạy Kokoro, `npm run check`, build, giao diện; chờ Actions xanh và nghe thử.
- 30/11/2026 – T15 – người dùng báo đạt.
- 01/12/2026 – T16 – giao ôn tập FSRS; chạy 515 kiểm thử bằng bun với ts-fsrs, Dexie giả: 511 đạt, 2 trượt do môi trường (chưa cài pinyin-pro; cơ sở dữ liệu giả không xếp hàng giao dịch), 2 file kiểm tra nội dung không nạp được vì cần Vite; kiểm tra kiểu bằng TypeScript 6.0.3 với khai báo thay thế (không phát sinh lỗi mới so với bản trước); thử luồng học → ôn trên Chromium (bộ chuyển trang, cơ sở dữ liệu, FSRS giả); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 01/12/2026 – T16 – người dùng báo đạt.
- 01/12/2026 – T17 – giao sổ lỗi sai; chạy 527 kiểm thử bằng bun với Dexie, ts-fsrs giả và cách nạp nội dung thay thế: 526 đạt, 1 trượt do chưa cài pinyin-pro; kiểm tra kiểu bằng TypeScript 6.0.3 với khai báo thay thế (không phát sinh lỗi mới so với bản trước); thử luồng học → sổ lỗi → ôn trên Chromium (bộ chuyển trang, cơ sở dữ liệu giả); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 01/12/2026 – T17 – người dùng báo đạt.
- 01/12/2026 – T18 – giao bản đồ lộ trình, mở khóa, kiểm tra unit, ôn phần yếu; chạy 562 kiểm thử bằng bun với Dexie, ts-fsrs giả và cách nạp nội dung thay thế: 561 đạt, 1 trượt do chưa cài pinyin-pro; kiểm tra kiểu bằng TypeScript 6.0.3 với khai báo thay thế (không phát sinh lỗi mới so với bản trước); thử luồng khóa → học → kiểm tra trượt → ôn → đạt trên Chromium (bộ chuyển trang, cơ sở dữ liệu, FSRS giả, trả lời tự động); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 01/12/2026 – T18 – người dùng báo đạt.
- 01/12/2026 – T19 – giao XP, chuỗi ngày, lá chắn, nhiệm vụ, mục tiêu ngày; chạy 590 kiểm thử (gồm 28 kiểm thử mới) bằng bun với Dexie, ts-fsrs giả và cách nạp nội dung thay thế: 589 đạt, 1 trượt do chưa cài pinyin-pro; kiểm tra kiểu bằng TypeScript 6.0.3 với khai báo thay thế (không phát sinh lỗi mới so với bản trước); thử luồng học → luyện → qua nửa đêm → ôn → lá chắn trên Chromium (bộ chuyển trang, cơ sở dữ liệu, FSRS giả, trả lời tự động); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
- 01/12/2026 – T19 – người dùng báo đạt.
- 01/12/2026 – T20 – giao linh vật, huy hiệu, vườn trúc, hiệu ứng; chạy 605 kiểm thử (gồm 15 kiểm thử mới) bằng bun với Dexie, ts-fsrs giả và cách nạp nội dung thay thế: 604 đạt, 1 trượt do chưa cài pinyin-pro; kiểm tra kiểu bằng TypeScript 6.0.3 với khai báo thay thế (không phát sinh lỗi mới so với bản trước); xem giao diện trên Chromium màn 320–360px, sáng và tối, chế độ giảm chuyển động (bộ chuyển trang, cơ sở dữ liệu, FSRS giả); chưa chạy `npm run check`, build; chờ Actions xanh và thử trên điện thoại.
