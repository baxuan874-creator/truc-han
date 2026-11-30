import { useEffect, useState } from 'react';
import pageStyles from '../../app/TabPage.module.css';
import type { Tab } from '../../app/tabs';
import { requestPersistentStorage } from '../../core/db/persist';
import { AsrSection } from './AsrSection';
import { BackupSection } from './BackupSection';
import { ClipSection } from './ClipSection';
import { CreditsSection } from './CreditsSection';
import styles from './profile.module.css';
import { SettingsSection } from './SettingsSection';
import { useSettings } from './useSettings';
import { VoiceSection } from './VoiceSection';

const COMING_SOON = ['Thống kê', 'Huy hiệu'];

export function ProfilePage({ tab }: { tab: Tab }) {
  const { settings, error, update, reload } = useSettings();
  const [persisted, setPersisted] = useState<boolean | null>(null);

  useEffect(() => {
    document.title = `${tab.title} · Trúc Hán`;
    window.scrollTo(0, 0);
    void requestPersistentStorage().then(setPersisted);
  }, [tab]);

  return (
    <>
      <h1 className={pageStyles.title}>{tab.title}</h1>
      <p className={pageStyles.intro}>{tab.intro}</p>
      {error && (
        <p className={styles.warning} role="alert">
          ⚠️ {error}
        </p>
      )}
      {settings && (
        <>
          <SettingsSection settings={settings} onChange={update} />
          <BackupSection onRestored={reload} />
        </>
      )}
      <ClipSection />
      <VoiceSection />
      <AsrSection />
      {persisted !== null && (
        <p className={styles.note}>
          {persisted
            ? 'Trình duyệt đã đồng ý giữ dữ liệu lâu dài. Xóa dữ liệu trình duyệt vẫn làm mất.'
            : 'Trình duyệt chưa hứa giữ dữ liệu lâu dài. Hãy sao lưu đều đặn.'}
        </p>
      )}
      <ul className={pageStyles.list}>
        {COMING_SOON.map((feature) => (
          <li key={feature} className={pageStyles.card}>
            <span>{feature}</span>
            <span className={pageStyles.badge}>Sắp có</span>
          </li>
        ))}
      </ul>
      <div className={styles.credits}>
        <CreditsSection />
      </div>
    </>
  );
}
