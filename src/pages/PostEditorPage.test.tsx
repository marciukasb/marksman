import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { clear, createStore } from 'idb-keyval';
import App from '../App';
import { listEntries, saveEntry, entryKey } from '../lib/workspace';
import * as workspace from '../lib/workspace';
import * as github from '../lib/github';
import type { CmsConfig } from '../types';

// Photo processing needs a real canvas; tests control when it finishes
let finishPhoto: (blob: Blob) => void = () => {};
vi.mock('../lib/photos', async importOriginal => {
  const actual = await importOriginal<typeof import('../lib/photos')>();
  return { ...actual, processPhoto: vi.fn(() => new Promise<Blob>(resolve => { finishPhoto = resolve; })) };
});

vi.mock('../lib/workspace', async importOriginal => {
  const actual = await importOriginal<typeof import('../lib/workspace')>();
  return { ...actual, getEntry: vi.fn(actual.getEntry) };
});

vi.mock('../lib/github', async importOriginal => {
  const actual = await importOriginal<typeof import('../lib/github')>();
  return {
    ...actual,
    // Offline: a page load keeps the saved site settings
    openProject: vi.fn().mockRejectedValue(new Error('offline')),
    fetchDeployInfo: vi.fn().mockResolvedValue({ exists: true, active: false, runsOnPush: true }),
    fetchRunForCommit: vi.fn().mockResolvedValue(null),
    listFiles: vi.fn().mockResolvedValue([]),
    fetchFile: vi.fn(),
  };
});

// The markdown editor needs browser layout APIs jsdom lacks; a textarea is enough here
vi.mock('@uiw/react-md-editor', () => ({
  default: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <textarea aria-label="body" value={value} onChange={e => onChange(e.target.value)} />
  ),
  commands: { getCommands: () => [], divider: {} },
}));

const config: CmsConfig = {
  deployWorkflow: 'main.yml',
  collections: [{
    name: 'Įrašai',
    folder: 'app/_data/_blog',
    imageFolder: 'public/images',
    imageUrlPrefix: '/images',
    fields: [
      { name: 'title', type: 'text' },
      { name: 'date', type: 'date' },
      { name: 'photos', type: 'gallery' },
      { name: 'body', type: 'markdown' },
    ],
  }],
};
const project = { id: 'p1', label: 'Bitės', owner: 'o', repo: 'r', pat: 't' };

function openAt(hash: string) {
  sessionStorage.setItem('marksman:session', JSON.stringify({
    project, config, repoInfo: { defaultBranch: 'master' }, activeCollection: config.collections[0],
  }));
  window.location.hash = hash;
  render(<App />);
}

beforeEach(async () => {
  vi.clearAllMocks();
  await clear(createStore('marksman-entries', 'entries'));
  await clear(createStore('marksman-photos', 'photos'));
});

