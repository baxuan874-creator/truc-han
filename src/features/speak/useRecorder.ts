import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { player } from '../../core/audio/player';
import { browserMic, createRecorder } from '../../core/audio/recorder';

/** Ghi âm một câu và nghe lại. Rời câu thì tắt micro và bỏ bản ghi. */
export function useRecorder() {
  const [recorder] = useState(() => createRecorder(browserMic()));
  const state = useSyncExternalStore(recorder.subscribe, recorder.get);
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = useRef<string | null>(null);
  const [playFailed, setPlayFailed] = useState(false);

  const stopMine = useCallback(() => audio.current?.pause(), []);

  useEffect(() => {
    if (!state.clip) return;
    const made = URL.createObjectURL(state.clip);
    url.current = made;
    return () => {
      url.current = null;
      audio.current?.pause();
      URL.revokeObjectURL(made);
    };
  }, [state.clip]);

  useEffect(
    () => () => {
      recorder.cancel();
      player.stop();
    },
    [recorder],
  );

  const playMine = useCallback(() => {
    if (!url.current) return;
    player.stop();
    setPlayFailed(false);
    // Dùng lại một thẻ audio để phát nối sau tiếng mẫu không bị trình duyệt chặn.
    const element = (audio.current ??= new Audio());
    element.src = url.current;
    element.play().catch((error: unknown) => {
      // Bị lần phát sau ngắt thì không phải lỗi.
      if (!(error instanceof DOMException && error.name === 'AbortError')) setPlayFailed(true);
    });
  }, []);

  const start = () => {
    // Tắt tiếng đang phát để không lọt vào bản ghi.
    player.stop();
    stopMine();
    setPlayFailed(false);
    void recorder.start();
  };

  return { state, start, stop: recorder.stop, reset: recorder.cancel, playMine, stopMine, playFailed };
}
