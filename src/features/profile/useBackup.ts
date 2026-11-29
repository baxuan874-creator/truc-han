import { useEffect, useState } from 'react';
import { createBackup, parseBackup, restoreBackup, type Backup } from '../../core/backup/backup';
import { backupFileName } from '../../core/backup/reminder';
import { db } from '../../core/db/db';
import { loadLastBackup, saveLastBackup } from '../../core/db/settingsRepo';
import { downloadTextFile } from './downloadFile';

export function useBackup(onRestored: () => Promise<void>) {
  // undefined: đang đọc; null: chưa sao lưu lần nào.
  const [last, setLast] = useState<string | null | undefined>(undefined);
  const [pending, setPending] = useState<Backup | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadLastBackup(db)
      .then(setLast)
      .catch(() => setMessage('Không đọc được dữ liệu sao lưu.'));
  }, []);

  const exportFile = async () => {
    try {
      const now = new Date();
      const name = backupFileName(now);
      downloadTextFile(name, JSON.stringify(await createBackup(db, now), null, 2));
      await saveLastBackup(db, now);
      setLast(now.toISOString());
      setMessage(`Đã tạo file ${name}. Hãy kiểm tra mục Tải xuống của trình duyệt.`);
    } catch {
      setMessage('Chưa tạo được file sao lưu. Hãy thử lại.');
    }
  };

  const chooseFile = async (file: File) => {
    setPending(null);
    setMessage('');
    try {
      const result = parseBackup(await file.text());
      if (result.ok) setPending(result.backup);
      else setMessage(result.error);
    } catch {
      setMessage('Không mở được file. Hãy chọn lại.');
    }
  };

  const confirmRestore = async () => {
    if (!pending) return;
    try {
      await restoreBackup(db, pending);
      await onRestored();
      setPending(null);
      setMessage('Đã khôi phục dữ liệu.');
    } catch {
      setMessage('Khôi phục chưa được, dữ liệu cũ vẫn giữ nguyên.');
    }
  };

  const cancelRestore = () => setPending(null);

  return { last, pending, message, exportFile, chooseFile, confirmRestore, cancelRestore };
}
