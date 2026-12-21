import { useId } from 'react';
import FieldHeader from './FieldHeader';
import styles from './fields.module.scss';

interface Props {
  name: string;
  hint?: string;
  maxLength?: number;
  value: string;
  onChange: (value: string) => void;
}

export default function TextareaField({ name, hint, maxLength, value, onChange }: Props) {
  const id = useId();
  return (
    <div className={styles.field}>
      <FieldHeader label={name} htmlFor={id} hint={hint} hintId={`${id}-hint`} />
      <textarea id={id} aria-describedby={hint ? `${id}-hint` : undefined} className={styles.textarea} maxLength={maxLength} value={value} onChange={e => onChange(e.target.value)} />
      {maxLength ? <span className={`${styles.counter} ${value.length >= maxLength ? styles.counterFull : ''}`}>{value.length} / {maxLength}</span> : null}
    </div>
  );
}
