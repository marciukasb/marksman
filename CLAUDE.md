# Marksman

A fully client-side CMS for static sites hosted on GitHub. It runs in the browser at https://marciukasb.github.io/marksman/, talks to the GitHub REST API with a personal access token (PAT), and reads each site's content model from a `.cms.json` in that site's repo. Current sites: GycioBiciukis (a beekeeping site for a non-developer author) and EmberInstruments.

The README is still the Vite template. Read `docs/superpowers/specs/2026-11-13-marksman-reliable-publishing-design.md` for how and why things work.

## Commands

```bash
nvm use              # Node 24 from .nvmrc, same as CI
npm install
npm run dev          # http://localhost:5173/marksman/
npm test -- --run    # vitest, one pass (plain `npm test` watches; `npm run test:ui` for the UI)
npm run build        # tsc + vite build to ./dist
npm run lint         # zero warnings allowed
```

## Stack and layout

- Vite 4 with React 18, TypeScript, SCSS modules, and a hash router (`src/App.tsx`).
- `@octokit/rest` for GitHub, `idb-keyval` (IndexedDB) for local work, `gray-matter` for front matter, `@uiw/react-md-editor` for Markdown.
- Tests use Vitest, jsdom, Testing Library and `fake-indexeddb` (see `src/test-setup.ts`). They sit next to the code.
- `src/lib/` holds the logic (pure, well tested):
  - `github.ts`: all GitHub calls.
  - `sync.ts`: plans and runs a Sync.
  - `workspace.ts`: IndexedDB entries and photos.
  - `status.ts`: the status text.
  - `frontmatter.ts`, `photos.ts`, `slug.ts`, `listing.ts`, `order.ts`, `storage.ts` (projects in localStorage), `config.ts`.
- The project start page (`CollectionsPage`) lists every unpublished entry in this browser (`lib/changes.ts`), newest first; with none it asks to pick a collection.
- `src/context/` (`ProjectContext`, `WorkspaceContext`), `src/pages/`, and `src/components/` (`fields/`, `editor/`, `sync/`, `layout/`, `ui/`).

## How publishing works (keep these guarantees)

- **Nothing is committed until Sync.** Edits are saved locally per repo as entries in one of three states: `draft` (stays local), `submitted` (goes out) or `deleted` (gets deleted). Photos are stored in IndexedDB.
- **One Sync, one commit.** Sync uses the Git Data API (blobs, a tree on the **latest** head, a commit, then a ref update) and makes a single commit whose message starts with `cms:`. Only the files it touched change, so developers' code commits are never reverted. If the ref moved during the Sync, it retries once.
- **Conflict check.** Each entry stores the `baseSha` of the file it started from. If that file changed on GitHub (or a new post's path already exists), Sync makes no commit at all and shows `ConflictDialog`.
- **Status.** It follows only the deploy run for its own Sync commit, matched by SHA. It must not get stuck when the workflow is missing or disabled (the `off` state). Marksman dispatches `deployWorkflow` only if that workflow doesn't already run on push, so each Sync starts exactly one deploy.
- **Photos.** They are shrunk to 2000px JPEG and named `<slug>-<n>-<rand4>.jpg`, and existing names are never reused. Sync only deletes photos Marksman created. Slugs turn Lithuanian letters into plain ones.
- **Never lose the author's work.** A failed Sync keeps every local entry.

## `.cms.json`

`collections` (`name`, `folder`, `imageFolder`, `imageUrlPrefix`, `fields`), `singles` (`name`, `file`, `fields`), an optional `deployWorkflow`, and an optional `language` (`"en"`, the default, or `"lt"`) for Marksman's own interface on that site. Field types: `text`, `textarea`, `date`, `select` (`options`), `image`, `markdown`, `gallery`, `number`, each with an optional `label` and `hint` (a line under the label saying what the field is for). `label` and `hint` (and the optional `label` of a collection or single, shown in the sidebar instead of its `name`) are either a string or one text per interface language, `{ "lt": "…", "en": "…" }`, which follows the LT/EN switch. `text` and `textarea` take an optional `maxLength`, enforced while typing and shown as a counter. Submit refuses a post with an empty `title` or any field over its `maxLength`, such as text written before the limit existed; drafts can be saved either way. A `markdown` field can set `"toolbar": "simple"` to keep only the writing tools. Types are in `src/types/index.ts`. Changing the format means updating the sites' `.cms.json` files (and their readers) too. The inline-photos-are-left-out-of-the-gallery rule is duplicated in GycioBiciukis `app/utils/photos.ts`.

## Connecting Marksman to a site

To add a project, Marksman asks for the repo owner, the repo name and a GitHub personal access token (PAT). Every developer makes their own token. Never share one: commits made with it look like they came from the token's owner.

- **Testing: use a fork (recommended).** Fork `marciukasb/GycioBiciukis` to your own account. Then create a fine-grained token (GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens) with:
  - Repository access: only the fork
  - Permissions: **Contents** read/write and **Actions** read/write

  In Marksman, enter your username as the owner and `GycioBiciukis` as the repo. Sync then writes only to the fork, never to the live site.
- **Real site, as a collaborator.** You need collaborator access on `marciukasb/GycioBiciukis` first. Fine-grained tokens may not be able to reach a personal repo you're only a collaborator on (check GitHub's current docs). If not, use a classic token with the `repo` scope. A classic token reaches all your repos, so keep it for real publishing only.
- **Storage.** The token is saved only in that browser's localStorage (`marksman:projects`), so you enter it once per browser.
- **Errors.** A bad or under-scoped token shows "Token is invalid or expired." or "Token lacks access…" (`src/lib/config.ts`).
- **Expiry.** Give tokens an expiry date. When one expires, create a new token and add the project again. Unsynced work is kept, because it is stored per repo, not per token.

## ⚠️ Testing safely

- **Sync makes real commits.** If you add GycioBiciukis as a project and Sync, the commit lands on its `master` and deploys to the live domain. For manual testing, use a fork or a throwaway repo with a copy of its `.cms.json`.
- Use a fine-grained PAT limited to the test repo, with Contents and Actions read/write. It is stored in localStorage.
- Pushing to Marksman's own `master` deploys the live app (`.github/workflows/deploy.yml`). Work on a branch and open a pull request. Add `[skip ci]` to the commit message for docs-only commits.
- UI text lives in `src/lib/i18n.ts`, in English and Lithuanian. Add every new string to both; components get it from `useT()`. English is the default, so a site only sees Lithuanian when its `.cms.json` sets `"language": "lt"`. The LT/EN switch in the top bar overrides that for one browser (`marksman:language-choice` in localStorage).

## Workflow

Built with the Superpowers plugin: brainstorm → spec and plan in `docs/superpowers/` → test-first implementation. `.superpowers/` is gitignored. Commit messages use `feat:`, `fix:`, `test:`, `docs:`.
