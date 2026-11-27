import { useEffect, useMemo, useRef, useState } from 'react';

import { Modal } from '../ui/Modal';
import { buildCommands, type Command } from '../../app/commands';
import { useUiStore } from '../../app/uiStore';

function score(command: Command, query: string): number {
  const title = command.title.toLowerCase();
  if (!query) return 1;
  if (title.startsWith(query)) return 3;
  if (title.includes(query)) return 2;
  let cursor = 0;
  for (const char of query) {
    cursor = title.indexOf(char, cursor);
    if (cursor === -1) return 0;
    cursor += 1;
  }
  return 1;
}

export function CommandPalette() {
  const open = useUiStore((state) => state.commandPaletteOpen);
  const setOpen = useUiStore((state) => state.setCommandPalette);

  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo(() => buildCommands(), [open]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return commands
      .map((command) => ({ command, weight: score(command, needle) }))
      .filter((entry) => entry.weight > 0)
      .sort((a, b) => b.weight - a.weight)
      .map((entry) => entry.command)
      .slice(0, 40);
  }, [commands, query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  useEffect(() => {
    const item = listRef.current?.children[index] as HTMLElement | undefined;
    item?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  async function run(command: Command) {
    setOpen(false);
    await command.run();
  }

  return (
    <Modal open={open} onOpenChange={setOpen} title="Command palette" width={560}>
      <input
        autoFocus
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setIndex((value) => Math.min(value + 1, results.length - 1));
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setIndex((value) => Math.max(value - 1, 0));
          } else if (event.key === 'Enter') {
            event.preventDefault();
            const command = results[index];
            if (command) void run(command);
          }
        }}
        placeholder="Type a command"
        aria-label="Search commands"
        className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-quiet focus:border-lapis focus:outline-none"
      />

      <ul ref={listRef} role="listbox" aria-label="Commands" className="mt-2 max-h-80 overflow-y-auto">
        {results.length === 0 && <li className="px-3 py-4 text-xs text-quiet">No matching command</li>}
        {results.map((command, position) => (
          <li
            key={command.id}
            role="option"
            aria-selected={position === index}
            onMouseEnter={() => setIndex(position)}
            onClick={() => void run(command)}
            className={[
              'flex cursor-default items-center justify-between gap-3 rounded-md px-3 py-2 text-xs',
              position === index ? 'bg-lapis-soft text-ink' : 'text-ink hover:bg-raised',
            ].join(' ')}
          >
            <span className="min-w-0">
              <span className="block truncate">{command.title}</span>
              {command.hint && <span className="block truncate text-micro text-quiet">{command.hint}</span>}
            </span>
            {command.shortcut && (
              <kbd className="shrink-0 rounded border border-line bg-raised px-1.5 py-0.5 text-micro text-quiet">
                {command.shortcut}
              </kbd>
            )}
          </li>
        ))}
      </ul>
    </Modal>
  );
}