import { createEditorState } from '../components/editor/extensions';
import { activeViewRef } from '../components/editor/editorContext';
import { insertArabic } from '../components/editor/arabicInput';
import { editorStates } from '../core/documents/editorStates';
import { newDocId, useDocuments } from '../core/documents/documentStore';
import { flushAutosave, scheduleAutosave } from '../core/documents/autosave';
import {
  forgetRecovery,
  flushRecovery,
  loadRecoverableEntries,
  rememberForRecovery,
} from '../core/documents/recovery';
import {
  DesktopOnlyError,
  fileNameOf,
  isTauri,
  pickOpenPath,
  pickSavePath,
  readTextFile,
  writeTextFile,
} from '../core/platform/files';
import { confirmAction } from '../core/platform/files';
import { readSettings } from '../core/platform/settings';
import { useUiStore } from './uiStore';

const toast = (message: string, tone: 'info' | 'error' = 'info') => useUiStore.getState().toast(message, tone);

export interface CreateDocumentInit {
  path?: string | null;
  title?: string;
  text?: string;
  encoding?: string;
  hadBom?: boolean;
  lineEnding?: 'lf' | 'crlf';
}

export function createDocument(init: CreateDocumentInit = {}): string {
  const id = newDocId();
  const state = createEditorState(init.text ?? '');
  editorStates.set(id, state);

  useDocuments.getState().add({
    id,
    path: init.path ?? null,
    title: init.title ?? 'Untitled',
    encoding: init.encoding,
    hadBom: init.hadBom,
    lineEnding: init.lineEnding,
  });
  useDocuments.getState().setMetrics(id, { chars: state.doc.length });
  return id;
}

function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

export async function openDocument(): Promise<void> {
  try {
    const path = await pickOpenPath();
    if (!path) return;

    const alreadyOpen = Object.values(useDocuments.getState().docs).find((doc) => doc.path === path);
    if (alreadyOpen) {
      useDocuments.getState().activate(alreadyOpen.id);
      return;
    }

    const file = await readTextFile(path);
    createDocument({
      path: file.path,
      title: fileNameOf(file.path),
      text: normalizeLineEndings(file.text),
      encoding: file.encoding,
      hadBom: file.hadBom,
      lineEnding: file.lineEnding,
    });
    if (file.guessed) {
      toast(`Opened as ${file.encoding}. Saving writes UTF-8.`, 'info');
    }
  } catch (error) {
    toast(error instanceof Error ? error.message : String(error), 'error');
  }
}

export async function saveDocument(
  id: string,
  options: { as?: boolean; silent?: boolean } = {},
): Promise<boolean> {
  const doc = useDocuments.getState().docs[id];
  const state = editorStates.get(id);
  if (!doc || !state) return false;

  try {
    let path = doc.path;
    if (!path || options.as) {
      path = await pickSavePath(doc.path ? fileNameOf(doc.path) : `${doc.title}.txt`);
      if (!path) return false;
    }

    const text = state.doc.toString();
    const payload = doc.lineEnding === 'crlf' ? text.replace(/\n/g, '\r\n') : text;
    await writeTextFile(path, payload, readSettings().bomOnSave);

    useDocuments.getState().markSaved(id, {
      path,
      title: fileNameOf(path),
      encoding: 'utf-8',
    });
    forgetRecovery(id);
    await flushRecovery();
    if (!options.silent) toast(`Saved ${fileNameOf(path)}`);
    return true;
  } catch (error) {
    if (error instanceof DesktopOnlyError) {
      await downloadAsFile(id, doc.title);
      return true;
    }
    toast(error instanceof Error ? error.message : String(error), 'error');
    return false;
  }
}

/** Browser fallback: hand the text to the download manager instead of a real save. */
async function downloadAsFile(id: string, title: string): Promise<void> {
  const state = editorStates.get(id);
  if (!state) return;
  const blob = new Blob([state.doc.toString()], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = title.endsWith('.txt') ? title : `${title}.txt`;
  anchor.click();
  URL.revokeObjectURL(url);
  useDocuments.getState().markSaved(id, {});
  toast('Downloaded. Saving to disk needs the desktop app.');
}

export async function saveActiveDocument(options: { as?: boolean } = {}): Promise<void> {
  const id = useDocuments.getState().activeId;
  if (id) await saveDocument(id, options);
}

export async function closeDocument(id: string): Promise<void> {
  const doc = useDocuments.getState().docs[id];
  if (!doc) return;

  if (doc.dirty) {
    const discard = await confirmAction(`Close “${doc.title}” without saving?`);
    if (!discard) return;
  }

  await flushAutosave(id);
  forgetRecovery(id);
  await flushRecovery();
  useDocuments.getState().remove(id);

  if (useDocuments.getState().order.length === 0) createDocument();
}

export async function closeActiveDocument(): Promise<void> {
  const id = useDocuments.getState().activeId;
  if (id) await closeDocument(id);
}

export function notifyDocumentChanged(id: string): void {
  const doc = useDocuments.getState().docs[id];
  const state = editorStates.get(id);
  if (!doc || !state) return;

  rememberForRecovery({
    id,
    path: doc.path,
    title: doc.title,
    text: state.doc.toString(),
    updatedAt: Date.now(),
  });

  if (doc.path) {
    scheduleAutosave(id, async () => {
      await saveDocument(id, { silent: true });
    });
  }
}

/** Insert a character or string from a palette click, then return focus. */
export function insertAtCursor(text: string): void {
  const view = activeViewRef.current;
  if (!view) return;
  insertArabic(view, text);
  view.focus();
}

export function activeText(): string {
  const id = useDocuments.getState().activeId;
  return id ? (editorStates.get(id)?.doc.toString() ?? '') : '';
}

export async function initializeSession(): Promise<void> {
  const entries = await loadRecoverableEntries();
  if (entries.length === 0) return;
  useUiStore.getState().setRecoveryEntries(entries);
}

export async function acceptRecovery(): Promise<void> {
  const entries = useUiStore.getState().recoveryEntries ?? [];
  useUiStore.getState().setRecoveryEntries(null);
  for (const entry of entries) {
    createDocument({
      path: entry.path,
      title: entry.title || 'Recovered',
      text: normalizeLineEndings(entry.text),
    });
  }
  if (useDocuments.getState().order.length === 0) createDocument();
}

export async function declineRecovery(): Promise<void> {
  useUiStore.getState().setRecoveryEntries(null);
  await flushRecovery();
  if (useDocuments.getState().order.length === 0) createDocument();
}

export function isDesktop(): boolean {
  return isTauri();
}