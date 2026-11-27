import { LAYOUTS } from '../core/keymap';
import { useSettings } from '../core/platform/settings';
import { useDocuments } from '../core/documents/documentStore';
import { stripHarakat } from '../core/arabic/normalize';
import { toArabicDigits, toWesternDigits } from '../core/arabic/punctuation';
import { buildHtmlDocument, downloadText } from '../core/export/html';
import { printHtml } from '../core/platform/print';
import { activeViewRef } from '../components/editor/editorContext';
import { useUiStore } from './uiStore';
import {
  activeText,
  closeActiveDocument,
  createDocument,
  insertAtCursor,
  openDocument,
  saveActiveDocument,
} from './documentActions';

export interface Command {
  id: string;
  title: string;
  hint?: string;
  shortcut?: string;
  run: () => void | Promise<void>;
}

function replaceDocument(text: string): void {
  const view = activeViewRef.current;
  if (!view) return;
  view.dispatch({
    changes: { from: 0, to: view.state.doc.length, insert: text },
    userEvent: 'input.replace',
  });
}

function cycleDocument(delta: number): void {
  const { order, activeId, activate } = useDocuments.getState();
  if (order.length < 2 || !activeId) return;
  const index = order.indexOf(activeId);
  activate(order[(index + delta + order.length) % order.length]);
}

async function copyText(text: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    useUiStore.getState().toast(label);
  } catch {
    useUiStore.getState().toast('Clipboard is not available.', 'error');
  }
}

async function exportHtml(): Promise<void> {
  const settings = useSettings.getState();
  const text = activeText();
  const docs = useDocuments.getState();
  const title = docs.activeId ? docs.docs[docs.activeId]?.title ?? 'TypeArabic' : 'TypeArabic';

  const html = await buildHtmlDocument({
    text,
    title,
    font: settings.font,
    fontSize: settings.fontSize,
    lineHeight: settings.lineHeight,
  });
  const base = title.replace(/\.txt$/i, '');
  downloadText(`${base}.html`, html, 'text/html;charset=utf-8');
  useUiStore.getState().toast('Exported as a self-contained HTML file.');
}

function printDocument(): void {
  const settings = useSettings.getState();
  const docs = useDocuments.getState();
  const title = docs.activeId ? docs.docs[docs.activeId]?.title ?? 'TypeArabic' : 'TypeArabic';

  void buildHtmlDocument({
    text: activeText(),
    title,
    font: settings.font,
    fontSize: settings.fontSize,
    lineHeight: settings.lineHeight,
  }).then((html) => printHtml(html));
}

export function buildCommands(): Command[] {
  const ui = useUiStore.getState();
  const settings = useSettings.getState();

  const commands: Command[] = [
    { id: 'file.new', title: 'New document', shortcut: 'Ctrl+N', run: () => createDocument() },
    { id: 'file.open', title: 'Open file…', shortcut: 'Ctrl+O', run: () => openDocument() },
    { id: 'file.save', title: 'Save', shortcut: 'Ctrl+S', run: () => saveActiveDocument() },
    { id: 'file.saveAs', title: 'Save as…', shortcut: 'Ctrl+Shift+S', run: () => saveActiveDocument({ as: true }) },
    { id: 'file.close', title: 'Close tab', shortcut: 'Ctrl+W', run: () => closeActiveDocument() },
    { id: 'tab.next', title: 'Next tab', shortcut: 'Ctrl+Tab', run: () => cycleDocument(1) },
    { id: 'tab.previous', title: 'Previous tab', shortcut: 'Ctrl+Shift+Tab', run: () => cycleDocument(-1) },

    {
      id: 'view.keymap',
      title: 'Keyboard map',
      shortcut: 'Ctrl+Shift+K',
      run: () => {
        const settings = useSettings.getState();
        settings.set('keymapOpen', !settings.keymapOpen);
      },
    },
    { id: 'view.marks', title: 'Marks and symbols', run: () => ui.togglePanel('marks') },
    { id: 'view.find', title: 'Find and replace', shortcut: 'Ctrl+F', run: () => ui.togglePanel('find') },
    { id: 'view.settings', title: 'Settings', shortcut: 'Ctrl+,', run: () => ui.togglePanel('settings') },

    {
      id: 'theme.light',
      title: 'Theme: light',
      run: () => useSettings.getState().set('theme', 'light'),
    },
    {
      id: 'theme.dark',
      title: 'Theme: dark',
      run: () => useSettings.getState().set('theme', 'dark'),
    },
    {
      id: 'theme.system',
      title: 'Theme: follow system',
      run: () => useSettings.getState().set('theme', 'system'),
    },

    { id: 'insert.tatweel', title: 'Insert tatweel (ـ)', run: () => insertAtCursor('\u0640') },
    {
      id: 'digits.arabic',
      title: 'Convert digits to Arabic-Indic',
      run: () => replaceDocument(toArabicDigits(activeText())),
    },
    {
      id: 'digits.western',
      title: 'Convert digits to Western',
      run: () => replaceDocument(toWesternDigits(activeText())),
    },

    {
      id: 'copy.plain',
      title: 'Copy document',
      run: () => copyText(activeText(), 'Copied the document.'),
    },
    {
      id: 'copy.noDiacritics',
      title: 'Copy without harakat',
      run: () => copyText(stripHarakat(activeText()), 'Copied without harakat.'),
    },

    { id: 'export.html', title: 'Export as HTML…', run: exportHtml },
    { id: 'export.print', title: 'Print…', shortcut: 'Ctrl+P', run: printDocument },

    {
      id: 'typing.transliteration',
      title: settings.transliteration ? 'Turn off transliteration mode' : 'Turn on transliteration mode',
      run: () => useSettings.getState().set('transliteration', !useSettings.getState().transliteration),
    },

    { id: 'help.shortcuts', title: 'Keyboard shortcuts', shortcut: 'Ctrl+/', run: () => ui.setShortcuts(true) },
  ];

  for (const layout of LAYOUTS) {
    commands.push({
      id: `layout.${layout.id}`,
      title: `Keyboard layout: ${layout.name}`,
      hint: layout.description,
      run: () => useSettings.getState().set('layoutId', layout.id),
    });
  }

  return commands;
}