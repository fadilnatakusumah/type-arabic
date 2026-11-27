import { useEffect, useMemo, useState } from 'react';
import { EditorView } from '@codemirror/view';

import { activeViewRef, editorContext } from '../editor/editorContext';
import { setSearchHighlights } from '../editor/extensions';
import { editorStates } from '../../core/documents/editorStates';
import { useDocuments } from '../../core/documents/documentStore';
import {
  DEFAULT_SEARCH_OPTIONS,
  findMatches,
  type SearchOptions,
} from '../../core/search/queryBuilder';
import { useUiStore } from '../../app/uiStore';

function Toggle({
  label,
  checked,
  onChange,
  title,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  title?: string;
}) {
  return (
    <label className="flex items-center gap-1.5 text-micro text-quiet" title={title}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="accent-[var(--lapis)]"
      />
      {label}
    </label>
  );
}

export function FindReplace() {
  const activeId = useDocuments((state) => state.activeId);
  const version = useDocuments((state) => (state.activeId ? state.docs[state.activeId]?.version ?? 0 : 0));
  const toast = useUiStore((state) => state.toast);

  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [options, setOptions] = useState<SearchOptions>(DEFAULT_SEARCH_OPTIONS);
  const [current, setCurrent] = useState(0);

  const text = activeId ? (editorStates.get(activeId)?.doc.toString() ?? '') : '';

  const result = useMemo(
    () => findMatches(text, query, options),
    // `version` is a dependency on purpose: it changes when the document changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [text, query, options, version],
  );

  useEffect(() => {
    const view = activeViewRef.current;
    if (!view || editorContext.activeDocId !== activeId) return;
    view.dispatch({ effects: setSearchHighlights.of({ ranges: result.matches, current }) });
  }, [result, current, activeId]);

  useEffect(() => {
    setCurrent(0);
  }, [query, options]);

  const total = result.matches.length;

  function goTo(index: number): void {
    if (total === 0) return;
    const wrapped = ((index % total) + total) % total;
    setCurrent(wrapped);

    const view = activeViewRef.current;
    const match = result.matches[wrapped];
    if (!view || !match) return;

    view.dispatch({
      selection: { anchor: match.from, head: match.to },
      effects: EditorView.scrollIntoView(match.from, { y: 'center' }),
    });
    view.focus();
  }

  function replaceCurrent(): void {
    const view = activeViewRef.current;
    const match = result.matches[current];
    if (!view || !match) return;
    view.dispatch({
      changes: { from: match.from, to: match.to, insert: replacement },
      userEvent: 'input.replace',
    });
  }

  function replaceAll(): void {
    const view = activeViewRef.current;
    if (!view || total === 0) return;
    view.dispatch({
      changes: result.matches.map((match) => ({
        from: match.from,
        to: match.to,
        insert: replacement,
      })),
      userEvent: 'input.replace',
    });
    toast(`Replaced ${total} ${total === 1 ? 'match' : 'matches'}`);
  }

  const normalized = options.ignoreHarakat || options.unifyAlef || options.unifyYa || options.unifyTaMarbuta;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-sm font-semibold text-ink">Find and replace</h2>
        <p className="mt-0.5 text-micro leading-relaxed text-quiet">
          Harakat are ignored by default, so searching كتاب finds كِتَاب.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <label className="block text-micro font-medium text-quiet" htmlFor="find-query">
          Find
        </label>
        <div className="mt-1 flex gap-1">
          <input
            id="find-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                goTo(event.shiftKey ? current - 1 : current + 1);
              }
            }}
            dir="auto"
            className="min-w-0 flex-1 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-lapis focus:outline-none"
            placeholder="Search text"
          />
          <button
            type="button"
            aria-label="Previous match"
            title="Previous match (Shift+Enter)"
            disabled={total === 0}
            onClick={() => goTo(current - 1)}
            className="rounded-md border border-line px-2 text-xs text-quiet hover:text-ink disabled:opacity-40"
          >
            ↑
          </button>
          <button
            type="button"
            aria-label="Next match"
            title="Next match (Enter)"
            disabled={total === 0}
            onClick={() => goTo(current + 1)}
            className="rounded-md border border-line px-2 text-xs text-quiet hover:text-ink disabled:opacity-40"
          >
            ↓
          </button>
        </div>

        <label className="mt-3 block text-micro font-medium text-quiet" htmlFor="find-replacement">
          Replace with
        </label>
        <input
          id="find-replacement"
          value={replacement}
          onChange={(event) => setReplacement(event.target.value)}
          dir="auto"
          className="mt-1 w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-lapis focus:outline-none"
          placeholder="Replacement"
        />

        <div className="mt-2 flex gap-1">
          <button
            type="button"
            disabled={total === 0}
            onClick={replaceCurrent}
            className="flex-1 rounded-md border border-line px-2 py-1.5 text-xs text-ink hover:bg-raised disabled:opacity-40"
          >
            Replace
          </button>
          <button
            type="button"
            disabled={total === 0}
            onClick={replaceAll}
            className="flex-1 rounded-md bg-lapis px-2 py-1.5 text-xs text-white hover:opacity-90 disabled:opacity-40"
          >
            Replace all
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-1.5">
          <Toggle
            label="Ignore harakat"
            title="Match whether or not the diary marks are present"
            checked={Boolean(options.ignoreHarakat)}
            onChange={(value) => setOptions({ ...options, ignoreHarakat: value })}
          />
          <Toggle
            label="Unify ا / أ / إ / آ"
            checked={Boolean(options.unifyAlef)}
            onChange={(value) => setOptions({ ...options, unifyAlef: value })}
          />
          <Toggle
            label="Unify ى / ي"
            checked={Boolean(options.unifyYa)}
            onChange={(value) => setOptions({ ...options, unifyYa: value })}
          />
          <Toggle
            label="Treat ة as ه"
            checked={Boolean(options.unifyTaMarbuta)}
            onChange={(value) => setOptions({ ...options, unifyTaMarbuta: value })}
          />
          <Toggle
            label="Regular expression"
            checked={options.mode === 'regex'}
            onChange={(value) => setOptions({ ...options, mode: value ? 'regex' : 'text' })}
          />
          <Toggle
            label="Match case"
            checked={options.matchCase}
            onChange={(value) => setOptions({ ...options, matchCase: value })}
          />
        </div>

        <div className="mt-3 text-micro text-quiet" role="status" aria-live="polite">
          {result.error ? (
            <span className="text-danger">{result.error}</span>
          ) : query.length === 0 ? (
            'Type to search'
          ) : total === 0 ? (
            'No matches'
          ) : (
            <>
              {current + 1} of {total}
              {result.truncated ? ' (first 5000)' : ''}
            </>
          )}
        </div>

        {normalized && total > 0 && options.mode === 'text' && (
          <p className="mt-3 rounded-md border border-line bg-raised px-2.5 py-2 text-micro leading-relaxed text-quiet">
            Replacement clears the harakat of the replaced text, because the match ignores them.
          </p>
        )}
      </div>
    </div>
  );
}