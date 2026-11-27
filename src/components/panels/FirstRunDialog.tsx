import { useSettings } from '../../core/platform/settings';
import { Modal } from '../ui/Modal';

const OPTIONS = [
  {
    id: 'phonetic',
    name: 'TypeArabic Phonetic',
    sample: 'ابت',
    detail: 'One key per letter, no double duty. h is ه and H is ح. Tanwin on Shift.',
  },
  {
    id: 'arabicpad',
    name: 'ArabicPad Legacy',
    sample: 'ابت',
    detail: 'The exact 2011 table, including its h / H split and ee / ii / uu tanwin.',
  },
] as const;

/** Asked once. Dismissing keeps the default layout instead of nagging. */
export function FirstRunDialog() {
  const chosen = useSettings((state) => state.layoutChosen);
  const set = useSettings((state) => state.set);

  if (chosen) return null;

  const pick = (id: string) => {
    set('layoutId', id);
    set('layoutChosen', true);
  };

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) set('layoutChosen', true);
      }}
      title="Choose your keyboard"
      description="Both layouts type Arabic from a Latin keyboard. You can switch any time in Settings."
      width={560}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => pick(option.id)}
            className="rounded-lg border border-line bg-canvas p-4 text-left transition-colors hover:border-lapis hover:bg-raised focus-visible:border-lapis focus-visible:outline-none"
          >
            <span className="block font-naskh text-3xl leading-tight text-ink" dir="rtl">
              {option.sample}
            </span>
            <span className="mt-2 block text-sm font-semibold text-ink">{option.name}</span>
            <span className="mt-1 block text-micro leading-relaxed text-quiet">{option.detail}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}
