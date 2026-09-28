"use client";

// The "ToolOut is tooling" loader shown over the source image while the model
// downloads/runs. Ported verbatim from the original inline overlay: same scan
// beam, floating badge, shimmer heading, dot cluster, and progress bar. The
// keyframe <style> block (with its reduced-motion guard) moves here so it only
// mounts while work is happening.

import { useEffect, useState } from "react";
import { Scissors, Sparkles } from "lucide-react";
import { TOOLING_LINES } from "@/utils/hd-background-remover/constants";
import type { Status } from "@/utils/hd-background-remover/types";

interface ProcessingOverlayProps {
  status: Status;
  progress: number;
}

export default function ProcessingOverlay({ status, progress }: ProcessingOverlayProps) {
  const [toolingIndex, setToolingIndex] = useState(0);

  // Cycle the playful "tooling" status lines while the model works.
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
        .to-scan{animation:toScan 2.1s ease-in-out infinite}
        @keyframes toScan{0%{transform:translateY(-100%)}100%{transform:translateY(900%)}}
        .to-float{animation:toFloat 2.6s ease-in-out infinite}
        @keyframes toFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        .to-wiggle{animation:toWiggle 1.1s ease-in-out infinite;transform-origin:50% 55%}
        @keyframes toWiggle{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(16deg)}}
        .to-ring{animation:toRing 1.8s ease-out infinite}
        @keyframes toRing{0%{transform:scale(1);opacity:.7}70%{transform:scale(1.7);opacity:0}100%{opacity:0}}
        .to-dot{width:5px;height:5px;border-radius:9999px;background:#38bdf8;display:inline-block;animation:toDot 1.2s ease-in-out infinite}
        @keyframes toDot{0%,80%,100%{transform:scale(.5);opacity:.4}40%{transform:scale(1);opacity:1}}
        .to-bar{animation:toBar 1.15s ease-in-out infinite}
        @keyframes toBar{0%{transform:translateX(-100%)}100%{transform:translateX(400%)}}
        .to-shimmer-text{background:linear-gradient(90deg,#e5e7eb,#38bdf8,#e5e7eb,#38bdf8,#e5e7eb);background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:toShimmer 3s linear infinite}
        @keyframes toShimmer{0%{background-position:200% center}100%{background-position:-200% center}}
        @keyframes to-orbit{from{transform:rotate(0) translateX(30px) rotate(0)}to{transform:rotate(360deg) translateX(30px) rotate(-360deg)}}
        @media (prefers-reduced-motion: reduce){
          .to-scan,.to-float,.to-wiggle,.to-ring,.to-dot,.to-bar,.to-shimmer-text{animation:none}
        }
      `}</style>
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 overflow-hidden bg-[#07101c]/85 backdrop-blur-md">
        {/* Sweeping scan beam across the image */}
        <div
          className="to-scan pointer-events-none absolute inset-x-0 top-0 h-24"
          style={{
            background:
              "linear-gradient(to bottom, transparent, rgba(56,189,248,0.35), transparent)",
          }}
        />
        {/* Animated tool badge with pulsing rings + orbiting spark */}
        <div className="to-float relative flex items-center justify-center">
          <span className="to-ring absolute h-16 w-16 rounded-2xl border border-sky-400/50" />
          <span
            className="to-ring absolute h-16 w-16 rounded-2xl border border-sky-400/50"
            style={{ animationDelay: "0.9s" }}
          />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg">
            <Scissors className="to-wiggle h-7 w-7 text-white" />
          </div>
          <Sparkles
            className="absolute h-4 w-4 text-sky-300"
            style={{ animation: "to-orbit 3s linear infinite" }}
          />
        </div>
        {/* Branded heading */}
        <div className="px-4 text-center">
          <div className="flex items-center justify-center">
            <span className="to-shimmer-text text-lg font-bold tracking-tight">
              ToolOut is tooling
            </span>
            <span className="ml-1 inline-flex gap-1 pb-1">
              <i className="to-dot" />
              <i className="to-dot" style={{ animationDelay: "0.2s" }} />
              <i className="to-dot" style={{ animationDelay: "0.4s" }} />
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-300">{TOOLING_LINES[toolingIndex]}</p>
        </div>
        {/* Progress: real % while downloading, indeterminate while processing */}
        <div className="w-52">
          {status === "loading" ? (
            <>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all"
                  style={{ width: `${Math.max(6, progress)}%` }}
                />
              </div>
              <p className="mt-1.5 text-center text-[11px] text-zinc-400">
                {progress > 0
                  ? `Downloading AI model — ${progress}%`
                  : "Fetching AI model…"}{" "}
                · one-time
              </p>
            </>
          ) : (
            <>
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="to-bar absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-sky-400 to-blue-500" />
              </div>
              <p className="mt-1.5 text-center text-[11px] text-zinc-400">
                Working on your image…
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
