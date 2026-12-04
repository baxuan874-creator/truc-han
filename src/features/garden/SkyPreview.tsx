// Xem thử buổi, mùa, thời tiết, khu. Chỉ đổi hình đang xem, không lưu, không mở khóa gì.
import { AREAS, type AreaId } from '../../core/garden/areas';
import { SEASON_NAMES, TIME_NAMES, WEATHER_NAMES, type Sky } from '../../core/garden/sky';
import { ACTIVITY_NAMES, type Activity } from '../../core/garden/truc';
import styles from './scene.module.css';

export type Preview = Partial<Sky> & { area?: AreaId; activity?: Activity; guests?: 'all' };

const AREA_NAMES = Object.fromEntries(AREAS.map((area) => [area.id, area.name])) as Record<AreaId, string>;

type RowProps<T extends string> = {
  label: string;
  names: Record<T, string>;
  value: T | undefined;
  onPick: (value: T | undefined) => void;
};

function Row<T extends string>({ label, names, value, onPick }: RowProps<T>) {
  const options: [T | undefined, string][] = [
    [undefined, 'Tự động'],
    ...(Object.entries(names) as [T, string][]),
  ];
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className={styles.chips}>
        {options.map(([id, name]) => (
          <button
            key={name}
            type="button"
            className={styles.chip}
            aria-pressed={value === id}
            onClick={() => onPick(id)}
          >
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

type Props = { preview: Preview; onChange: (next: Preview) => void };

export function SkyPreview({ preview, onChange }: Props) {
  return (
    <details className={styles.preview}>
      <summary>Xem thử cảnh</summary>
      <Row label="Buổi" names={TIME_NAMES} value={preview.time} onPick={(time) => onChange({ ...preview, time })} />
      <Row label="Mùa" names={SEASON_NAMES} value={preview.season} onPick={(season) => onChange({ ...preview, season })} />
      <Row label="Thời tiết" names={WEATHER_NAMES} value={preview.weather} onPick={(weather) => onChange({ ...preview, weather })} />
      <Row label="Khu" names={AREA_NAMES} value={preview.area} onPick={(area) => onChange({ ...preview, area })} />
      <Row label="Trúc đang" names={ACTIVITY_NAMES} value={preview.activity} onPick={(activity) => onChange({ ...preview, activity })} />
      <Row label="Thú ghé thăm" names={{ all: 'Xem cả đàn' }} value={preview.guests} onPick={(guests) => onChange({ ...preview, guests })} />
    </details>
  );
}
