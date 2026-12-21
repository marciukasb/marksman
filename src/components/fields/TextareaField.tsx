import { useEffect, useId, useRef } from 'react';
import FieldHeader from './FieldHeader';
import styles from './fields.module.scss';

interface Props {
  name: string;
  hint?: string;
  error?: string;
  // Only the first field with a problem takes the cursor
  focusOnError?: boolean;
  maxLength?: number;
  value: string;
  onChange: (value: string) => void;
}

export default function TextareaField({ name, hint, error, focusOnError, maxLength, value, onChange }: Props) {
  const id = useId();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  useEffect(() => {
    if (error && focusOnError) inputRef.current?.focus();
  }, [error, focusOnError]);

  return (
    <div className={styles.field}>
      <FieldHeader label={name} htmlFor={id} hint={hint} hintId={`${id}-hint`} />
      <textarea
        ref={inputRef}
        id={id}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={styles.textarea}
        maxLength={maxLength}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      {maxLength ? <span className={`${styles.counter} ${value.length >= maxLength ? styles.counterFull : ''}`}>{value.length} / {maxLength}</span> : null}
      {error && <p id={`${id}-error`} role="alert" className={styles.error}>{error}</p>}
    </div>
  );
}
