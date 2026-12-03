// Trang #/ngu-phap/<mã>: một điểm ngữ pháp.
import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import { findGrammar } from '../../core/content/repo';
import { DEFAULT_SETTINGS } from '../../core/settings/settings';
import practice from '../practice/practice.module.css';
import { useSettings } from '../profile/useSettings';
import { GrammarBody } from './GrammarBody';
import styles from './grammar.module.css';

export function GrammarPage() {
  const { grammarId = '' } = useParams();
  const entry = findGrammar(grammarId);
  const { settings, error } = useSettings();
  const shown = settings ?? (error ? DEFAULT_SETTINGS : null);

  useEffect(() => {
    if (entry) document.title = `${entry.point.title} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [entry]);

  if (!entry) return <Navigate to="/ngu-phap" replace />;
  return (
    <>
      <Link to="/ngu-phap" className={practice.back}>
        ← Ngữ pháp
      </Link>
      <p className={styles.where}>
        HSK{entry.point.level} · {entry.unit.title}
      </p>
      <h1 className={pageStyles.title}>{entry.point.title}</h1>
      {shown && <GrammarBody entry={entry} settings={shown} />}
      <p className={styles.where}>Câu ví dụ và giải thích chưa được người bản ngữ soát.</p>
      <Link
        to={`/ngu-phap/${entry.point.id}/luyen`}
        className={`${buttons.button} ${buttons.primary}`}
      >
        Luyện sửa câu sai ({entry.point.fixes.length} câu)
      </Link>
    </>
  );
}
