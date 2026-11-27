import { EditorView } from '@codemirror/view';
import type { EditorState } from '@codemirror/state';
import { Prec, type Extension } from '@codemirror/state';
import { digraphUpgrade, resolveKey, type KeyInput } from '../../core/keymap/engine';
import { isMark } from '../../core/arabic/marks';
import { combiningClass } from '../../core/arabic/marks';
import { useSettings } from '../../core/platform/settings';
import { isWordBoundary, isWordCharacter, transliterateWord } from '../../core/transliterate/transliterate';
import { currentLayout } from './layoutCache';
import { editorContext } from './editorContext';
import { useUiStore } from '../../app/uiStore';

/** Word being transliterated from Latin, plus where it started. */
let wordBuffer = '';
let wordDocId: string | null = null;

function resetWordBuffer(): void {
  wordBuffer = '';
  useUiStore.getState().setTransliterationPreview('');
}

/** Index of the base letter that the marks before `pos` belong to. */
function clusterStartAt(state: EditorState, pos: number): number {
  let index = pos;
  while (index > 0 && isMark(state.sliceDoc(index - 1, index))) index -= 1;
  if (index > 0) index -= 1;
  return index;
}

function replaceSelection(view: EditorView, text: string): void {
  const { from, to } = view.state.selection.main;
  view.dispatch({
    changes: { from, to, insert: text },
    selection: { anchor: from + text.length },
    userEvent: 'input.type',
  });
}

/**
 * Insert Arabic text at the cursor, keeping combining marks with their letter
 * and in canonical order.
 */
export function insertArabic(view: EditorView, text: string): void {
  const state = view.state;
  const selection = state.selection.main;

  if (!selection.empty) {
    replaceSelection(view, text);
    return;
  }

  const previous = selection.from > 0 ? state.sliceDoc(selection.from - 1, selection.from) : null;

  const upgrade = digraphUpgrade(currentLayout(), previous, text);
  if (upgrade) {
    view.dispatch({
      changes: { from: selection.from - 1, to: selection.from, insert: upgrade },
      selection: { anchor: selection.from },
      userEvent: 'input.type',
    });
    return;
  }

  if (isMark(text) && previous !== null && (isMark(previous) || combiningClass(previous) === 0)) {
    const start = clusterStartAt(state, selection.from);
    if (start < selection.from) {
      const incoming = combiningClass(text);
      let at = selection.from;
      for (let index = start + 1; index < selection.from; index += 1) {
        if (combiningClass(state.sliceDoc(index, index + 1)) > incoming) {
          at = index;
          break;
        }
      }
      view.dispatch({
        changes: { from: at, insert: text },
        selection: { anchor: at + text.length },
        userEvent: 'input.type',
      });
      return;
    }
  }

  replaceSelection(view, text);
}

function commitWord(view: EditorView): void {
  if (!wordBuffer) return;
  const buffer = wordBuffer;
  resetWordBuffer();

  const selection = view.state.selection.main;
  if (!selection.empty || selection.from < buffer.length) return;
  const from = selection.from - buffer.length;
  if (view.state.sliceDoc(from, selection.from) !== buffer) return;

  const arabic = transliterateWord(buffer);
  view.dispatch({
    changes: { from, to: selection.from, insert: arabic },
    selection: { anchor: from + arabic.length },
    userEvent: 'input.type',
  });
}

function bufferMatchesDocument(view: EditorView): boolean {
  const selection = view.state.selection.main;
  if (!selection.empty || selection.from < wordBuffer.length) return false;
  return view.state.sliceDoc(selection.from - wordBuffer.length, selection.from) === wordBuffer;
}

function toKeyInput(event: KeyboardEvent): KeyInput {
  return {
    code: event.code,
    key: event.key,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    altKey: event.altKey,
    shiftKey: event.shiftKey,
    isComposing: event.isComposing,
    altGraph: typeof event.getModifierState === 'function' && event.getModifierState('AltGraph'),
  };
}

/**
 * The Arabic input layer.
 *
 * Highest precedence so it runs before CodeMirror's default keymap and before
 * the browser would insert a raw Latin character.
 */
export function arabicInput(): Extension {
  return Prec.highest(
    EditorView.domEventHandlers({
      keydown(event, view) {
        const settings = useSettings.getState();

        if (event.isComposing || event.ctrlKey || event.metaKey) {
          // Cluster-aware delete on Mod+Backspace, otherwise leave shortcuts alone.
          if (
            event.key === 'Backspace' &&
            (event.ctrlKey || event.metaKey) &&
            !event.shiftKey &&
            view.state.selection.main.empty
          ) {
            const position = view.state.selection.main.from;
            if (position > 0 && isMark(view.state.sliceDoc(position - 1, position))) {
              const start = clusterStartAt(view.state, position);
              view.dispatch({
                changes: { from: start, to: position },
                selection: { anchor: start },
                userEvent: 'delete.backward',
              });
              resetWordBuffer();
              event.preventDefault();
              return true;
            }
          }
          resetWordBuffer();
          return false;
        }

        if (settings.transliteration) {
          if (event.altKey) return false;

          if (bufferNotMatching(view)) resetWordBuffer();

          if (isWordCharacter(event.key)) {
            wordBuffer += event.key;
            wordDocId = editorContext.activeDocId;
            useUiStore.getState().setTransliterationPreview(transliterateWord(wordBuffer));
            view.dispatch({
              changes: {
                from: view.state.selection.main.from,
                insert: event.key,
              },
              selection: { anchor: view.state.selection.main.from + 1 },
              userEvent: 'input.type',
            });
            event.preventDefault();
            return true;
          }

          if (wordBuffer && isWordBoundary(event.key)) {
            commitWord(view);
            view.dispatch({
              changes: { from: view.state.selection.main.from, insert: event.key },
              selection: { anchor: view.state.selection.main.from + 1 },
              userEvent: 'input.type',
            });
            event.preventDefault();
            return true;
          }

          resetWordBuffer();
          return false;
        }

        resetWordBuffer();

        const char = resolveKey(currentLayout(), toKeyInput(event));
        if (char === null) return false;

        insertArabic(view, char);
        editorContext.onFlash(event.code);
        event.preventDefault();
        return true;
      },

      // A click or a paste elsewhere invalidates the in-progress word.
      mousedown() {
        resetWordBuffer();
        return false;
      },
    }),
  );
}

function bufferNotMatching(view: EditorView): boolean {
  if (!wordBuffer) return false;
  if (wordDocId !== editorContext.activeDocId) return true;
  return !bufferMatchesDocument(view);
}