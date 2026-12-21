import { messages, type Messages } from './i18n';

export type StatusKind = 'syncing' | 'updating' | 'failed' | 'waiting' | 'live' | 'off';

export interface StatusInput {
  syncing: boolean;
  pending: number;
  lastSync: { sha: string; at: number } | null;
  run: { status: string; conclusion: string | null } | null;
  deploy: { exists: boolean; active: boolean } | null;
  now: number;
}

// How long to keep saying "Updating" while GitHub hasn't registered the deploy run yet
const RUN_GRACE_MS = 10 * 60_000;

export function deriveStatus(s: StatusInput, t: Messages = messages.en): { kind: StatusKind; text: string } {
  if (s.syncing) return { kind: 'syncing', text: t.sync.syncing };

  if (s.lastSync && s.deploy) {
    if (s.deploy.exists && s.deploy.active) {
      const runPending = !s.run && s.now - s.lastSync.at < RUN_GRACE_MS;
      if (runPending || (s.run && s.run.status !== 'completed')) {
        return { kind: 'updating', text: t.sync.updating };
      }
      if (s.run && s.run.conclusion !== 'success') return { kind: 'failed', text: t.sync.failed };
    } else if (s.pending === 0) {
      return { kind: 'off', text: t.sync.off };
    }
  }

  if (s.pending > 0) return { kind: 'waiting', text: t.sync.waiting(s.pending) };
  return { kind: 'live', text: t.sync.live };
}
