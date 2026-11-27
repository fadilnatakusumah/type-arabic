import { X } from 'lucide-react';

import { useUiStore } from '../../app/uiStore';

export function Toasts() {
  const toasts = useUiStore((state) => state.toasts);
  const dismiss = useUiStore((state) => state.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-9 right-4 z-50 flex w-80 flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={[
            'pointer-events-auto flex items-start gap-2 rounded-card border px-3 py-2 text-xs shadow-[var(--shadow-panel)]',
            toast.tone === 'error'
              ? 'border-danger bg-surface text-danger'
              : 'border-line bg-surface text-ink',
          ].join(' ')}
        >
          <span className="flex-1 leading-relaxed">{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss"
            className="grid h-4 w-4 shrink-0 place-items-center rounded text-quiet hover:text-ink"
            onClick={() => dismiss(toast.id)}
          >
            <X size={12} />
          </button>
        </div>
      ))}
    </div>
  );
}