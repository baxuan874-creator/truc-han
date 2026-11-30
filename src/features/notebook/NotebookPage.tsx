import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { player } from '../../core/audio/player';
import { NotebookPlayer } from './NotebookPlayer';

/** Trang ôn từ lỗi, toàn màn hình (không có thanh tab). */
export function NotebookPage() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.title = 'Ôn từ lỗi · Trúc Hán';
    window.scrollTo(0, 0);
    // Rời trang thì ngừng đọc.
    return () => player.stop();
  }, []);

  // Vào từ trong app thì quay lại; mở thẳng bằng đường dẫn thì về tab Ôn.
  const leave = () => {
    if (location.key === 'default') void navigate('/on', { replace: true });
    else void navigate(-1);
  };

  return <NotebookPlayer onLeave={leave} />;
}
