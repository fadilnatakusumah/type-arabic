import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CustomKeymap } from '../keymap/custom';

export type ThemeChoice = 'light' | 'dark' | 'system';
export type EditorFont = 'naskh' | 'amiri';
export type Alignment = 'right' | 'center';
export type Direction = 'rtl' | 'ltr';
/** Interface scale. 1 is the default; the editor has its own size setting. */
export type UiScale = 1 | 1.15 | 1.3;

export interface Settings {
  theme: ThemeChoice;
  /** Scales the whole interface: labels, panels, status bar. */
  uiScale: UiScale;
  layoutId: string;
  font: EditorFont;
  fontSize: number;
  lineHeight: number;
  /** Page width in characters. */
  pageWidth: number;
  alignment: Alignment;
  direction: Direction;
  arabicPunctuation: boolean;
  arabicDigits: boolean;
  physical: boolean;
  digraphs: boolean;
  transliteration: boolean;
  typewriter: boolean;
  bomOnSave: boolean;
  /** The keyboard map is a reference you leave open while writing, so it persists. */
  keymapOpen: boolean;
  /** The preset the custom keys were built on; overrides only apply to it. */
  customBase: string | null;
  customKeymap: CustomKeymap;
  /** False until the first-run layout choice is answered or dismissed. */
  layoutChosen: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  uiScale: 1.15,
  layoutId: 'phonetic',
  font: 'naskh',
  fontSize: 21,
  lineHeight: 1.9,
  pageWidth: 72,
  alignment: 'right',
  direction: 'rtl',
  arabicPunctuation: true,
  arabicDigits: false,
  physical: false,
  digraphs: false,
  transliteration: false,
  typewriter: false,
  bomOnSave: false,
  keymapOpen: false,
  customBase: null,
  customKeymap: {},
  layoutChosen: false,
};

interface SettingsStore extends Settings {
  set: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  reset: () => void;
}

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      set: (key, value) => set({ [key]: value } as Partial<Settings>),
      // Resetting preferences should not re-ask a question already answered.
      reset: () => set({ ...DEFAULT_SETTINGS, layoutChosen: true }),
    }),
    {
      name: 'typearabic.settings',
      version: 1,
    },
  ),
);

/** Read settings outside React (event handlers, editor extensions). */
export const readSettings = () => useSettings.getState();