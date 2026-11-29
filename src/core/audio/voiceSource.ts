// Lựa chọn "người đọc hay máy đọc" đang dùng. Nơi lưu chính là cài đặt trong IndexedDB;
// nơi nào đọc hoặc đổi cài đặt thì gọi voiceChoice.set.
import type { VoiceSource } from '../settings/settings';

export function createVoiceChoice(initial: VoiceSource = 'human') {
  let current = initial;
  const listeners = new Set<() => void>();
  return {
    get: (): VoiceSource => current,
    set(next: VoiceSource): void {
      if (next === current) return;
      current = next;
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export const voiceChoice = createVoiceChoice();
