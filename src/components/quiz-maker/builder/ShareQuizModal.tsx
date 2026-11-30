'use client';

import Link from 'next/link';
import { Check, Copy, ExternalLink, PartyPopper } from 'lucide-react';
import { Modal, QB_INPUT_CLASS } from './primitives';

export default function ShareQuizModal({
  open,
  shareUrl,
  copied,
  onCopy,
  onClose,
}: {
  open: boolean;
  shareUrl: string;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quiz published"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="editorial-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
          <Link
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold no-underline"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>Open quiz</span>
          </Link>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--art-marigold)] text-[var(--text)]"
          style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
        >
          <PartyPopper className="w-5 h-5" aria-hidden="true" />
        </span>
        <p className="text-sm leading-relaxed text-[var(--text-2)]">
          Your quiz is live. Share this link — anyone signed in can attempt it once.
        </p>
      </div>

      <div className="mt-4">
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]">
          Shareable link
        </span>
        <div className="flex items-center gap-2">
          <input
            readOnly
            aria-label="Shareable quiz URL"
            value={shareUrl}
            onFocus={(e) => e.target.select()}
            className={`${QB_INPUT_CLASS} font-mono text-xs`}
          />
          <button
            type="button"
            onClick={onCopy}
            className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[var(--success)]" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy link'}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
