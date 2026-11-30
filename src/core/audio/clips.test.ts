import { afterEach, describe, expect, it, vi } from 'vitest';
import { createClipLibrary } from './clipLibrary';
import type { ClipStore } from './clipStore';
import { CLIP_RATES, clipKey, clipPath, isSyllableKey, parseIndex } from './clips';
import { createPlayer, SYLLABLE_WAIT_MS, WAIT_MS, type AudioOutput } from './player';

const BASE = 'https://example.test/truc-han-audio/';
const INDEX = `${BASE}index.json`;
const indexBlob = (words: string[]) =>
  new Blob([JSON.stringify({ version: 1, words })], { type: 'application/json' });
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
function setup(words = ['你', '谢谢']) {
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
      return new Response(url === INDEX ? indexBlob(words) : mp3());
    },
  });
  return { library, net, files, store };
}

function fakeVoices() {
  const log: string[] = [];
  let fail = () => undefined as void;
  const output: AudioOutput = {
    play: (url, rate, onError) => {
      log.push(`file ${url} ${rate}`);
      fail = onError;
    },
    stop: () => undefined,
  };
  const machine = {
    speak: (text: string) => {
      log.push(`máy ${text}`);
    },
    stop: () => undefined,
  };
  return { log, output, machine, breakFile: () => fail() };
}

describe('quy ước kho âm thanh', () => {
  it('bỏ dấu câu hai đầu, giữ dấu ở giữa', () => {
    expect(clipKey('谢谢！')).toBe('谢谢');
    expect(clipKey(' “再见。” ')).toBe('再见');
    expect(clipKey('你好，老师！')).toBe('你好，老师');
    expect(clipPath('好')).toBe('words/%E5%A5%BD.mp3');
  });

  it('âm tiết nằm ở thư mục riêng', () => {
    expect(isSyllableKey('lv4')).toBe(true);
    expect(isSyllableKey('好')).toBe(false);
    expect(clipPath('hao3')).toBe('syllables/hao3.mp3');
    expect(parseIndex({ version: 1, words: ['好'], syllables: ['hao3'] })).toEqual(
      new Map([
        ['好', clipPath('好')],
        ['hao3', 'syllables/hao3.mp3'],
      ]),
    );
  });

  it('chỉ nhận danh mục đúng dạng', () => {
    expect(parseIndex({ version: 1, words: ['好', 3] })).toEqual(
      new Map([['好', clipPath('好')]]),
    );
    for (const bad of [null, 'x', {}, { version: 2, words: ['好'] }, { version: 1, words: [] }]) {
      expect(parseIndex(bad)).toBeNull();
    }
  });
});

describe('tiếng câu tạo sẵn', () => {
  const FILE = 'sentences/0123456789abcdef.mp3';

  it('chỉ nhận tên file đúng mẫu; bản người thật được ưu tiên', () => {
    const clips = parseIndex({
      version: 1,
      words: ['好'],
      sentences: { 你呢: FILE, 好: FILE, 坏: '../x.mp3', 错: 3 },
    });
    expect(clips).toEqual(
      new Map([
        ['你呢', FILE],
        ['好', clipPath('好')],
      ]),
    );
  });

  it('phát theo câu, tải một file cho các cách viết dấu câu', async () => {
    const { files, store } = memoryStore();
    const requests: string[] = [];
    const library = createClipLibrary({
      baseUrl: BASE,
      store,
      createUrl: () => 'blob:cau',
      fetch: async (url) => {
        requests.push(url);
        const index = { version: 1, words: ['好'], sentences: { 你呢: FILE } };
        return new Response(url === INDEX ? new Blob([JSON.stringify(index)]) : mp3());
      },
    });
    expect(await library.saveAll(['你呢？', '你呢', '没有'])).toEqual({ saved: 1, total: 1 });
    expect(library.lookup('你呢？')).toBe('blob:cau');
    expect(requests).toEqual([INDEX, BASE + FILE]);
    library.forget('你呢？');
    await Promise.resolve();
    expect(files.has(BASE + FILE)).toBe(false);
  });
});

describe('kho bản ghi', () => {
  it('tải một lần rồi lấy từ máy, kể cả khi mất mạng', async () => {
    const { library, net, files } = setup();
    expect(library.lookup('你')).toBeUndefined();
    const [first, second] = await Promise.all([library.get('你'), library.get('你！')]);
    expect(first).toBe(second);
    expect(library.lookup('你')).toBe(first);
    expect(library.lookup('老师')).toBeNull();
    expect(net.requests).toEqual([INDEX, BASE + clipPath('你')]);
    expect(files.size).toBe(2);
  });

  it('mở được kho đã lưu khi mất mạng', async () => {
    const { library, net, files } = setup();
    files.set(INDEX, indexBlob(['你']));
    files.set(BASE + clipPath('你'), mp3());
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
    expect(library.lookup('你')).toBeNull(); // trả lời ngay, đồng thời mở lại
    await library.load();
    expect(library.status()).toBe('ready');
    expect(library.has('你')).toBe(true);
  });

  it('tải sẵn các từ có bản ghi và đếm đúng số đã lưu', async () => {
    const { library, files } = setup();
    expect(await library.saveAll(['你', '你', '谢谢！', '不客气'])).toEqual({ saved: 2, total: 2 });
    expect(files.size).toBe(3);

    const full = setup();
    full.store.put = async () => undefined; // máy không cho lưu
    expect(await full.library.saveAll(['你'])).toEqual({ saved: 0, total: 1 });
  });
});

