import { FilePlus2, FolderOpen, Keyboard, Save, Search, Settings, Sparkles } from 'lucide-react';

import { IconButton } from '../ui/IconButton';
import { useUiStore } from '../../app/uiStore';
import { useSettings } from '../../core/platform/settings';
import { openDocument, createDocument, saveActiveDocument } from '../../app/documentActions';

export function Rail() {
  const panel = useUiStore((state) => state.panel);
  const togglePanel = useUiStore((state) => state.togglePanel);
  const keymapOpen = useSettings((state) => state.keymapOpen);
  const setSetting = useSettings((state) => state.set);

  return (
    <nav
      aria-label="Tools"
      className="flex w-13 shrink-0 flex-col items-center gap-1 border-r border-line bg-canvas py-3"
      style={{ width: 52 }}
    >
      <IconButton label="New document (Ctrl+N)" onClick={() => createDocument()}>
        <FilePlus2 size={18} />
      </IconButton>
      <IconButton label="Open file (Ctrl+O)" onClick={() => void openDocument()}>
        <FolderOpen size={18} />
      </IconButton>
      <IconButton label="Save (Ctrl+S)" onClick={() => void saveActiveDocument()}>
        <Save size={18} />
      </IconButton>

      <div className="my-2 h-px w-6 bg-line" role="separator" />

      <IconButton
        label="Keyboard map (Ctrl+Shift+K)"
        active={keymapOpen}
        onClick={() => setSetting('keymapOpen', !keymapOpen)}
      >
        <Keyboard size={18} />
      </IconButton>
      <IconButton label="Marks and symbols" active={panel === 'marks'} onClick={() => togglePanel('marks')}>
        <Sparkles size={18} />
      </IconButton>
      <IconButton label="Find and replace (Ctrl+F)" active={panel === 'find'} onClick={() => togglePanel('find')}>
        <Search size={18} />
      </IconButton>

      <div className="flex-1" />

      <IconButton label="Settings (Ctrl+,)" active={panel === 'settings'} onClick={() => togglePanel('settings')}>
        <Settings size={18} />
      </IconButton>
    </nav>
  );
}