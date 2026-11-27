import React from 'react';

export interface ModeTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string;
}

export interface ModeTabsProps {
  tabs: ModeTabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
  helperText?: string;
}

export default function ModeTabs({
  tabs,
  activeTab,
  onChange,
  className = '',
  helperText,
}: ModeTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Tool Modes"
      className={`flex flex-wrap items-center justify-between gap-3 p-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] ${className}`}
    >
      <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[var(--accent)] text-[var(--accent-text-on)] border border-[var(--border)] shadow-[2px_2px_0_var(--border)]'
                  : 'text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface)]'
              }`}
            >
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--surface)] text-[var(--text-3)] font-mono">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {helperText && (
        <span className="text-xs text-[var(--text-3)] px-3 hidden lg:inline">
          {helperText}
        </span>
      )}
    </div>
  );
}