describe('post editor', () => {
  it('submits a new post with a transliterated slug and no commit', async () => {
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    fireEvent.change(await screen.findByLabelText('title'), { target: { value: 'Šablonas' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(async () => expect(await listEntries('o/r')).toHaveLength(1));
    const [entry] = await listEntries('o/r');
    expect(entry).toMatchObject({ slug: 'sablonas', state: 'submitted', baseSha: null, path: 'app/_data/_blog/sablonas.md' });
    expect(entry.data.title).toBe('Šablonas');
  });

  it('saves a draft', async () => {
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    fireEvent.change(await screen.findByLabelText('title'), { target: { value: 'Juodraštis' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    await waitFor(async () => expect((await listEntries('o/r'))[0]?.state).toBe('draft'));
  });

  it('keeps the slug when an existing post is renamed', async () => {
    await saveEntry({
      key: entryKey('o/r', 'app/_data/_blog/medus.md'), projectId: 'o/r', kind: 'post', scope: 'Įrašai',
      path: 'app/_data/_blog/medus.md', slug: 'medus', state: 'draft', baseSha: 's1', livePhotos: [],
      data: { title: 'Medus' }, body: 'x', updatedAt: 1,
    });
    openAt('#/o/r/%C4%AEra%C5%A1ai/edit/medus');
    const title = await screen.findByLabelText('title');
    await waitFor(() => expect(title).toHaveValue('Medus'));
    fireEvent.change(title, { target: { value: 'Pavasario medus' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(async () => expect((await listEntries('o/r'))[0]?.state).toBe('submitted'));
    const [entry] = await listEntries('o/r');
    expect(entry).toMatchObject({ slug: 'medus', path: 'app/_data/_blog/medus.md', baseSha: 's1' });
  });

  it('opens a live post from GitHub and remembers where it started', async () => {
    vi.mocked(github.fetchFile).mockResolvedValue({
      content: '---\ntitle: Gaudyklė\nphotos:\n  - /images/g.jpg\n---\n\nTekstas',
      sha: 'live1',
    });
    openAt('#/o/r/%C4%AEra%C5%A1ai/edit/gaudykle');
    await waitFor(() => expect(screen.getByLabelText('title')).toHaveValue('Gaudyklė'));
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(async () => expect(await listEntries('o/r')).toHaveLength(1));
    expect((await listEntries('o/r'))[0]).toMatchObject({ baseSha: 'live1', livePhotos: ['/images/g.jpg'], body: 'Tekstas' });
  });

  it('blocks Submit and Save draft while photos are being prepared', async () => {
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    await screen.findByLabelText('title');
    const file = new File(['x'], 'bites.jpg', { type: 'image/jpeg' });
    fireEvent.drop(screen.getByRole('group', { name: 'Photo drop area' }), { dataTransfer: { files: [file], types: ['Files'] } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled());
    expect(screen.getByRole('button', { name: 'Save draft' })).toBeDisabled();
    finishPhoto(new Blob(['jpg'], { type: 'image/jpeg' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled());
    expect(screen.getAllByRole('img', { name: /Photo 1/ })).toHaveLength(1);
  });

  it('saves a new post without internet', async () => {
    vi.mocked(github.listFiles).mockRejectedValueOnce(new Error('Failed to fetch'));
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    fireEvent.change(await screen.findByLabelText('title'), { target: { value: 'Be interneto' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    await waitFor(async () => expect(await listEntries('o/r')).toHaveLength(1));
    expect((await listEntries('o/r'))[0]).toMatchObject({ slug: 'be-interneto', state: 'draft' });
  });

  it('shows an error instead of spinning when this computer cannot read saved work', async () => {
    vi.mocked(workspace.getEntry).mockRejectedValueOnce(new Error('IndexedDB unavailable'));
    openAt('#/o/r/%C4%AEra%C5%A1ai/edit/medus');
    expect(await screen.findByText(/Couldn't read saved work on this computer/)).toBeInTheDocument();
  });

  it('does not show Sync while editing', async () => {
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    await screen.findByLabelText('title');
    expect(screen.queryByRole('button', { name: 'Sync' })).not.toBeInTheDocument();
  });
});

describe('a site that asks for Lithuanian', () => {
  const ltConfig: CmsConfig = {
    ...config,
    language: 'lt',
    collections: [{
      ...config.collections[0],
      fields: [
        { name: 'title', type: 'text', label: 'Pavadinimas', hint: 'Rodomas įrašo viršuje.' },
        { name: 'topic', type: 'select', options: ['Bitynas'] },
        { name: 'body', type: 'markdown' },
      ],
    }],
  };

  it('shows Lithuanian buttons and the field hints', async () => {
    sessionStorage.setItem('marksman:session', JSON.stringify({
      project, config: ltConfig, repoInfo: { defaultBranch: 'master' }, activeCollection: ltConfig.collections[0],
    }));
    window.location.hash = '#/o/r/%C4%AEra%C5%A1ai/new';
    render(<App />);
    const title = await screen.findByLabelText('Pavadinimas');
    expect(title).toHaveAccessibleDescription('Rodomas įrašo viršuje.');
    expect(screen.getByRole('button', { name: 'Tvirtinti' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Išsaugoti juodraštį' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '— Pasirinkite —' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('lt');
  });

  it('switches field labels, hints and the sidebar with the language switch', async () => {
    const twoLang: CmsConfig = {
      ...ltConfig,
      collections: [{
        ...ltConfig.collections[0],
        label: { lt: 'Įrašai', en: 'Posts' },
        fields: [{ name: 'title', type: 'text', label: { lt: 'Pavadinimas', en: 'Title' }, hint: { lt: 'Rodomas viršuje.', en: 'Shown at the top.' } }],
      }],
    };
    sessionStorage.setItem('marksman:session', JSON.stringify({
      project, config: twoLang, repoInfo: { defaultBranch: 'master' }, activeCollection: twoLang.collections[0],
    }));
    window.location.hash = '#/o/r/%C4%AEra%C5%A1ai/new';
    render(<App />);
    expect(await screen.findByLabelText('Pavadinimas')).toHaveAccessibleDescription('Rodomas viršuje.');
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(await screen.findByLabelText('Title')).toHaveAccessibleDescription('Shown at the top.');
    expect(screen.getByRole('button', { name: 'Posts' })).toBeInTheDocument();
    localStorage.removeItem('marksman:language-choice');
  });

  it('keeps the projects page in the language of the last site opened', async () => {
    sessionStorage.clear();
    localStorage.setItem('marksman:language', 'lt');
    window.location.hash = '#/';
    render(<App />);
    expect(await screen.findByRole('button', { name: '+ Pridėti projektą' })).toBeInTheDocument();
    localStorage.removeItem('marksman:language');
  });
});

describe('cancel', () => {
  it('goes back to the list without saving', async () => {
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    await screen.findByLabelText('title');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(window.location.hash).toBe('#/o/r/%C4%AEra%C5%A1ai'));
    expect(await listEntries('o/r')).toHaveLength(0);
  });

  it('asks before throwing away unsaved changes, and stays if told to', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    fireEvent.change(await screen.findByLabelText('title'), { target: { value: 'Pusiau parašytas' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(confirm).toHaveBeenCalled());
    expect(window.location.hash).toBe('#/o/r/%C4%AEra%C5%A1ai/new');
    expect(screen.getByLabelText('title')).toHaveValue('Pusiau parašytas');
    confirm.mockRestore();
  });
});

describe('post title', () => {
  it('is required to submit a post', async () => {
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    const title = await screen.findByLabelText('title');
    fireEvent.change(title, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('A post needs a title.');
    expect(title).toHaveAttribute('aria-invalid', 'true');
    expect(title).toHaveFocus();
    expect(window.location.hash).toBe('#/o/r/%C4%AEra%C5%A1ai/new');
    expect(await listEntries('o/r')).toHaveLength(0);
  });

  it('can be left empty in a draft', async () => {
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    await screen.findByLabelText('title');
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    await waitFor(async () => expect((await listEntries('o/r'))[0]?.state).toBe('draft'));
  });

  it('stops complaining once a title is typed', async () => {
    openAt('#/o/r/%C4%AEra%C5%A1ai/new');
    const title = await screen.findByLabelText('title');
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await screen.findByRole('alert');
    fireEvent.change(title, { target: { value: 'Pavasaris' } });
    expect(screen.queryByRole('alert')).toBeNull();
    expect(title).not.toHaveAttribute('aria-invalid', 'true');
  });
});

describe('length limits', () => {
  const limited: CmsConfig = {
    ...config,
    collections: [{
      ...config.collections[0],
      fields: [
        { name: 'title', type: 'text', maxLength: 10 },
        { name: 'summary', type: 'textarea', maxLength: 20 },
      ],
    }],
  };

  function openLimited(hash: string) {
    sessionStorage.setItem('marksman:session', JSON.stringify({
      project, config: limited, repoInfo: { defaultBranch: 'master' }, activeCollection: limited.collections[0],
    }));
    window.location.hash = hash;
    render(<App />);
  }

  it('refuse to submit text that is already over the limit', async () => {
    vi.mocked(github.fetchFile).mockResolvedValue({
      content: '---\ntitle: Gaudyklė\nsummary: Labai labai ilga santrauka, kur kas per ilga\n---\n\nTekstas',
      sha: 'live1',
    });
    openLimited('#/o/r/%C4%AEra%C5%A1ai/edit/gaudykle');
    const summary = await screen.findByLabelText('summary');
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Too long: 44 / 20 characters.');
    expect(summary).toHaveAttribute('aria-invalid', 'true');
    expect(summary).toHaveFocus();
    expect(await listEntries('o/r')).toHaveLength(0);
  });

  it('still save an over-long draft', async () => {
    vi.mocked(github.fetchFile).mockResolvedValue({
      content: '---\ntitle: Gaudyklė\nsummary: Labai labai ilga santrauka, kur kas per ilga\n---\n\nTekstas',
      sha: 'live1',
    });
    openLimited('#/o/r/%C4%AEra%C5%A1ai/edit/gaudykle');
    await screen.findByLabelText('summary');
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    await waitFor(async () => expect((await listEntries('o/r'))[0]?.state).toBe('draft'));
  });

  it('point at the first problem when there are several', async () => {
    openLimited('#/o/r/%C4%AEra%C5%A1ai/new');
    const summary = await screen.findByLabelText('summary');
    fireEvent.change(summary, { target: { value: 'Ši santrauka per ilga ribai' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findAllByRole('alert')).toHaveLength(2);
    expect(screen.getByLabelText('title')).toHaveFocus();
  });
});
