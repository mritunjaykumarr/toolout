"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import type { AuthProviderType } from "./AuthProviderIcon";

const loadSupabaseClient = () => import("@/lib/supabase/client").then((m) => m.getSupabaseBrowserClient());

function hasSupabaseSessionHint(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (document.cookie && /(?:^|;\s*)sb-[^=]+=/.test(document.cookie)) {
      return true;
    }
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith("sb-") && k.endsWith("-auth-token")) {
        return true;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return false;
}

type AuthState = {
  user: User | null;
  username: string | null;
  avatarUrl: string | null;
  authProvider: AuthProviderType;
  setActiveProvider: (provider: AuthProviderType) => void;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function normalizeProviderName(raw?: string | null): AuthProviderType {
  if (!raw) return "email";
  const s = raw.toLowerCase().trim();
  if (s.includes("google")) return "google";
  if (s.includes("github")) return "github";
  if (s.includes("linkedin")) return "linkedin";
  if (s.includes("facebook")) return "facebook";
  if (s.includes("twitter") || s === "x") return "x";
  return "email";
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^|;\\s*)" + name + "=([^;]*)"));
  return match ? decodeURIComponent(match[2]) : null;
}

function sortIdentitiesByLatest(identities: any[]): any[] {
  return [...identities].sort((a, b) => {
    const timeA = new Date(a.last_sign_in_at || a.updated_at || a.created_at || 0).getTime();
    const timeB = new Date(b.last_sign_in_at || b.updated_at || b.created_at || 0).getTime();
    return timeB - timeA;
  });
}

function getAvatarFromData(data: any): string | null {
  if (!data || typeof data !== "object") return null;

  if (typeof data.avatar_url === "string" && data.avatar_url.trim()) {
    return data.avatar_url.trim();
  }
  if (typeof data.picture === "string" && data.picture.trim()) {
    return data.picture.trim();
  }
  if (data.picture && typeof data.picture === "object" && typeof data.picture.data?.url === "string") {
    return data.picture.data.url.trim();
  }
  if (typeof data.profile_image_url_https === "string" && data.profile_image_url_https.trim()) {
    return data.profile_image_url_https.trim();
  }
  return null;
}

function getUsernameFromData(data: any): string | null {
  if (!data || typeof data !== "object") return null;
  const val =
    data.full_name ||
    data.name ||
    data.user_name ||
    data.username ||
    data.preferred_username ||
    data.screen_name;
  return typeof val === "string" && val.trim() ? val.trim() : null;
}

function detectAuthProvider(user: User | null): AuthProviderType {
  if (!user) return "email";

  // 1. Check explicitly saved provider in localStorage or cookie (set when clicking login button)
  if (typeof window !== "undefined") {
    try {
      const stored =
        localStorage.getItem("toolout_active_auth_provider") ||
        getCookie("toolout_active_auth_provider");
      if (stored) {
        const norm = normalizeProviderName(stored);
        if (norm !== "email") {
          // If identities exist, confirm user has this provider
          if (user.identities && user.identities.length > 0) {
            const hasMatch = user.identities.some(
              (id) => normalizeProviderName(id.provider) === norm
            );
            if (hasMatch) return norm;
          } else {
            return norm;
          }
        }
      }
    } catch {
      // ignore storage access errors
    }
  }

  // 2. Check user.identities sorted by latest sign-in timestamp
  if (user.identities && user.identities.length > 0) {
    const sorted = sortIdentitiesByLatest(user.identities);
    for (const identity of sorted) {
      const norm = normalizeProviderName(identity.provider);
      if (norm !== "email") {
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("toolout_active_auth_provider", norm);
          } catch {}
        }
        return norm;
      }
    }
  }

  // 3. Check app_metadata provider
  const rawApp = normalizeProviderName(user.app_metadata?.provider as string | undefined);
  if (rawApp !== "email") return rawApp;

  // 4. Check app_metadata.providers array
  const rawProviders = (user.app_metadata?.providers as string[] | undefined) || [];
  for (const p of rawProviders) {
    const norm = normalizeProviderName(p);
    if (norm !== "email") return norm;
  }

  // 5. Inspect user_metadata issuer or avatar URL pattern as final hint
  const meta = user.user_metadata || {};
  const iss = (meta.iss as string | undefined)?.toLowerCase() || "";
  if (iss.includes("linkedin")) return "linkedin";
  if (iss.includes("github")) return "github";
  if (iss.includes("facebook")) return "facebook";
  if (iss.includes("twitter")) return "x";
  if (iss.includes("google")) return "google";

  const avatar = ((meta.avatar_url as string | undefined) || "").toLowerCase();
  if (avatar.includes("licdn.com") || avatar.includes("linkedin")) return "linkedin";
  if (avatar.includes("githubusercontent.com")) return "github";
  if (avatar.includes("fbcdn.net") || avatar.includes("fbsbx.com")) return "facebook";
  if (avatar.includes("twimg.com")) return "x";
  if (avatar.includes("googleusercontent.com")) return "google";

  return "email";
}

