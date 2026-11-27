import { selectActiveDoc, useDocuments } from '../../core/documents/documentStore';
import { useSettings } from '../../core/platform/settings';
import { useUiStore } from '../../app/uiStore';
import { getLayout } from '../../core/keymap';

function formatTime(timestamp: number | null): string {
  if (!timestamp) return 'Not saved';
  return `Saved ${new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(
    new Date(timestamp),
  )}`;
}

function Item({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <span className="whitespace-nowrap px-2 text-micro text-quiet" title={title}>
      {children}
    </span>
  );
}

export function StatusBar() {
  const doc = useDocuments(selectActiveDoc);
  const layoutId = useSettings((state) => state.layoutId);
  const fontSize = useSettings((state) => state.fontSize);
  const transliteration = useSettings((state) => state.transliteration);
  const preview = useUiStore((state) => state.transliterationPreview);

  const layoutName = getLayout(layoutId).name;

  return (
    <footer className="flex h-7 shrink-0 items-center justify-between border-t border-line bg-canvas px-1">
      <div className="flex items-center overflow-hidden">
        <Item title="Active keyboard layout">{layoutName}</Item>
        <span className="text-line" aria-hidden>
          |
        </span>
        <Item title="Cursor position">
          {doc ? `${doc.line}:${doc.col}` : '—'}
        </Item>
        <span className="text-line" aria-hidden>
          |
        </span>
        <Item title="Characters in the document">{doc ? `${doc.chars} chars` : '—'}</Item>
        {transliteration && (
          <span className="mx-2 rounded bg-lapis-soft px-1.5 py-0.5 text-micro font-medium text-lapis" title="Transliteration mode">
            TR
          </span>
        )}
        {preview && (
          <span className="mx-1 truncate text-xs text-gold" dir="rtl" title="Transliteration preview">
            {preview}
          </span>
        )}
      </div>

      <div className="flex items-center overflow-hidden">
        <Item title="File encoding on disk">{doc?.encoding ?? 'utf-8'}</Item>
        <span className="text-line" aria-hidden>
          |
        </span>
        <Item title="Editor font size">{fontSize}px</Item>
        <span className="text-line" aria-hidden>
          |
        </span>
        <Item title="Last save">{formatTime(doc?.savedAt ?? null)}</Item>
      </div>
    </footer>
  );
}