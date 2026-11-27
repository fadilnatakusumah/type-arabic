import { Modal } from '../ui/Modal';
import { useUiStore } from '../../app/uiStore';
import { acceptRecovery, declineRecovery } from '../../app/documentActions';

export function RecoveryDialog() {
  const entries = useUiStore((state) => state.recoveryEntries);

  const open = entries !== null && entries.length > 0;

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) void declineRecovery();
      }}
      title="Recover unsaved work?"
      description="TypeArabic closed before these documents were saved. Restoring replaces their current contents on disk with the text below."
      width={520}
    >
      <ul className="mb-4 max-h-56 overflow-y-auto rounded-md border border-line">
        {(entries ?? []).map((entry) => (
          <li
            key={entry.id}
            className="flex items-baseline justify-between gap-3 border-b border-line px-3 py-2 text-xs last:border-b-0"
          >
            <span className="min-w-0 truncate text-ink" title={entry.path ?? entry.title}>
              {entry.title || 'Recovered'}
            </span>
            <span className="shrink-0 text-micro text-quiet">
              {entry.text.length} chars ·{' '}
              {new Intl.DateTimeFormat(undefined, {
                hour: '2-digit',
                minute: '2-digit',
              }).format(new Date(entry.updatedAt))}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => void declineRecovery()}
          className="rounded-md border border-line px-3 py-1.5 text-xs text-quiet hover:text-ink"
        >
          Discard
        </button>
        <button
          type="button"
          onClick={() => void acceptRecovery()}
          className="rounded-md bg-lapis px-3 py-1.5 text-xs text-white hover:opacity-90"
        >
          Restore {entries?.length ?? 0} {entries?.length === 1 ? 'document' : 'documents'}
        </button>
      </div>
    </Modal>
  );
}