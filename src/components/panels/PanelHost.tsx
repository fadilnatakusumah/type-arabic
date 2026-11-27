import { useUiStore } from '../../app/uiStore';
import { MarksPalette } from './MarksPalette';
import { FindReplace } from './FindReplace';
import { SettingsPanel } from './SettingsPanel';

/**
 * Left dock for transient tools. The keyboard map is a separate right sidebar
 * (see `KeymapPanel`) because it is a reference you leave open while writing.
 */
export function PanelHost() {
  const panel = useUiStore((state) => state.panel);

  if (!panel) return null;

  return (
    <aside
      aria-label="Side panel"
      className="shrink-0 overflow-hidden border-r border-line bg-canvas"
      style={{ width: 360 }}
    >
      {panel === 'marks' && <MarksPalette />}
      {panel === 'find' && <FindReplace />}
      {panel === 'settings' && <SettingsPanel />}
    </aside>
  );
}