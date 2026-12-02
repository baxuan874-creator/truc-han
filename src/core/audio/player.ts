// Dịch vụ phát âm thanh của app: phát file Kokoro trong kho âm thanh, không có giọng dự phòng.
// Chưa có file (kho chưa tạo, mất mạng chưa tải) thì báo qua onFail.
import { createClipLibrary, type ClipLibrary } from './clipLibrary';
import { browserClipStore } from './clipStore';
import { CLIP_RATES, type Speed } from './clips';

/** Chờ tải file tối đa chừng này rồi báo không phát được. */
export const WAIT_MS = 8000;

/** Phần phát file của trình duyệt; tách ra để kiểm thử được. */
export type AudioOutput = {
  play: (url: string, rate: number, onError: () => void, onEnd: () => void) => void;
  stop: () => void;
};

export function createPlayer(library: ClipLibrary, output: AudioOutput | null) {
  let turn = 0; // tăng mỗi lần phát hoặc dừng, để bỏ kết quả đến muộn

  const stop = () => {
    turn++;
    output?.stop();
  };

  return {
    stop,
    /** Tải trước để lúc chạm nút là phát ngay. */
    prepare(text: string): void {
      library.get(text).catch(() => undefined);
    },
    /** onFail: không phát được; onEnd: phát hết mà không bị ngắt. */
    speak(
      text: string,
      speed: Speed,
      onFail: () => void = () => undefined,
      onEnd: () => void = () => undefined,
    ): void {
      stop();
      const mine = turn;
      if (!output) return onFail();
      const ended = () => {
        if (mine === turn) onEnd();
      };
      const playClip = (url: string) =>
        output.play(
          url,
          CLIP_RATES[speed],
          () => {
            if (mine !== turn) return;
            library.forget(text);
            onFail();
          },
          ended,
        );

      const found = library.lookup(text);
      if (found === null) return onFail();
      if (found !== undefined) return playClip(found);

      let settled = false;
      const settle = (url: string | null) => {
        if (settled || mine !== turn) return;
        settled = true;
        clearTimeout(timer);
        if (url === null) onFail();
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
    play(url, rate, onError, onEnd) {
      const element = (audio ??= new Audio());
      let failed = false;
      const fail = () => {
        if (failed) return;
        failed = true;
        onError();
      };
      element.onerror = fail;
      element.onended = onEnd;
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
      audio.onended = null;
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

export const player = createPlayer(clipLibrary, browserOutput());
