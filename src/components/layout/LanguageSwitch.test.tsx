import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../App';
import type { CmsConfig } from '../../types';

vi.mock('../../lib/github', async importOriginal => {
  const actual = await importOriginal<typeof import('../../lib/github')>();
  return {
    ...actual,
    // Offline: a page load keeps the saved site settings
    openProject: vi.fn().mockRejectedValue(new Error('offline')),
    fetchDeployInfo: vi.fn().mockResolvedValue({ exists: true, active: false, runsOnPush: true }),
    fetchRunForCommit: vi.fn().mockResolvedValue(null),
    fetchTreeShas: vi.fn().mockResolvedValue(new Map()),
  };
});

const ltSite: CmsConfig = { language: 'lt', collections: [{ name: 'Įrašai', folder: 'posts', imageFolder: 'img', fields: [] }] };

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('language switch', () => {
  it('switches the interface and remembers the choice', () => {
    window.location.hash = '#/';
    render(<App />);
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'LT' }));
    expect(screen.getByRole('button', { name: '+ Pridėti projektą' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'LT' })).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('marksman:language-choice')).toBe('lt');
  });

  it('lets a choice win over the language the site asks for', async () => {
    localStorage.setItem('marksman:language-choice', 'en');
    sessionStorage.setItem('marksman:session', JSON.stringify({
      project: { id: 'p1', label: 'Bitės', owner: 'o', repo: 'r', pat: 't' },
      config: ltSite,
      repoInfo: { defaultBranch: 'master' },
      activeCollection: null,
    }));
    window.location.hash = '#/o/r';
    render(<App />);
    expect(await screen.findByText('Select a collection from the sidebar.')).toBeInTheDocument();
  });

  it('follows the site when nobody has chosen', async () => {
    sessionStorage.setItem('marksman:session', JSON.stringify({
      project: { id: 'p1', label: 'Bitės', owner: 'o', repo: 'r', pat: 't' },
      config: ltSite,
      repoInfo: { defaultBranch: 'master' },
      activeCollection: null,
    }));
    window.location.hash = '#/o/r';
    render(<App />);
    expect(await screen.findByText('Pasirinkite skiltį kairėje.')).toBeInTheDocument();
  });
});
