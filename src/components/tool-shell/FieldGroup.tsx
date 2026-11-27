'use client';

import React, { ReactNode } from 'react';

export interface FieldGroupProps {
  label: string;
  htmlFor?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  action?: ReactNode;
}

export function FieldGroup({
  label,
  htmlFor,
  helperText,
  error,
  required = false,
  children,
  action,
}: FieldGroupProps) {
  return (
    <div className="w-full flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={htmlFor}
          className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]"
        >
          {label}
          {required && <span className="text-[var(--danger)] ml-0.5">*</span>}
        </label>
        {action && <div>{action}</div>}
      </div>

      {children}

      {helperText && !error && (
        <p className="text-xs text-[var(--text-3)] mt-0.5 leading-relaxed">
          {helperText}
        </p>
      )}

      {error && (
        <p className="text-xs text-[var(--danger)] mt-0.5 font-medium leading-relaxed">
          {error}
        </p>
      )}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={`w-full h-11 px-3.5 rounded-xl text-sm font-medium bg-[var(--input)] text-[var(--text)] border ${
          error
            ? 'border-[var(--danger)] focus:ring-[var(--danger)]'
            : 'border-[var(--border-soft)] focus:border-[var(--border)]'
        } placeholder:text-[var(--text-3)] outline-none focus:ring-2 focus:ring-[var(--focus)] focus:ring-offset-1 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        style={{
          boxShadow: '2px 2px 0 var(--border-soft)',
        }}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', error, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={`w-full h-11 px-3.5 rounded-xl text-sm font-medium bg-[var(--input)] text-[var(--text)] border ${
          error
            ? 'border-[var(--danger)] focus:ring-[var(--danger)]'
            : 'border-[var(--border-soft)] focus:border-[var(--border)]'
        } outline-none focus:ring-2 focus:ring-[var(--focus)] focus:ring-offset-1 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        style={{
          boxShadow: '2px 2px 0 var(--border-soft)',
        }}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = 'Select';
