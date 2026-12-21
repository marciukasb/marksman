import { useId } from 'react';
import FieldHeader from './FieldHeader';
import styles from './fields.module.scss';

interface Props {
  label: string;
  hint?: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}

export default function NumberField({ label, hint, value, onChange }: Props) {
  const id = useId();
  return (
    <div className={styles.field}>
      <FieldHeader label={label} htmlFor={id} hint={hint} hintId={`${id}-hint`} />
      <input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        type="number"
        className={styles.input}
        value={value ?? ''}
        onChange={e => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
      />
    </div>
  );
}
