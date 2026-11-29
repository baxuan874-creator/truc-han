// Giữ file đã tải trên máy (Cache API) để lần sau nghe được khi mất mạng.

export type ClipStore = {
  match: (url: string) => Promise<Blob | null>;
  put: (url: string, blob: Blob) => Promise<void>;
  remove: (url: string) => Promise<void>;
};

const NAME = 'truc-han-audio-v1';

/** Trình duyệt không cho lưu (hết chỗ, chế độ riêng tư) thì vẫn nghe được khi có mạng. */
export const browserClipStore: ClipStore = {
  async match(url) {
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
