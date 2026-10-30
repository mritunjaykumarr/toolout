"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/auth/types";
import { resolveUserRole } from "@/lib/auth/roles";

interface AuthContextValue {
  user: User | null;
  role: UserRole | null;
  username: string | null;
  fullName: string | null;
  avatarUrl: string | null;
  companyName: string | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);

  const supabase = React.useMemo(() => getSupabaseBrowserClient(), []);

  const [role, setRole] = React.useState<UserRole | null>(null);

  const fetchDbRole = React.useCallback(
    async (authUser: User | null) => {
      if (!authUser || !supabase) {
        setRole(null);
        return;
      }
      try {
        const { data, error } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", authUser.id)
          .maybeSingle();

        if (!error && data?.role && (data.role === "candidate" || data.role === "employer" || data.role === "admin")) {
          setRole(data.role);
          return;
        }
      } catch {
        // Fall back gracefully
      }
      // Untrusted metadata fallback for UI display only (server route guards always query DB)
      setRole(resolveUserRole(authUser));
    },
    [supabase]
  );

  const refreshSession = React.useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await supabase.auth.getSession();
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      await fetchDbRole(currentUser);
    } catch {
      setUser(null);
      setRole(null);
    } finally {
      setLoading(false);
    }
  }, [supabase, fetchDbRole]);

  React.useEffect(() => {
    if (!supabase) {
      const timer = setTimeout(() => setLoading(false), 0);
      return () => clearTimeout(timer);
    }

    let active = true;

    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      if (!active) return;
      const currentUser = data.session?.user ?? null;
      setUser(currentUser);
      fetchDbRole(currentUser).finally(() => {
        if (active) setLoading(false);
      });
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (!active) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      fetchDbRole(currentUser).finally(() => {
        if (active) setLoading(false);
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, fetchDbRole]);

  const signOut = React.useCallback(async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error("Sign out error:", err);
      }
    }
    // Call server signout endpoint to clean cookies
    try {
      await fetch("/auth/signout", { method: "POST" });
    } catch {
      // safe fallback
    }
    setUser(null);
    setRole(null);
    router.push("/login?notice=signed_out");
  }, [supabase, router]);

  const username = React.useMemo(() => {
    if (!user) return null;
    return (
      (user.user_metadata?.username as string) ||
      (user.email ? user.email.split("@")[0] : null)
    );
  }, [user]);

  const fullName = React.useMemo(() => {
    if (!user) return null;
    return (
      (user.user_metadata?.full_name as string) ||
      username ||
      "User"
    );
  }, [user, username]);

  const avatarUrl = React.useMemo(() => {
    if (!user) return null;
    return (
      (user.user_metadata?.avatar_url as string) ||
      (user.user_metadata?.picture as string) ||
      null
    );
  }, [user]);

  const companyName = React.useMemo(() => {
    if (!user) return null;
    return (user.user_metadata?.company_name as string) || null;
  }, [user]);

  const value = React.useMemo(
    () => ({
      user,
      role,
      username,
      fullName,
      avatarUrl,
      companyName,
      loading,
      signOut,
      refreshSession,
    }),
    [user, role, username, fullName, avatarUrl, companyName, loading, signOut, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
