import { useId } from 'react';
import styles from './profile.module.css';

type Props<T extends string | number> = {
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Nhóm nút chọn một; mục đang chọn có dấu ✓ chứ không chỉ đổi màu. */
export function ChoiceGroup<T extends string | number>(props: Props<T>) {
  const name = useId();

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{props.legend}</legend>
      <div className={styles.options}>
        {props.options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              className={styles.radio}
              type="radio"
              name={name}
              checked={option.value === props.value}
              onChange={() => props.onChange(option.value)}
            />
            <span className={styles.choice}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
