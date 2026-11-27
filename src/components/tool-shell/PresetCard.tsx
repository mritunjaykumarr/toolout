import React from "react";
import { Check } from "lucide-react";
import Badge from "./Badge";

export interface PresetItem {
  id: string;
  name: string;
  category?: string;
  sizeRange?: string;
  verified?: boolean;
  logo?: React.ReactNode;
  hint?: string;
}

interface PresetCardProps {
  preset: PresetItem;
  isSelected: boolean;
  onSelect: () => void;
  className?: string;
}

export default function PresetCard({
  preset,
  isSelected,
  onSelect,
  className = "",
}: PresetCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={`group flex flex-col items-start p-3 rounded-xl text-left transition-all cursor-pointer relative ${
        isSelected
          ? "border-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)] shadow-[3px_3px_0_var(--accent)]"
          : "border border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-2)] hover:border-[var(--border)] hover:bg-[var(--surface-2)] shadow-[2px_2px_0_var(--border-soft)]"
      } ${className}`}
    >
      {/* Header: Logo and category tag */}
      <div className="flex items-center justify-between w-full mb-2">
        <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center shrink-0 border border-[var(--border-soft)] bg-[var(--surface-2)]">
          {preset.logo}
        </div>
        {preset.category && (
          <Badge variant="neutral" className="text-[9.5px]">
            {preset.category}
          </Badge>
        )}
      </div>

      {/* Preset Name */}
      <span className="text-xs font-bold leading-tight text-[var(--text)] line-clamp-1 group-hover:text-[var(--accent)] transition-colors">
        {preset.name}
      </span>

      {/* Size Range and Verified Check */}
      <div className="mt-2 flex items-center justify-between w-full pt-1.5 border-t border-[var(--border-soft)] text-[10.5px]">
        {preset.sizeRange && (
          <span className="font-mono font-medium text-[var(--text-3)]">
            {preset.sizeRange}
          </span>
        )}
        {preset.verified && (
          <span className="flex items-center gap-1 font-semibold text-[10px] text-[var(--success)]">
            <Check size={11} strokeWidth={2.8} />
            <span>Verified</span>
          </span>
        )}
      </div>

      {/* Selected Indicator Checkmark Badge in top-right */}
      {isSelected && (
        <span
          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[var(--accent)] text-[var(--accent-text-on)] flex items-center justify-center shadow-sm"
          aria-hidden="true"
        >
          <Check size={10} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}
