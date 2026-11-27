import { useEffect, useMemo, useRef, useState } from 'react';

import { currentLayout } from '../editor/layoutCache';
import { useSettings } from '../../core/platform/settings';
import { useUiStore } from '../../app/uiStore';
import { insertAtCursor } from '../../app/documentActions';
import {
  applyOverrides,
  getLayout,
  isCustomKeymap,
  LAYOUTS,
  rebindKey,
  validateLayout,
} from '../../core/keymap';
import type { CompiledLayout, Layer, LayoutEntry } from '../../core/keymap/types';
import { resolveKey, type KeyInput } from '../../core/keymap/engine';
import { MARKS } from '../../core/arabic/marks';
import { downloadText } from '../../core/export/html';
import { Modal } from '../ui/Modal';

/** Physical keyboard rows, with the character the key carries on a US layout. */
const KEY_ROWS: ReadonlyArray<ReadonlyArray<readonly [string, string]>> = [
  [
    ['Backquote', '`'],
    ['Digit1', '1'],
    ['Digit2', '2'],
    ['Digit3', '3'],
    ['Digit4', '4'],
    ['Digit5', '5'],
    ['Digit6', '6'],
    ['Digit7', '7'],
    ['Digit8', '8'],
    ['Digit9', '9'],
    ['Digit0', '0'],
    ['Minus', '-'],
    ['Equal', '='],
  ],
  [
    ['KeyQ', 'q'],
    ['KeyW', 'w'],
    ['KeyE', 'e'],
    ['KeyR', 'r'],
    ['KeyT', 't'],
    ['KeyY', 'y'],
    ['KeyU', 'u'],
    ['KeyI', 'i'],
    ['KeyO', 'o'],
    ['KeyP', 'p'],
    ['BracketLeft', '['],
    ['BracketRight', ']'],
  ],
  [
    ['KeyA', 'a'],
    ['KeyS', 's'],
    ['KeyD', 'd'],
    ['KeyF', 'f'],
    ['KeyG', 'g'],
    ['KeyH', 'h'],
    ['KeyJ', 'j'],
    ['KeyK', 'k'],
    ['KeyL', 'l'],
    ['Semicolon', ';'],
    ['Quote', "'"],
  ],
  [
    ['KeyZ', 'z'],
    ['KeyX', 'x'],
    ['KeyC', 'c'],
    ['KeyV', 'v'],
    ['KeyB', 'b'],
    ['KeyN', 'n'],
    ['KeyM', 'm'],
    ['Comma', ','],
    ['Period', '.'],
    ['Slash', '/'],
  ],
];

const LAYERS: Array<{ id: Layer; label: string }> = [
  { id: 'base', label: 'Base' },
  { id: 'shift', label: 'Shift' },
  { id: 'alt', label: 'Alt' },
];

/** Shifted legends for the US layout, so the shift layer can be probed truthfully. */
const US_SHIFT: Record<string, string> = {
  '`': '~',
  '1': '!',
  '2': '@',
  '3': '#',
  '4': '$',
  '5': '%',
  '6': '^',
  '7': '&',
  '8': '*',
  '9': '(',
  '0': ')',
  '-': '_',
  '=': '+',
  '[': '{',
  ']': '}',
  ';': ':',
  "'": '"',
  ',': '<',
  '.': '>',
  '/': '?',
};

const GLYPH_NAMES: Record<string, string> = {
  ...Object.fromEntries(MARKS.map((mark) => [mark.char, mark.name])),
  '،': 'comma',
  '؛': 'semicolon',
  '؟': 'question mark',
  '٪': 'percent',
  'ـ': 'tatweel',
};

const usShift = (key: string): string => US_SHIFT[key] ?? key.toUpperCase();

/**
 * What the key would actually insert in this layer.
 *
 * Asking the resolver rather than reading the layout cell means the panel
 * cannot lie: punctuation substitution and digit conversion show up here too.
 */
function probe(layout: CompiledLayout, code: string, usKey: string, layer: Layer): string | null {
  const base: KeyInput = {
    code,
    key: usKey,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
  };

  if (layer === 'base') return resolveKey(layout, base);
  if (layer === 'shift') return resolveKey(layout, { ...base, key: usShift(usKey), shiftKey: true });
  return resolveKey(layout, { ...base, altKey: true });
}

function labelFor(glyph: string, entry: LayoutEntry | undefined, usKey: string): string {
  return GLYPH_NAMES[glyph] ?? entry?.name ?? usKey;
}

