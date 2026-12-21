import styles from './fields.module.scss';

interface Props {
  label: string;
  htmlFor?: string;
  hint?: string;
  hintId?: string;
}

export default function FieldHeader({ label, htmlFor, hint, hintId }: Props) {
  return (
    <>
      <label className={styles.label} htmlFor={htmlFor}>{label}</label>
      {hint && <p id={hintId} className={styles.hint}>{hint}</p>}
    </>
  );
}
