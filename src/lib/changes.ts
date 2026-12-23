import type { CmsConfig, LocalEntry } from '../types';
import type { Lang } from './i18n';
import type { ListingLabel } from './listing';
import { sectionLabel } from './config';

export interface ChangeRow {
  key: string;
  title: string;
  section: string;
  label: ListingLabel;
  updatedAt: number;
  // Where clicking the row goes: the editor, or the list for a post that will be deleted
  href: string;
  // The collection to open first, for posts
  collection: string | null;
}

const LABELS: Record<LocalEntry['state'], ListingLabel> = {
  draft: 'Draft',
  submitted: 'Waiting to sync',
  deleted: 'Will be deleted',
};

// Every piece of work saved in this browser and not yet on GitHub, newest first
export function pendingChanges(entries: LocalEntry[], config: CmsConfig, base: string, lang: Lang): ChangeRow[] {
  const rows: ChangeRow[] = [];
  for (const e of entries) {
    if (e.kind === 'single') {
      const single = config.singles?.find(s => s.name === e.scope);
      if (!single) continue;
      const name = sectionLabel(single, lang);
      rows.push({
        key: e.key, title: name, section: name, label: LABELS[e.state], updatedAt: e.updatedAt,
        href: `${base}/single/${encodeURIComponent(single.name)}`, collection: null,
      });
      continue;
    }
    const col = config.collections.find(c => c.name === e.scope);
    if (!col) continue;
    const slug = e.slug ?? e.path.split('/').pop()!.replace(/\.md$/, '');
    const list = `${base}/${encodeURIComponent(col.name)}`;
    rows.push({
      key: e.key,
      title: String(e.data.title ?? '').trim() || slug,
      section: sectionLabel(col, lang),
      label: LABELS[e.state],
      updatedAt: e.updatedAt,
      href: e.state === 'deleted' ? list : `${list}/edit/${encodeURIComponent(slug)}`,
      collection: col.name,
    });
  }
  return rows.sort((a, b) => b.updatedAt - a.updatedAt);
}
