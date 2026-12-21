import { useT } from '../../context/ProjectContext';
import styles from './Loader.module.scss';

export default function Loader() {
  const t = useT();
  return <div className={styles.loader} aria-label={t.loading.replace('…', '')} />;
}
