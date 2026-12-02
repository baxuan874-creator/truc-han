import { useMemo, useState } from 'react';
import buttons from '../../app/button.module.css';
import type { Story } from '../../core/content/types';
import { optionOrder, scoreOf, type Score } from '../../core/story/quiz';
import styles from './story.module.css';

/** E17: câu hỏi hiểu bài, từng câu một. Không trừ điểm, chỉ cho biết đúng sai. */
export function StoryQuiz({ story, onDone }: { story: Story; onDone: (score: Score) => void }) {
  const orders = useMemo(() => story.questions.map((q) => optionOrder(story.id, q)), [story]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null); // vị trí trong options
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const question = story.questions[index];
  const order = orders[index];
  if (!question || !order) return null;

  const answered = picked !== null;
  const last = index === story.questions.length - 1;
  const next = () => {
    const all = [...picks, picked];
    if (last) return onDone(scoreOf(story.questions, all));
    setPicks(all);
    setPicked(null);
    setIndex(index + 1);
  };

  return (
    <section className={styles.quiz}>
      <p className={styles.quizCount}>
        Câu hỏi {index + 1}/{story.questions.length}
      </p>
      <h2 className={styles.ask}>{question.ask}</h2>
      <div className={styles.options}>
        {order.map((optionIndex) => {
          const right = optionIndex === question.answer;
          const look = !answered
            ? ''
            : right
              ? styles.right
              : optionIndex === picked
                ? styles.mistake
                : '';
          const mark = !answered ? '' : right ? '✓ ' : optionIndex === picked ? '✗ ' : '';
          return (
            <button
              key={optionIndex}
              type="button"
              className={`${buttons.button} ${look}`}
              aria-disabled={answered}
              onClick={() => !answered && setPicked(optionIndex)}
            >
              {mark}
              {question.options[optionIndex]}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={styles.explain} role="status">
          <p>
            {picked === question.answer ? '✓ Đúng rồi. ' : '✗ Chưa đúng. '}
            {question.why}
          </p>
          <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={next}>
            {last ? 'Xong' : 'Tiếp tục'}
          </button>
        </div>
      )}
    </section>
  );
}
