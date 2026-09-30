"use client";

// Small presentational primitives shared across the redesigned Quiz builder. These are the closest
// thing the project has to a form-control design system; kept local to the builder so no other tool
// is affected. Styling lives in redesign.css (.qb-* classes / --qb-* tokens). Azure --brand is the
// only accent per the de-AI brand direction — no violet.

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/* ---- Card ---------------------------------------------------------------- */
export function Card({
  title,
  subtitle,
  right,
  hover,
  className = "",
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
    <section className={`qb-card ${hover ? "qb-card--hover" : ""} ${className}`}>
      {(title || right) && (
        <header className="flex items-start justify-between gap-3 border-b border-[var(--qb-line)] px-5 py-4">
          <div>
            {title && <h2 className="text-[16px] font-semibold text-[var(--page-ink)]">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[13px] text-[var(--page-muted)]">{subtitle}</p>}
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
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-[var(--page-ink)]">
        {children}
        {required && <span className="ml-0.5 text-[var(--brand)]">*</span>}
      </label>
      {hint}
    </div>
  );
}

export function CharCounter({ value, max }: { value: number; max: number }) {
  const over = value > max;
  return (
    <span className={`text-[12px] tabular-nums ${over ? "text-[var(--qb-danger)]" : "text-[var(--page-muted)]"}`}>
      {value} / {max}
    </span>
  );
}

export function Helper({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--page-muted)]">{children}</p>;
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
      data-on={on}
      disabled={disabled}
      onClick={() => onChange?.(!on)}
      className="qb-toggle"
    />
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
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Focus the dialog for screen readers / keyboard users.
    const t = window.setTimeout(() => ref.current?.focus(), 0);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="qb-modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`qb-modal outline-none ${wide ? "qb-modal--wide" : ""}`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-[var(--qb-line)] px-5 py-4">
          <h2 id={titleId} className="text-[16px] font-semibold text-[var(--page-ink)]">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="qb-icon-btn" aria-label="Close dialog">
            <X size={17} />
          </button>
        </header>
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--qb-line)] px-5 py-4">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
