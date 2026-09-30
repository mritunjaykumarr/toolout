"use client";

// Post-publish success + share. Shown after publishQuiz returns a slug. The link and copy behavior
// use the same shareUrl/handleCopy already in QuizBuilder — no new publishing logic here.

import Link from "next/link";
import { Check, Copy, ExternalLink, PartyPopper } from "lucide-react";
import { Modal } from "./primitives";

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
          <button type="button" onClick={onClose} className="qb-btn qb-btn--ghost">
            Done
          </button>
          <Link href={shareUrl} target="_blank" rel="noopener noreferrer" className="qb-btn qb-btn--secondary">
            <ExternalLink size={15} /> Open quiz
          </Link>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--brand)_14%,transparent)] text-[var(--brand)]">
          <PartyPopper size={18} />
        </span>
        <p className="text-[14px] leading-relaxed text-[var(--page-muted)]">
          Your quiz is live. Share this link — anyone signed in can attempt it once.
        </p>
      </div>

      <div className="mt-4">
        <span className="mb-1.5 block text-[12px] font-medium text-[var(--page-muted)]">Shareable link</span>
        <div className="flex items-center gap-2">
          <input
            readOnly
            value={shareUrl}
            onFocus={(e) => e.target.select()}
            className="qb-input font-mono text-[13px]"
          />
          <button type="button" onClick={onCopy} className="qb-btn qb-btn--secondary shrink-0">
            {copied ? <Check size={15} className="text-[var(--brand)]" /> : <Copy size={15} />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
