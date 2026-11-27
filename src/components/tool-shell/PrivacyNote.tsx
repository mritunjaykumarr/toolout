'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';

export interface PrivacyNoteProps {
  runsInBrowser?: boolean;
  customText?: string;
}

export function PrivacyNote({
  runsInBrowser = true,
  customText,
}: PrivacyNoteProps) {
  return (
    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--success-soft)] border border-[var(--border-soft)]">
      <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
      <div className="text-xs text-[var(--text-2)] leading-relaxed">
        {customText ? (
          <span>{customText}</span>
        ) : runsInBrowser ? (
          <span>
            <strong className="text-[var(--text)] font-semibold">100% Private & Client-side:</strong> Your files never leave your browser or get uploaded to any external server. All processing runs entirely on your device.
          </span>
        ) : (
          <span>
            <strong className="text-[var(--text)] font-semibold">Secure Processing:</strong> Your files are processed securely in memory and deleted immediately after generation. No data is stored.
          </span>
        )}
      </div>
    </div>
  );
}
