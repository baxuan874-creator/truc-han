import { useCallback, useEffect, useState } from 'react';
import { voiceChoice } from '../../core/audio/voiceSource';
import { db } from '../../core/db/db';
import { loadSettings, saveSettings } from '../../core/db/settingsRepo';
import type { Settings } from '../../core/settings/settings';
import { applyTheme } from '../../core/settings/theme';
import { announceDaily } from '../daily/useDaily';

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState('');

  const show = useCallback((next: Settings) => {
    applyTheme(next.theme);
    voiceChoice.set(next.voiceSource);
    setSettings(next);
    setError('');
  }, []);

  const reload = useCallback(
    () =>
      loadSettings(db)
        .then(show)
        // Khôi phục sao lưu xong thì thanh đầu trang đọc lại XP và chuỗi.
        .then(announceDaily)
        .catch(() => setError('Không mở được dữ liệu. Tab ẩn danh có thể chặn việc lưu.')),
    [show],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  const update = (patch: Partial<Settings>) => {
    saveSettings(db, patch)
      .then(show)
      .then(announceDaily)
      .catch(() => setError('Chưa lưu được. Hãy kiểm tra bộ nhớ máy rồi thử lại.'));
  };

  return { settings, error, update, reload };
}
