import { EditorState, StateEffect, StateField, type Extension } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  drawSelection,
  keymap,
  placeholder,
  type DecorationSet,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';

import { arabicInput } from './arabicInput';
import { editorContext } from './editorContext';
import { editorStates } from '../../core/documents/editorStates';
import { useDocuments } from '../../core/documents/documentStore';

export interface SearchHighlights {
  ranges: { from: number; to: number }[];
  current: number;
}

/** Drives the find-and-replace highlights with matches mapped to real ranges. */
export const setSearchHighlights = StateEffect.define<SearchHighlights>();

const highlightField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(highlights, transaction) {
    let next = highlights.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (!effect.is(setSearchHighlights)) continue;
      const { ranges, current } = effect.value;
      next = Decoration.set(
        ranges.map((range, index) =>
          Decoration.mark({
            class: index === current ? 'cm-search-match-current' : 'cm-search-match',
          }).range(range.from, range.to),
        ),
        true,
      );
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

function updateListener(): Extension {
  return EditorView.updateListener.of((update) => {
    const id = editorContext.activeDocId;
    if (!id) return;
    if (!update.docChanged && !update.selectionSet) return;

    editorStates.set(id, update.state);

    const selection = update.state.selection.main;
    const line = update.state.doc.lineAt(selection.head);
    useDocuments.getState().setMetrics(id, {
      dirty: update.docChanged ? true : undefined,
      bumpVersion: update.docChanged,
      line: line.number,
      col: selection.head - line.from + 1,
      chars: update.state.doc.length,
    });

    if (update.docChanged) editorContext.onDocChanged(id);
  });
}

/** Everything the editor needs. Built once; behaviour reads live settings. */
export function editorExtensions(): Extension[] {
  return [
    history(),
    drawSelection(),
    highlightField,
    placeholder('Start typing — a b t makes ابت · Ctrl+K for commands'),
    EditorView.lineWrapping,
    keymap.of([...defaultKeymap, ...historyKeymap]),
    arabicInput(),
    updateListener(),
    EditorView.contentAttributes.of({
      'aria-label': 'Document text',
      'aria-multiline': 'true',
      spellcheck: 'false',
      autocorrect: 'off',
      autocapitalize: 'off',
      translate: 'no',
    }),
  ];
}

export function createEditorState(doc = ''): EditorState {
  return EditorState.create({ doc, extensions: editorExtensions() });
}