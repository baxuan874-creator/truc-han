import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { player } from '../../core/audio/player';
import { ReviewPlayer } from './ReviewPlayer';

/** Trang làm lượt ôn, toàn màn hình (không có thanh tab). */
export function ReviewPage() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.title = 'Ôn tập · Trúc Hán';
    window.scrollTo(0, 0);
    // Rời trang thì ngừng đọc.
    return () => player.stop();
  }, []);

  // Vào từ trong app thì quay lại; mở thẳng bằng đường dẫn thì về tab Ôn.
  const leave = () => {
    if (location.key === 'default') void navigate('/on', { replace: true });
    else void navigate(-1);
  };

  return <ReviewPlayer onLeave={leave} />;
}
