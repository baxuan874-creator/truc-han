// Kho bản ghi: nạp danh mục, tải từng file khi cần và nhớ lại trên máy.
import type { ClipStore } from './clipStore';
import { clipKey, parseIndex, wordPath } from './clips';

/** idle: chưa mở; loading: đang mở lần đầu; unavailable: chưa lấy được danh mục. */
export type LibraryStatus = 'idle' | 'loading' | 'ready' | 'unavailable';

export type LibraryDeps = {
  baseUrl: string; // kết thúc bằng "/"
  fetch: (url: string, init?: RequestInit) => Promise<Response>;
  store: ClipStore;
  createUrl: (blob: Blob) => string;
};

export function createClipLibrary({ baseUrl, fetch, store, createUrl }: LibraryDeps) {
  const indexUrl = `${baseUrl}index.json`;
  let words: ReadonlySet<string> | null = null;
  let status: LibraryStatus = 'idle';
  let opening: Promise<void> | null = null;
  const urls = new Map<string, string>(); // file đã sẵn trong bộ nhớ
  const pending = new Map<string, Promise<string>>();
  const listeners = new Set<() => void>();

  const set = (next: LibraryStatus) => {
    status = next;
    listeners.forEach((listener) => listener());
  };

  const use = async (blob: Blob): Promise<boolean> => {
    try {
      const found = parseIndex(JSON.parse(await blob.text()));
      if (!found) return false;
      words = found;
      set('ready');
      return true;
    } catch {
      return false;
    }
  };

  const refresh = async () => {
    try {
      // Hỏi lại máy chủ để thấy bản ghi mới thêm.
      const response = await fetch(indexUrl, { cache: 'no-cache' });
      if (!response.ok) return;
      const blob = await response.blob();
      if (await use(blob)) await store.put(indexUrl, blob);
    } catch {
      // Mất mạng: dùng danh mục đã lưu, nếu có.
    }
  };

  const open = async () => {
    if (status === 'idle') set('loading');
    const saved = await store.match(indexUrl);
    if (saved && (await use(saved))) {
      void refresh();
      return;
    }
    await refresh();
    if (words) return;
    opening = null; // lần sau thử lại
    set('unavailable');
  };

  const load = (): Promise<void> => (opening ??= open());

  const download = async (key: string): Promise<string> => {
    const url = baseUrl + wordPath(key);
    let blob = await store.match(url);
    if (!blob) {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Không tải được: ${response.status}`);
      blob = await response.blob();
      // Trang đăng nhập wifi công cộng trả về HTML thay vì âm thanh.
      if (blob.type.includes('html')) throw new Error('Không phải file âm thanh');
      await store.put(url, blob);
    }
    const local = createUrl(blob);
    urls.set(key, local);
    return local;
  };

  const fetchClip = (key: string): Promise<string> => {
    const ready = urls.get(key);
    if (ready) return Promise.resolve(ready);
    let job = pending.get(key);
    if (!job) {
      job = download(key).finally(() => pending.delete(key));
      pending.set(key, job);
    }
    return job;
  };

  /** Đường dẫn phát được của bản ghi; null nếu kho không có. */
  const get = async (text: string): Promise<string | null> => {
    await load();
    const key = clipKey(text);
    return words?.has(key) ? fetchClip(key) : null;
  };

  return {
    load,
    get,
    status: (): LibraryStatus => status,
    has: (text: string): boolean => words?.has(clipKey(text)) ?? false,
    /** Trả lời ngay: đường dẫn nếu đã tải, null nếu không có, undefined nếu phải chờ. */
    lookup(text: string): string | null | undefined {
      if (!words) {
        if (status !== 'unavailable') return undefined;
        void load();
        return null;
      }
      const key = clipKey(text);
      return words.has(key) ? urls.get(key) : null;
    },
    /** Bỏ file phát bị lỗi để lần sau tải lại. */
    forget(text: string): void {
      const key = clipKey(text);
      urls.delete(key);
      void store.remove(baseUrl + wordPath(key));
    },
    /** Tải sẵn để nghe offline. Trả về null nếu chưa mở được kho. */
    async saveAll(
      texts: readonly string[],
      onProgress: (done: number, total: number) => void = () => undefined,
    ): Promise<{ saved: number; total: number } | null> {
      await load();
      if (!words) return null;
      const known = words;
      const keys = [...new Set(texts.map(clipKey))].filter((key) => known.has(key));
      let saved = 0;
      for (const [index, key] of keys.entries()) {
        try {
          await fetchClip(key);
          // Chỉ tính là đã lưu khi thật sự nằm trên máy.
          if (await store.match(baseUrl + wordPath(key))) saved++;
        } catch {
          // Bỏ qua file lỗi, tải tiếp file sau.
        }
        onProgress(index + 1, keys.length);
      }
      return { saved, total: keys.length };
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type ClipLibrary = ReturnType<typeof createClipLibrary>;
