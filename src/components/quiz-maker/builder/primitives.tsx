'use client';

// Small presentational primitives shared across the Warm Editorial Quiz builder.

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export const QB_INPUT_CLASS =
  'w-full rounded-xl border-[1.5px] border-[var(--border-soft)] bg-[var(--input)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--border)] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed transition-colors';

export const QB_INPUT_INVALID_CLASS =
  'border-[var(--danger)] focus:border-[var(--danger)]';

export const QB_ICON_BTN_CLASS =
  'inline-grid place-items-center w-8 h-8 rounded-lg border border-transparent text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer';

export const QB_ICON_BTN_DANGER_CLASS =
  'inline-grid place-items-center w-8 h-8 rounded-lg border border-transparent text-[var(--text-2)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer';

/* ---- Card ---------------------------------------------------------------- */
export function Card({
  title,
  subtitle,
  right,
  className = '',
  children,
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  hover?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] transition-colors ${className}`}
      style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
    >
      {(title || right) && (
        <header className="flex items-start justify-between gap-3 border-b border-[var(--border-soft)] px-5 py-4">
          <div className="min-w-0">
            {title && (
              <h2 className="text-base font-semibold text-[var(--text)]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--text-2)]">{subtitle}</p>
            )}
          </div>
          {right}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

/* ---- Field label + char counter ----------------------------------------- */
export function FieldLabel({
  children,
  htmlFor,
  required,
  hint,
}: {
  children: ReactNode;
  htmlFor?: string;
  required?: boolean;
  hint?: ReactNode;
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]"
      >
        {children}
        {required && <span className="ml-0.5 text-[var(--danger)]">*</span>}
      </label>
      {hint}
    </div>
  );
}

export function CharCounter({ value, max }: { value: number; max: number }) {
  const over = value > max;
  return (
    <span
      className={`text-xs font-mono tabular-nums ${
        over ? 'text-[var(--danger)] font-semibold' : 'text-[var(--text-3)]'
      }`}
    >
      {value} / {max}
    </span>
  );
}

export function Helper({ children }: { children: ReactNode }) {
  return (
    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-3)]">
      {children}
    </p>
  );
}

/* ---- Toggle -------------------------------------------------------------- */
export function Toggle({
  on,
  onChange,
  disabled,
  label,
}: {
  on: boolean;
  onChange?: (next: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!on)}
      className={`relative w-11 h-6 rounded-full border-[1.5px] border-[var(--border)] transition-colors shrink-0 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer ${
        on ? 'bg-[var(--accent)]' : 'bg-[var(--surface-2)]'
      }`}
    >
      <span
        className={`block w-4 h-4 rounded-full transition-transform ${
          on
            ? 'translate-x-5 bg-[var(--accent-text-on)]'
            : 'translate-x-0.5 bg-[var(--text)]'
        }`}
      />
    </button>
  );
}

/* ---- Modal (accessible: overlay click, Escape, initial focus) ------------ */
export function Modal({
  open,
  onClose,
  title,
  wide,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  wide?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => ref.current?.focus(), 0);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4 sm:p-5 bg-[var(--text)]/55"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`w-full ${
          wide ? 'max-w-[620px]' : 'max-w-[480px]'
        } max-h-[calc(100vh-40px)] overflow-y-auto rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] outline-none`}
        style={{ boxShadow: '8px 8px 0 var(--shadow-hard)' }}
      >
        <header className="flex items-center justify-between gap-3 border-b-[1.5px] border-[var(--border)] px-5 py-4 bg-[var(--surface)]">
          <h2 id={titleId} className="text-base font-semibold text-[var(--text)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className={QB_ICON_BTN_CLASS}
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border-soft)] bg-[var(--surface-2)] px-5 py-4">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
