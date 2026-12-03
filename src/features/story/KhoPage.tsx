import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import type { Tab } from '../../app/tabs';
import { GRAMMAR_ENTRIES, STORIES, UNITS } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { loadPath } from '../../core/db/progressRepo';
import { loadResults } from '../../core/db/storyRepo';
import { storyUnlocked } from '../../core/story/readable';
import type { StoryResult } from '../../core/story/result';
import practice from '../practice/practice.module.css';

const COMING_SOON = ['Từ điển'];

type Status = { open: ReadonlySet<string>; results: ReadonlyMap<string, StoryResult> };

/** Tab Kho: thư viện ngữ pháp và truyện đọc; từ điển sẽ thêm sau. */
export function KhoPage({ tab }: { tab: Tab }) {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    document.title = `${tab.title} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [tab]);

  useEffect(() => {
    let active = true;
    Promise.all([loadPath(db, UNITS), loadResults(db, STORIES.map((s) => s.id))])
      .then(([path, results]) => {
        const open = new Set(STORIES.filter((s) => storyUnlocked(path, s)).map((s) => s.id));
        if (active) setStatus({ open, results });
      })
      // Không đọc được dữ liệu máy thì mở hết, để vẫn đọc được.
      .catch(() => {
        if (active) setStatus({ open: new Set(STORIES.map((s) => s.id)), results: new Map() });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <h1 className={pageStyles.title}>{tab.title}</h1>
      <p className={pageStyles.intro}>{tab.intro}</p>
      <section className={practice.section}>
        <h2 className={practice.heading}>Ngữ pháp</h2>
        <Link to="/ngu-phap" className={`${buttons.button} ${practice.item}`}>
          <span>
            Thư viện ngữ pháp
            <br />
            <small>{GRAMMAR_ENTRIES.length} điểm, tra theo cấp</small>
          </span>
          <span className={practice.action}>Xem ▶</span>
        </Link>
      </section>
      <section className={practice.section}>
        <h2 className={practice.heading}>Truyện đọc</h2>
        {STORIES.map((story) => {
          const open = status?.open.has(story.id) ?? false;
          const result = status?.results.get(story.id);
          const unitTitle = UNITS.find((u) => u.id === story.unitId)?.title ?? '';
          if (!open) {
            return (
              <div key={story.id} className={`${buttons.button} ${practice.item}`} aria-disabled>
                <span>
                  🔒 {story.title}
                  <br />
                  <small>Học xong unit “{unitTitle}” để mở</small>
                </span>
              </div>
            );
          }
          return (
            <Link key={story.id} to={`/doc/${story.id}`} className={`${buttons.button} ${practice.item}`}>
              <span>
                {story.title}
                <br />
                <small>{unitTitle}</small>
              </span>
              <span className={practice.action}>
                {result ? `✓ ${result.correct}/${result.total}` : 'Đọc ▶'}
              </span>
            </Link>
          );
        })}
      </section>
      <ul className={pageStyles.list}>
        {COMING_SOON.map((feature) => (
          <li key={feature} className={pageStyles.card}>
            <span>{feature}</span>
            <span className={pageStyles.badge}>Sắp có</span>
          </li>
        ))}
      </ul>
    </>
  );
}
