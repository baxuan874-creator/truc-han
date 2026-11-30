import { useCallback, useEffect, useState } from 'react';
import { db } from '../../core/db/db';
import { loadVoice, saveVoice } from '../../core/db/voiceRepo';
import type { VoiceProfile } from '../../core/pitch/voice';

/** Kết quả hiệu chỉnh giọng. voice: undefined khi đang đọc, null khi chưa hiệu chỉnh. */
export function useVoiceProfile() {
  const [voice, setVoice] = useState<VoiceProfile | null>();
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    let gone = false;
    loadVoice(db).then(
      (found) => !gone && setVoice(found),
      () => !gone && setVoice(null),
    );
    return () => {
      gone = true;
    };
  }, []);

  const save = useCallback((next: VoiceProfile) => {
    setVoice(next);
    setSaveFailed(false);
    saveVoice(db, next).catch(() => setSaveFailed(true));
  }, []);

  return { voice, save, saveFailed };
}
