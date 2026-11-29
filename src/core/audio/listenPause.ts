// "Hiện chưa nghe được", "Hiện chưa nói được": tạm bỏ loại câu đó 15 phút (docs/02).

export const PAUSE_MS = 15 * 60_000;

/** until: lúc hết tạm tắt (mili giây). Xa quá 15 phút là do đồng hồ máy bị chỉnh, bỏ qua. */
export const isPaused = (until: number, now: number): boolean =>
  until > now && until - now <= PAUSE_MS;
