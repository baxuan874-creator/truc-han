import { afterEach, describe, expect, it, vi } from 'vitest';
import { createClipLibrary } from './clipLibrary';
import type { ClipStore } from './clipStore';
import { CLIP_RATES, clipKey, isSyllableKey, parseIndex } from './clips';
import { createPlayer, WAIT_MS, type AudioOutput } from './player';

const BASE = 'https://example.test/truc-han-audio/';
const INDEX = `${BASE}index.json`;
const PATHS: Record<string, string> = {
  你: 'clips/0000000000000001.mp3',
  谢谢: 'clips/0000000000000002.mp3',
  ma1: 'syllables/0000000000000003.mp3',
};
const indexBlob = (keys: string[]) =>
  new Blob(
    [JSON.stringify({ version: 2, clips: Object.fromEntries(keys.map((k) => [k, PATHS[k]])) })],
    { type: 'application/json' },
  );
const mp3 = () => new Blob(['mp3'], { type: 'audio/mpeg' });

function memoryStore() {
  const files = new Map<string, Blob>();
  const store: ClipStore = {
    match: async (url) => files.get(url) ?? null,
    put: async (url, blob) => {
      files.set(url, blob);
    },
    remove: async (url) => {
      files.delete(url);
    },
  };
  return { files, store };
}

/** Máy chủ giả: online = false là mất mạng. */
function setup(keys = ['你', '谢谢']) {
  const net = { online: true, requests: [] as string[] };
  const { files, store } = memoryStore();
  let made = 0;
  const library = createClipLibrary({
    baseUrl: BASE,
    store,
    createUrl: () => `blob:${++made}`,
    fetch: async (url) => {
      net.requests.push(url);
      if (!net.online) throw new Error('offline');
      return new Response(url === INDEX ? indexBlob(keys) : mp3());
    },
  });
  return { library, net, files, store };
}

function fakeOutput() {
  const log: string[] = [];
  let fail = () => undefined as void;
  const output: AudioOutput = {
    play: (url, rate, onError) => {
      log.push(`file ${url} ${rate}`);
      fail = onError;
    },
    stop: () => undefined,
  };
  return { log, output, breakFile: () => fail() };
}

describe('quy ước kho âm thanh', () => {
  it('bỏ dấu câu hai đầu, giữ dấu ở giữa', () => {
    expect(clipKey('谢谢！')).toBe('谢谢');
    expect(clipKey(' “再见。” ')).toBe('再见');
    expect(clipKey('你好，老师！')).toBe('你好，老师');
  });

  it('nhận ra khóa âm tiết', () => {
    expect(isSyllableKey('lv4')).toBe(true);
    expect(isSyllableKey('好')).toBe(false);
  });

  it('index loại 2: từ, câu, âm tiết; bỏ đường dẫn sai', () => {
    const clips = parseIndex({
      version: 2,
      clips: { 你: PATHS['你'], ma1: PATHS['ma1'], 坏: '../x.mp3', 错: 3, 怪: 'words/1.mp3' },
    });
    expect(clips).toEqual(
      new Map([
        ['你', PATHS['你']],
        ['ma1', PATHS['ma1']],
      ]),
    );
  });

  it('âm tiết người thật đặt tên theo âm tiết, không nhận tên lạ', () => {
    const clips = parseIndex({
      version: 2,
      clips: {
        hao3: 'syllables/hao3.mp3',
        lv4: 'syllables/lv4.mp3',
        a: 'syllables/../hao3.mp3',
        b: 'clips/hao3.mp3',
        c: 'syllables/hao.mp3',
      },
    });
    expect(clips).toEqual(
      new Map([
        ['hao3', 'syllables/hao3.mp3'],
        ['lv4', 'syllables/lv4.mp3'],
      ]),
    );
  });

  it('index loại 1 (kho cũ) chỉ lấy phần câu, không lấy bản ghi người thật', () => {
    const file = 'sentences/0123456789abcdef.mp3';
    const clips = parseIndex({
      version: 1,
      words: ['好'],
      syllables: ['hao3'],
      sentences: { 你呢: file, 坏: 'words/好.mp3' },
    });
    expect(clips).toEqual(new Map([['你呢', file]]));
  });

  it('từ chối danh mục sai dạng hoặc rỗng', () => {
    for (const bad of [null, 'x', {}, { version: 3, clips: PATHS }, { version: 2, clips: {} }]) {
      expect(parseIndex(bad)).toBeNull();
    }
  });
});

