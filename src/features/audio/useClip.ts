import { useEffect, useSyncExternalStore } from 'react';
import { clipLibrary, player } from '../../core/audio/player';

/** Chữ này có bản ghi người thật không; đồng thời tải trước để chạm là nghe ngay. */
export function useClip(text: string): boolean {
  useEffect(() => player.prepare(text), [text]);
  return useSyncExternalStore(clipLibrary.subscribe, () => clipLibrary.has(text));
}
