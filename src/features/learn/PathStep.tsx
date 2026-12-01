import { Link } from 'react-router';
import type { PathNode } from '../../core/path/path';
import { PASS } from '../../core/path/progress';
import styles from './learn.module.css';

type Props = {
  node: PathNode;
  unitId: string;
  started: boolean; // đang làm dở
  best: number | undefined; // điểm kiểm tra cao nhất
  onLocked: () => void;
};

/** Chữ dưới nút: trạng thái luôn có cả biểu tượng và chữ. */
function stateText({ node, started, best }: Props): string {
  if (node.status === 'locked') return 'Chưa mở';
  if (started) return 'Học tiếp';
  if (node.kind === 'test') {
    if (node.status === 'done') return `Đã đạt · cao nhất ${best}%`;
    return best === undefined ? `Cần đúng ${PASS.percent}%` : `Cao nhất ${best}% · cần ${PASS.percent}%`;
  }
  return node.status === 'done' ? 'Đã xong · học lại' : 'Bắt đầu';
}

function icon({ status, kind }: PathNode): string {
  if (status === 'locked') return '🔒';
  if (kind === 'test') return status === 'done' ? '🏆' : '🏯';
  return status === 'done' ? '✓' : '▶';
}

/** Một chặng trên đường đi: nút tròn và tên. */
export function PathStep(props: Props) {
  const { node, unitId, onLocked } = props;
  const content = (
    <>
      <span className={styles.circle} aria-hidden="true">
        {icon(node)}
      </span>
      <span className={styles.name}>
        {node.kind === 'test' ? 'Kiểm tra unit' : `Bài ${node.number}: ${node.lesson.title}`}
      </span>
      <span className={styles.state}>{stateText(props)}</span>
    </>
  );
  const className = `${styles.node} ${styles[node.status]}`;
  if (node.status === 'locked') {
    return (
      <button type="button" className={className} onClick={onLocked}>
        {content}
      </button>
    );
  }
  const to = node.kind === 'test' ? `/kiem-tra/${unitId}` : `/bai/${node.id}`;
  return (
    <Link to={to} className={className}>
      {content}
    </Link>
  );
}
