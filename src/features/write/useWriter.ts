import HanziWriter from 'hanzi-writer';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DRAWING_WIDTH,
  HINT_AFTER,
  PADDING_RATIO,
  STROKE_GAP_MS,
  STROKE_SPEED,
} from '../../core/write/rules';
import type { StrokeData } from '../../core/write/strokeData';

export type Mode = 'watch' | 'trace' | 'recall';

type Options = {
  char: string;
  data: StrokeData | null;
  mode: Mode;
  run: number; // tăng lên để làm lại từ đầu
  onRight: (remaining: number) => void;
  onWrong: () => void;
};

const buzz = (pattern: number | number[]) => {
  if ('vibrate' in navigator) navigator.vibrate(pattern);
};

/** hanzi-writer chỉ nhận màu dạng số, nên đổi biến CSS sang rgb(...) qua một thẻ tạm. */
function readColor(node: HTMLElement, name: string): string {
  const probe = document.createElement('span');
  probe.style.color = `var(${name})`;
  node.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const sizeOf = (node: HTMLElement) => ({
  width: node.clientWidth,
  height: node.clientWidth,
  padding: Math.round(node.clientWidth * PADDING_RATIO),
});

/** Gắn hanzi-writer vào một ô vuông: xem mẫu, tô theo hoặc tự viết. */
export function useWriter({ char, data, mode, run, onRight, onWrong }: Options) {
  const ref = useRef<HTMLDivElement>(null);
  const writer = useRef<HanziWriter | null>(null);
  // Đổi hàm nhận kết quả không được làm vẽ lại ô chữ.
  const handlers = useRef({ onRight, onWrong });
  handlers.current = { onRight, onWrong };
  const [step, setStep] = useState(0); // số nét đã xem khi xem từng nét
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || !data) return;
    setStep(0);
    setBusy(false);
    const created = HanziWriter.create(node, char, {
      ...sizeOf(node),
      charDataLoader: () => data,
      showCharacter: false,
      showOutline: mode !== 'recall',
      strokeColor: readColor(node, '--text'),
      outlineColor: readColor(node, '--stroke-outline'),
      highlightColor: readColor(node, '--accent'),
      drawingColor: readColor(node, '--primary'),
      drawingWidth: DRAWING_WIDTH,
      strokeAnimationSpeed: STROKE_SPEED,
      delayBetweenStrokes: STROKE_GAP_MS,
    });
    writer.current = created;

    if (mode === 'watch') {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Máy giảm chuyển động: hiện cả chữ, chỉ chạy nét khi người học bấm.
      if (calm && run === 0) void created.showCharacter({ duration: 0 });
      else void created.animateCharacter();
    } else {
      void created.quiz({
        showHintAfterMisses: HINT_AFTER,
        onCorrectStroke: ({ strokesRemaining }) => {
          buzz(30);
          handlers.current.onRight(strokesRemaining);
        },
        onMistake: () => {
          buzz([60, 60, 60]);
          handlers.current.onWrong();
        },
      });
    }

    const resize = () => {
      if (node.clientWidth > 0) created.updateDimensions(sizeOf(node));
    };
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      writer.current = null;
      created.cancelQuiz();
      void created.pauseAnimation();
      node.replaceChildren();
    };
  }, [char, data, mode, run]);

  /** Xem thêm một nét; hết chữ thì bắt đầu lại từ nét đầu. */
  const showNext = useCallback(() => {
    const current = writer.current;
    if (!current || !data) return;
    const index = step >= data.strokes.length ? 0 : step;
    setStep(index + 1);
    setBusy(true);
    const draw = () => current.animateStroke(index, { onComplete: () => setBusy(false) });
    void (index === 0 ? current.hideCharacter({ duration: 0 }).then(draw) : draw());
  }, [data, step]);

  /** Tô sáng nét số index (tính từ 0). */
  const highlight = useCallback((index: number) => {
    void writer.current?.highlightStroke(index);
  }, []);

  return { ref, step, busy, showNext, highlight };
}
