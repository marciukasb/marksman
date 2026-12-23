import type { CollectionConfig, FieldConfig, LocalizedText, SingleConfig } from '../types';
import { messages, type Lang, type Messages } from './i18n';

// The text for the chosen language; otherwise the other language's, so nothing goes blank
export function localized(text: LocalizedText | undefined, lang: Lang): string | undefined {
  if (text === undefined || typeof text === 'string') return text;
  return text[lang] ?? text.lt ?? text.en;
}

export const fieldLabel = (field: FieldConfig, lang: Lang = 'en') => localized(field.label, lang) ?? field.name;

export const fieldHint = (field: FieldConfig, lang: Lang = 'en') => localized(field.hint, lang);

export const sectionLabel = (section: CollectionConfig | SingleConfig, lang: Lang = 'en') =>
  localized(section.label, lang) ?? section.name;

export function describeOpenError(err: unknown, t: Messages = messages.en): string {
  switch ((err as { status?: number }).status) {
    case 401:
      return t.openError.invalidToken;
    case 403:
      return t.openError.noAccess;
    case 404:
      return t.openError.notFound;
    default:
      return t.openError.other(err instanceof Error ? err.message : String(err));
  }
}
