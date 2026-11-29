export type Report = { errors: string[]; warnings: string[] };

/** Báo lỗi cho mã bị trùng. */
export function checkUnique(ids: string[], kind: string, report: Report): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) report.errors.push(`Trùng ${kind}: ${id}`);
    seen.add(id);
  }
}
