import buttons from '../../app/button.module.css';
import type { GrammarEntry } from '../../core/content/repo';
import type { Settings } from '../../core/settings/settings';
import lesson from '../lesson/lesson.module.css';
import { GrammarBody } from './GrammarBody';

type Props = { entry: GrammarEntry; settings: Settings; onNext: () => void };

/** Thẻ ngữ pháp trong bài: đọc rồi tiếp tục, không chấm điểm. */
export function GrammarCard({ entry, settings, onNext }: Props) {
  return (
    <>
      <div className={lesson.body}>
        <p className={lesson.label}>Ngữ pháp</p>
        <h1 className={lesson.prompt}>{entry.point.title}</h1>
        <GrammarBody entry={entry} settings={settings} />
      </div>
      <div className={lesson.footer}>
        <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onNext}>
          Tiếp tục
        </button>
      </div>
    </>
  );
}
