"use client";

import { ADSENSE_CLIENT, ADSENSE_ENABLED, isAdSupportedPath } from "@/lib/site-config";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
  const adRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);
  const [isFilled, setIsFilled] = useState(false);

  // Check if slotId is valid (not undefined, empty, or placeholder "1234567890")
  const isRealSlot = ADSENSE_ENABLED && isAdSupportedPath(pathname) && !!slotId && /^\d+$/.test(slotId) && slotId !== "1234567890";

  useEffect(() => {
    if (typeof window === "undefined" || !isRealSlot) return;

    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    if (!pushedRef.current && !isLocal) {
      try {
        const adWindow = window as unknown as { adsbygoogle?: unknown[] };
        const adsbygoogle = adWindow.adsbygoogle = adWindow.adsbygoogle || [];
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
      setIsFilled(status === "filled");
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
