"use client";

import { useTheme } from "./ThemeProvider";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle({
  className = "",
  showLabel = false,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-2)] shadow-[2px_2px_0_var(--border)] transition-transform duration-150 cursor-pointer ${
        showLabel ? "px-3 py-2 text-xs font-semibold" : "h-9 w-9"
      } ${className}`}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
    >
      {isLight ? (
        <Moon className="h-4 w-4 text-[var(--accent)]" />
      ) : (
        <Sun className="h-4 w-4 text-[var(--warning)]" />
      )}
      {showLabel && <span>{isLight ? "Dark mode" : "Light mode"}</span>}
    </button>
  );
}
