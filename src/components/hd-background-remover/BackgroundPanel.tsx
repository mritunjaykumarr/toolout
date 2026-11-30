"use client";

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
  const activeColor =
    bgSpec.type === "color" ? bgSpec.color.toLowerCase() : null;
  const isPresetColor =
    activeColor != null &&
    COLOR_PRESETS.some((p) => p.color.toLowerCase() === activeColor);
  const isCustomActive = activeColor != null && !isPresetColor;

  const swatchClass = (active: boolean) =>
    `flex flex-col items-center gap-1.5 rounded-xl border-[1.5px] px-2 py-2.5 transition-all cursor-pointer ${
      active
        ? "border-[var(--border)] bg-[var(--accent-soft)] text-[var(--text)] font-bold shadow-[2px_2px_0_var(--shadow-hard)]"
        : "border-[var(--border-soft)] bg-[var(--surface-2)] text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)]"
    }`;

  return (
    <div
      className="p-5 sm:p-6 rounded-[18px] bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-3.5"
      style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
    >
      <h2 className="text-sm font-bold text-[var(--text)] flex items-center gap-2 m-0">
        <Palette className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
        <span>Background</span>
      </h2>
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={setTransparent}
          aria-pressed={bgSpec.type === "transparent"}
          className={swatchClass(bgSpec.type === "transparent")}
        >
          <span
            className="w-6 h-6 rounded-md border border-[var(--border)]"
            style={CHECKER_STYLE}
            aria-hidden="true"
          />
          <span className="text-xs">Transparent</span>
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
                className="w-6 h-6 rounded-md border border-[var(--border)]"
                style={{ background: p.color }}
                aria-hidden="true"
              />
              <span className="text-xs">{p.label}</span>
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
            className="w-6 h-6 rounded-md border border-[var(--border)]"
            style={{ background: customColor }}
            aria-hidden="true"
          />
          <span className="text-xs">Custom</span>
        </button>
      </div>

      {isCustomActive && (
        <input
          type="color"
          value={customColor}
          onChange={(e) => setCustom(e.target.value)}
          aria-label="Custom background colour"
          className="mt-1 h-10 w-full cursor-pointer rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--input)] p-1"
        />
      )}
    </div>
  );
}
