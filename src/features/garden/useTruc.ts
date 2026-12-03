import { useCallback, useEffect, useState, type RefObject } from 'react';
import { VIEW } from '../../core/garden/layout';
import type { DayTime } from '../../core/garden/sky';
import {
  firstActivity,
  nextActivity,
  reactionAt,
  TRUC,
  walkTarget,
  type Activity,
  type Reaction,
} from '../../core/garden/truc';

type State = {
  activity: Activity;
  x: number;
  flip: boolean; // đi sang phải thì lật hình cho đuôi ở phía sau
  reaction: Reaction | null;
  taps: number;
  step: number; // tăng mỗi lần đổi việc để hẹn giờ lại
};

const stillWanted = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Options = {
  time: DayTime;
  width: number;
  scroller: RefObject<HTMLDivElement | null>;
  body: RefObject<SVGGElement | null>;
  forced?: Activity; // mục "Xem thử cảnh"
};

/** Lịch sinh hoạt của Trúc: tự đổi việc theo giờ, chạm thì dừng lại phản ứng. */
export function useTruc({ time, width, scroller, body, forced }: Options) {
  const [state, setState] = useState<State>(() => ({
    activity: forced ?? firstActivity(time),
    x: TRUC.start,
    flip: false,
    reaction: null,
    taps: 0,
    step: 0,
  }));

  const act = useCallback(
    (wanted: Activity) => {
      const box = scroller.current;
      const viewLeft = box && box.clientWidth > 0 ? (box.scrollLeft / box.clientWidth) * VIEW : 0;
      const still = stillWanted();
      const activity = wanted === 'walk' && still ? 'stand' : wanted;
      const roll = Math.random();
      setState((old) => {
        const x = activity === 'walk' ? walkTarget(old.x, viewLeft, width, roll) : old.x;
        const flip = activity === 'walk' ? x > old.x : false;
        return { ...old, activity, x, flip, reaction: null, step: old.step + 1 };
      });
    },
    [scroller, width],
  );

  // Đổi mục xem thử thì làm theo ngay.
  useEffect(() => {
    act(forced ?? firstActivity(time));
  }, [forced, time, act]);

  useEffect(() => {
    const wait = state.reaction ? TRUC.reactMs : TRUC.ms[state.activity];
    const timer = window.setTimeout(() => act(forced ?? nextActivity(time, Math.random())), wait);
    return () => window.clearTimeout(timer);
  }, [state.step, state.reaction, state.activity, forced, time, act]);

  const tap = () => {
    // Đang đi dở thì đứng lại đúng chỗ đang thấy.
    const node = body.current;
    const seen = node ? new DOMMatrixReadOnly(getComputedStyle(node).transform).m41 : null;
    setState((old) => ({
      ...old,
      x: old.activity === 'walk' && seen !== null ? seen : old.x,
      activity: 'stand',
      flip: false,
      reaction: reactionAt(old.taps, old.activity === 'sleep'),
      taps: old.taps + 1,
      step: old.step + 1,
    }));
  };

  return { ...state, tap };
}
