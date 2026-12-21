import { useWorkspace } from '../../context/WorkspaceContext';
import { useT } from '../../context/ProjectContext';
import styles from './ConflictDialog.module.scss';

export default function ConflictDialog() {
  const t = useT();
  const { conflicts, resolveConflict, dismissConflicts } = useWorkspace();
  if (conflicts.length === 0) return null;

  return (
    <div className={styles.backdrop}>
      <div className={styles.dialog} role="dialog" aria-label={t.conflicts.label}>
        <h2>{t.conflicts.title}</h2>
        <p>{t.conflicts.intro}</p>
        <ul className={styles.list}>
          {conflicts.map(c => (
            <li key={c.key}>
              <strong>{c.title}</strong> {t.conflicts[c.reason]}.
              <div className={styles.actions}>
                <button onClick={() => resolveConflict(c.key, 'mine')}>{t.conflicts.useMine}</button>
                <button onClick={() => resolveConflict(c.key, 'theirs')}>{t.conflicts.useTheirs}</button>
              </div>
            </li>
          ))}
        </ul>
        <button className={styles.later} onClick={dismissConflicts}>{t.conflicts.later}</button>
      </div>
    </div>
  );
}
