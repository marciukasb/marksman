import { useRef, useState, useId } from 'react';
import { useT } from '../../context/ProjectContext';
import FieldHeader from './FieldHeader';
import styles from './fields.module.scss';
import imageStyles from './ImageField.module.scss';

interface Props {
  name: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  onAddFiles: (files: File[]) => Promise<{ urls: string[]; errors: string[] }>;
  photoSrc: (url: string) => string;
}

// Single image (e.g. Ember's thumbnail). Photos stay local until Sync.
export default function ImageField({ name, hint, value, onChange, onAddFiles, photoSrc }: Props) {
  const id = useId();
  const t = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    const { urls, errors } = await onAddFiles([file]);
    if (urls[0]) onChange(urls[0]);
    setError(errors[0] ?? '');
    setBusy(false);
  }

  return (
    <div className={styles.field}>
      <FieldHeader label={name} htmlFor={id} hint={hint} hintId={`${id}-hint`} />
      <div className={imageStyles.row}>
        <input id={id} aria-describedby={hint ? `${id}-hint` : undefined} className={styles.input} value={value} onChange={e => onChange(e.target.value)} placeholder="/images/photo.jpg" />
        <button type="button" className={imageStyles.uploadBtn} onClick={() => inputRef.current?.click()} disabled={busy}>
          {busy ? t.fields.preparing : t.fields.choosePhoto}
        </button>
      </div>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFile} />
      {value && <img src={photoSrc(value)} alt={t.fields.preview} className={imageStyles.preview} />}
      {error && <span className={imageStyles.error}>{error}</span>}
    </div>
  );
}
