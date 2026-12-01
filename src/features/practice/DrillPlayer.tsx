import { useEffect, useRef, useState } from 'react';
import { player } from '../../core/audio/player';
import { drillRound } from '../../core/daily/rounds';
import { retriesLeft } from '../../core/lesson/retry';
import type { Drill } from '../../core/phonics/drills';
import { choose, currentQuestion, nextQuestion, startRun } from '../../core/phonics/run';
import { RoundReward } from '../daily/RoundReward';
import { ExitDialog } from '../lesson/ExitDialog';
import lesson from '../lesson/lesson.module.css';
import { TopBar } from '../lesson/TopBar';
import { DrillQuestion } from './DrillQuestion';
import { DrillSummary } from './DrillSummary';

type Props = { drill: Drill; onAgain: () => void; onLeave: () => void };

export function DrillPlayer({ drill, onAgain, onLeave }: Props) {
  const { questions, tip } = drill;
  const [run, setRun] = useState(() => startRun(questions.length));
  const [leaving, setLeaving] = useState(false);
  const question = currentQuestion(run, questions);
  const started = useRef(Date.now());

  // Rời bài thì ngừng đọc.
  useEffect(() => () => player.stop(), []);

  const check = (label: string) => {
    const next = choose(run, questions, label);
    if (next === run) return;
    if ('vibrate' in navigator) {
      navigator.vibrate(label === question?.answer ? 30 : [60, 60, 60]);
    }
    setRun(next);
  };

  return (
    <div className={lesson.screen}>
      <TopBar
        progress={(questions.length - run.queue.length) / questions.length}
        onExit={() => (question ? setLeaving(true) : onLeave())}
      />
      {question ? (
        <DrillQuestion
          key={run.step}
          question={question}
          tip={tip}
          choice={run.choice}
          retriesLeft={retriesLeft(run.retries[run.queue[0] ?? 0] ?? 0)}
          onCheck={check}
          onNext={() => setRun(nextQuestion(run, questions))}
        />
      ) : (
        <DrillSummary
          run={run}
          questions={questions}
          reward={
            <RoundReward
              round={drillRound(run, questions.length, Date.now() - started.current)}
            />
          }
          onAgain={onAgain}
          onLeave={onLeave}
        />
      )}
      {leaving && (
        <ExitDialog
          saved={false}
          message="Lượt luyện này không được lưu, lần sau bắt đầu lượt mới."
          onStay={() => setLeaving(false)}
          onLeave={onLeave}
        />
      )}
    </div>
  );
}
