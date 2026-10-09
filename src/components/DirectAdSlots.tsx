"use client";

import { isAdSupportedPath } from "@/lib/site-config";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const AD_HOST = "https://bicea.org";

interface DirectAdSlotsProps {
  placement: "rail" | "horizontal";
}

function appendExternalScript(container: HTMLElement, src: string, attributes: Record<string, string> = {}) {
  return new Promise<void>((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    Object.entries(attributes).forEach(([name, value]) => script.setAttribute(name, value));
    script.onload = () => resolve();
    script.onerror = () => resolve();
    container.appendChild(script);
  });
}

function appendConfiguredAd(container: HTMLElement, key: string, width: number, height: number) {
  const config = document.createElement("script");
  config.text = `window.atOptions = ${JSON.stringify({ key, format: "iframe", height, width, params: {} })};`;
  container.appendChild(config);
  return appendExternalScript(container, `${AD_HOST}/22/${key}`);
}

export default function DirectAdSlots({ placement }: DirectAdSlotsProps) {
  const pathname = usePathname();
  const railRef = useRef<HTMLDivElement>(null);
  const horizontalRef = useRef<HTMLDivElement>(null);
  const auxiliaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAdSupportedPath(pathname)) return;

    const rail = railRef.current;
    const horizontal = horizontalRef.current;
    const auxiliary = auxiliaryRef.current;
    const target = placement === "rail" ? rail : horizontal;
    if (!target || target.dataset.loaded === "true") return;

    target.dataset.loaded = "true";

    // These providers read the global atOptions value when their script loads,
    // so the configured units must be loaded one after another.
    const adLoad = placement === "rail"
      ? appendConfiguredAd(target, "9b2cbd3b1e08c9fb5139472c7719eae4", 160, 300)
      : appendConfiguredAd(target, "8895a81e621b3e51cc4b249f136f8d22", 728, 90);

    if (placement === "horizontal" && auxiliary) {
      adLoad
        .then(() => appendExternalScript(auxiliary, "https://bicea.org/21/83fd545f209d555e5f5372f12f50d010", {
          async: "async",
          "data-cfasync": "false",
        }))
        .then(() => appendExternalScript(auxiliary, "https://afders.org/1/3a3ee67f8a038ce241484db970b04cc6", {
          "data-cfasync": "false",
        }))
        .then(() => appendExternalScript(auxiliary, "https://bicea.org/14/1be55f0f30f9671de8ccc543dccdb0fe", {
          "data-cfasync": "false",
        }));
    }
  }, [pathname, placement]);

  if (!isAdSupportedPath(pathname)) return null;

  return (
    <aside aria-label="Advertisement" className="mt-8 space-y-5">
      {placement === "rail" && <div ref={railRef} className="mx-auto flex min-h-[300px] w-full max-w-[160px] justify-center overflow-hidden" />}
      {placement === "horizontal" && <div ref={horizontalRef} className="flex min-h-[90px] w-full justify-center overflow-hidden" />}
      <div ref={auxiliaryRef} className="hidden" />
      {placement === "horizontal" && <a
        href="https://arwf.org/4/61aa297edb866835f8f1dc6d042f573e"
        target="_blank"
        rel="nofollow sponsored noopener"
        className="block text-center text-[10px] text-slate-400 underline-offset-2 hover:underline dark:text-slate-500"
      >
        Sponsored
      </a>}
    </aside>
  );
}
