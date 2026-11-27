import { invoke } from '@tauri-apps/api/core';
import { confirm as confirmDialog, open as openDialog, save as saveDialog } from '@tauri-apps/plugin-dialog';

export const isTauri = (): boolean =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export interface OpenedFile {
  path: string;
  text: string;
  encoding: string;
  hadBom: boolean;
  lineEnding: 'lf' | 'crlf';
  /** The byte stream was not valid UTF-8 and had to be guessed. */
  guessed: boolean;
}

export class DesktopOnlyError extends Error {
  constructor(action: string) {
    super(`${action} needs the desktop app. Run \`npm run tauri dev\` instead of the browser preview.`);
    this.name = 'DesktopOnlyError';
  }
}

export async function readTextFile(path: string, encoding?: string): Promise<OpenedFile> {
  if (!isTauri()) throw new DesktopOnlyError('Opening files');
  return invoke<OpenedFile>('read_text_file', { path, encoding: encoding ?? null });
}

export async function writeTextFile(path: string, text: string, bom: boolean): Promise<void> {
  if (!isTauri()) throw new DesktopOnlyError('Saving files');
  await invoke('write_text_file', { path, text, bom });
}

export async function pickOpenPath(): Promise<string | null> {
  if (!isTauri()) throw new DesktopOnlyError('Opening files');
  const selected = await openDialog({
    multiple: false,
    directory: false,
    filters: [
      { name: 'Text', extensions: ['txt', 'text', 'md', 'csv'] },
      { name: 'All files', extensions: ['*'] },
    ],
  });
  return typeof selected === 'string' ? selected : null;
}

export async function pickSavePath(defaultName: string): Promise<string | null> {
  if (!isTauri()) throw new DesktopOnlyError('Saving files');
  const selected = await saveDialog({
    defaultPath: defaultName,
    filters: [{ name: 'Text', extensions: ['txt'] }],
  });
  return typeof selected === 'string' ? selected : null;
}

/** Split a path into its final segment, for tab titles. Works for both separators. */
export function fileNameOf(path: string): string {
  const segments = path.split(/[\\/]/);
  return segments[segments.length - 1] || path;
}

/** Native confirmation when available, so prompts match the platform chrome. */
export async function confirmAction(message: string, title = 'TypeArabic'): Promise<boolean> {
  if (isTauri()) {
    return confirmDialog(message, { title, kind: 'warning' });
  }
  return window.confirm(message);
}

export interface RecoveryEntry {
  id: string;
  path: string | null;
  title: string;
  text: string;
  updatedAt: number;
}

const WEB_RECOVERY_KEY = 'typearabic.recovery';

export async function saveRecovery(entries: RecoveryEntry[]): Promise<void> {
  const payload = JSON.stringify({ version: 1, entries });
  if (isTauri()) {
    await invoke('save_recovery', { payload });
    return;
  }
  window.localStorage.setItem(WEB_RECOVERY_KEY, payload);
}

export async function loadRecovery(): Promise<RecoveryEntry[]> {
  try {
    const payload = isTauri()
      ? await invoke<string | null>('load_recovery')
      : window.localStorage.getItem(WEB_RECOVERY_KEY);
    if (!payload) return [];
    const parsed = JSON.parse(payload) as { version?: number; entries?: RecoveryEntry[] };
    return Array.isArray(parsed.entries) ? parsed.entries : [];
  } catch {
    return [];
  }
}

export async function clearRecovery(): Promise<void> {
  if (isTauri()) {
    await invoke('clear_recovery');
    return;
  }
  window.localStorage.removeItem(WEB_RECOVERY_KEY);
}