import type { Settings } from '../../core/settings/settings';
import { ChoiceGroup } from './ChoiceGroup';
import styles from './profile.module.css';

type Props = { settings: Settings; onChange: (patch: Partial<Settings>) => void };

export function SettingsSection({ settings, onChange }: Props) {
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Cài đặt</h2>
      <ChoiceGroup
        legend="Giao diện"
        value={settings.theme}
        onChange={(theme) => onChange({ theme })}
        options={[
          { value: 'system', label: 'Theo máy' },
          { value: 'light', label: 'Sáng' },
          { value: 'dark', label: 'Tối' },
        ]}
      />
      <ChoiceGroup
        legend="Người đọc hay máy đọc"
        value={settings.voiceSource}
        onChange={(voiceSource) => onChange({ voiceSource })}
        options={[
          { value: 'human', label: 'Người đọc' },
          { value: 'machine', label: 'Máy đọc' },
        ]}
      />
      <p className={styles.note}>
        {settings.voiceSource === 'human'
          ? 'Từ do người thật đọc, câu do giọng Kokoro tạo sẵn đọc; chỗ nào thiếu thì giọng điện thoại đọc.'
          : 'Từ và câu do giọng của điện thoại đọc. Thử giọng ở mục Giọng đọc bên dưới.'}{' '}
        Âm tiết lẻ (bảng pinyin, luyện âm) luôn là người đọc vì máy chỉ đọc được chữ Hán.
      </p>
      <ChoiceGroup
        legend="Mục tiêu mỗi ngày"
        value={settings.dailyGoal}
        onChange={(dailyGoal) => onChange({ dailyGoal })}
        options={[
          { value: 20, label: '20 XP' },
          { value: 30, label: '30 XP' },
          { value: 50, label: '50 XP' },
        ]}
      />
      <p className={styles.note}>
        Xem XP, chuỗi ngày và nhiệm vụ bằng cách chạm 🔥 ⭐ 🎯 ở đầu trang.
      </p>
      <ChoiceGroup
        legend="Pinyin"
        value={settings.pinyinMode}
        onChange={(pinyinMode) => onChange({ pinyinMode })}
        options={[
          { value: 'always', label: 'Luôn hiện' },
          { value: 'tap', label: 'Chạm mới hiện' },
          { value: 'hidden', label: 'Ẩn' },
        ]}
      />
      {settings.pinyinMode !== 'hidden' && (
        <p className={styles.note}>Trong bài, chạm vào câu chữ Hán để hiện hoặc ẩn pinyin.</p>
      )}
      <ChoiceGroup
        legend="Màu thanh điệu"
        value={settings.toneColors ? 'on' : 'off'}
        onChange={(value) => onChange({ toneColors: value === 'on' })}
        options={[
          { value: 'on', label: 'Bật' },
          { value: 'off', label: 'Tắt' },
        ]}
      />
    </section>
  );
}
