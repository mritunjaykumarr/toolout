"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AuthProviderType } from "./AuthProviderIcon";

type AuthState = {
  user: User | null;
  username: string | null;
  avatarUrl: string | null;
  authProvider: AuthProviderType;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

function detectAuthProvider(user: User | null): AuthProviderType {
  if (!user) return "email";

  // Check app_metadata provider and providers list
  const rawApp = (user.app_metadata?.provider as string | undefined)?.toLowerCase() || "";
  const rawProviders = ((user.app_metadata?.providers as string[] | undefined) || []).map((p) => p.toLowerCase());
  const identityProviders = ((user.identities || []) as any[]).map((id) => (id?.provider || "").toLowerCase());

  const allCandidates = [rawApp, ...rawProviders, ...identityProviders];

  for (const c of allCandidates) {
    if (c.includes("google")) return "google";
    if (c.includes("github")) return "github";
    if (c.includes("linkedin")) return "linkedin";
    if (c.includes("facebook")) return "facebook";
    if (c.includes("twitter") || c === "x") return "x";
  }

  // Check metadata issuer (iss)
  const meta = user.user_metadata || {};
  const iss = (meta.iss as string | undefined)?.toLowerCase() || "";
  if (iss.includes("google")) return "google";
  if (iss.includes("github")) return "github";
  if (iss.includes("linkedin")) return "linkedin";
  if (iss.includes("facebook")) return "facebook";
  if (iss.includes("twitter")) return "x";

  // Check avatar_url domain hints if provider is still indeterminate
  const avatar = ((meta.avatar_url as string | undefined) || "").toLowerCase();
  if (avatar.includes("googleusercontent.com")) return "google";
  if (avatar.includes("githubusercontent.com")) return "github";
  if (avatar.includes("licdn.com")) return "linkedin";
  if (avatar.includes("fbcdn.net")) return "facebook";
  if (avatar.includes("twimg.com")) return "x";

  return "email";
}

function extractAvatarUrl(user: User | null): string | null {
  if (!user) return null;

  const meta = user.user_metadata;
  if (meta) {
    if (typeof meta.avatar_url === "string" && meta.avatar_url.trim()) {
      return meta.avatar_url.trim();
    }
    if (typeof meta.picture === "string" && meta.picture.trim()) {
      return meta.picture.trim();
    }
    if (meta.picture && typeof meta.picture === "object" && (meta.picture as any).data?.url) {
      return (meta.picture as any).data.url;
    }
  }

  if (user.identities && user.identities.length > 0) {
    for (const identity of user.identities) {
      const idData = identity.identity_data as any;
      if (idData) {
        if (typeof idData.avatar_url === "string" && idData.avatar_url.trim()) {
          return idData.avatar_url.trim();
        }
        if (typeof idData.picture === "string" && idData.picture.trim()) {
          return idData.picture.trim();
        }
        if (idData.picture && typeof idData.picture === "object" && idData.picture.data?.url) {
          return idData.picture.data.url;
        }
      }
    }
  }

  return null;
}

function extractUsername(user: User | null): string | null {
  if (!user) return null;

  const meta = user.user_metadata;
  const name =
    (meta?.full_name as string) ||
    (meta?.name as string) ||
    (meta?.user_name as string) ||
    (meta?.username as string) ||
    (meta?.preferred_username as string) ||
    null;

  if (name && name.trim()) return name.trim();

  if (user.identities && user.identities.length > 0) {
    for (const id of user.identities) {
      const idData = id.identity_data as any;
      const idName = idData?.full_name || idData?.name || idData?.user_name;
      if (idName && typeof idName === "string" && idName.trim()) {
        return idName.trim();
      }
    }
  }

  return user.email ? user.email.split("@")[0] : null;
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = getSupabaseBrowserClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      if (!active) return;
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
  }, [supabase]);

  const refreshUser = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      setUser(data.user);
    }
  }, [supabase]);

  const avatarUrl = extractAvatarUrl(user);
  const username = extractUsername(user);
  const authProvider = detectAuthProvider(user);

  return (
    <AuthContext.Provider value={{ user, username, avatarUrl, authProvider, loading, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider is required");
  return context;
}
