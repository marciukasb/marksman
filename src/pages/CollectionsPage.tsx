import { useNavigate } from 'react-router-dom';
import { useLang, useProject, useT } from '../context/ProjectContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { pendingChanges } from '../lib/changes';
import listStyles from './PostListPage.module.scss';
import styles from './CollectionsPage.module.scss';

export default function CollectionsPage() {
  const { project, config, setActiveCollection } = useProject();
  const { entries } = useWorkspace();
  const t = useT();
  const lang = useLang();
  const navigate = useNavigate();

  if (!project || !config) {
    navigate('/');
    return null;
  }

  const base = `/${project.owner}/${project.repo}`;
  const rows = pendingChanges(entries, config, base, lang);
  const when = (ms: number) =>
    new Date(ms).toLocaleString(lang === 'lt' ? 'lt-LT' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  if (rows.length === 0) {
    return (
      <div className={styles.page}>
        <p className={styles.hint}>{t.collections.pick}</p>
      </div>
    );
  }

  function open(href: string, collection: string | null) {
    const col = collection ? config!.collections.find(c => c.name === collection) : undefined;
    if (col) setActiveCollection(col);
    navigate(href);
  }

  return (
    <div className={listStyles.page}>
      <h2 className={styles.title}>{t.collections.changesTitle}</h2>
      <p className={styles.hint}>{t.collections.changesHint}</p>
      <ul className={listStyles.list}>
        {rows.map(row => (
          <li key={row.key}>
            <button type="button" className={`${listStyles.item} ${styles.row}`} onClick={() => open(row.href, row.collection)}>
              <span className={listStyles.itemInfo}>
                <span className={listStyles.itemTitle}>{row.title}</span>
                <span className={listStyles.itemDate}>
                  <span className={`${listStyles.label} ${listStyles[row.label.replace(/ /g, '')]}`}>{t.list.labels[row.label]}</span>
                  {row.title !== row.section && <>{row.section} · </>}
                  {when(row.updatedAt)}
                </span>
              </span>
              <span className={styles.arrow} aria-hidden="true">→</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