// Bản ghi tải xong lúc nào tùy máy, nên chờ bằng chính library.get thay vì chờ một nhịp.
describe('phát âm thanh', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('phát bản ghi, chậm thì giảm tốc độ; không có thì giọng máy', async () => {
    const { library } = setup();
    const { log, output, machine } = fakeVoices();
    const player = createPlayer(library, machine, output);
    player.speak('你', 'normal');
    await library.get('你');
    player.speak('你', 'slow');
    player.speak('不客气', 'normal');
    expect(log).toEqual([
      `file blob:1 ${CLIP_RATES.normal}`,
      `file blob:1 ${CLIP_RATES.slow}`,
      'máy 不客气',
    ]);
  });

  it('báo phát xong để phát tiếp giọng người học; đã dừng thì thôi', async () => {
    const { library } = setup();
    let end = () => undefined as void;
    const output: AudioOutput = {
      play: (_url, _rate, _onError, onEnd) => {
        end = onEnd;
      },
      stop: () => undefined,
    };
    const player = createPlayer(library, fakeVoices().machine, output);
    let ended = 0;
    const speak = () => player.speak('你', 'normal', undefined, undefined, () => ended++);
    speak();
    await library.get('你');
    end();
    expect(ended).toBe(1);
    speak();
    player.stop();
    end();
    expect(ended).toBe(1);
  });

  it('file hỏng thì đọc bằng giọng máy và bỏ file đã lưu', async () => {
    const { library, files } = setup();
    const { log, output, machine, breakFile } = fakeVoices();
    createPlayer(library, machine, output).speak('你', 'normal');
    await library.get('你');
    breakFile();
    expect(log.at(-1)).toBe('máy 你');
    expect(files.has(BASE + clipPath('你'))).toBe(false);
  });

  it('đã dừng thì bản ghi tải xong muộn không phát nữa', async () => {
    const { library } = setup();
    const { log, output, machine } = fakeVoices();
    const player = createPlayer(library, machine, output);
    player.speak('你', 'normal');
    player.stop();
    await library.get('你');
    expect(log).toEqual([]);
  });

  it('mạng chậm quá thì dùng giọng máy, đúng một lần', async () => {
    vi.useFakeTimers();
    const { store } = memoryStore();
    const library = createClipLibrary({
      baseUrl: BASE,
      store,
      createUrl: () => 'blob:x',
      fetch: () => new Promise<Response>(() => undefined),
    });
    const { log, output, machine } = fakeVoices();
    createPlayer(library, machine, output).speak('你', 'normal');
    vi.advanceTimersByTime(WAIT_MS);
    expect(log).toEqual(['máy 你']);
  });

  it('chọn máy đọc thì từ có bản ghi vẫn dùng giọng máy, trừ khi nơi gọi ép người đọc', async () => {
    const { library } = setup();
    const { log, output, machine } = fakeVoices();
    const player = createPlayer(library, machine, output, () => 'machine');
    await library.load();
    player.speak('你', 'normal');
    player.speak('你', 'normal', undefined, 'human');
    await library.get('你');
    expect(log).toEqual(['máy 你', `file blob:1 ${CLIP_RATES.normal}`]);
  });

  it('âm tiết luôn phát bản ghi, kể cả khi chọn máy đọc', async () => {
    const library = createClipLibrary({
      baseUrl: BASE,
      store: memoryStore().store,
      createUrl: () => 'blob:am',
      fetch: async (url) =>
        new Response(
          url === INDEX
            ? new Blob([JSON.stringify({ version: 1, words: ['好'], syllables: ['hao3'] })])
            : mp3(),
        ),
    });
    const { log, output, machine } = fakeVoices();
    createPlayer(library, machine, output, () => 'machine').speak('hao3', 'slow');
    await library.get('hao3');
    expect(log).toEqual([`file blob:am ${CLIP_RATES.slow}`]);
  });

  it('âm tiết không tải được thì báo lỗi, không đưa cho giọng máy', () => {
    vi.useFakeTimers();
    const library = createClipLibrary({
      baseUrl: BASE,
      store: memoryStore().store,
      createUrl: () => 'blob:x',
      fetch: () => new Promise<Response>(() => undefined),
    });
    const { log, output, machine } = fakeVoices();
    let fails = 0;
    createPlayer(library, machine, output).speak('ma1', 'normal', () => fails++);
    vi.advanceTimersByTime(WAIT_MS);
    expect(fails).toBe(0);
    vi.advanceTimersByTime(SYLLABLE_WAIT_MS);
    expect(fails).toBe(1);
    expect(log).toEqual([]);
  });
});
