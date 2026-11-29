import { useEffect, useSyncExternalStore } from 'react';
import { isSyllableKey } from '../../core/audio/clips';
import { clipLibrary, player } from '../../core/audio/player';
import { voiceChoice } from '../../core/audio/voiceSource';
import type { VoiceSource } from '../../core/settings/settings';

/** Chạm nút có phát bản ghi người thật không; nếu có thì tải trước để chạm là nghe ngay. */
export function useClip(text: string, source?: VoiceSource): boolean {
  const chosen = useSyncExternalStore(voiceChoice.subscribe, voiceChoice.get);
  const wanted = isSyllableKey(text) || (source ?? chosen) === 'human';
  useEffect(() => {
    if (wanted) player.prepare(text);
  }, [text, wanted]);
  const found = useSyncExternalStore(clipLibrary.subscribe, () => clipLibrary.has(text));
  return wanted && found;
}
