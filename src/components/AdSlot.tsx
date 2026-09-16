"use client";

import { useEffect, useRef } from "react";

interface AdSlotProps {
  id?: string;
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

export default function AdSlot({
  id,
  slotId = "1234567890",
  format = "auto",
  className = ""
}: AdSlotProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || pushedRef.current) return;

    const isLocal =
      window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";

    // In local development with a dummy placeholder slot, skip push to avoid 400 network errors
    if (isLocal && slotId === "1234567890") {
      return;
    }

    try {
      const adsbygoogle = (window as any).adsbygoogle || [];
      adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Suppress expected adsbygoogle push warnings in development or adblockers
    }
  }, [slotId]);

  return (
    <aside
      aria-label="Advertisement"
      className={`w-full max-w-full overflow-hidden box-border my-6 p-3 rounded-2xl bg-white/[0.015] border border-white/[0.07] flex flex-col items-center justify-center text-center ${className}`}
    >
      <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-2 select-none">
        Advertisement
      </div>

      <div className="w-full max-w-full overflow-hidden flex items-center justify-center min-h-[90px]">
        <ins
          ref={adRef}
          className="adsbygoogle block w-full max-w-full"
          style={{ display: "block", minHeight: "90px" }}
          data-ad-client="ca-pub-7211021479773356"
          data-ad-slot={slotId}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
