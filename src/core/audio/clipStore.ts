// Giữ file đã tải trên máy (Cache API) để lần sau nghe được khi mất mạng.

export type ClipStore = {
  match: (url: string) => Promise<Blob | null>;
  put: (url: string, blob: Blob) => Promise<void>;
  remove: (url: string) => Promise<void>;
};

const NAME = 'truc-han-audio-v2';
/** Bản cũ giữ bản ghi người thật (T10), nay không dùng; xóa cho đỡ tốn chỗ. */
const OLD_NAMES = ['truc-han-audio-v1'];

let cleaned = false;
async function dropOld(): Promise<void> {
  if (cleaned) return;
  cleaned = true;
  try {
    await Promise.all(OLD_NAMES.map((name) => caches.delete(name)));
  } catch {
    // Không xóa được thì thôi.
  }
}

/** Trình duyệt không cho lưu (hết chỗ, chế độ riêng tư) thì vẫn nghe được khi có mạng. */
export const browserClipStore: ClipStore = {
  async match(url) {
    void dropOld();
    try {
      const found = await (await caches.open(NAME)).match(url);
      return found ? await found.blob() : null;
    } catch {
      return null;
    }
  },
  async put(url, blob) {
    try {
      const headers = { 'content-type': blob.type || 'application/octet-stream' };
      await (await caches.open(NAME)).put(url, new Response(blob, { headers }));
    } catch {
      // Không lưu được thì thôi.
    }
  },
  async remove(url) {
    try {
      await (await caches.open(NAME)).delete(url);
    } catch {
      // Không xóa được thì thôi.
    }
  },
};
