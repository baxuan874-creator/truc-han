import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ALL_WORDS, UNITS } from '../../core/content/repo';
import lesson from '../lesson/lesson.module.css';
import { useSettings } from '../profile/useSettings';
import { SpeakPlayer } from './SpeakPlayer';

const ALL_SENTENCES = UNITS.flatMap((unit) => unit.sentences);

/** Trang đọc theo hoặc đọc cho máy nghe, toàn màn hình. Mỗi lần vào là một lượt mới, không lưu. */
export function SpeakPage({ machine = false }: { machine?: boolean }) {
  const [seed, setSeed] = useState(() => String(Date.now()));
  const { settings, error } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.title = `${machine ? 'Đọc cho máy nghe' : 'Đọc theo'} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [machine]);

  const leave = () => {
    if (location.key === 'default') void navigate('/luyen', { replace: true });
    else void navigate(-1);
  };

  // Chờ cài đặt để tiếng mẫu đọc đúng giọng đã chọn; không đọc được thì dùng mặc định.
  if (!settings && !error) return <p className={lesson.loading}>Đang mở bài…</p>;
  return (
    <SpeakPlayer
      key={seed}
      words={ALL_WORDS}
      sentences={ALL_SENTENCES}
      seed={seed}
      machine={machine}
      settings={settings ?? undefined}
      onAgain={() => setSeed(String(Date.now()))}
      onLeave={leave}
    />
  );
}
