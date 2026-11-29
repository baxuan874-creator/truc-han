// So âm của hai từ: câu nghe không được có hai lựa chọn đọc giống nhau (他 và 她).

/** Pinyin bỏ khoảng trắng và dấu nối, vẫn giữ dấu thanh. */
export const soundOf = (pinyin: string): string =>
  pinyin.toLocaleLowerCase().replace(/[\s'’·-]/g, '');
