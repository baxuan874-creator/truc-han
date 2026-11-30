import { useState } from 'react';
import type { AsrMode } from '../../core/audio/asrState';
import type { AsrProblem } from '../../core/audio/recognizer';
import lesson from '../lesson/lesson.module.css';
import { AsrConsent } from './AsrConsent';
import { AsrPanel } from './AsrPanel';
import { ASR_PROBLEMS } from './asrText';
import { SpeakPanel, type SpeakProps } from './SpeakPanel';
import { useAsr } from './useAsr';

type Props = Omit<SpeakProps, 'note' | 'onMachine'> & {
  machine: boolean; // câu này muốn chấm bằng máy (E13)
};

/** Vì sao câu E13 đang làm bằng ghi âm; không cần nói gì thì trả undefined. */
function fallbackNote(mode: AsrMode, online: boolean, last: AsrProblem | null) {
  if (mode === 'unsupported') {
    return 'Trình duyệt này chưa chấm bằng máy được, bạn tự nghe so sánh nhé.';
  }
  if (mode === 'broken') {
    const why = last ? `${ASR_PROBLEMS[last]} ` : '';
    return `${why}Chấm bằng máy đã tự ẩn, bạn tự nghe so sánh nhé. Muốn thử lại thì vào tab Tôi.`;
  }
  if (mode === 'on' && !online) return 'Đang mất mạng nên chưa chấm bằng máy được.';
  return undefined;
}

/** Chọn màn cho câu nói: máy chấm (E13) khi dùng được, còn lại là ghi âm (E12). */
export function SpeakStep({ machine, ...props }: Props) {
  const { mode, online, lastProblem, enable, report } = useAsr();
  const [recordOnly, setRecordOnly] = useState(false);

  if (!machine) return <SpeakPanel {...props} />;
  if (!mode) return <p className={lesson.loading}>Đang mở câu nói…</p>;
  if (mode === 'ask') return <AsrConsent {...props} onChoose={enable} />;
  const usable = mode === 'on' && online;
  if (usable && !recordOnly) {
    return <AsrPanel {...props} report={report} onRecord={() => setRecordOnly(true)} />;
  }
  return (
    <SpeakPanel
      {...props}
      note={fallbackNote(mode, online, lastProblem)}
      onMachine={usable ? () => setRecordOnly(false) : undefined}
    />
  );
}
