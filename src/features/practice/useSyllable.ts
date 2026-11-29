import { useState } from 'react';
import { player } from '../../core/audio/player';
import type { Speed } from '../../core/audio/speech';
import { audioKey, TONES, type Tone } from '../../core/phonics/syllables';

/** Âm đang chọn trong bảng pinyin và việc phát bản ghi của nó. */
export function useSyllable() {
  const [selected, setSelected] = useState<string | null>(null);
  const [tone, setTone] = useState<Tone>(1);
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState(false);

  const play = (plain: string, next: Tone, speed: Speed) => {
    setFailed(false);
    player.speak(audioKey(plain, next), speed, () => setFailed(true));
  };

  return {
    selected,
    tone,
    slow,
    failed,
    /** Chạm âm trong bảng: nghe ngay thanh 1 và tải trước ba thanh kia. */
    select(plain: string): void {
      setSelected(plain);
      setTone(1);
      play(plain, 1, slow ? 'slow' : 'normal');
      TONES.slice(1).forEach((t) => player.prepare(audioKey(plain, t)));
    },
    playTone(next: Tone): void {
      if (!selected) return;
      setTone(next);
      play(selected, next, slow ? 'slow' : 'normal');
    },
    toggleSlow(): void {
      setSlow(!slow);
      if (selected) play(selected, tone, slow ? 'normal' : 'slow');
    },
  };
}
