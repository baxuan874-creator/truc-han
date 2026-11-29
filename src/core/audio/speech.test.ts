import { describe, expect, it } from 'vitest';
import { isPaused, PAUSE_MS } from './listenPause';
import { soundOf } from './sound';
import { createSpeaker, RATES, type SpeechEngine, type SpeechRequest } from './speech';
import { mandarinRank, pickVoice, type VoiceInfo } from './voices';

const voice = (lang: string, extra: Partial<VoiceInfo> = {}): VoiceInfo => ({
  name: lang,
  lang,
  localService: true,
  default: false,
  ...extra,
});

function fakeEngine(voices: VoiceInfo[]) {
  const said: SpeechRequest[] = [];
  let cancelled = 0;
  const engine: SpeechEngine = {
    voices: () => voices,
    say: (request) => {
      said.push(request);
    },
    cancel: () => {
      cancelled++;
    },
    onVoicesChanged: () => () => undefined,
  };
  return { engine, said, cancels: () => cancelled };
}

describe('chọn giọng', () => {
  it('nhận giọng phổ thông, kể cả cách ghi của Android', () => {
    for (const lang of ['zh-CN', 'zh_CN', 'cmn-Hans-CN', 'zh', 'zh_CN_#Hans']) {
      expect(mandarinRank(lang)).toBe(0);
    }
    expect(mandarinRank('zh-TW')).toBe(1);
  });

  it('không dùng giọng Quảng Đông hoặc tiếng khác', () => {
    for (const lang of ['zh-HK', 'zh_HK', 'yue-HK', 'zh-Hant-MO', 'vi-VN', 'en-US']) {
      expect(mandarinRank(lang)).toBeNull();
    }
  });

  it('ưu tiên đại lục, rồi giọng offline', () => {
    const list = [
      voice('zh-HK'),
      voice('zh-TW', { default: true }),
      voice('zh-CN', { name: 'mạng', localService: false }),
      voice('zh-CN', { name: 'máy' }),
    ];
    expect(pickVoice(list)?.name).toBe('máy');
    expect(pickVoice(list.slice(0, 3))?.name).toBe('mạng');
    expect(pickVoice(list.slice(0, 2))?.lang).toBe('zh-TW');
    expect(pickVoice([voice('zh-HK'), voice('vi-VN')])).toBeNull();
  });
});

describe('đọc thành tiếng', () => {
  it('đọc thường và chậm bằng giọng đã chọn, ngắt câu trước', () => {
    const { engine, said, cancels } = fakeEngine([voice('vi-VN'), voice('zh_CN')]);
    const speaker = createSpeaker(engine);
    speaker.speak('你好', 'normal');
    speaker.speak('你好', 'slow');
    expect(said.map((r) => r.rate)).toEqual([RATES.normal, RATES.slow]);
    expect(RATES.slow).toBeLessThan(RATES.normal);
    expect(said[0]?.lang).toBe('zh-CN');
    expect(said[0]?.voice?.lang).toBe('zh_CN');
    expect(cancels()).toBe(2);
    expect(speaker.status()).toBe('ready');
  });

  it('chưa có danh sách giọng vẫn thử đọc tiếng Trung', () => {
    const { engine, said } = fakeEngine([]);
    const speaker = createSpeaker(engine);
    speaker.speak('好', 'normal');
    expect(said[0]?.lang).toBe('zh-CN');
    expect(speaker.status()).toBe('unknown');
    expect(createSpeaker(fakeEngine([voice('vi-VN')]).engine).status()).toBe('missing');
  });

  it('chỉ báo lỗi thật, bỏ qua lỗi do ngắt câu', () => {
    const { engine, said } = fakeEngine([]);
    let fails = 0;
    createSpeaker(engine).speak('好', 'normal', () => fails++);
    said[0]?.onError('interrupted');
    said[0]?.onError('not-allowed');
    expect(fails).toBe(0);
    said[0]?.onError('synthesis-failed');
    expect(fails).toBe(1);
  });

  it('báo đọc xong, trừ câu đã bị ngắt', () => {
    const { engine, said } = fakeEngine([]);
    const speaker = createSpeaker(engine);
    const ended: string[] = [];
    speaker.speak('一', 'normal', undefined, () => ended.push('一'));
    speaker.speak('二', 'normal', undefined, () => ended.push('二'));
    said[0]?.onEnd();
    said[1]?.onEnd();
    speaker.stop();
    said[1]?.onEnd();
    expect(ended).toEqual(['二']);
  });

  it('trình duyệt không hỗ trợ thì báo ngay', () => {
    const speaker = createSpeaker(null);
    let fails = 0;
    speaker.speak('好', 'normal', () => fails++);
    expect(fails).toBe(1);
    expect(speaker.status()).toBe('unsupported');
  });
});

describe('âm và thời gian tạm tắt', () => {
  it('cùng âm khi chỉ khác cách viết, khác âm khi khác thanh', () => {
    expect(soundOf('Bú kèqi')).toBe(soundOf('búkèqi'));
    expect(soundOf('hǎo') === soundOf('hào')).toBe(false);
  });

  it('tắt đúng 15 phút', () => {
    const now = 1_000_000;
    const until = now + PAUSE_MS;
    expect(isPaused(until, now)).toBe(true);
    expect(isPaused(until, until)).toBe(false);
    expect(isPaused(0, now)).toBe(false);
    expect(isPaused(until, now - 3_600_000)).toBe(false);
  });
});
