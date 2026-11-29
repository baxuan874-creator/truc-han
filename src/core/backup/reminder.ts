const REMIND_AFTER_DAYS = 7;

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** Số ngày lịch (theo giờ máy) từ lần sao lưu trước; null nếu chưa có. */
export function daysSince(lastIso: string | null, now: Date): number | null {
  if (lastIso === null) return null;
  const last = new Date(lastIso);
  if (Number.isNaN(last.getTime())) return null;
  return Math.max(0, Math.round((startOfDay(now) - startOfDay(last)) / 86_400_000));
}

export function backupStatus(lastIso: string | null, now: Date): { due: boolean; text: string } {
  const days = daysSince(lastIso, now);
  if (days === null) return { due: true, text: 'Bạn chưa sao lưu lần nào.' };
  if (days >= REMIND_AFTER_DAYS) {
    return { due: true, text: `Đã ${days} ngày chưa sao lưu. Nên sao lưu ngay.` };
  }
  const when = days === 0 ? 'hôm nay' : `${days} ngày trước`;
  return { due: false, text: `Lần sao lưu gần nhất: ${when}.` };
}

/** Ví dụ: truc-han-sao-luu-2026-11-29-0930.json (giờ máy). */
export function backupFileName(now: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  return `truc-han-sao-luu-${day}-${two(now.getHours())}${two(now.getMinutes())}.json`;
}
