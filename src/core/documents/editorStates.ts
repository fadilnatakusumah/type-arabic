import type { EditorState } from '@codemirror/state';

/**
 * Live CodeMirror states, one per open document.
 *
 * Kept outside React and outside zustand: an `EditorState` is a large immutable
 * object that changes on every keystroke, and putting it in a store would
 * re-render every subscriber per key.
 */
const states = new Map<string, EditorState>();
const scroll = new Map<string, number>();

export const editorStates = {
  get(id: string): EditorState | undefined {
    return states.get(id);
  },
  set(id: string, state: EditorState): void {
    states.set(id, state);
  },
  delete(id: string): void {
    states.delete(id);
    scroll.delete(id);
  },
  clear(): void {
    states.clear();
    scroll.clear();
  },
  getScroll(id: string): number {
    return scroll.get(id) ?? 0;
  },
  setScroll(id: string, top: number): void {
    scroll.set(id, top);
  },
};