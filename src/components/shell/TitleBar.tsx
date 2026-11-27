import { Minus, Square, X } from 'lucide-react';
import { getCurrentWindow } from '@tauri-apps/api/window';

import { StarMark } from './StarMark';
import { isTauri } from '../../core/platform/files';

const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.userAgent);

async function withWindow(action: (window: ReturnType<typeof getCurrentWindow>) => Promise<unknown>) {
  if (!isTauri()) return;
  try {
    await action(getCurrentWindow());
  } catch {
    /* the window may already be closing */
  }
}

export function TitleBar() {
  const desktop = isTauri();

  return (
    <header
      data-tauri-drag-region
      className="flex h-10 shrink-0 select-none items-center justify-between border-b border-line bg-canvas pl-3"
      style={{ paddingLeft: isMac && desktop ? 78 : 12 }}
    >
      <div className="flex items-center gap-2" data-tauri-drag-region>
        <StarMark size={16} className="text-gold" />
        <span className="text-sm font-medium tracking-tight text-ink">TypeArabic</span>
      </div>

      {desktop && !isMac && (
        <div className="no-drag flex h-full items-stretch">
          <button
            type="button"
            aria-label="Minimize"
            title="Minimize"
            className="grid w-11 place-items-center text-quiet hover:bg-raised hover:text-ink"
            onClick={() => withWindow((window) => window.minimize())}
          >
            <Minus size={14} />
          </button>
          <button
            type="button"
            aria-label="Maximize"
            title="Maximize"
            className="grid w-11 place-items-center text-quiet hover:bg-raised hover:text-ink"
            onClick={() => withWindow((window) => window.toggleMaximize())}
          >
            <Square size={12} />
          </button>
          <button
            type="button"
            aria-label="Close"
            title="Close"
            className="grid w-11 place-items-center text-quiet hover:bg-danger hover:text-white"
            onClick={() => withWindow((window) => window.close())}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </header>
  );
}