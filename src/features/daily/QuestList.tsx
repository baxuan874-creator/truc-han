import type { QuestState } from '../../core/daily/quests';
import styles from './daily.module.css';

export function QuestList({ quests }: { quests: QuestState[] }) {
  return (
    <ul className={styles.quests}>
      {quests.map((quest) => (
        <li key={quest.id} className={quest.done ? styles.questDone : undefined}>
          <span>
            {quest.done ? '✅' : '⬜'} {quest.title}
          </span>
          <strong>
            {quest.value}/{quest.target}
          </strong>
        </li>
      ))}
    </ul>
  );
}
