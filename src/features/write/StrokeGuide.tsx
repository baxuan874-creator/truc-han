import { Link } from 'react-router';
import { BASIC_STROKES, ORDER_RULES, type ExampleChar } from '../../core/write/guide';
import styles from './list.module.css';

function Sample({ example }: { example: ExampleChar }) {
  return (
    <Link
      to={`/luyen/viet/${encodeURIComponent(example.char)}`}
      className={styles.sample}
      aria-label={`Xem nét chữ ${example.pinyin}, ${example.meaning}`}
    >
      <span lang="zh-CN">{example.char}</span>
    </Link>
  );
}

/** 8 nét cơ bản và quy tắc thứ tự nét; chạm chữ mẫu để xem cách viết. */
export function StrokeGuide() {
  return (
    <section className={styles.guides}>
      <details className={styles.guide}>
        <summary>8 nét cơ bản</summary>
        <ul>
          {BASIC_STROKES.map((stroke) => (
            <li key={stroke.hanzi}>
              <div>
                <strong>{stroke.name}</strong> <span lang="zh-CN">{stroke.hanzi}</span>{' '}
                <span lang="zh-Latn">{stroke.pinyin}</span>
                <br />
                {stroke.how}
              </div>
              <Sample example={stroke.example} />
            </li>
          ))}
        </ul>
      </details>
      <details className={styles.guide}>
        <summary>Quy tắc thứ tự nét</summary>
        <ul>
          {ORDER_RULES.map((rule) => (
            <li key={rule.title}>
              <div>{rule.title}</div>
              <Sample example={rule.example} />
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
