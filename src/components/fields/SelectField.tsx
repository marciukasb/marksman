import { useId } from 'react';
import { useT } from '../../context/ProjectContext';
import FieldHeader from './FieldHeader';
import styles from './fields.module.scss';

interface Props {
  name: string;
  hint?: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

export default function SelectField({ name, hint, value, options, onChange }: Props) {
  const id = useId();
  const t = useT();
  return (
    <div className={styles.field}>
      <FieldHeader label={name} htmlFor={id} hint={hint} hintId={`${id}-hint`} />
      <select id={id} aria-describedby={hint ? `${id}-hint` : undefined} className={styles.select} value={value} onChange={e => onChange(e.target.value)}>
        <option value="">{t.fields.select}</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}
