import type { EditorView } from '@codemirror/view';

/**
 * Mutable editor context.
 *
 * The CodeMirror extensions are created once, so anything that changes per
 * keystroke or per tab is read through this object instead of being rebuilt.
 */
export const editorContext = {
  activeDocId: null as string | null,
  /** Called with the physical key code of every character the layout consumed. */
  onFlash: (_code: string) => {},
  /** Called after a document's contents change, so autosave and recovery can run. */
  onDocChanged: (_docId: string) => {},
};

export const activeViewRef: { current: EditorView | null } = { current: null };