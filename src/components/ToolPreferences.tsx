"use client";

import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { PostgrestError } from "@supabase/supabase-js";
import { useAuth } from "./AuthProvider";

const STORAGE_KEY = "toolout-toolbox";
const loadSupabaseClient = () => import("@/lib/supabase/client").then((m) => m.getSupabaseBrowserClient());
type Preferences = { saved: string[]; recent: string[] };
type Toolbox = Preferences & { toggleSaved: (id: string) => void; recordVisit: (id: string) => void; storageNotice: string };
const Context = createContext<Toolbox | null>(null);

const cleanIds = (value: unknown, max: number): string[] =>
  Array.isArray(value) ? value.filter((id): id is string => typeof id === "string").slice(0, max) : [];
const dedupe = (ids: string[]) => ids.filter((id, index) => ids.indexOf(id) === index);

function readPreferences(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { saved: cleanIds(value.saved, 100), recent: cleanIds(value.recent, 6) };
  } catch { return { saved: [], recent: [] }; }
}

export default function ToolPreferences({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<Preferences>({ saved: [], recent: [] });
  const [storageNotice, setStorageNotice] = useState("");
  const userIdRef = useRef<string | null>(null);
  const syncedUserRef = useRef<string | null>(null);
  const dbTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const sync = (isInitial = false) => {
      const next = readPreferences();
      if (isInitial && next.saved.length === 0 && next.recent.length === 0) {
        return;
      }
      startTransition(() => setPreferences(next));
    };
    sync(true);
    const onStorage = () => sync(false);
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const writeLocal = useCallback((next: Preferences) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch { setStorageNotice("Your browser could not save this toolbox. Changes last for this visit only."); }
  }, []);

  // Mirror a change to the user's row when signed in (debounced). localStorage stays the
  // source of truth locally; the DB gives cross-device persistence.
  const pushToDb = useCallback((next: Preferences) => {
    const userId = userIdRef.current;
    if (!userId) return;
    if (dbTimer.current) clearTimeout(dbTimer.current);
    dbTimer.current = setTimeout(() => {
      void loadSupabaseClient().then((supabase) =>
        supabase
          .from("user_preferences")
          .upsert({ user_id: userId, saved: next.saved, recent: next.recent, updated_at: new Date().toISOString() })
          .then(({ error }: { error: PostgrestError | null }) => { if (error) console.warn("Toolbox sync failed:", error.message); })
      );
    }, 600);
  }, []);

  const persist = useCallback((change: (current: Preferences) => Preferences) => {
    const next = change(readPreferences());
    setPreferences(next);
    writeLocal(next);
    pushToDb(next);
  }, [writeLocal, pushToDb]);

  // On sign-in, merge the local toolbox with the stored one (union of saved, most-recent-first
  // recent) so nothing is lost, then keep both in sync. Runs once per signed-in user id.
  useEffect(() => {
    userIdRef.current = user?.id ?? null;
    if (!user) { syncedUserRef.current = null; return; }
    if (syncedUserRef.current === user.id) return;
    syncedUserRef.current = user.id;

    let active = true;
    void (async () => {
      const supabase = await loadSupabaseClient();
      const local = readPreferences();
      const { data } = await supabase.from("user_preferences").select("saved, recent").eq("user_id", user.id).maybeSingle();
      if (!active) return;
      const merged: Preferences = {
        saved: dedupe([...cleanIds(data?.saved, 100), ...local.saved]).slice(0, 100),
        recent: dedupe([...local.recent, ...cleanIds(data?.recent, 6)]).slice(0, 6),
      };
      setPreferences(merged);
      writeLocal(merged);
      void supabase
        .from("user_preferences")
        .upsert({ user_id: user.id, saved: merged.saved, recent: merged.recent, updated_at: new Date().toISOString() })
        .then(({ error }: { error: PostgrestError | null }) => { if (error) console.warn("Toolbox sync failed:", error.message); });
    })();
    return () => { active = false; };
  }, [user, writeLocal]);

  const toggleSaved = useCallback((id: string) => persist(current => ({ ...current, saved: current.saved.includes(id) ? current.saved.filter(item => item !== id) : [...current.saved, id] })), [persist]);
  const recordVisit = useCallback((id: string) => persist(current => ({ ...current, recent: [id, ...current.recent.filter(item => item !== id)].slice(0, 6) })), [persist]);

  const contextValue = useMemo(
    () => ({ ...preferences, toggleSaved, recordVisit, storageNotice }),
    [preferences, toggleSaved, recordVisit, storageNotice]
  );

  return <Context.Provider value={contextValue}>{children}</Context.Provider>;
}

export function useToolbox() {
  const context = useContext(Context);
  if (!context) throw new Error("ToolPreferences is required");
  return context;
}
