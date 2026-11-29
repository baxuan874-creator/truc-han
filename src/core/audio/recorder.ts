// Ghi âm giọng người học (MediaRecorder). Bản ghi chỉ nằm trong bộ nhớ, không lưu, không gửi đi.

/** Quên bấm dừng thì tự dừng sau chừng này. */
export const MAX_RECORD_MS = 15_000;

export type RecordProblem = 'unsupported' | 'denied' | 'no-mic' | 'busy' | 'empty' | 'failed';

export type RecorderState = {
  status: 'idle' | 'starting' | 'recording' | 'saving' | 'ready';
  clip: Blob | null; // khác null khi status là ready
  problem: RecordProblem | null;
};

/** Phần của trình duyệt mà bộ ghi âm cần; tách ra để kiểm thử được. */
export type MicStream = { getTracks: () => { stop: () => void }[] };
export type MicRecorder = {
  mimeType: string;
  ondataavailable: ((event: { data: Blob }) => void) | null;
  onstop: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
export type Mic = {
  open: () => Promise<MicStream>;
  record: (stream: MicStream) => MicRecorder;
};

const problemOf = (error: unknown): RecordProblem => {
  const name = typeof error === 'object' && error && 'name' in error ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
  if (name === 'NotFoundError') return 'no-mic';
  if (name === 'NotReadableError' || name === 'AbortError') return 'busy';
  return 'failed';
};

const release = (stream: MicStream) => stream.getTracks().forEach((track) => track.stop());

export function createRecorder(mic: Mic | null) {
  const idle: RecorderState = { status: 'idle', clip: null, problem: null };
  let state = idle;
  let turn = 0; // tăng khi bắt đầu lượt mới hoặc hủy, để bỏ kết quả đến muộn
  let finish: (() => void) | null = null; // dừng lượt đang ghi
  let drop: (() => void) | null = null; // tắt micro của lượt đang ghi
  const listeners = new Set<() => void>();

  const set = (next: Partial<RecorderState>) => {
    state = { ...idle, ...next };
    listeners.forEach((listener) => listener());
  };

  const cancel = () => {
    turn++;
    drop?.();
    drop = finish = null;
    set({});
  };

  const start = async (): Promise<void> => {
    if (state.status !== 'idle' && state.status !== 'ready') return;
    if (!mic) return set({ problem: 'unsupported' });
    const mine = ++turn;
    set({ status: 'starting' });
    let stream: MicStream | null = null;
    try {
      stream = await mic.open();
      // Người học đã rời câu trong lúc chờ cho phép dùng micro.
      if (mine !== turn) return release(stream);
      const opened = stream;
      const recorder = mic.record(opened);
      const chunks: Blob[] = [];
      let timer: ReturnType<typeof setTimeout> | undefined;
      const close = () => {
        clearTimeout(timer);
        release(opened);
        drop = finish = null;
      };
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        if (mine !== turn) return;
        close();
        const clip = new Blob(chunks, { type: recorder.mimeType });
        set(clip.size > 0 ? { status: 'ready', clip } : { problem: 'empty' });
      };
      recorder.onerror = () => {
        if (mine !== turn) return;
        turn++;
        close();
        set({ problem: 'failed' });
      };
      recorder.start();
      drop = () => {
        close();
        try {
          recorder.stop();
        } catch {
          // Đã dừng rồi.
        }
      };
      finish = () => {
        clearTimeout(timer);
        set({ status: 'saving' });
        recorder.stop();
      };
      timer = setTimeout(() => finish?.(), MAX_RECORD_MS);
      set({ status: 'recording' });
    } catch (error) {
      if (stream) release(stream);
      if (mine !== turn) return;
      drop = finish = null;
      set({ problem: problemOf(error) });
    }
  };

  return {
    start,
    cancel,
    stop(): void {
      if (state.status === 'recording') finish?.();
    },
    get: (): RecorderState => state,
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function browserMic(): Mic | null {
  if (typeof navigator === 'undefined' || typeof MediaRecorder === 'undefined') return null;
  // Trang không an toàn (http) không có mediaDevices.
  if (!navigator.mediaDevices?.getUserMedia) return null;
  return {
    open: () => navigator.mediaDevices.getUserMedia({ audio: true }),
    // stream lấy từ chính getUserMedia ở trên.
    record: (stream) => new MediaRecorder(stream as MediaStream) as unknown as MicRecorder,
  };
}
