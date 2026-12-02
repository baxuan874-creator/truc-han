import { useEffect, useSyncExternalStore } from 'react';
import { clipLibrary, player } from '../../core/audio/player';

/** Kho có tiếng cho chữ này không; đồng thời tải trước để chạm nút là nghe ngay. */
export function useClip(text: string): boolean {
  useEffect(() => {
    player.prepare(text);
  }, [text]);
  return useSyncExternalStore(clipLibrary.subscribe, () => clipLibrary.has(text));
}
