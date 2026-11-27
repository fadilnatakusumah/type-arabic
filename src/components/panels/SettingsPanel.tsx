import { LAYOUTS } from '../../core/keymap';
import { useSettings, type Settings } from '../../core/platform/settings';

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5 last:mb-0">
      <h3 className="mb-2 border-b border-line pb-1 text-xs font-semibold text-ink">{title}</h3>
      <div className="flex flex-col gap-2.5">{children}</div>
    </section>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-xs text-ink">{label}</div>
        {hint && <div className="text-micro leading-tight text-quiet">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: ReadonlyArray<readonly [T, string]>;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div className="flex gap-0.5 rounded-md bg-raised p-0.5" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={[
            'rounded px-2 py-1 text-micro transition-colors',
            value === id ? 'bg-surface text-ink shadow-sm' : 'text-quiet hover:text-ink',
          ].join(' ')}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={[
        'relative h-5 w-9 rounded-full border transition-colors',
        checked ? 'border-lapis bg-lapis' : 'border-line bg-raised',
      ].join(' ')}
    >
      <span
        className="absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white transition-all"
        style={{ left: checked ? 18 : 2 }}
      />
    </button>
  );
}

export function SettingsPanel() {
  const settings = useSettings();
  const set = settings.set;
  const reset = settings.reset;

  const number = (key: keyof Settings) => (event: React.ChangeEvent<HTMLInputElement>) =>
    set(key, Number(event.target.value) as never);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-sm font-semibold text-ink">Settings</h2>
        <p className="mt-0.5 text-micro leading-relaxed text-quiet">
          Stored on this machine and applied as you type.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <Group title="Appearance">
          <Row label="Theme">
            <Segmented
              label="Theme"
              value={settings.theme}
              options={[
                ['light', 'Light'],
                ['dark', 'Dark'],
                ['system', 'System'],
              ]}
              onChange={(value) => set('theme', value)}
            />
          </Row>
          <Row label="Interface size" hint="Labels, panels and the status bar">
            <Segmented
              label="Interface size"
              value={String(settings.uiScale)}
              options={[
                ['1', 'Normal'],
                ['1.15', 'Large'],
                ['1.3', 'Larger'],
              ]}
              onChange={(value) => set('uiScale', Number(value) as Settings['uiScale'])}
            />
          </Row>
          <Row label="Editor font">
            <Segmented
              label="Editor font"
              value={settings.font}
              options={[
                ['naskh', 'Naskh'],
                ['amiri', 'Amiri'],
              ]}
              onChange={(value) => set('font', value)}
            />
          </Row>
          <Row label="Size" hint={`${settings.fontSize} px`}>
            <input
              type="range"
              min={16}
              max={48}
              step={1}
              value={settings.fontSize}
              onChange={number('fontSize')}
              aria-label="Editor font size"
              className="w-28 accent-[var(--lapis)]"
            />
          </Row>
          <Row label="Line height" hint={settings.lineHeight.toFixed(2)}>
            <input
              type="range"
              min={1.6}
              max={2.2}
              step={0.05}
              value={settings.lineHeight}
              onChange={number('lineHeight')}
              aria-label="Line height"
              className="w-28 accent-[var(--lapis)]"
            />
          </Row>
          <Row label="Page width" hint={`${settings.pageWidth} characters`}>
            <input
              type="range"
              min={40}
              max={100}
              step={2}
              value={settings.pageWidth}
              onChange={number('pageWidth')}
              aria-label="Page width"
              className="w-28 accent-[var(--lapis)]"
            />
          </Row>
          <Row label="Alignment">
            <Segmented
              label="Alignment"
              value={settings.alignment}
              options={[
                ['right', 'Right'],
                ['center', 'Centre'],
              ]}
              onChange={(value) => set('alignment', value)}
            />
          </Row>
          <Row label="Direction">
            <Segmented
              label="Direction"
              value={settings.direction}
              options={[
                ['rtl', 'RTL'],
                ['ltr', 'LTR'],
              ]}
              onChange={(value) => set('direction', value)}
            />
          </Row>
          <Row label="Typewriter" hint="Centre the caret line">
            <Switch
              label="Typewriter mode"
              checked={settings.typewriter}
              onChange={(value) => set('typewriter', value)}
            />
          </Row>
        </Group>

        <Group title="Typing">
          <div>
            <label htmlFor="layout-select" className="text-xs text-ink">
              Keyboard layout
            </label>
            <select
              id="layout-select"
              value={settings.layoutId}
              onChange={(event) => set('layoutId', event.target.value)}
              className="mt-1 w-full rounded-md border border-line bg-surface px-2 py-1.5 text-xs text-ink focus:border-lapis focus:outline-none"
            >
              {LAYOUTS.map((layout) => (
                <option key={layout.id} value={layout.id}>
                  {layout.name}
                </option>
              ))}
            </select>
          </div>
          <Row label="Arabic punctuation" hint="? → ؟  , → ،  _ → ـ">
            <Switch
              label="Arabic punctuation"
              checked={settings.arabicPunctuation}
              onChange={(value) => set('arabicPunctuation', value)}
            />
          </Row>
          <Row label="Arabic digits" hint="0-9 → ٠-٩">
            <Switch
              label="Arabic-Indic digits"
              checked={settings.arabicDigits}
              onChange={(value) => set('arabicDigits', value)}
            />
          </Row>
          <Row label="Physical key positions" hint="For AZERTY and Dvorak keyboards">
            <Switch
              label="Physical key positions"
              checked={settings.physical}
              onChange={(value) => set('physical', value)}
            />
          </Row>
          <Row label="Doubled-vowel tanwin" hint="ee → ً, ii → ٍ, uu → ٌ">
            <Switch
              label="Doubled-vowel tanwin"
              checked={settings.digraphs}
              onChange={(value) => set('digraphs', value)}
            />
          </Row>
          <Row label="Transliteration mode" hint="Type Latin, press space to commit">
            <Switch
              label="Transliteration mode"
              checked={settings.transliteration}
              onChange={(value) => set('transliteration', value)}
            />
          </Row>
        </Group>

        <Group title="Saving">
          <Row label="Write UTF-8 BOM" hint="Some legacy Windows tools expect it">
            <Switch
              label="Write UTF-8 byte order mark"
              checked={settings.bomOnSave}
              onChange={(value) => set('bomOnSave', value)}
            />
          </Row>
        </Group>

        <button
          type="button"
          onClick={reset}
          className="mt-2 w-full rounded-md border border-line px-3 py-1.5 text-xs text-quiet hover:border-danger hover:text-danger"
        >
          Reset settings
        </button>
      </div>
    </div>
  );
}