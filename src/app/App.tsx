import { useEffect } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';

import { TitleBar } from '../components/shell/TitleBar';
import { Rail } from '../components/shell/Rail';
import { TabBar } from '../components/shell/TabBar';
import { StatusBar } from '../components/shell/StatusBar';
import { Toasts } from '../components/shell/Toasts';
import { PanelHost } from '../components/panels/PanelHost';
import { KeymapPanel } from '../components/panels/KeymapPanel';
import { CommandPalette } from '../components/panels/CommandPalette';
import { ShortcutsSheet } from '../components/panels/ShortcutsSheet';
import { RecoveryDialog } from '../components/panels/RecoveryDialog';
import { FirstRunDialog } from '../components/panels/FirstRunDialog';
import { Editor } from '../components/editor/Editor';
import { editorContext } from '../components/editor/editorContext';

import { useUiStore } from './uiStore';
import { useSettings } from '../core/platform/settings';
import { useDocuments } from '../core/documents/documentStore';
import { flushAllAutosaves } from '../core/documents/autosave';
import { discardRecovery, flushRecovery } from '../core/documents/recovery';
import { confirmAction, clearRecovery, isTauri } from '../core/platform/files';
import {
  closeActiveDocument,
  createDocument,
  initializeSession,
  notifyDocumentChanged,
  openDocument,
  saveActiveDocument,
} from './documentActions';
import { buildCommands } from './commands';

function useTheme(): void {
  const theme = useSettings((state) => state.theme);
  const uiScale = useSettings((state) => state.uiScale);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      root.classList.toggle('dark', dark);
    };

    apply();
    if (theme !== 'system') return;
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  // The type scale is expressed in `calc(px * var(--ui-scale))`, so one custom
  // property resizes every label, panel and status item together.
  useEffect(() => {
    document.documentElement.style.setProperty('--ui-scale', String(uiScale));
  }, [uiScale]);
}

function useGlobalShortcuts(): void {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;

      const key = event.key.toLowerCase();
      const ui = useUiStore.getState();

      if (key === 'tab') {
        event.preventDefault();
        const { order, activeId, activate } = useDocuments.getState();
        if (order.length < 2 || !activeId) return;
        const index = order.indexOf(activeId);
        const delta = event.shiftKey ? -1 : 1;
        activate(order[(index + delta + order.length) % order.length]);
        return;
      }

      switch (key) {
        case 'n':
          if (event.shiftKey) return;
          event.preventDefault();
          createDocument();
          break;
        case 'o':
          event.preventDefault();
          void openDocument();
          break;
        case 's':
          event.preventDefault();
          void saveActiveDocument({ as: event.shiftKey });
          break;
        case 'w':
          event.preventDefault();
          void closeActiveDocument();
          break;
        case 'f':
          event.preventDefault();
          ui.setPanel('find');
          break;
        case 'k':
          event.preventDefault();
          if (event.shiftKey) {
            const settings = useSettings.getState();
            settings.set('keymapOpen', !settings.keymapOpen);
          } else {
            ui.setCommandPalette(!ui.commandPaletteOpen);
          }
          break;
        case ',':
          event.preventDefault();
          ui.togglePanel('settings');
          break;
        case '/':
          event.preventDefault();
          ui.setShortcuts(true);
          break;
        case 'p':
          event.preventDefault();
          void buildCommands()
            .find((item) => item.id === 'export.print')
            ?.run();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
}

function useSession(): void {
  useEffect(() => {
    editorContext.onDocChanged = (id) => notifyDocumentChanged(id);

    void (async () => {
      await initializeSession();
      const hasRecovery = (useUiStore.getState().recoveryEntries?.length ?? 0) > 0;
      if (!hasRecovery && useDocuments.getState().order.length === 0) {
        createDocument();
        await flushRecovery();
      }
    })();

    // Browser preview has no close event to hook, so a reload would otherwise
    // look like a crash and offer the journal back on every refresh.
    if (isTauri()) return;
    const clear = () => {
      void clearRecovery();
    };
    window.addEventListener('beforeunload', clear);
    return () => window.removeEventListener('beforeunload', clear);
  }, []);
}

function useWindowCloseGuard(): void {
  useEffect(() => {
    if (!isTauri()) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;

    const window = getCurrentWindow();

    void window
      .onCloseRequested(async (event) => {
        const { docs } = useDocuments.getState();
        const dirty = Object.values(docs).filter((doc) => doc.dirty);

        if (dirty.length > 0) {
          event.preventDefault();
          const proceed = await confirmAction(
            `You have unsaved changes in ${dirty.length} ${
              dirty.length === 1 ? 'document' : 'documents'
            }. Close without saving?`,
          );
          if (!proceed) return;
        }

        await flushAllAutosaves();
        await flushRecovery();
        await discardRecovery();
        await window.destroy();
      })
      .then((stop) => {
        if (disposed) stop();
        else unlisten = stop;
      });

    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);
}

export function App() {
  useTheme();
  useGlobalShortcuts();
  useSession();
  useWindowCloseGuard();

  return (
    <div className="flex h-full flex-col bg-canvas text-ink">
      <h1 className="sr-only">TypeArabic — Arabic text editor</h1>
      <TitleBar />
      <div className="flex min-h-0 flex-1">
        <Rail />
        <PanelHost />
        <main className="flex min-w-0 flex-1 flex-col">
          <TabBar />
          <div className="min-h-0 flex-1 overflow-hidden bg-canvas">
            <Editor />
          </div>
        </main>
        <KeymapPanel />
      </div>
      <StatusBar />
      <Toasts />
      <CommandPalette />
      <ShortcutsSheet />
      <RecoveryDialog />
      <FirstRunDialog />
    </div>
  );
}