// Dịch vụ âm thanh: đọc chữ Hán bằng giọng có sẵn của máy (speechSynthesis).
// Là phần dự phòng khi không có bản ghi người thật (xem player.ts).
import { pickVoice, type VoiceInfo, type VoiceStatus } from './voices';

export type Speed = 'normal' | 'slow';
export const RATES: Record<Speed, number> = { normal: 1, slow: 0.6 };

export type SpeechRequest = {
  text: string;
  lang: string;
  rate: number;
  voice: VoiceInfo | null;
  onError: (code: string) => void;
};

/** Phần của trình duyệt mà dịch vụ cần; tách ra để kiểm thử được. */
export type SpeechEngine = {
  voices: () => VoiceInfo[];
  say: (request: SpeechRequest) => void;
  cancel: () => void;
  onVoicesChanged: (listener: () => void) => () => void;
};

/** Mã lỗi không đáng báo: bị câu sau ngắt, hoặc trình duyệt chặn tự phát khi chưa chạm. */
const HARMLESS = ['canceled', 'interrupted', 'not-allowed'];

export function createSpeaker(engine: SpeechEngine | null) {
  return {
    status(): VoiceStatus {
      if (!engine) return 'unsupported';
      const voices = engine.voices();
      if (voices.length === 0) return 'unknown';
      return pickVoice(voices) ? 'ready' : 'missing';
    },
    voiceName(): string | null {
      return (engine && pickVoice(engine.voices())?.name) ?? null;
    },
    /** Dừng câu đang đọc rồi đọc câu mới. onFail được gọi khi không phát được. */
    speak(text: string, speed: Speed, onFail: () => void = () => undefined): void {
      if (!engine) return onFail();
      try {
        // Danh sách giọng có thể nạp muộn nên chọn lại mỗi lần đọc.
        const voice = pickVoice(engine.voices());
        engine.cancel();
        engine.say({
          text,
          lang: voice?.lang.replace(/_/g, '-') ?? 'zh-CN',
          rate: RATES[speed],
          voice,
          onError: (code) => {
            if (!HARMLESS.includes(code)) onFail();
          },
        });
      } catch {
        onFail();
      }
    },
    stop(): void {
      engine?.cancel();
    },
    subscribe(listener: () => void): () => void {
      return engine?.onVoicesChanged(listener) ?? (() => undefined);
    },
  };
}

function browserEngine(): SpeechEngine | null {
  if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
    return null;
  }
  const synth = speechSynthesis;
  return {
    voices: () => synth.getVoices(),
    say: ({ text, lang, rate, voice, onError }) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      // voice lấy từ chính getVoices() ở trên.
      if (voice) utterance.voice = voice as SpeechSynthesisVoice;
      utterance.onerror = (event) => onError(event.error);
      synth.speak(utterance);
    },
    cancel: () => synth.cancel(),
    onVoicesChanged: (listener) => {
      // Vài trình duyệt di động không có sự kiện này.
      synth.addEventListener?.('voiceschanged', listener);
      return () => synth.removeEventListener?.('voiceschanged', listener);
    },
  };
}

export const speaker = createSpeaker(browserEngine());
