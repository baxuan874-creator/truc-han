// Câu đang làm còn được quay lại mấy lần, để thanh phản hồi nói đúng.
import { createContext } from 'react';
import { MAX_RETRIES } from '../../core/lesson/retry';

/** null: câu sai không quay lại (bài kiểm tra) nên không nhắc gì. */
export const RetriesLeft = createContext<number | null>(MAX_RETRIES);
/** Câu sai quay lại ở cuối bài học hay cuối lượt ôn. */
export const RetryPlace = createContext<'bài' | 'lượt'>('bài');

export const retryText = (left: number, place: 'bài' | 'lượt'): string =>
  left > 0
    ? `Câu này sẽ quay lại ở cuối ${place} (còn ${left} lần).`
    : 'Hết lượt làm lại câu này.';
