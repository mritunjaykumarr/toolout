"use client";

// Background chooser. In V2 a background change is an instant recomposite (two
// canvas draws, no model re-run), so these swatches drive the live preview
// immediately. Phase 1 handles transparent + solid colours; gradient/image tabs
// arrive in Phase 3.

import { Palette } from "lucide-react";
import {
  CHECKER_STYLE,
  COLOR_PRESETS,
} from "@/utils/hd-background-remover/constants";
import type { BgSpec } from "@/utils/hd-background-remover/types";

interface BackgroundPanelProps {
  bgSpec: BgSpec;
  customColor: string;
  setTransparent: () => void;
  setColor: (color: string) => void;
  setCustom: (color: string) => void;
}

export default function BackgroundPanel({
  bgSpec,
  customColor,
  setTransparent,
  setColor,
  setCustom,
}: BackgroundPanelProps) {
  const activeColor = bgSpec.type === "color" ? bgSpec.color.toLowerCase() : null;
  const isPresetColor =
    activeColor != null &&
    COLOR_PRESETS.some((p) => p.color.toLowerCase() === activeColor);
  const isCustomActive = activeColor != null && !isPresetColor;

  const swatchClass = (active: boolean) =>
    `flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2 transition-colors ${
      active
        ? "border-white/40 bg-white/[0.06]"
        : "border-white/10 hover:border-white/25"
    }`;

  return (
    <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-3">
      <h2 className="text-sm font-semibold text-white flex items-center gap-2">
        <Palette className="w-4 h-4 text-zinc-400" /> Background
      </h2>
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={setTransparent}
          aria-pressed={bgSpec.type === "transparent"}
          className={swatchClass(bgSpec.type === "transparent")}
        >
          <span
            className="w-6 h-6 rounded-md border border-white/15"
            style={CHECKER_STYLE}
          />
          <span className="text-[10px] text-zinc-300">Transparent</span>
        </button>

        {COLOR_PRESETS.map((p) => {
          const active = activeColor === p.color.toLowerCase();
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setColor(p.color)}
              aria-pressed={active}
              className={swatchClass(active)}
            >
              <span
                className="w-6 h-6 rounded-md border border-white/15"
                style={{ background: p.color }}
              />
              <span className="text-[10px] text-zinc-300">{p.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setCustom(customColor)}
          aria-pressed={isCustomActive}
          className={swatchClass(isCustomActive)}
        >
          <span
            className="w-6 h-6 rounded-md border border-white/15"
            style={{ background: customColor }}
          />
          <span className="text-[10px] text-zinc-300">Custom</span>
        </button>
      </div>

      {isCustomActive && (
        <input
          type="color"
          value={customColor}
          onChange={(e) => setCustom(e.target.value)}
          aria-label="Custom background colour"
          className="mt-1 h-9 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
        />
      )}
    </div>
  );
}
