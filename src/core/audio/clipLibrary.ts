// Kho bản ghi: nạp danh mục, tải từng file khi cần và nhớ lại trên máy.
import type { ClipStore } from './clipStore';
import { clipKey, parseIndex } from './clips';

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
  let clips: ReadonlyMap<string, string> | null = null; // chữ → đường dẫn trong kho
  let status: LibraryStatus = 'idle';
  let opening: Promise<void> | null = null;
  const urls = new Map<string, string>(); // file đã sẵn trong bộ nhớ, theo đường dẫn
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
      clips = found;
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
    if (clips) return;
    opening = null; // lần sau thử lại
    set('unavailable');
  };

  const load = (): Promise<void> => (opening ??= open());

  const pathOf = (text: string): string | undefined => clips?.get(clipKey(text));

  const download = async (path: string): Promise<string> => {
    const url = baseUrl + path;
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
    urls.set(path, local);
    return local;
  };

  const fetchClip = (path: string): Promise<string> => {
    const ready = urls.get(path);
    if (ready) return Promise.resolve(ready);
    let job = pending.get(path);
    if (!job) {
      job = download(path).finally(() => pending.delete(path));
      pending.set(path, job);
    }
    return job;
  };

  /** Đường dẫn phát được của bản ghi; null nếu kho không có. */
  const get = async (text: string): Promise<string | null> => {
    await load();
    const path = pathOf(text);
    return path === undefined ? null : fetchClip(path);
  };

  return {
    load,
    get,
    status: (): LibraryStatus => status,
    has: (text: string): boolean => pathOf(text) !== undefined,
    /** Trả lời ngay: đường dẫn nếu đã tải, null nếu không có, undefined nếu phải chờ. */
    lookup(text: string): string | null | undefined {
      if (!clips) {
        if (status !== 'unavailable') return undefined;
        void load();
        return null;
      }
      const path = pathOf(text);
      return path === undefined ? null : urls.get(path);
    },
    /** Bỏ file phát bị lỗi để lần sau tải lại. */
    forget(text: string): void {
      const path = pathOf(text);
      if (path === undefined) return;
      urls.delete(path);
      void store.remove(baseUrl + path);
    },
    /** Tải sẵn để nghe offline. Trả về null nếu chưa mở được kho. */
    async saveAll(
      texts: readonly string[],
      onProgress: (done: number, total: number) => void = () => undefined,
    ): Promise<{ saved: number; total: number } | null> {
      await load();
      if (!clips) return null;
      // Nhiều chữ có thể chung một file ("再见" và "再见！") nên đếm theo file.
      const paths = [...new Set(texts.flatMap((text) => pathOf(text) ?? []))];
      let saved = 0;
      for (const [index, path] of paths.entries()) {
        try {
          await fetchClip(path);
          // Chỉ tính là đã lưu khi thật sự nằm trên máy.
          if (await store.match(baseUrl + path)) saved++;
        } catch {
          // Bỏ qua file lỗi, tải tiếp file sau.
        }
        onProgress(index + 1, paths.length);
      }
      return { saved, total: paths.length };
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