function extractAvatarUrl(user: User | null, activeProvider?: AuthProviderType): string | null {
  if (!user) return null;

  // 1. If active provider is known, search that provider's identity first
  if (activeProvider && activeProvider !== "email" && user.identities && user.identities.length > 0) {
    const matchingIdentity = user.identities.find((id) => {
      const norm = normalizeProviderName(id.provider);
      return norm === activeProvider;
    });

    if (matchingIdentity?.identity_data) {
      const url = getAvatarFromData(matchingIdentity.identity_data);
      if (url) return url;
    }
  }

  // 2. Extract from the most recent identity
  if (user.identities && user.identities.length > 0) {
    const sorted = sortIdentitiesByLatest(user.identities);
    for (const identity of sorted) {
      const url = getAvatarFromData(identity.identity_data);
      if (url) return url;
    }
  }

  // 3. Fallback to user_metadata
  return getAvatarFromData(user.user_metadata);
}

function extractUsername(user: User | null, activeProvider?: AuthProviderType): string | null {
  if (!user) return null;

  // 1. If active provider is known, search that provider's identity first
  if (activeProvider && activeProvider !== "email" && user.identities && user.identities.length > 0) {
    const matchingIdentity = user.identities.find((id) => {
      const norm = normalizeProviderName(id.provider);
      return norm === activeProvider;
    });

    if (matchingIdentity?.identity_data) {
      const name = getUsernameFromData(matchingIdentity.identity_data);
      if (name) return name;
    }
  }

  // 2. Extract from most recent identity
  if (user.identities && user.identities.length > 0) {
    const sorted = sortIdentitiesByLatest(user.identities);
    for (const identity of sorted) {
      const name = getUsernameFromData(identity.identity_data);
      if (name) return name;
    }
  }

  // 3. Fallback to user_metadata
  const name = getUsernameFromData(user.user_metadata);
  if (name) return name;

  return user.email ? user.email.split("@")[0] : null;
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeProviderOverride, setActiveProviderOverride] = useState<AuthProviderType | null>(null);

  useEffect(() => {
    if (!hasSupabaseSessionHint()) {
      setLoading(false);
      return;
    }

    let active = true;
    let unsubscribe: (() => void) | undefined;

    void loadSupabaseClient().then((supabase) => {
      if (!active) return;
      supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
        if (!active) return;
        setUser(data.session?.user ?? null);
        setLoading(false);
      });
      const { data: sub } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
        setUser(session?.user ?? null);
        setLoading(false);
      });
      unsubscribe = () => sub.subscription.unsubscribe();
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const setActiveProvider = useCallback((provider: AuthProviderType) => {
    setActiveProviderOverride(provider);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("toolout_active_auth_provider", provider);
        document.cookie = `toolout_active_auth_provider=${provider}; path=/; max-age=31536000; SameSite=Lax`;
      } catch {}
    }
  }, []);

  const signOut = useCallback(async () => {
    setActiveProviderOverride(null);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("toolout_active_auth_provider");
        document.cookie = "toolout_active_auth_provider=; path=/; max-age=0; SameSite=Lax";
      } catch {}
    }
    const supabase = await loadSupabaseClient();
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const supabase = await loadSupabaseClient();
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      setUser(data.user);
    }
  }, []);

  const authProvider = activeProviderOverride || detectAuthProvider(user);
  const avatarUrl = extractAvatarUrl(user, authProvider);
  const username = extractUsername(user, authProvider);

  const contextValue = useMemo(
    () => ({
      user,
      username,
      avatarUrl,
      authProvider,
      setActiveProvider,
      loading,
      signOut,
      refreshUser,
    }),
    [user, username, avatarUrl, authProvider, setActiveProvider, loading, signOut, refreshUser]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider is required");
  return context;
}
