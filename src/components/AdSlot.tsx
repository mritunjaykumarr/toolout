"use client";

import { ADSENSE_CLIENT } from "@/lib/site-config";
import { useEffect, useRef, useState } from "react";

interface AdSlotProps {
  id?: string;
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

export default function AdSlot({
  id,
  slotId,
  format = "auto",
  className = "",
}: AdSlotProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);
  const [isFilled, setIsFilled] = useState(false);

  // Check if slotId is valid (not undefined, empty, or placeholder "1234567890")
  const isRealSlot = !!slotId && slotId !== "1234567890" && slotId.trim().length > 0;

  useEffect(() => {
    if (typeof window === "undefined" || !isRealSlot) return;

    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    if (!pushedRef.current && !isLocal) {
      try {
        const adsbygoogle = (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle || [];
        adsbygoogle.push({});
        pushedRef.current = true;
      } catch {
        // Suppress expected adsbygoogle warnings
      }
    }

    const el = adRef.current;
    if (!el) return;

    const checkStatus = () => {
      const status = el.getAttribute("data-ad-status");
      const hasIframe = !!el.querySelector("iframe");
      const hasContent = el.clientHeight > 20 && el.children.length > 0;
      if (status === "filled" || hasIframe || hasContent) {
        setIsFilled(true);
      }
    };

    checkStatus();

    const observer = new MutationObserver(() => {
      checkStatus();
    });

    observer.observe(el, {
      attributes: true,
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [slotId, isRealSlot]);

  // If no real slotId is provided, don't render invalid adsbygoogle element to prevent 400 errors
  if (!isRealSlot) {
    return null;
  }

  return (
    <aside
      id={id}
      aria-label="Advertisement"
      className={`w-full max-w-full overflow-hidden transition-all ${
        isFilled ? "my-6" : "my-1"
      } ${className}`}
    >
      <ins
        ref={adRef}
        className="adsbygoogle block w-full text-center"
        style={{ display: "block", minHeight: isFilled ? "90px" : "1px" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
