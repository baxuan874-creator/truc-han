/** Xin trình duyệt đừng tự xóa dữ liệu khi máy thiếu chỗ. Trả về true nếu được. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!('storage' in navigator) || !('persist' in navigator.storage)) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
