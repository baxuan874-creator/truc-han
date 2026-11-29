// Dịch vụ phát âm thanh của app: ưu tiên bản ghi người thật, không được thì giọng máy.
import { createClipLibrary, type ClipLibrary } from './clipLibrary';
import { browserClipStore } from './clipStore';
import { CLIP_RATES } from './clips';
import { speaker, type Speed } from './speech';

/** Chờ tải bản ghi tối đa chừng này rồi đọc bằng giọng máy. */
export const WAIT_MS = 2500;

/** Phần phát file của trình duyệt; tách ra để kiểm thử được. */
export type AudioOutput = {
  play: (url: string, rate: number, onError: () => void) => void;
  stop: () => void;
};

type Machine = Pick<typeof speaker, 'speak' | 'stop'>;

export function createPlayer(library: ClipLibrary, machine: Machine, output: AudioOutput | null) {
  let turn = 0; // tăng mỗi lần phát hoặc dừng, để bỏ kết quả đến muộn

  const stop = () => {
    turn++;
    output?.stop();
    machine.stop();
  };

  return {
    stop,
    /** Tải trước để lúc chạm nút là phát ngay. */
    prepare(text: string): void {
      library.get(text).catch(() => undefined);
    },
    speak(text: string, speed: Speed, onFail: () => void = () => undefined): void {
      stop();
      const mine = turn;
      const fallback = () => machine.speak(text, speed, onFail);
      if (!output) return fallback();
      const playClip = (url: string) =>
        output.play(url, CLIP_RATES[speed], () => {
          if (mine !== turn) return;
          library.forget(text);
          fallback();
        });

      const found = library.lookup(text);
      if (found === null) return fallback();
      if (found !== undefined) return playClip(found);

      let settled = false;
      const settle = (url: string | null) => {
        if (settled || mine !== turn) return;
        settled = true;
        clearTimeout(timer);
        if (url === null) fallback();
        else playClip(url);
      };
      const timer = setTimeout(() => settle(null), WAIT_MS);
      library.get(text).then(settle, () => settle(null));
    },
  };
}

function browserOutput(): AudioOutput | null {
  if (typeof Audio === 'undefined') return null;
  // Dùng lại một thẻ audio: Safari chỉ mở tiếng cho thẻ đã được người dùng chạm.
  let audio: HTMLAudioElement | null = null;
  return {
    play(url, rate, onError) {
      const element = (audio ??= new Audio());
      let failed = false;
      const fail = () => {
        if (failed) return;
        failed = true;
        onError();
      };
      element.onerror = fail;
      element.src = url;
      // Đổi src làm tốc độ quay về mặc định nên đặt cả hai.
      element.defaultPlaybackRate = rate;
      element.playbackRate = rate;
      element.play().catch((error: unknown) => {
        const name = error instanceof Error || error instanceof DOMException ? error.name : '';
        // Bị câu sau ngắt, hoặc trình duyệt chặn tự phát khi chưa chạm.
        if (name !== 'AbortError' && name !== 'NotAllowedError') fail();
      });
    },
    stop() {
      if (!audio) return;
      audio.onerror = null;
      audio.pause();
    },
  };
}

// Cùng tên miền GitHub Pages, kho âm thanh nằm cạnh app: …/truc-han-audio/
const baseUrl =
  typeof document === 'undefined'
    ? 'http://localhost/truc-han-audio/'
    : new URL('../truc-han-audio/', document.baseURI).href;

export const clipLibrary = createClipLibrary({
  baseUrl,
  fetch: (url, init) => fetch(url, init),
  store: browserClipStore,
  createUrl: (blob) => URL.createObjectURL(blob),
});

export const player = createPlayer(clipLibrary, speaker, browserOutput());
