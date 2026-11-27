import { useUiStore } from '../../app/uiStore';
import { KeymapPanel } from './KeymapPanel';
import { MarksPalette } from './MarksPalette';
import { FindReplace } from './FindReplace';
import { SettingsPanel } from './SettingsPanel';

/** Docked side panel. The keyboard map lives in its own modal because it needs width. */
export function PanelHost() {
  const panel = useUiStore((state) => state.panel);

  return (
    <>
      {panel && (
        <aside
          aria-label="Side panel"
          className="shrink-0 overflow-hidden border-r border-line bg-canvas"
          style={{ width: 360 }}
        >
          {panel === 'marks' && <MarksPalette />}
          {panel === 'find' && <FindReplace />}
          {panel === 'settings' && <SettingsPanel />}
        </aside>
      )}
      <KeymapPanel />
    </>
  );
}