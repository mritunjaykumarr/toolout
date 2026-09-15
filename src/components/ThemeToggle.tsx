"use client";

import { useTheme } from "./ThemeProvider";
import { Sun, Moon } from "lucide-react";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export default function ThemeToggle({ className = "", showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle inline-flex items-center justify-center gap-2 rounded-lg border transition-all duration-200 cursor-pointer ${
        isLight
          ? "border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200 hover:border-slate-400"
          : "border-slate-700 bg-slate-900/90 text-slate-200 hover:bg-slate-800 hover:border-slate-600 hover:text-white"
      } ${showLabel ? "px-3 py-2 text-xs font-semibold" : "h-9 w-9"} ${className}`}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
    >
      {isLight ? (
        <Moon className="h-4 w-4 text-sky-600 transition-transform duration-200" />
      ) : (
        <Sun className="h-4 w-4 text-amber-400 transition-transform duration-200" />
      )}
      {showLabel && (
        <span>{isLight ? "Dark mode" : "Light mode"}</span>
      )}
    </button>
  );
}
