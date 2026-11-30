// Kết quả hiệu chỉnh giọng. Để trong bảng meta (riêng máy này vì micro mỗi máy khác nhau).
import { parseVoice, type VoiceProfile } from '../pitch/voice';
import type { TrucHanDb } from './db';

const KEY = 'voice';

export async function loadVoice(db: TrucHanDb): Promise<VoiceProfile | null> {
  return parseVoice((await db.meta.get(KEY))?.value);
}

export async function saveVoice(db: TrucHanDb, voice: VoiceProfile): Promise<void> {
  await db.meta.put({ key: KEY, value: JSON.stringify(voice) });
}
