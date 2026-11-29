/** Nghĩa rút gọn cho ô hẹp: bỏ phần chú thích trong ngoặc. */
export function shortMeaning(meaning: string): string {
  return meaning.replace(/\([^()]*\)/g, ' ').replace(/\s+/g, ' ').trim() || meaning;
}
