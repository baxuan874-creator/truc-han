import { useEffect, useState } from 'react';

async function decode(clip: Blob) {
  const context = new AudioContext();
  try {
    const buffer = await context.decodeAudioData(await clip.arrayBuffer());
    return { samples: buffer.getChannelData(0), rate: buffer.sampleRate };
  } finally {
    void context.close();
  }
}

type Done<T> = { clip: Blob; run: unknown; result: T | null };

/**
 * Giải mã bản ghi rồi tính bằng run (phải giữ nguyên giữa các lần vẽ, dùng useCallback).
 * undefined: đang tính; null: máy không mở được bản ghi.
 */
export function useDecoded<T>(
  clip: Blob | null,
  run: (samples: Float32Array, rate: number) => T,
): T | null | undefined {
  const [done, setDone] = useState<Done<T>>();

  useEffect(() => {
    if (!clip) return;
    let gone = false;
    const finish = (result: T | null) => !gone && setDone({ clip, run, result });
    decode(clip)
      .then(({ samples, rate }) => finish(run(samples, rate)))
      .catch(() => finish(null));
    return () => {
      gone = true;
    };
  }, [clip, run]);

  return done && done.clip === clip && done.run === run ? done.result : undefined;
}
