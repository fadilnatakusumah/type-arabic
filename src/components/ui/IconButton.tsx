import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  children: ReactNode;
}

/**
 * Icon-only control. Keeps a 32 px hit target, always has an accessible name,
 * and uses the native tooltip so it matches platform chrome.
 */
export function IconButton({ label, active = false, children, className = '', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active || undefined}
      title={label}
      className={[
        'inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors',
        'text-quiet hover:bg-raised hover:text-ink',
        active ? 'bg-lapis-soft text-lapis' : '',
        'disabled:pointer-events-none disabled:opacity-40',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}