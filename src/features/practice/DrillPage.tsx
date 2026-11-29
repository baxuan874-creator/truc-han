import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import buttons from '../../app/button.module.css';
import { ALL_WORDS } from '../../core/content/repo';
import { buildDrill } from '../../core/phonics/drills';
import lesson from '../lesson/lesson.module.css';
import { DrillPlayer } from './DrillPlayer';

/** Trang luyện âm, toàn màn hình. Mỗi lần vào là một lượt mới. */
export function DrillPage() {
  const { drillId = '' } = useParams();
  const [seed, setSeed] = useState(() => String(Date.now()));
  const drill = useMemo(() => buildDrill(drillId, ALL_WORDS, seed), [drillId, seed]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.title = `${drill?.title ?? 'Luyện âm'} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [drill]);

  const leave = () => {
    if (location.key === 'default') void navigate('/luyen', { replace: true });
    else void navigate(-1);
  };

  if (!drill) {
    return (
      <div className={lesson.missing}>
        <p>Không tìm thấy bài luyện này.</p>
        <Link to="/luyen" replace className={buttons.button}>
          Về trang Luyện
        </Link>
      </div>
    );
  }
  return (
    <DrillPlayer
      key={`${drillId}/${seed}`}
      drill={drill}
      onAgain={() => setSeed(String(Date.now()))}
      onLeave={leave}
    />
  );
}
