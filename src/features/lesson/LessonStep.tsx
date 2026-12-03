// Chọn màn hình cho câu đang làm.
import type { LessonData } from '../../core/content/repo';
import { isSpeaking, type Exercise } from '../../core/lesson/exercise';
import { GrammarCard } from '../grammar/GrammarCard';
import { SpeakStep } from '../speak/SpeakStep';
import { WriteStep } from '../write/WriteStep';
import { ChoiceCheck } from './ChoiceCheck';
import { ClozeCheck } from './ClozeCheck';
import { MatchPairs } from './MatchPairs';
import { TileOrder } from './TileOrder';
import { TypePinyin } from './TypePinyin';
import type { useLesson } from './useLesson';
import type { State } from './useOpenPlan';
import { WordCard } from './WordCard';

type Props = {
  data: LessonData;
  lesson: ReturnType<typeof useLesson>;
  state: State;
  exercise: Exercise;
  quiet: boolean; // câu nghe đang tạm tắt nên không tự đọc
};

export function LessonStep({ data, lesson, state, exercise, quiet }: Props) {
  const { check, order, match, type, goNext, rate, skip, pause } = lesson;
  const { session, settings } = state;
  const findWord = (id: string) => data.known.find((w) => w.id === id);
  const wordsOf = (ids: string[]) => ids.flatMap((id) => findWord(id) ?? []);

  if (isSpeaking(exercise)) {
    const word = exercise.kind === 'word' ? findWord(exercise.targetId) : undefined;
    const sentence = data.sentences.find((s) => s.id === exercise.targetId);
    const target = word
      ? { zh: word.hanzi, pinyin: word.pinyin, meaning: word.vi[0] ?? '' }
      : sentence && { zh: sentence.zh, pinyin: sentence.pinyin, meaning: sentence.vi };
    if (!target) return null;
    return (
      <SpeakStep
        key={session.step}
        machine={exercise.type === 'E13'}
        {...target}
        settings={settings}
        autoPlay={!quiet}
        skipLabel="Hiện chưa nói được"
        onSkip={() => pause('speak')}
        onRate={rate}
      />
    );
  }
  if (exercise.type === 'NP') {
    const entry = data.grammar?.find((g) => g.point.id === exercise.grammarId);
    return (
      entry && <GrammarCard key={session.step} entry={entry} settings={settings} onNext={goNext} />
    );
  }
  if (exercise.type === 'E04') {
    return (
      <MatchPairs
        key={session.step}
        exercise={exercise}
        words={wordsOf(exercise.wordIds)}
        match={session.match}
        result={session.result}
        settings={settings}
        onMatch={match}
        onNext={goNext}
      />
    );
  }
  if ('tiles' in exercise) {
    const sentence = data.sentences.find((s) => s.id === exercise.sentenceId);
    if (!sentence) return null;
    return (
      <TileOrder
        key={session.step}
        exercise={exercise}
        sentence={sentence}
        words={data.known}
        result={session.result}
        settings={settings}
        autoPlay={!quiet}
        onCheck={order}
        onSkip={() => pause('listen')}
        onNext={goNext}
      />
    );
  }
  const word = findWord(exercise.wordId);
  if (!word) return null;
  switch (exercise.type) {
    case 'E01':
      return (
        <WordCard
          key={session.step}
          word={word}
          example={data.sentences.find((s) => s.tokens.includes(word.hanzi))}
          settings={settings}
          autoPlay={!quiet}
          onNext={goNext}
        />
      );
    case 'E07': {
      const sentence = data.sentences.find((s) => s.id === exercise.sentenceId);
      if (!sentence) return null;
      return (
        <ClozeCheck
          key={session.step}
          exercise={exercise}
          sentence={sentence}
          word={word}
          options={wordsOf(exercise.options)}
          result={session.result}
          settings={settings}
          onCheck={check}
          onNext={goNext}
        />
      );
    }
    case 'E14':
      return (
        <WriteStep
          key={session.step}
          word={word}
          mode="trace"
          chars={[exercise.char]}
          onDone={rate}
          onSkip={skip}
        />
      );
    case 'E15':
      return (
        <TypePinyin
          key={session.step}
          word={word}
          ask="hanzi"
          result={session.result}
          settings={settings}
          onCheck={(text) => type(word, text)}
          onNext={goNext}
        />
      );
    default:
      return (
        <ChoiceCheck
          key={session.step}
          exercise={exercise}
          word={word}
          options={wordsOf(exercise.options)}
          result={session.result}
          settings={settings}
          autoPlay={!quiet}
          onCheck={check}
          onSkip={() => pause('listen')}
          onNext={goNext}
        />
      );
  }
}
