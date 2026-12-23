import { describe, it, expect } from 'vitest';
import { messages } from './i18n';
import { fieldLabel, fieldHint, sectionLabel, describeOpenError } from './config';

describe('fieldLabel', () => {
  it('uses the label when there is one', () => {
    expect(fieldLabel({ name: 'seimos', type: 'number', label: 'bičių šeimos' })).toBe('bičių šeimos');
  });

  it('falls back to the field name', () => {
    expect(fieldLabel({ name: 'title', type: 'text' })).toBe('title');
  });

  it('picks the label for the chosen language', () => {
    const field = { name: 'title', type: 'text' as const, label: { lt: 'Pavadinimas', en: 'Title' } };
    expect(fieldLabel(field, 'lt')).toBe('Pavadinimas');
    expect(fieldLabel(field, 'en')).toBe('Title');
  });

  it('uses the other language when the chosen one is missing', () => {
    expect(fieldLabel({ name: 'title', type: 'text', label: { lt: 'Pavadinimas' } }, 'en')).toBe('Pavadinimas');
    expect(fieldLabel({ name: 'title', type: 'text', label: { en: 'Title' } }, 'lt')).toBe('Title');
  });

  it('falls back to the field name when the label has no text', () => {
    expect(fieldLabel({ name: 'title', type: 'text', label: {} }, 'lt')).toBe('title');
  });
});

describe('fieldHint', () => {
  it('keeps a plain hint in every language', () => {
    expect(fieldHint({ name: 'title', type: 'text', hint: 'Rodomas viršuje.' }, 'en')).toBe('Rodomas viršuje.');
  });

  it('picks the hint for the chosen language', () => {
    const field = { name: 'title', type: 'text' as const, hint: { lt: 'Rodomas viršuje.', en: 'Shown at the top.' } };
    expect(fieldHint(field, 'en')).toBe('Shown at the top.');
  });

  it('is undefined without a hint', () => {
    expect(fieldHint({ name: 'title', type: 'text' }, 'lt')).toBeUndefined();
  });
});

describe('sectionLabel', () => {
  it('uses the name without a label', () => {
    expect(sectionLabel({ name: 'Įrašai', folder: 'x', imageFolder: 'y', fields: [] }, 'en')).toBe('Įrašai');
  });

  it('picks the label for the chosen language', () => {
    const single = { name: 'Bitynas skaičiais', file: 'x.md', fields: [], label: { lt: 'Bitynas skaičiais', en: 'Apiary in numbers' } };
    expect(sectionLabel(single, 'en')).toBe('Apiary in numbers');
  });
});

describe('describeOpenError', () => {
  const err = (status: number) => Object.assign(new Error('x'), { status });

  it('explains an invalid token', () => {
    expect(describeOpenError(err(401))).toBe('Token is invalid or expired.');
  });

  it('explains missing permissions', () => {
    expect(describeOpenError(err(403))).toBe('Token lacks access — it needs Contents and Actions read/write on this repo.');
  });

  it('explains a missing repo or config', () => {
    expect(describeOpenError(err(404))).toBe('Repo or .cms.json not found. Check the owner and repo name.');
  });

  it('falls back to a general message', () => {
    expect(describeOpenError(new Error('boom'))).toBe('Could not connect: boom');
  });

  it('explains connection errors in the site language', () => {
    expect(describeOpenError(err(401), messages.lt)).toBe('Prieigos raktas neteisingas arba nebegalioja.');
    expect(describeOpenError(new Error('boom'), messages.lt)).toBe('Nepavyko prisijungti: boom');
  });
});
