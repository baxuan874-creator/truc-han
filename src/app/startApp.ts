import { voiceChoice } from '../core/audio/voiceSource';
import { db } from '../core/db/db';
import { requestPersistentStorage } from '../core/db/persist';
import { loadSettings } from '../core/db/settingsRepo';
import { applyTheme, readCachedTheme } from '../core/settings/theme';

/** Việc cần làm một lần khi mở app. */
export function startApp(): void {
  applyTheme(readCachedTheme());
  void requestPersistentStorage();
  loadSettings(db)
    .then((settings) => {
      applyTheme(settings.theme);
      voiceChoice.set(settings.voiceSource);
    })
    // Không mở được dữ liệu thì trang "Tôi" sẽ báo.
    .catch(() => undefined);
}
