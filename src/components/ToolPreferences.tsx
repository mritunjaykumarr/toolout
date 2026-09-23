"use client";

import { createContext, startTransition, useCallback, useContext, useEffect, useState } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";

const STORAGE_KEY = "toolout-toolbox";
type Preferences = { saved: string[]; recent: string[] };
type Toolbox = Preferences & { toggleSaved: (id: string) => void; recordVisit: (id: string) => void; storageNotice: string };
const Context = createContext<Toolbox | null>(null);

function readPreferences(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { saved: Array.isArray(value.saved) ? value.saved.filter((id: unknown) => typeof id === "string").slice(0, 100) : [], recent: Array.isArray(value.recent) ? value.recent.filter((id: unknown) => typeof id === "string").slice(0, 6) : [] };
  } catch { return { saved: [], recent: [] }; }
}

export default function ToolPreferences({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>({ saved: [], recent: [] });
  const [storageNotice, setStorageNotice] = useState("");
  useEffect(() => {
    const sync = () => startTransition(() => setPreferences(readPreferences()));
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const persist = useCallback((change: (current: Preferences) => Preferences) => {
    setPreferences(change);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(change(readPreferences()))); }
    catch { setStorageNotice("Your browser could not save this toolbox. Changes last for this visit only."); }
  }, []);
  const toggleSaved = useCallback((id: string) => persist(current => ({ ...current, saved: current.saved.includes(id) ? current.saved.filter(item => item !== id) : [...current.saved, id] })), [persist]);
  const recordVisit = useCallback((id: string) => persist(current => ({ ...current, recent: [id, ...current.recent.filter(item => item !== id)].slice(0, 6) })), [persist]);
  return <Context.Provider value={{ ...preferences, toggleSaved, recordVisit, storageNotice }}><LazyMotion features={domAnimation}><MotionConfig reducedMotion="user">{children}</MotionConfig></LazyMotion></Context.Provider>;
}

export function useToolbox() {
  const context = useContext(Context);
  if (!context) throw new Error("ToolPreferences is required");
  return context;
}
