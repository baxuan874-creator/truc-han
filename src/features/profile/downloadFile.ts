export function downloadTextFile(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Chờ trình duyệt trên điện thoại bắt đầu tải rồi mới hủy đường dẫn tạm.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
