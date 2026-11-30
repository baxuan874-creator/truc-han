// Dịch vụ phát âm thanh của app: theo lựa chọn người đọc hay máy đọc.
// Người đọc: phát file trong kho (từ: người thật; câu: Kokoro tạo sẵn), không được thì giọng máy.
// Âm tiết pinyin luôn là bản ghi.
import { createClipLibrary, type ClipLibrary } from './clipLibrary';
import { browserClipStore } from './clipStore';
import { CLIP_RATES, clipKey, isSyllableKey } from './clips';
import { speaker, type Speed } from './speech';
import { voiceChoice } from './voiceSource';
import type { VoiceSource } from '../settings/settings';

/** Chờ tải bản ghi tối đa chừng này rồi đọc bằng giọng máy. */
export const WAIT_MS = 2500;
/** Âm tiết lẻ không có giọng máy thay thế nên chờ lâu hơn. */
export const SYLLABLE_WAIT_MS = 8000;

/** Phần phát file của trình duyệt; tách ra để kiểm thử được. */
export type AudioOutput = {
  play: (url: string, rate: number, onError: () => void, onEnd: () => void) => void;
  stop: () => void;
};

type Machine = Pick<typeof speaker, 'speak' | 'stop'>;

export function createPlayer(
  library: ClipLibrary,
  machine: Machine,
  output: AudioOutput | null,
  preferred: () => VoiceSource = () => 'human',
) {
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
    /**
     * source: ép người đọc hoặc máy đọc (nút nghe thử); bỏ trống thì theo cài đặt.
     * onEnd: gọi khi phát hết mà không bị ngắt.
     */
    speak(
      text: string,
      speed: Speed,
      onFail: () => void = () => undefined,
      source: VoiceSource = preferred(),
      onEnd: () => void = () => undefined,
    ): void {
      stop();
      const mine = turn;
      const ended = () => {
        if (mine === turn) onEnd();
      };
      // Giọng máy chỉ đọc được chữ Hán, không đọc được âm tiết viết bằng pinyin.
      const syllable = isSyllableKey(clipKey(text));
      const fallback = syllable ? onFail : () => machine.speak(text, speed, onFail, ended);
      if (!output || (!syllable && source === 'machine')) return fallback();
      const playClip = (url: string) =>
        output.play(
          url,
          CLIP_RATES[speed],
          () => {
            if (mine !== turn) return;
            library.forget(text);
            fallback();
          },
          ended,
        );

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
      const timer = setTimeout(() => settle(null), syllable ? SYLLABLE_WAIT_MS : WAIT_MS);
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

export const player = createPlayer(clipLibrary, speaker, browserOutput(), voiceChoice.get);
