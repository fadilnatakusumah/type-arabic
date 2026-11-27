import { create } from 'zustand';
import { editorStates } from './editorStates';

export interface DocMeta {
  id: string;
  path: string | null;
  title: string;
  dirty: boolean;
  savedAt: number | null;
  encoding: string;
  hadBom: boolean;
  lineEnding: 'lf' | 'crlf';
  /** 1-based cursor line, for the status bar. */
  line: number;
  /** 1-based cursor column. */
  col: number;
  chars: number;
  /** Increments on every content change; lets panels react without storing text. */
  version: number;
}

export interface NewDocumentInput {
  id: string;
  path?: string | null;
  title: string;
  encoding?: string;
  hadBom?: boolean;
  lineEnding?: 'lf' | 'crlf';
}

export interface DocumentStore {
  docs: Record<string, DocMeta>;
  order: string[];
  activeId: string | null;

  add: (input: NewDocumentInput) => void;
  remove: (id: string) => void;
  activate: (id: string) => void;
  patch: (id: string, patch: Partial<DocMeta>) => void;
  setMetrics: (
    id: string,
    metrics: { line?: number; col?: number; chars?: number; dirty?: boolean; bumpVersion?: boolean },
  ) => void;
  markSaved: (id: string, patch: { path?: string; title?: string; savedAt?: number; encoding?: string; hadBom?: boolean }) => void;
  rename: (id: string, title: string) => void;
}

function activeAfterRemoval(order: string[], removedId: string, activeId: string | null): string | null {
  if (activeId !== removedId) return activeId;
  const remaining = order.filter((id) => id !== removedId);
  return remaining.length > 0 ? remaining[remaining.length - 1] : null;
}

export const useDocuments = create<DocumentStore>()((set) => ({
  docs: {},
  order: [],
  activeId: null,

  add: (input) =>
    set((state) => ({
      docs: {
        ...state.docs,
        [input.id]: {
          id: input.id,
          path: input.path ?? null,
          title: input.title,
          dirty: false,
          savedAt: null,
          encoding: input.encoding ?? 'utf-8',
          hadBom: input.hadBom ?? false,
          lineEnding: input.lineEnding ?? 'lf',
          line: 1,
          col: 1,
          chars: 0,
          version: 0,
        },
      },
      order: state.order.includes(input.id) ? state.order : [...state.order, input.id],
      activeId: input.id,
    })),

  remove: (id) =>
    set((state) => {
      editorStates.delete(id);
      const docs = { ...state.docs };
      delete docs[id];
      const order = state.order.filter((entry) => entry !== id);
      return { docs, order, activeId: activeAfterRemoval(state.order, id, state.activeId) };
    }),

  activate: (id) => set({ activeId: id }),

  patch: (id, patch) =>
    set((state) => {
      const doc = state.docs[id];
      if (!doc) return state;
      return { docs: { ...state.docs, [id]: { ...doc, ...patch } } };
    }),

  setMetrics: (id, metrics) =>
    set((state) => {
      const doc = state.docs[id];
      if (!doc) return state;
      const next: DocMeta = {
        ...doc,
        line: metrics.line ?? doc.line,
        col: metrics.col ?? doc.col,
        chars: metrics.chars ?? doc.chars,
        dirty: metrics.dirty ?? doc.dirty,
        version: metrics.bumpVersion ? doc.version + 1 : doc.version,
      };
      if (
        next.line === doc.line &&
        next.col === doc.col &&
        next.chars === doc.chars &&
        next.dirty === doc.dirty &&
        next.version === doc.version
      ) {
        return state;
      }
      return { docs: { ...state.docs, [id]: next } };
    }),

  markSaved: (id, patch) =>
    set((state) => {
      const doc = state.docs[id];
      if (!doc) return state;
      return {
        docs: {
          ...state.docs,
          [id]: {
            ...doc,
            dirty: false,
            savedAt: patch.savedAt ?? Date.now(),
            path: patch.path ?? doc.path,
            title: patch.title ?? doc.title,
            encoding: patch.encoding ?? doc.encoding,
            hadBom: patch.hadBom ?? doc.hadBom,
          },
        },
      };
    }),

  rename: (id, title) =>
    set((state) => {
      const doc = state.docs[id];
      if (!doc) return state;
      return { docs: { ...state.docs, [id]: { ...doc, title } } };
    }),
}));

let counter = 0;

export function newDocId(): string {
  counter += 1;
  return `doc-${Date.now().toString(36)}-${counter}`;
}

export const selectActiveDoc = (state: DocumentStore): DocMeta | null =>
  state.activeId ? state.docs[state.activeId] ?? null : null;