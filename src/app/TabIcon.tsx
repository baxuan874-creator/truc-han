import type { TabId } from './tabs';

/** Biểu tượng tự vẽ, nét đơn giản, ăn theo màu chữ. */
const PATHS: Record<TabId, string> = {
  hoc: 'M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14',
  on: 'M19 12a7 7 0 1 1-2.05-4.95M19 4v4h-4',
  luyen: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  kho: 'M4 4h4v16H4zM10 4h4v16h-4zM16 5.5l3.5-1 3 15-3.5 1z',
  toi: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20c1-3.5 4-5 8-5s7 1.5 8 5',
};

export function TabIcon({ id }: { id: TabId }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[id]} />
    </svg>
  );
}
