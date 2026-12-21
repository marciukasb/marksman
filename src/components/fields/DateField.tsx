import { useId } from 'react';
import FieldHeader from './FieldHeader';
import styles from './fields.module.scss';

interface Props {
  name: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}

export default function DateField({ name, hint, value, onChange }: Props) {
  const id = useId();
  return (
    <div className={styles.field}>
      <FieldHeader label={name} htmlFor={id} hint={hint} hintId={`${id}-hint`} />
      <input id={id} aria-describedby={hint ? `${id}-hint` : undefined} type="date" className={styles.input} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}
