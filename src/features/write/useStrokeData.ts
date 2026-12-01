import { useCallback, useEffect, useState } from 'react';
import { loadStrokeData, strokeUrl, type StrokeData } from '../../core/write/strokeData';

type State = { data: StrokeData | null; failed: boolean };

const LOADING: State = { data: null, failed: false };

export function useStrokeData(char: string) {
  const [state, setState] = useState<State>(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let gone = false;
    setState(LOADING);
    loadStrokeData(strokeUrl(import.meta.env.BASE_URL, char)).then(
      (data) => !gone && setState({ data, failed: false }),
      () => !gone && setState({ data: null, failed: true }),
    );
    return () => {
      gone = true;
    };
  }, [char, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
