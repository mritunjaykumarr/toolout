'use client';

import React from 'react';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import Badge from './Badge';

export interface ValidationItem {
  label: string;
  passed: boolean;
  actual?: string;
  expected?: string;
}

export interface ResultCardProps {
  originalSize?: number;
  processedSize?: number;
  dimensions?: { width: number; height: number; unit?: string };
  format?: string;
  dpi?: number;
  validations?: ValidationItem[];
  portalStatus?: 'valid' | 'warning' | 'invalid';
  portalName?: string;
}

export function ResultCard({
  originalSize,
  processedSize,
  dimensions,
  format,
  dpi,
  validations = [],
  portalStatus = 'valid',
  portalName = 'Portal Standards',
}: ResultCardProps) {
  const formatBytes = (bytes?: number) => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const reduction =
    originalSize && processedSize && originalSize > processedSize
      ? Math.round(((originalSize - processedSize) / originalSize) * 100)
      : null;

  return (
    <div className="w-full flex flex-col gap-3">
      {/* File Specs comparison */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)]">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-3)] block mb-0.5">
            Original Size
          </span>
          <span className="font-mono text-xs font-semibold text-[var(--text-2)]">
            {formatBytes(originalSize)}
          </span>
        </div>

        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-3)] block mb-0.5">
            Output Size
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-sm font-bold text-[var(--text)]">
              {formatBytes(processedSize)}
            </span>
            {reduction && (
              <Badge variant="success" size="sm">
                -{reduction}%
              </Badge>
            )}
          </div>
        </div>

        {dimensions && (
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-3)] block mb-0.5">
              Dimensions
            </span>
            <span className="font-mono text-xs font-semibold text-[var(--text)]">
              {dimensions.width} × {dimensions.height} {dimensions.unit || 'px'}
            </span>
          </div>
        )}

        {(format || dpi) && (
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-3)] block mb-0.5">
              Format / DPI
            </span>
            <span className="font-mono text-xs font-semibold text-[var(--text)] uppercase">
              {format || 'JPG'} {dpi ? `• ${dpi} DPI` : ''}
            </span>
          </div>
        )}
      </div>

      {/* Validation Checklist if provided */}
      {validations.length > 0 && (
        <div className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border-soft)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[var(--text)] uppercase tracking-wider">
              {portalName} Validation
            </span>
            <Badge
              variant={
                portalStatus === 'valid'
                  ? 'success'
                  : portalStatus === 'warning'
                  ? 'warning'
                  : 'danger'
              }
              size="sm"
            >
              {portalStatus === 'valid'
                ? 'Ready for Upload'
                : portalStatus === 'warning'
                ? 'Check Requirements'
                : 'Invalid'}
            </Badge>
          </div>

          <div className="space-y-1.5">
            {validations.map((v, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-xs py-1 border-b border-[var(--border-soft)] last:border-b-0"
              >
                <div className="flex items-center gap-2">
                  {v.passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-[var(--danger)] shrink-0" />
                  )}
                  <span
                    className={
                      v.passed
                        ? 'text-[var(--text)] font-medium'
                        : 'text-[var(--danger)] font-medium'
                    }
                  >
                    {v.label}
                  </span>
                </div>
                {v.actual && (
                  <span className="font-mono text-[11px] text-[var(--text-3)]">
                    {v.actual} {v.expected ? `(req: ${v.expected})` : ''}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
