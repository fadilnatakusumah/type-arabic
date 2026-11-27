import * as Dialog from '@radix-ui/react-dialog';
import type { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  width?: number;
}

/** One modal shell so every dialog traps focus, closes on Escape, and is labelled. */
export function Modal({ open, onOpenChange, title, description, children, width = 520 }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/35" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 max-h-[85vh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-panel border border-line bg-surface p-5 shadow-[var(--shadow-panel)]"
          style={{ width, maxWidth: '92vw' }}
        >
          <Dialog.Title className="mb-1 text-base font-semibold text-ink">{title}</Dialog.Title>
          {description ? (
            <Dialog.Description className="mb-4 text-xs leading-relaxed text-quiet">
              {description}
            </Dialog.Description>
          ) : (
            <Dialog.Description className="sr-only">{title}</Dialog.Description>
          )}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}