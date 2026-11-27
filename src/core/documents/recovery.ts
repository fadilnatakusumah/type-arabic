import { clearRecovery, loadRecovery, saveRecovery, type RecoveryEntry } from '../platform/files';

/**
 * Crash recovery.
 *
 * The journal always holds what is currently in memory for every dirty
 * document. It is cleared on a clean exit and rebuilt on the next change, so a
 * crash leaves the newest text available for the next launch to offer.
 */

let pending: RecoveryEntry[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

export const RECOVERY_DELAY = 400;

export function rememberForRecovery(entry: RecoveryEntry): void {
  const index = pending.findIndex((item) => item.id === entry.id);
  if (index >= 0) pending[index] = entry;
  else pending.push(entry);

  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void persist();
  }, RECOVERY_DELAY);
}

export function forgetRecovery(id: string): void {
  pending = pending.filter((entry) => entry.id !== id);
}

export function forgetAllRecovery(): void {
  pending = [];
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = null;
}

async function persist(): Promise<void> {
  try {
    await saveRecovery(pending);
  } catch {
    /* recovery is best-effort; never block typing on it */
  }
}

export async function flushRecovery(): Promise<void> {
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = null;
  await persist();
}

export async function loadRecoverableEntries(): Promise<RecoveryEntry[]> {
  const entries = await loadRecovery();
  // Only surfaces on the next launch: adopt whatever is on disk as the baseline.
  pending = entries;
  return entries;
}

export async function discardRecovery(): Promise<void> {
  forgetAllRecovery();
  await clearRecovery();
}