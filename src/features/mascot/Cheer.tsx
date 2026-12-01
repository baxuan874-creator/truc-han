import type { Line } from '../../core/mascot/mood';
import { Confetti } from '../effects/Confetti';
import { MascotSays } from './MascotSays';

/** Linh vật ở màn kết thúc; lượt tốt thì thêm mưa lá trúc. */
export function Cheer({ line }: { line: Line }) {
  return (
    <>
      {line.mood === 'vui' && <Confetti />}
      <MascotSays line={line} />
    </>
  );
}
