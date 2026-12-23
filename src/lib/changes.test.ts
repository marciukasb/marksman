import { describe, it, expect } from 'vitest';
import { pendingChanges } from './changes';
import type { CmsConfig, LocalEntry } from '../types';

const config: CmsConfig = {
  collections: [{ name: 'Įrašai', label: { lt: 'Įrašai', en: 'Posts' }, folder: 'app/_data/_blog', imageFolder: 'public/images', fields: [] }],
  singles: [{ name: 'Apie', label: { lt: 'Apie', en: 'About' }, file: 'app/_data/about.md', fields: [] }],
};

const entry = (over: Partial<LocalEntry>): LocalEntry => ({
  key: 'k', projectId: 'o/r', kind: 'post', scope: 'Įrašai', path: 'app/_data/_blog/medus.md', slug: 'medus',
  state: 'submitted', baseSha: null, livePhotos: [], data: { title: 'Medus' }, body: '', updatedAt: 1, ...over,
});

describe('pendingChanges', () => {
  it('lists posts and pages, newest first, with where to open them', () => {
    const rows = pendingChanges([
      entry({ key: 'a', updatedAt: 1 }),
      entry({ key: 'b', kind: 'single', scope: 'Apie', path: 'app/_data/about.md', slug: null, state: 'draft', updatedAt: 5 }),
    ], config, '/o/r', 'en');
    expect(rows.map(r => [r.title, r.section, r.label, r.href])).toEqual([
      ['About', 'About', 'Draft', '/o/r/single/Apie'],
      ['Medus', 'Posts', 'Waiting to sync', '/o/r/%C4%AEra%C5%A1ai/edit/medus'],
    ]);
  });

  it('sends a post that will be deleted to its list, not the editor', () => {
    const [row] = pendingChanges([entry({ state: 'deleted' })], config, '/o/r', 'lt');
    expect(row.label).toBe('Will be deleted');
    expect(row.href).toBe('/o/r/%C4%AEra%C5%A1ai');
  });

  it('uses the file name when a post has no title yet', () => {
    const [row] = pendingChanges([entry({ data: {}, slug: null, path: 'app/_data/_blog/be-pavadinimo.md' })], config, '/o/r', 'lt');
    expect(row.title).toBe('be-pavadinimo');
  });

  it('skips work for sections the site no longer has', () => {
    expect(pendingChanges([entry({ scope: 'Senas' })], config, '/o/r', 'en')).toEqual([]);
  });
});
