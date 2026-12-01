// Mở một lượt làm bài: đọc cài đặt, câu hỏi, bản lưu giữa chừng và các loại câu đang tắt.
import { useEffect, useState } from 'react';
import { voiceChoice } from '../../core/audio/voiceSource';
import { db } from '../../core/db/db';
import { loadPause, type PauseKind } from '../../core/db/listenRepo';
import type { Plan } from '../../core/db/plans';
import { loadSettings } from '../../core/db/settingsRepo';
import type { Exercise } from '../../core/lesson/exercise';
import { startSession, type Session } from '../../core/lesson/session';
import { DEFAULT_SETTINGS, type Settings } from '../../core/settings/settings';

/** Lúc hết tạm tắt của từng loại câu. */
export type Pauses = Record<PauseKind, number>;
export type State = {
  session: Session;
  exercises: Exercise[];
  review: string[]; // từ đến hạn lúc mở bài
  settings: Settings;
  pauses: Pauses;
};

const NO_PAUSE: Pauses = { listen: 0, speak: 0 };

/** plan phải giữ nguyên suốt lượt (trang nhớ theo mã bài). */
export function useOpenPlan(plan: Plan, onOpen: (state: State) => State, onFail: () => void) {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadSettings(db),
      plan.open(db, new Date()),
      loadPause(db, 'listen'),
      loadPause(db, 'speak'),
    ])
      .then(([settings, { review, exercises, session }, listen, speak]) => {
        if (!active) return;
        // Đặt trước khi hiện câu đầu để câu tự đọc đúng giọng đã chọn.
        voiceChoice.set(settings.voiceSource);
        const pauses = { listen, speak };
        const start = session ?? startSession(plan.id, exercises);
        setState(onOpen({ settings, pauses, review, exercises, session: start }));
      })
      .catch(() => {
        // Không mở được dữ liệu vẫn cho học, chỉ báo là không lưu được.
        if (!active) return;
        onFail();
        const exercises = plan.fallback();
        const session = startSession(plan.id, exercises);
        setState(
          onOpen({
            settings: DEFAULT_SETTINGS,
            pauses: NO_PAUSE,
            review: [],
            exercises,
            session,
          }),
        );
      });
    return () => {
      active = false;
    };
  }, [plan]);

  return [state, setState] as const;
}
