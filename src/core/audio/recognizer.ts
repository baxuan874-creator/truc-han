// Nhận dạng giọng nói của trình duyệt (Web Speech API), dùng cho E13.
// App không giữ âm thanh, nhưng trình duyệt có thể gửi nó tới dịch vụ của hãng (Google, Apple…).

/** Chờ trình duyệt báo đã nghe được, tính cả lúc hỏi quyền dùng micro. */
export const START_TIMEOUT_MS = 20_000;
/** Nghe tối đa chừng này rồi tự dừng. */
export const MAX_LISTEN_MS = 15_000;
/** Dừng nghe rồi mà quá chừng này chưa có kết quả thì coi là dịch vụ không phản hồi. */
export const RESULT_TIMEOUT_MS = 8_000;

export type AsrProblem =
  | 'denied'
  | 'no-mic'
  | 'no-speech'
  | 'network'
  | 'service'
  | 'language'
  | 'timeout'
  | 'failed';

export type AsrOutcome = 'ok' | AsrProblem;

export type RecognizerState = {
  status: 'idle' | 'starting' | 'listening' | 'thinking' | 'done';
  transcripts: string[]; // các cách hiểu của máy, khả năng cao đứng trước
  problem: AsrProblem | null;
};

export type ResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };

/** Phần của trình duyệt mà bộ nhận dạng cần; tách ra để kiểm thử được. */
export type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: ResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

export type MakeRecognition = () => RecognitionLike;

const PROBLEM_CODES: Record<string, AsrProblem> = {
  'not-allowed': 'denied',
  'audio-capture': 'no-mic',
  'no-speech': 'no-speech',
  network: 'network',
  'service-not-allowed': 'service',
  'language-not-supported': 'language',
};

/** Câu ngắn nên thường chỉ có một đoạn; nhiều đoạn thì nối cách hiểu đầu của từng đoạn. */
export function readTranscripts({ results }: ResultEvent): string[] {
  const parts = Array.from(results, (result) => Array.from(result, (a) => a.transcript.trim()));
  const texts = parts.length === 1 ? (parts[0] ?? []) : [parts.map((p) => p[0] ?? '').join('')];
  return texts.filter(Boolean);
}

export function createRecognizer(make: MakeRecognition | null) {
  const idle: RecognizerState = { status: 'idle', transcripts: [], problem: null };
  let state = idle;
  let turn = 0; // tăng khi kết thúc hoặc hủy lượt, để bỏ tin đến muộn
  let current: RecognitionLike | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  const set = (next: Partial<RecognizerState>) => {
    state = { ...idle, ...next };
    listeners.forEach((listener) => listener());
  };

  /** Bỏ lượt đang nghe và tắt micro. */
  const close = () => {
    turn++;
    clearTimeout(timer);
    const active = current;
    current = null;
    try {
      active?.abort();
    } catch {
      // Đã dừng rồi.
    }
  };

  const wait = (ms: number, then: () => void) => {
    clearTimeout(timer);
    timer = setTimeout(then, ms);
  };

  let tell: (outcome: AsrOutcome) => void = () => undefined;

  const fail = (problem: AsrProblem) => {
    close();
    set({ problem });
    tell(problem);
  };

  /** Người học đọc xong: ngừng nghe, chờ kết quả. */
  const stop = (): void => {
    if (state.status !== 'listening') return;
    set({ status: 'thinking' });
    wait(RESULT_TIMEOUT_MS, () => fail('timeout'));
    try {
      current?.stop();
    } catch {
      fail('failed');
    }
  };

  /** report được gọi một lần cho mỗi lượt, trừ khi lượt bị hủy. */
  const start = (report: (outcome: AsrOutcome) => void = () => undefined): void => {
    if (state.status !== 'idle' && state.status !== 'done') return;
    close();
    tell = report;
    if (!make) return fail('service');
    const mine = turn;
    const live = () => mine === turn;
    let heard = false; // trình duyệt đã báo bắt đầu nghe
    try {
      const recognition = make();
      current = recognition;
      recognition.lang = 'zh-CN';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;
      recognition.onstart = () => {
        if (!live()) return;
        heard = true;
        set({ status: 'listening' });
        wait(MAX_LISTEN_MS, stop);
      };
      recognition.onresult = (event) => {
        if (!live()) return;
        const transcripts = readTranscripts(event);
        if (transcripts.length === 0) return;
        close();
        set({ status: 'done', transcripts });
        tell('ok');
      };
      recognition.onerror = ({ error }) => {
        if (live()) fail(PROBLEM_CODES[error] ?? 'failed');
      };
      // Kết thúc mà chưa từng bắt đầu nghe, không báo lỗi: dịch vụ không chạy.
      recognition.onend = () => {
        if (live()) fail(heard ? 'no-speech' : 'service');
      };
      set({ status: 'starting' });
      wait(START_TIMEOUT_MS, () => fail('timeout'));
      recognition.start();
    } catch {
      fail('failed');
    }
  };

  return {
    start,
    stop,
    cancel(): void {
      close();
      set({});
    },
    get: (): RecognizerState => state,
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function browserRecognition(): MakeRecognition | null {
  const scope = globalThis as unknown as Partial<
    Record<'SpeechRecognition' | 'webkitSpeechRecognition', new () => RecognitionLike>
  >;
  const Recognition = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
  return Recognition ? () => new Recognition() : null;
}
