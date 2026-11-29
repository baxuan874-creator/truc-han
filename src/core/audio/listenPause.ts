// "Hiện chưa nghe được": tạm bỏ câu nghe trong 15 phút (docs/02).

export const LISTEN_PAUSE_MS = 15 * 60_000;

/** until: lúc hết tạm tắt (mili giây). Xa quá 15 phút là do đồng hồ máy bị chỉnh, bỏ qua. */
export const isListenPaused = (until: number, now: number): boolean =>
  until > now && until - now <= LISTEN_PAUSE_MS;
