"use client";

import { useEffect, useRef, useState } from "react";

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
  className = "",
}: AdSlotProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);
  const [isFilled, setIsFilled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    // In local dev with placeholder slot, skip push to avoid 400 network errors
    if (!pushedRef.current && !(isLocal && slotId === "1234567890")) {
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
  }, [slotId]);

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
        data-ad-client="ca-pub-7211021479773356"
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
