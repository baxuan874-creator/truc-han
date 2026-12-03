// Dấu nhận diện danh sách bài tập, để bỏ bản lưu không còn khớp nội dung.
import { isSpeaking, type Exercise } from './exercise';

export const signatureOf = (exercises: readonly Exercise[]) =>
  JSON.stringify(
    exercises.map((e) => {
      if (e.type === 'E01' || e.type === 'E15' || e.type === 'NP') return [e.id];
      if (e.type === 'E14') return [e.id, e.char, e.wordId];
      if (isSpeaking(e)) return [e.id, e.kind, e.targetId];
      if (e.type === 'E04') return [e.id, ...e.wordIds, ...e.pinyinOrder, ...e.meaningOrder];
      if ('tiles' in e) return [e.id, e.tiles, e.answer, ...(e.fix ? [e.fix.wrong] : [])];
      if (e.type === 'E07') return [e.id, e.blank, ...e.options];
      if (e.type === 'E08') return [e.id, e.ask, ...e.options];
      return [e.id, ...e.options];
    }),
  );
