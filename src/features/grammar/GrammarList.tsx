// Trang #/ngu-phap: thư viện ngữ pháp, lọc theo cấp và tìm theo chữ.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import { searchGrammar } from '../../core/content/grammarSearch';
import { GRAMMAR_ENTRIES } from '../../core/content/repo';
import practice from '../practice/practice.module.css';
import styles from './grammar.module.css';

const LEVELS = [1, 2, 3, 4, 5, 6] as const;

export function GrammarList() {
  const [level, setLevel] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const found = searchGrammar(GRAMMAR_ENTRIES, level, query);

  useEffect(() => {
    document.title = 'Ngữ pháp · Trúc Hán';
    window.scrollTo(0, 0);
  }, []);

  const chip = (value: number | null, label: string) => (
    <button
      key={label}
      type="button"
      className={`${practice.chip} ${level === value ? styles.chosen : ''}`}
      aria-pressed={level === value}
      onClick={() => setLevel(value)}
    >
      {label}
    </button>
  );

  return (
    <>
      <Link to="/kho" className={practice.back}>
        ← Kho
      </Link>
      <h1 className={pageStyles.title}>Ngữ pháp</h1>
      <div className={practice.groups} role="group" aria-label="Cấp">
        {chip(null, 'Tất cả')}
        {LEVELS.map((n) => chip(n, `HSK${n}`))}
      </div>
      <input
        type="search"
        className={styles.search}
        placeholder="Tìm: 呢, chào hỏi…"
        aria-label="Tìm ngữ pháp"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <section className={practice.section}>
        {found.map(({ point, unit }) => (
          <Link
            key={point.id}
            to={`/ngu-phap/${point.id}`}
            className={`${buttons.button} ${practice.item}`}
          >
            <span>
              {point.title}
              <br />
              <small>
                HSK{point.level} · {unit.title}
              </small>
            </span>
            <span className={practice.action} aria-hidden="true">
              ▶
            </span>
          </Link>
        ))}
        {found.length === 0 && (
          <p className={styles.empty}>
            {query.trim() ? 'Không tìm thấy điểm ngữ pháp nào.' : 'Cấp này chưa có nội dung.'}
          </p>
        )}
      </section>
    </>
  );
}
