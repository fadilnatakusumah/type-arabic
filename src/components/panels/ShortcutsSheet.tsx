import { Modal } from '../ui/Modal';
import { useUiStore } from '../../app/uiStore';

const SHORTCUTS: ReadonlyArray<readonly [string, string]> = [
  ['Ctrl+N', 'New document'],
  ['Ctrl+O', 'Open file'],
  ['Ctrl+S', 'Save'],
  ['Ctrl+Shift+S', 'Save as'],
  ['Ctrl+W', 'Close tab'],
  ['Ctrl+Tab', 'Next tab'],
  ['Ctrl+Shift+Tab', 'Previous tab'],
  ['Ctrl+F', 'Find and replace'],
  ['Ctrl+Shift+K', 'Keyboard map'],
  ['Ctrl+,', 'Settings'],
  ['Ctrl+K', 'Command palette'],
  ['Ctrl+/', 'This list'],
  ['Ctrl+P', 'Print'],
  ['Ctrl+Backspace', 'Delete a whole letter with its marks'],
  ['Shift + letters', 'Shadda, emphatics and tanwin'],
  ['Alt + a / i / w / y', 'Hamza carriers: أ إ ؤ ئ'],
];

export function ShortcutsSheet() {
  const open = useUiStore((state) => state.shortcutsOpen);
  const setOpen = useUiStore((state) => state.setShortcuts);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title="Keyboard shortcuts"
      description="Shortcuts use Ctrl on Windows and Linux, and Cmd on macOS."
      width={480}
    >
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-xs">
        {SHORTCUTS.map(([keys, description]) => (
          <div key={keys} className="col-span-2 grid grid-cols-[auto_1fr] items-center gap-x-4">
            <dt>
              <kbd className="rounded border border-line bg-raised px-1.5 py-0.5 text-micro text-quiet">
                {keys}
              </kbd>
            </dt>
            <dd className="text-ink">{description}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}