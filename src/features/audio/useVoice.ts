import { useSyncExternalStore } from 'react';
import { speaker } from '../../core/audio/speech';

/** Tình trạng giọng đọc; tự cập nhật khi trình duyệt nạp xong danh sách giọng. */
export function useVoice() {
  const status = useSyncExternalStore(speaker.subscribe, speaker.status);
  const name = useSyncExternalStore(speaker.subscribe, speaker.voiceName);
  return { status, name };
}
