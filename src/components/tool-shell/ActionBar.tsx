'use client';

import React, { ReactNode } from 'react';
import { Download, RotateCcw, Copy, Check } from 'lucide-react';

export interface ActionBarProps {
  primaryLabel?: string;
  onPrimaryAction?: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  primaryIcon?: ReactNode;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
  secondaryDisabled?: boolean;
  onReset?: () => void;
  resetDisabled?: boolean;
  onCopy?: () => void;
  copySuccess?: boolean;
  extraActions?: ReactNode;
  stickyMobile?: boolean;
}

export function ActionBar({
  primaryLabel = 'Download Output',
  onPrimaryAction,
  primaryDisabled = false,
  primaryLoading = false,
  primaryIcon,
  secondaryLabel,
  onSecondaryAction,
  secondaryDisabled = false,
  onReset,
  resetDisabled = false,
  onCopy,
  copySuccess = false,
  extraActions,
  stickyMobile = true,
}: ActionBarProps) {
  return (
    <div
      className={`w-full flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] ${
        stickyMobile
          ? 'sticky bottom-4 z-20 shadow-lg sm:static sm:shadow-none'
          : ''
      }`}
      style={{
        boxShadow: '4px 4px 0 var(--border)',
      }}
    >
      <div className="flex items-center gap-2">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            disabled={resetDisabled}
            className="inline-flex items-center gap-1.5 h-11 px-3.5 rounded-xl text-xs font-semibold bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] border border-[var(--border-soft)] hover:border-[var(--border)] transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}

        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 h-11 px-3.5 rounded-xl text-xs font-semibold bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] border border-[var(--border-soft)] hover:border-[var(--border)] transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
          >
            {copySuccess ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}

        {extraActions}
      </div>

      <div className="flex items-center gap-2.5 ml-auto">
        {secondaryLabel && onSecondaryAction && (
          <button
            type="button"
            onClick={onSecondaryAction}
            disabled={secondaryDisabled}
            className="inline-flex items-center justify-center h-11 px-5 rounded-xl text-sm font-semibold bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--surface)] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
            style={{
              boxShadow: '2px 2px 0 var(--border)',
            }}
          >
            {secondaryLabel}
          </button>
        )}

        {onPrimaryAction && (
          <button
            type="button"
            onClick={onPrimaryAction}
            disabled={primaryDisabled || primaryLoading}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl text-sm font-bold bg-[var(--accent)] text-[var(--accent-text-on)] border border-[var(--border)] hover:opacity-95 active:translate-y-0.5 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2"
            style={{
              boxShadow: '3px 3px 0 var(--border)',
            }}
          >
            {primaryIcon || <Download className="w-4 h-4" />}
            <span>{primaryLoading ? 'Processing...' : primaryLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