export function KeymapPanel() {
  const layoutId = useSettings((state) => state.layoutId);
  const customBase = useSettings((state) => state.customBase);
  const customKeymap = useSettings((state) => state.customKeymap);
  const setSetting = useSettings((state) => state.set);
  const flashKey = useUiStore((state) => state.flashKey);
  const keymapOpen = useUiStore((state) => state.keymapOpen);
  const setKeymap = useUiStore((state) => state.setKeymap);
  const [layer, setLayer] = useState<Layer>('base');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const layout = currentLayout();

  const customHere = customBase === layoutId;
  const hasAnyCustom = Object.keys(customKeymap).length > 0;
  const canCustomise = !layout.passthrough && (customBase === null || customHere);

  const issues = useMemo(
    () => (customHere ? validateLayout(applyOverrides(getLayout(layoutId), customKeymap)) : []),
    [customHere, layoutId, customKeymap],
  );

  const baseName = LAYOUTS.find((item) => item.id === customBase)?.name ?? customBase;

  useEffect(() => {
    setEditing(false);
    setPicked(null);
  }, [layoutId]);

  useEffect(() => {
    if (keymapOpen) return;
    setEditing(false);
    setPicked(null);
  }, [keymapOpen]);

  useEffect(() => {
    if (!picked) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setPicked(null);
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key.length !== 1) return;

      event.preventDefault();
      event.stopPropagation();

      const settings = useSettings.getState();
      const result = rebindKey(getLayout(settings.layoutId), settings.customKeymap, picked, event.code);
      if (result.error) {
        useUiStore.getState().toast(result.error, 'error');
        return;
      }

      settings.set('customBase', settings.layoutId);
      settings.set('customKeymap', result.overrides);
      setPicked(null);
      useUiStore.getState().toast('Key moved. Pick another key, or finish customising.');
    };

    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [picked]);

  const resetCustom = () => {
    setSetting('customKeymap', {});
    setSetting('customBase', null);
    setPicked(null);
  };

  const exportCustom = () => {
    const base = customBase ?? layoutId;
    downloadText(
      `type-arabic-keymap-${base}.json`,
      JSON.stringify({ version: 1, base, overrides: customKeymap }, null, 2),
      'application/json',
    );
    useUiStore.getState().toast('Exported the custom keymap.');
  };

  const importCustom = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const parsed = JSON.parse(await file.text()) as { base?: unknown; overrides?: unknown };
      const base = typeof parsed.base === 'string' ? parsed.base : '';
      const overrides: unknown = parsed.overrides ?? parsed;
      if (!base || !LAYOUTS.some((item) => item.id === base)) {
        throw new Error('The file does not name a known layout.');
      }
      if (!isCustomKeymap(overrides)) throw new Error('The file is not a TypeArabic keymap.');

      const problems = validateLayout(applyOverrides(getLayout(base), overrides));
      if (problems.length > 0) throw new Error(problems[0].message);

      setSetting('customBase', base);
      setSetting('customKeymap', overrides);
      setSetting('layoutId', base);
      useUiStore.getState().toast('Custom keymap imported.');
    } catch (error) {
      useUiStore.getState().toast(
        error instanceof Error ? error.message : 'Could not read the file.',
        'error',
      );
    }
  };

  const matching = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return null;
    const codes = new Set<string>();
    for (const entry of layout.entries) {
      const haystack = [entry.base, entry.shift, entry.alt, entry.altShift, entry.name, entry.key]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (haystack.includes(needle)) codes.add(entry.code);
      if ([entry.base, entry.shift, entry.alt].some((char) => char === query.trim())) codes.add(entry.code);
    }
    return codes;
  }, [layout, query]);

  const hasAlt = layout.entries.some((entry) => entry.alt);

  return (
    <Modal
      open={keymapOpen}
      onOpenChange={setKeymap}
      title="Keyboard map"
      description={layout.description}
      width={880}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1" role="tablist" aria-label="Keyboard layer">
          {LAYERS.filter((item) => item.id !== 'alt' || hasAlt).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={layer === item.id}
              onClick={() => setLayer(item.id)}
              className={[
                'rounded px-2.5 py-1 text-xs transition-colors',
                layer === item.id ? 'bg-lapis text-white' : 'bg-raised text-quiet hover:text-ink',
              ].join(' ')}
            >
              {item.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find a letter by name, glyph or key"
          aria-label="Find a letter"
          className="ml-auto w-64 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs text-ink placeholder:text-quiet focus:border-lapis focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        {!layout.passthrough && (
          <button
            type="button"
            disabled={!canCustomise}
            onClick={() => {
              setEditing((value) => !value);
              setPicked(null);
            }}
            className={[
              'rounded-md border px-2.5 py-1 text-xs transition-colors',
              editing
                ? 'border-gold bg-gold/15 text-ink'
                : 'border-line text-quiet hover:border-lapis hover:text-ink',
              canCustomise ? '' : 'cursor-not-allowed opacity-40',
            ].join(' ')}
          >
            {editing ? 'Done customising' : 'Customise keys'}
          </button>
        )}

        {hasAnyCustom && (
          <>
            <button
              type="button"
              onClick={exportCustom}
              className="rounded-md border border-line px-2.5 py-1 text-xs text-quiet hover:border-lapis hover:text-ink"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={resetCustom}
              className="rounded-md border border-line px-2.5 py-1 text-xs text-quiet hover:border-danger hover:text-danger"
            >
              Reset custom keys
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="rounded-md border border-line px-2.5 py-1 text-xs text-quiet hover:border-lapis hover:text-ink"
        >
          Import JSON
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={importCustom}
        />

        {editing && (
          <span className="text-micro leading-tight text-quiet">
            Pick a key, then press the key you want it on. Esc cancels.
          </span>
        )}
      </div>

      {customBase && !customHere && (
        <p className="mt-2 rounded-md border border-line bg-raised px-3 py-2 text-micro leading-relaxed text-quiet">
          Custom keys belong to {baseName}. Reset them before customising {layout.name}.
        </p>
      )}

      {issues.length > 0 && (
        <ul className="mt-2 list-inside list-disc rounded-md border border-danger/40 bg-danger/5 px-3 py-2 text-micro leading-relaxed text-danger">
          {issues.map((issue) => (
            <li key={issue.kind + issue.value}>{issue.message}</li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-col gap-1.5" dir="ltr">
          {KEY_ROWS.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="flex gap-1"
              style={{ paddingLeft: rowIndex * 6 }}
            >
              {row.map(([code, usKey]) => {
                const entry = layout.byCode.get(code);
                const glyph = probe(layout, code, usKey, layer);
                const insertable = glyph !== null && glyph.length > 0;
                const name = insertable ? labelFor(glyph, entry, usKey) : usKey;
                const dimmed = matching !== null && !matching.has(code);
                const flashing = flashKey === code;
                const isPicked = picked === code;
                const title = editing
                  ? insertable
                    ? `${name} — pick this key, then press its new position`
                    : `${usKey} — press a key to move the picked one here`
                  : insertable
                    ? `${name} — press ${usKey}`
                    : usKey;

                return (
                  <button
                    key={code}
                    type="button"
                    disabled={!insertable && !editing}
                    title={title}
                    aria-label={
                      editing
                        ? insertable
                          ? `Move ${name} to another key`
                          : `${usKey} is empty`
                        : insertable
                          ? `Insert ${glyph} (${name})`
                          : undefined
                    }
                    aria-pressed={editing ? isPicked : undefined}
                    onClick={() => {
                      if (!editing) {
                        if (insertable) insertAtCursor(glyph!);
                        return;
                      }
                      if (insertable) setPicked(code);
                    }}
                    className={[
                      'relative flex h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-md border text-center transition-all',
                      insertable
                        ? 'border-line bg-surface hover:border-lapis hover:bg-raised'
                        : 'cursor-default border-transparent bg-raised/40',
                      editing && insertable && !isPicked ? 'hover:border-gold' : '',
                      dimmed ? 'opacity-25' : '',
                      isPicked ? 'border-gold bg-gold/15 shadow-[0_0_0_2px_var(--gold)]' : '',
                      flashing && !isPicked ? 'border-gold bg-gold/15 shadow-[0_0_0_2px_var(--gold)]' : '',
                    ].join(' ')}
                  >
                    <span
                      className="font-naskh text-lg leading-none text-ink"
                      dir="rtl"
                    >
                      {insertable ? glyph : <span className="text-micro text-quiet">{usKey}</span>}
                    </span>
                    {insertable && <span className="text-micro leading-none text-quiet">{usKey}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {layoutId !== 'arabicpad' && (
          <button
            type="button"
            onClick={() => setSetting('layoutId', 'arabicpad')}
            className="mt-4 w-full rounded-md border border-dashed border-line px-3 py-2 text-left text-micro leading-relaxed text-quiet hover:border-gold hover:text-ink"
          >
            Coming from ArabicPad? Switch to the legacy layout — its keys are where your fingers expect them.
          </button>
        )}
    </Modal>
  );
}