describe('kho âm thanh', () => {
  it('tải một lần rồi lấy từ máy, một file cho các cách viết dấu câu', async () => {
    const { library, net, files } = setup();
    expect(library.lookup('你')).toBeUndefined();
    const [first, second] = await Promise.all([library.get('你'), library.get('你！')]);
    expect(first).toBe(second);
    expect(library.lookup('你')).toBe(first);
    expect(library.lookup('老师')).toBeNull();
    expect(net.requests).toEqual([INDEX, BASE + PATHS['你']]);
    expect(files.size).toBe(2);
  });

  it('mở được kho đã lưu khi mất mạng', async () => {
    const { library, net, files } = setup();
    files.set(INDEX, indexBlob(['你']));
    files.set(BASE + PATHS['你'], mp3());
    net.online = false;
    expect(await library.get('你')).toBe('blob:1');
    expect(library.status()).toBe('ready');
  });

  it('chưa có kho thì báo không có và thử lại sau', async () => {
    const { library, net } = setup();
    net.online = false;
    expect(await library.get('你')).toBeNull();
    expect(library.status()).toBe('unavailable');
    net.online = true;
    expect(library.lookup('你')).toBeNull();
    await library.load();
    expect(library.status()).toBe('ready');
    expect(library.has('你')).toBe(true);
  });

  it('tải sẵn các chữ có tiếng và đếm đúng số đã lưu', async () => {
    const { library, files } = setup();
    expect(await library.saveAll(['你', '你', '谢谢！', '不客气'])).toEqual({ saved: 2, total: 2 });
    expect(files.size).toBe(3);

    const full = setup();
    full.store.put = async () => undefined; // máy không cho lưu
    expect(await full.library.saveAll(['你'])).toEqual({ saved: 0, total: 1 });
  });

  it('bỏ file hỏng khỏi bộ nhớ', async () => {
    const { library, files } = setup();
    await library.get('你');
    library.forget('你');
    await Promise.resolve();
    expect(files.has(BASE + PATHS['你'])).toBe(false);
  });
});

// File tải xong lúc nào tùy máy, nên chờ bằng chính library.get thay vì chờ một nhịp.
describe('phát âm thanh', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('phát file, chậm thì giảm tốc độ; không có tiếng thì báo lỗi', async () => {
    const { library } = setup();
    const { log, output } = fakeOutput();
    const player = createPlayer(library, output);
    player.speak('你', 'normal');
    await library.get('你');
    player.speak('你', 'slow');
    let failed = 0;
    player.speak('不客气', 'normal', () => failed++);
    expect(log).toEqual([`file blob:1 ${CLIP_RATES.normal}`, `file blob:1 ${CLIP_RATES.slow}`]);
    expect(failed).toBe(1);
  });

  it('không có thiết bị phát thì báo lỗi', () => {
    const { library } = setup();
    let failed = 0;
    createPlayer(library, null).speak('你', 'normal', () => failed++);
    expect(failed).toBe(1);
  });

  it('báo phát xong; đã dừng thì không báo', async () => {
    const { library } = setup();
    let end = () => undefined as void;
    const output: AudioOutput = {
      play: (_url, _rate, _onError, onEnd) => {
        end = onEnd;
      },
      stop: () => undefined,
    };
    const player = createPlayer(library, output);
    let ended = 0;
    const speak = () => player.speak('你', 'normal', undefined, () => ended++);
    speak();
    await library.get('你');
    end();
    expect(ended).toBe(1);
    speak();
    player.stop();
    end();
    expect(ended).toBe(1);
  });

  it('file hỏng thì báo lỗi và bỏ file đã lưu', async () => {
    const { library, files } = setup();
    const { output, breakFile } = fakeOutput();
    let failed = 0;
    createPlayer(library, output).speak('你', 'normal', () => failed++);
    await library.get('你');
    breakFile();
    expect(failed).toBe(1);
    expect(files.has(BASE + PATHS['你'])).toBe(false);
  });

  it('đã dừng thì file tải xong muộn không phát nữa', async () => {
    const { library } = setup();
    const { log, output } = fakeOutput();
    const player = createPlayer(library, output);
    player.speak('你', 'normal');
    player.stop();
    await library.get('你');
    expect(log).toEqual([]);
  });

  it('mạng chậm quá thì báo lỗi đúng một lần, kể cả âm tiết', () => {
    vi.useFakeTimers();
    const library = createClipLibrary({
      baseUrl: BASE,
      store: memoryStore().store,
      createUrl: () => 'blob:x',
      fetch: () => new Promise<Response>(() => undefined),
    });
    const { log, output } = fakeOutput();
    let failed = 0;
    const player = createPlayer(library, output);
    player.speak('你', 'normal', () => failed++);
    player.speak('ma1', 'normal', () => failed++);
    vi.advanceTimersByTime(WAIT_MS);
    expect(failed).toBe(1); // câu sau thay câu trước
    expect(log).toEqual([]);
  });
});
