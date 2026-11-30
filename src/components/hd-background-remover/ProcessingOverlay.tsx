"use client";

import { useEffect, useState } from "react";
import { Scissors, Sparkles } from "lucide-react";
import { TOOLING_LINES } from "@/utils/hd-background-remover/constants";
import type { Status } from "@/utils/hd-background-remover/types";

interface ProcessingOverlayProps {
  status: Status;
  progress: number;
}

export default function ProcessingOverlay({
  status,
  progress,
}: ProcessingOverlayProps) {
  const [toolingIndex, setToolingIndex] = useState(0);

  useEffect(() => {
    if (status !== "loading" && status !== "processing") return;
    const id = setInterval(() => {
      setToolingIndex((i) => (i + 1) % TOOLING_LINES.length);
    }, 1600);
    return () => clearInterval(id);
  }, [status]);

  return (
    <>
      <style>{`
        .to-scan{animation:toScan 2.1s ease-in-out infinite;background:var(--accent);opacity:0.16}
        @keyframes toScan{0%{transform:translateY(-100%)}100%{transform:translateY(900%)}}
        .to-float{animation:toFloat 2.6s ease-in-out infinite}
        @keyframes toFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        .to-wiggle{animation:toWiggle 1.1s ease-in-out infinite;transform-origin:50% 55%}
        @keyframes toWiggle{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(16deg)}}
        .to-ring{animation:toRing 1.8s ease-out infinite}
        @keyframes toRing{0%{transform:scale(1);opacity:.7}70%{transform:scale(1.7);opacity:0}100%{opacity:0}}
        .to-dot{width:5px;height:5px;border-radius:9999px;background:var(--accent);display:inline-block;animation:toDot 1.2s ease-in-out infinite}
        @keyframes toDot{0%,80%,100%{transform:scale(.5);opacity:.4}40%{transform:scale(1);opacity:1}}
        .to-bar{animation:toBar 1.15s ease-in-out infinite}
        @keyframes toBar{0%{transform:translateX(-100%)}100%{transform:translateX(400%)}}
        @keyframes to-orbit{from{transform:rotate(0) translateX(30px) rotate(0)}to{transform:rotate(360deg) translateX(30px) rotate(-360deg)}}
        @media (prefers-reduced-motion: reduce){
          .to-scan,.to-float,.to-wiggle,.to-ring,.to-dot,.to-bar{animation:none}
        }
      `}</style>
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 overflow-hidden bg-[var(--surface)]/95 p-4">
        {/* Sweeping scan beam across the image */}
        <div className="to-scan pointer-events-none absolute inset-x-0 top-0 h-20" />

        {/* Animated tool badge with pulsing rings + orbiting spark */}
        <div className="to-float relative flex items-center justify-center">
          <span className="to-ring absolute h-16 w-16 rounded-2xl border border-[var(--accent)]" />
          <span
            className="to-ring absolute h-16 w-16 rounded-2xl border border-[var(--accent)]"
            style={{ animationDelay: "0.9s" }}
          />
          <div
            className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--art-marigold)] text-[var(--text)]"
            style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
          >
            <Scissors className="to-wiggle h-7 w-7" aria-hidden="true" />
          </div>
          <Sparkles
            className="absolute h-4 w-4 text-[var(--accent)]"
            style={{ animation: "to-orbit 3s linear infinite" }}
            aria-hidden="true"
          />
        </div>

        {/* Branded heading */}
        <div className="px-4 text-center">
          <div className="flex items-center justify-center">
            <span
              className="text-xl font-normal tracking-tight text-[var(--text)]"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              ToolOut is tooling
            </span>
            <span className="ml-1.5 inline-flex gap-1 pb-0.5">
              <i className="to-dot" />
              <i className="to-dot" style={{ animationDelay: "0.2s" }} />
              <i className="to-dot" style={{ animationDelay: "0.4s" }} />
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-[var(--text-2)]">
            {TOOLING_LINES[toolingIndex]}
          </p>
        </div>

        {/* Progress */}
        <div className="w-56">
          {status === "loading" ? (
            <>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)] border border-[var(--border)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all"
                  style={{ width: `${Math.max(6, progress)}%` }}
                />
              </div>
              <p className="mt-2 text-center text-xs text-[var(--text-2)] font-mono">
                {progress > 0
                  ? `Downloading AI model — ${progress}%`
                  : "Fetching AI model…"}
                {" · one-time"}
              </p>
            </>
          ) : (
            <>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)] border border-[var(--border)]">
                <div className="to-bar absolute inset-y-0 left-0 w-1/3 rounded-full bg-[var(--accent)]" />
              </div>
              <p className="mt-2 text-center text-xs text-[var(--text-2)] font-mono">
                Working on your image…
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
