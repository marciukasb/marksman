import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { clear, createStore } from 'idb-keyval';
import App from '../App';
import { entryKey, saveEntry } from '../lib/workspace';
import * as github from '../lib/github';
import type { CmsConfig } from '../types';

vi.mock('../lib/github', async importOriginal => {
  const actual = await importOriginal<typeof import('../lib/github')>();
  return {
    ...actual,
    openProject: vi.fn().mockRejectedValue(new Error('offline')),
    fetchDeployInfo: vi.fn().mockResolvedValue({ exists: true, active: false, runsOnPush: true }),
    fetchRunForCommit: vi.fn().mockResolvedValue(null),
    listFiles: vi.fn(),
    fetchFile: vi.fn(),
  };
});

const config: CmsConfig = {
  deployWorkflow: 'main.yml',
  collections: [{
    name: 'Įrašai', folder: 'app/_data/_blog', imageFolder: 'public/images', imageUrlPrefix: '/images',
    fields: [{ name: 'title', type: 'text' }, { name: 'body', type: 'markdown' }],
  }],
};

function openHome() {
  sessionStorage.setItem('marksman:session', JSON.stringify({
    project: { id: 'p1', label: 'B', owner: 'o', repo: 'r', pat: 't' },
    config, repoInfo: { defaultBranch: 'master' }, activeCollection: null,
  }));
  window.location.hash = '#/o/r';
  render(<App />);
}

beforeEach(async () => {
  await clear(createStore('marksman-entries', 'entries'));
  vi.mocked(github.listFiles).mockResolvedValue([]);
  localStorage.removeItem('marksman:language-choice');
});

describe('project start page', () => {
  it('asks to pick a collection when nothing is waiting', async () => {
    openHome();
    expect(await screen.findByText('Select a collection from the sidebar.')).toBeInTheDocument();
  });

  it('lists unpublished work and opens it', async () => {
    await saveEntry({
      key: entryKey('o/r', 'app/_data/_blog/medus.md'), projectId: 'o/r', kind: 'post', scope: 'Įrašai',
      path: 'app/_data/_blog/medus.md', slug: 'medus', state: 'submitted', baseSha: null, livePhotos: [],
      data: { title: 'Medus' }, body: 'T', updatedAt: Date.now(),
    });
    openHome();
    expect(await screen.findByText('Not published yet')).toBeInTheDocument();
    const row = screen.getByRole('button', { name: /Medus/ });
    expect(row).toHaveTextContent('Waiting to sync');
    fireEvent.click(row);
    expect(await screen.findByLabelText('title')).toHaveValue('Medus');
  });
});
