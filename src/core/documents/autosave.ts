/**
 * Idle-triggered autosave.
 *
 * One timer per document: every keystroke resets it, so a save only happens
 * once typing pauses. Saves go through the atomic Rust writer.
 */

type Task = () => void | Promise<void>;

interface Entry {
  timer: ReturnType<typeof setTimeout>;
  task: Task;
}

const entries = new Map<string, Entry>();

export const AUTOSAVE_DELAY = 1200;

export function scheduleAutosave(key: string, task: Task, delay = AUTOSAVE_DELAY): void {
  const existing = entries.get(key);
  if (existing) clearTimeout(existing.timer);
  const timer = setTimeout(() => {
    entries.delete(key);
    void Promise.resolve(task()).catch(() => {
      /* surfaced by the caller's own error handling */
    });
  }, delay);
  entries.set(key, { timer, task });
}

export function cancelAutosave(key: string): void {
  const existing = entries.get(key);
  if (existing) clearTimeout(existing.timer);
  entries.delete(key);
}

/** Run a pending save immediately, e.g. before closing a tab. */
export async function flushAutosave(key: string): Promise<void> {
  const existing = entries.get(key);
  if (!existing) return;
  clearTimeout(existing.timer);
  entries.delete(key);
  await existing.task();
}

export async function flushAllAutosaves(): Promise<void> {
  const keys = [...entries.keys()];
  await Promise.all(keys.map((key) => flushAutosave(key)));
}