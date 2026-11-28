'use client';

import React, { ReactNode } from 'react';
import { Loader2, Image as ImageIcon, AlertCircle } from 'lucide-react';

export type PreviewStatus = 'empty' | 'loading' | 'success' | 'error';

export interface PreviewPaneProps {
  status: PreviewStatus;
  emptyTitle?: string;
  emptySubtitle?: string;
  emptyIcon?: ReactNode;
  loadingText?: string;
  errorTitle?: string;
  errorMessage?: string;
  onRetry?: () => void;
  children?: ReactNode;
  footer?: ReactNode;
}

export function PreviewPane({
  status,
  emptyTitle = 'No preview available yet',
  emptySubtitle = 'Upload an image or file on the left to see the instant live preview.',
  emptyIcon,
  loadingText = 'Processing your file...',
  errorTitle = 'Processing Failed',
  errorMessage = 'An error occurred while generating preview. Please try again.',
  onRetry,
  children,
  footer,
}: PreviewPaneProps) {
  return (
    <div className="w-full flex flex-col rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] overflow-hidden"
         style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}>
      {/* Viewport Area */}
      <div className="relative min-h-[360px] sm:min-h-[420px] flex items-center justify-center p-6 bg-[var(--surface-2)]">
        {status === 'empty' && (
          <div className="flex flex-col items-center justify-center text-center p-6 max-w-sm">
            <div className="w-16 h-16 rounded-2xl bg-[var(--surface)] border border-[var(--border-soft)] flex items-center justify-center mb-4 shadow-xs">
              {emptyIcon || <ImageIcon className="w-8 h-8 text-[var(--text-3)]" />}
            </div>
            <h4 className="text-base font-semibold text-[var(--text)] mb-1">
              {emptyTitle}
            </h4>
            <p className="text-xs sm:text-sm text-[var(--text-2)] leading-relaxed">
              {emptySubtitle}
            </p>
          </div>
        )}

        {status === 'loading' && (
          <div className="flex flex-col items-center justify-center text-center p-6">
            <div className="w-16 h-16 rounded-2xl bg-[var(--surface)] border border-[var(--border-soft)] flex items-center justify-center mb-4 shadow-xs">
              <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" />
            </div>
            <h4 className="text-base font-semibold text-[var(--text)] mb-1">
              {loadingText}
            </h4>
            <p className="text-xs text-[var(--text-3)]">
              This runs 100% locally in your browser
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center justify-center text-center p-6 max-w-sm">
            <div className="w-16 h-16 rounded-2xl bg-[var(--danger-soft)] border border-[var(--border-soft)] flex items-center justify-center mb-4 shadow-xs">
              <AlertCircle className="w-8 h-8 text-[var(--danger)]" />
            </div>
            <h4 className="text-base font-semibold text-[var(--danger)] mb-1">
              {errorTitle}
            </h4>
            <p className="text-xs sm:text-sm text-[var(--text-2)] mb-4 leading-relaxed">
              {errorMessage}
            </p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--surface-2)] transition-colors shadow-xs"
              >
                Try Again
              </button>
            )}
          </div>
        )}

        {status === 'success' && children}
      </div>

      {/* Footer / Specs bar */}
      {footer && (
        <div className="border-t border-[var(--border-soft)] bg-[var(--surface)] p-4 sm:p-5">
          {footer}
        </div>
      )}
    </div>
  );
}
