import { useLang, useProject } from '../../context/ProjectContext';
import type { Lang } from '../../lib/i18n';
import styles from './LanguageSwitch.module.scss';

const LANGS: Lang[] = ['lt', 'en'];

export default function LanguageSwitch() {
  const lang = useLang();
  const { setLangChoice } = useProject();
  return (
    <div className={styles.switch} role="group" aria-label="Kalba / Language">
      {LANGS.map(l => (
        <button
          key={l}
          type="button"
          className={l === lang ? styles.active : undefined}
          aria-pressed={l === lang}
          onClick={() => setLangChoice(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
