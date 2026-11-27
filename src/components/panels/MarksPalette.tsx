import { MARKS } from '../../core/arabic/marks';
import { insertAtCursor } from '../../app/documentActions';
import { useSettings } from '../../core/platform/settings';

const JAWI: ReadonlyArray<readonly [string, string]> = [
  ['چ', 'cha'],
  ['ڠ', 'nga'],
  ['ڤ', 'pa'],
  ['ۏ', 'va'],
  ['ڬ', 'gaf'],
  ['ڽ', 'nya'],
  ['گ', 'gaf (Persian)'],
];

const PUNCTUATION: ReadonlyArray<readonly [string, string]> = [
  ['،', 'comma'],
  ['؛', 'semicolon'],
  ['؟', 'question mark'],
  ['٪', 'percent'],
  ['ـ', 'tatweel'],
];

const INVISIBLES: ReadonlyArray<readonly [string, string]> = [
  ['\u200F', 'RLM'],
  ['\u200E', 'LRM'],
  ['\u200C', 'ZWNJ'],
  ['\u200D', 'ZWJ'],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-4 last:mb-0" dir="ltr">
      <h3 className="mb-1.5 border-b border-line pb-1 text-xs font-semibold text-ink">{title}</h3>
      <div className="grid grid-cols-6 gap-1">{children}</div>
    </section>
  );
}

function GlyphButton({ glyph, name }: { glyph: string; name: string }) {
  return (
    <button
      type="button"
      title={name}
      aria-label={`Insert ${glyph} (${name})`}
      onClick={() => insertAtCursor(glyph)}
      className="grid aspect-square place-items-center rounded-md border border-line bg-surface font-naskh text-lg leading-none text-ink transition-colors hover:border-lapis hover:bg-raised"
      dir="rtl"
    >
      {glyph}
    </button>
  );
}

export function MarksPalette() {
  const transliteration = useSettings((state) => state.transliteration);
  const setSetting = useSettings((state) => state.set);

  const byGroup = (group: string) => MARKS.filter((mark) => mark.group === group);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-sm font-semibold text-ink">Marks and symbols</h2>
        <p className="mt-0.5 text-micro leading-relaxed text-quiet">
          Click to insert at the caret. Marks attach to the letter before them and stay in canonical order.
        </p>
        <label className="mt-2 flex items-center gap-2 text-xs text-quiet">
          <input
            type="checkbox"
            checked={transliteration}
            onChange={(event) => setSetting('transliteration', event.target.checked)}
            className="accent-[var(--lapis)]"
          />
          Transliteration mode
        </label>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <Section title="Vowels">
          {byGroup('vowel').map((mark) => (
            <GlyphButton key={mark.char} glyph={mark.char} name={mark.name} />
          ))}
        </Section>

        <Section title="Tanwin">
          {byGroup('tanwin').map((mark) => (
            <GlyphButton key={mark.char} glyph={mark.char} name={mark.name} />
          ))}
        </Section>

        <Section title="Secondary">
          {byGroup('secondary').map((mark) => (
            <GlyphButton key={mark.char} glyph={mark.char} name={mark.name} />
          ))}
        </Section>

        <Section title="Quranic">
          {byGroup('quranic').map((mark) => (
            <GlyphButton key={mark.char} glyph={mark.char} name={mark.name} />
          ))}
        </Section>

        <Section title="Jawi (Malay)">
          {JAWI.map(([glyph, name]) => (
            <GlyphButton key={glyph} glyph={glyph} name={name} />
          ))}
        </Section>

        <Section title="Punctuation">
          {PUNCTUATION.map(([glyph, name]) => (
            <GlyphButton key={glyph} glyph={glyph} name={name} />
          ))}
        </Section>

        <Section title="Invisible">
          {INVISIBLES.map(([glyph, name]) => (
            <GlyphButton key={name} glyph={glyph} name={name} />
          ))}
        </Section>
      </div>
    </div>
  );
}