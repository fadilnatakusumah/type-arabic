import { create } from 'zustand';
import type { RecoveryEntry } from '../core/platform/files';

export type PanelId = 'marks' | 'find' | 'settings';

export interface Toast {
  id: number;
  message: string;
  tone: 'info' | 'error';
}

interface UiStore {
  panel: PanelId | null;
  setPanel: (panel: PanelId | null) => void;
  togglePanel: (panel: PanelId) => void;

  /** The keyboard map is a wide reference chart, so it is a modal, not a dock. */
  keymapOpen: boolean;
  setKeymap: (open: boolean) => void;

  commandPaletteOpen: boolean;
  setCommandPalette: (open: boolean) => void;

  shortcutsOpen: boolean;
  setShortcuts: (open: boolean) => void;

  /** Latin word currently being transliterated, shown in the status bar. */
  transliterationPreview: string;
  setTransliterationPreview: (value: string) => void;

  /** Physical key code that the keymap panel should flash. */
  flashKey: string | null;
  flash: (code: string) => void;

  toasts: Toast[];
  toast: (message: string, tone?: 'info' | 'error') => void;
  dismissToast: (id: number) => void;

  recoveryEntries: RecoveryEntry[] | null;
  setRecoveryEntries: (entries: RecoveryEntry[] | null) => void;
}

let toastId = 0;
let flashTimer: ReturnType<typeof setTimeout> | null = null;

export const useUiStore = create<UiStore>()((set, get) => ({
  panel: null,
  setPanel: (panel) => set({ panel }),
  togglePanel: (panel) => set({ panel: get().panel === panel ? null : panel }),

  keymapOpen: false,
  setKeymap: (open) => set({ keymapOpen: open }),

  commandPaletteOpen: false,
  setCommandPalette: (open) => set({ commandPaletteOpen: open }),

  shortcutsOpen: false,
  setShortcuts: (open) => set({ shortcutsOpen: open }),

  transliterationPreview: '',
  setTransliterationPreview: (value) => set({ transliterationPreview: value }),

  flashKey: null,
  flash: (code) => {
    if (flashTimer) clearTimeout(flashTimer);
    set({ flashKey: code });
    flashTimer = setTimeout(() => set({ flashKey: null }), 220);
  },

  toasts: [],
  toast: (message, tone = 'info') => {
    toastId += 1;
    const id = toastId;
    set((state) => ({ toasts: [...state.toasts.slice(-3), { id, message, tone }] }));
    setTimeout(() => get().dismissToast(id), 4200);
  },
  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),

  recoveryEntries: null,
  setRecoveryEntries: (entries) => set({ recoveryEntries: entries }),
}));