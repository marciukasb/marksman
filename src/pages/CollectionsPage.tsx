import { useNavigate } from 'react-router-dom';
import { useProject, useT } from '../context/ProjectContext';
import styles from './CollectionsPage.module.scss';

export default function CollectionsPage() {
  const { project, config } = useProject();
  const t = useT();
  const navigate = useNavigate();

  if (!project || !config) {
    navigate('/');
    return null;
  }

  return (
    <div className={styles.page}>
      <p className={styles.hint}>{t.collections.pick}</p>
    </div>
  );
}
