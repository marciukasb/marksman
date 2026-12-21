import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';
import * as github from '../lib/github';
import type { CmsConfig } from '../types';

vi.mock('../lib/github', async importOriginal => {
  const actual = await importOriginal<typeof import('../lib/github')>();
  return {
    ...actual,
    openProject: vi.fn(),
    fetchDeployInfo: vi.fn().mockResolvedValue({ exists: true, active: false, runsOnPush: true }),
    fetchRunForCommit: vi.fn().mockResolvedValue(null),
    listFiles: vi.fn().mockResolvedValue([]),
  };
});

vi.mock('@uiw/react-md-editor', () => ({
  default: () => <textarea aria-label="body" />,
  commands: { getCommands: () => [], divider: {} },
}));

const collection = (label?: string) => ({
  name: 'Įrašai',
  folder: 'posts',
  imageFolder: 'img',
  fields: [{ name: 'title', type: 'text' as const, ...(label && { label }) }],
});
const cached: CmsConfig = { collections: [collection()] };
const current: CmsConfig = { language: 'lt', collections: [collection('Pavadinimas')] };

function openEditorWith(config: CmsConfig) {
  sessionStorage.setItem('marksman:session', JSON.stringify({
    project: { id: 'p1', label: 'Bitės', owner: 'o', repo: 'r', pat: 't' },
    config,
    repoInfo: { defaultBranch: 'master' },
    activeCollection: config.collections[0],
  }));
  window.location.hash = '#/o/r/%C4%AEra%C5%A1ai/new';
  render(<App />);
}

beforeEach(() => {
  vi.mocked(github.openProject).mockReset();
  localStorage.clear();
  sessionStorage.clear();
});

describe('opening a page with a saved session', () => {
  it("reloads the site's settings, so changes to .cms.json show up", async () => {
    vi.mocked(github.openProject).mockResolvedValue({ config: current, repoInfo: { defaultBranch: 'master' } });
    openEditorWith(cached);
    expect(await screen.findByLabelText('Pavadinimas')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tvirtinti' })).toBeInTheDocument();
    expect(JSON.parse(sessionStorage.getItem('marksman:session')!).config).toEqual(current);
  });

  it('keeps the saved settings when GitHub cannot be reached', async () => {
    vi.mocked(github.openProject).mockRejectedValue(new Error('offline'));
    openEditorWith(cached);
    expect(await screen.findByLabelText('title')).toBeInTheDocument();
  });
});
