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
      className={`w-full flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] ${
        stickyMobile
          ? 'sticky bottom-4 z-20 sm:static'
          : ''
      }`}
      style={{
        boxShadow: '4px 4px 0 var(--shadow-hard)',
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
            className="editorial-btn-secondary inline-flex items-center justify-center h-11 px-5 rounded-xl text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] cursor-pointer"
          >
            {secondaryLabel}
          </button>
        )}

        {onPrimaryAction && (
          <button
            type="button"
            onClick={onPrimaryAction}
            disabled={primaryDisabled || primaryLoading}
            className="editorial-btn-primary inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 cursor-pointer"
          >
            {primaryIcon || <Download className="w-4 h-4" />}
            <span>{primaryLoading ? 'Processing...' : primaryLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
