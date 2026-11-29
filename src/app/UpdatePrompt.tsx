/// <reference types="vite-plugin-pwa/react" />
import { useRegisterSW } from 'virtual:pwa-register/react';
import styles from './UpdatePrompt.module.css';

// Mỗi lần mở lại app thì hỏi máy chủ xem có bản mới không.
function checkWhenReopened(registration: ServiceWorkerRegistration) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !navigator.onLine) return;
    // Mạng chập chờn thì bỏ qua, lần mở sau kiểm tra lại.
    registration.update().catch(() => undefined);
  });
}

export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) checkWhenReopened(registration);
    },
  });

  if (!needRefresh && !offlineReady) return null;

  const close = () => {
    setNeedRefresh(false);
    setOfflineReady(false);
  };

  return (
    <div className={styles['box']} role="status">
      <p className={styles['text']}>
        {needRefresh ? 'Có bản mới.' : 'Đã sẵn sàng dùng khi mất mạng.'}
      </p>
      <div className={styles['actions']}>
        <button type="button" className={styles['button']} onClick={close}>
          {needRefresh ? 'Để sau' : 'Đóng'}
        </button>
        {needRefresh && (
          <button
            type="button"
            className={`${styles['button']} ${styles['primary']}`}
            onClick={() => void updateServiceWorker()}
          >
            Cập nhật
          </button>
        )}
      </div>
    </div>
  );
}
