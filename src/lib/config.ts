import type { FieldConfig } from '../types';
import { messages, type Messages } from './i18n';

export const fieldLabel = (field: FieldConfig) => field.label ?? field.name;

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
