export const THEMES = ['system', 'light', 'dark'] as const;
export const DAILY_GOALS = [20, 30, 50] as const;
export const PINYIN_MODES = ['always', 'tap', 'hidden'] as const;
/** human: bản ghi người thật (thiếu thì máy đọc); machine: giọng có sẵn của điện thoại. */
export const VOICE_SOURCES = ['human', 'machine'] as const;

export type ThemeSetting = (typeof THEMES)[number];
export type DailyGoal = (typeof DAILY_GOALS)[number];
export type PinyinMode = (typeof PINYIN_MODES)[number];
export type VoiceSource = (typeof VOICE_SOURCES)[number];

export type Settings = {
  theme: ThemeSetting;
  dailyGoal: DailyGoal;
  pinyinMode: PinyinMode;
  toneColors: boolean;
  voiceSource: VoiceSource;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  dailyGoal: 20,
  pinyinMode: 'always',
  toneColors: true,
  voiceSource: 'human',
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pick<T>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.find((item) => item === value) ?? fallback;
}

/** Đọc cài đặt từ nguồn bất kỳ; mục thiếu hoặc sai thì dùng mặc định. */
export function parseSettings(raw: unknown): Settings {
  const source = isRecord(raw) ? raw : {};
  const d = DEFAULT_SETTINGS;
  return {
    theme: pick(THEMES, source['theme'], d.theme),
    dailyGoal: pick(DAILY_GOALS, source['dailyGoal'], d.dailyGoal),
    pinyinMode: pick(PINYIN_MODES, source['pinyinMode'], d.pinyinMode),
    toneColors:
      typeof source['toneColors'] === 'boolean' ? source['toneColors'] : d.toneColors,
    voiceSource: pick(VOICE_SOURCES, source['voiceSource'], d.voiceSource),
  };
}
