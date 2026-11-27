import { Plus, X } from 'lucide-react';

import { useDocuments } from '../../core/documents/documentStore';
import { closeDocument, createDocument } from '../../app/documentActions';

export function TabBar() {
  const order = useDocuments((state) => state.order);
  const docs = useDocuments((state) => state.docs);
  const activeId = useDocuments((state) => state.activeId);
  const activate = useDocuments((state) => state.activate);

  return (
    <div className="flex h-10 shrink-0 items-end gap-1 border-b border-line bg-canvas px-2">
      <nav
        aria-label="Open documents"
        className="flex min-w-0 items-end gap-px overflow-x-auto"
      >
        {order.map((id) => {
          const doc = docs[id];
          if (!doc) return null;
          const active = id === activeId;

          return (
            <div key={id} className="group relative shrink-0">
              <button
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => activate(id)}
                onAuxClick={(event) => {
                  if (event.button === 1) void closeDocument(id);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Backspace' && (event.ctrlKey || event.metaKey)) {
                    event.preventDefault();
                    void closeDocument(id);
                  }
                }}
                className={[
                  'flex h-8 max-w-52 min-w-32 items-center gap-2 rounded-t-md pr-8 pl-3 text-xs',
                  'border border-b-0 transition-colors',
                  active
                    ? 'border-line bg-surface text-ink'
                    : 'border-transparent text-quiet hover:bg-raised hover:text-ink',
                ].join(' ')}
              >
                <span className="truncate" title={doc.path ?? doc.title}>
                  {doc.title}
                </span>
                {doc.dirty && (
                  <span
                    role="img"
                    aria-label="Unsaved changes"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                  />
                )}
              </button>

              {/* A sibling, not a child: a focusable control inside the tab is invalid. */}
              <button
                type="button"
                aria-label={`Close ${doc.title}`}
                title={`Close ${doc.title}`}
                onClick={() => void closeDocument(id)}
                className="absolute top-1.5 right-1.5 grid h-5 w-5 place-items-center rounded text-quiet opacity-0 hover:bg-raised hover:text-ink focus-visible:opacity-100 group-hover:opacity-100"
              >
                <X size={12} />
              </button>
            </div>
          );
        })}
      </nav>

      <button
        type="button"
        aria-label="New document"
        title="New document (Ctrl+N)"
        className="mb-1 grid h-7 w-7 shrink-0 place-items-center rounded text-quiet hover:bg-raised hover:text-ink"
        onClick={() => createDocument()}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}