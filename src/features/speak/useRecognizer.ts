import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { player } from '../../core/audio/player';
import { browserRecognition, createRecognizer, type AsrOutcome } from '../../core/audio/recognizer';
import { matchSpeech, targetUnits, type ToPinyin } from '../../core/pinyin/heard';
import { loadToPinyin } from '../../core/pinyin/toPinyin';

/** Đọc một câu cho máy nghe và so với câu mẫu. Rời câu thì tắt micro. */
export function useRecognizer(zh: string, pinyin: string, report: (outcome: AsrOutcome) => void) {
  const [recognizer] = useState(() => createRecognizer(browserRecognition()));
  const state = useSyncExternalStore(recognizer.subscribe, recognizer.get);
  const [toPinyin, setToPinyin] = useState<ToPinyin | null>(null);
  const [before, setBefore] = useState({ tried: false, passed: false });
  const target = useMemo(() => targetUnits(zh, pinyin), [zh, pinyin]);

  useEffect(() => {
    let active = true;
    void loadToPinyin().then((loaded) => {
      if (active) setToPinyin(() => loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(
    () => () => {
      recognizer.cancel();
      player.stop();
    },
    [recognizer],
  );

  const match = useMemo(
    () =>
      state.status === 'done' && toPinyin
        ? matchSpeech(target, state.transcripts, toPinyin)
        : null,
    [state, target, toPinyin],
  );
  // Đã đạt một lần thì đọc lại chưa đạt vẫn tính là đạt.
  const passed = before.passed || match?.verdict === 'ok';
  const tried = before.tried || match !== null; // đã có ít nhất một kết quả

  const start = () => {
    // Tắt tiếng đang phát để máy không nghe nhầm tiếng mẫu.
    player.stop();
    setBefore({ tried, passed });
    recognizer.start(report);
  };

  /** Bỏ lượt đang nghe dở; kết quả đã có thì giữ nguyên. */
  const interrupt = () => {
    if (state.status !== 'idle' && state.status !== 'done') recognizer.cancel();
  };

  return { state, target, match, tried, passed, start, stop: recognizer.stop, interrupt };
}
