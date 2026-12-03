import { AREAS, isOpen, type AreaId } from '../../core/garden/areas';
import type { Plant } from '../../core/garden/garden';
import styles from './scene.module.css';

type Props = { plants: Plant[]; current: AreaId; onPick: (id: AreaId) => void };

export function AreaTabs({ plants, current, onPick }: Props) {
  return (
    <div className={styles.areas} role="group" aria-label="Chọn khu vườn">
      {AREAS.map((area) => {
        const open = isOpen(area.id, plants);
        return (
          <button
            key={area.id}
            type="button"
            className={styles.chip}
            aria-pressed={area.id === current}
            disabled={!open}
            onClick={() => onPick(area.id)}
          >
            {open ? area.name : `🔒 ${area.name} · ${area.hsk}`}
          </button>
        );
      })}
    </div>
  );
}
