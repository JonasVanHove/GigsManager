"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { supabaseClient } from "@/lib/supabase-client";
import type { AuthSession } from "@/types/index";

export type SignUpResult = "signed-in" | "confirm-email";

/**
 * Strict fail-safe window for the initial auth evaluation. On a hard refresh
 * (Ctrl+Shift+R / Ctrl+Shift+F5) the Supabase session promise - or the Service
 * Worker cache revalidation backing it - can stall indefinitely, which used to
 * leave the app on an endless loading screen. After this timeout `isLoading`
 * is forced to false so the app shell / login view renders automatically; a
 * late-resolving session is still applied afterwards via onAuthStateChange.
 */
const AUTH_FAILSAFE_TIMEOUT_MS = 1_500;

export function hasStoredSupabaseToken(): boolean {
  if (typeof window === "undefined") return false;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith("sb-") || key.includes("supabase.auth"))) {
        const val = localStorage.getItem(key);
        if (val && val.length > 10) return true;
      }
    }
  } catch {}
  return false;
}

interface AuthContextType {
  session: AuthSession | null;
  isLoading: boolean;
  signUp: (email: string, password: string, emailRedirectTo?: string) => Promise<SignUpResult>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  getAccessToken: () => Promise<string | null>;
  user: any | null;
}

export const AuthContext = React.createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  // Must stay deterministic across server and client. Seeding this from
  // localStorage (`hasStoredSupabaseToken()`) made the very first client
  // render disagree with the server HTML whenever a session was stored —
  // which is always the case right after /demo logs a visitor in and
  // redirects to /app — producing React hydration errors #418/#423.
  // The token check now runs in an effect below, after hydration.
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    // No stored token means there is definitively nothing to restore, so skip
    // the brief loading state instead of flashing a spinner for nobody.
    if (!hasStoredSupabaseToken()) {
      setIsLoading(false);
    }
  }, []);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const accessTokenRef = useRef<string | null>(null);
  const accessTokenFreshUntilRef = useRef<number>(0);
  const ACCESS_TOKEN_SOFT_TTL_MS = 20_000;

  // -- Session management --------------------------------------------------

  const updateSession = useCallback((user: any | null, token?: string | null) => {
    if (user) {
      setSession({
        user: { ...user, email: user.email || "" },
        isLoading: false,
      });
      if (token) {
        setAccessToken(token);
        accessTokenRef.current = token;
        accessTokenFreshUntilRef.current = Date.now() + ACCESS_TOKEN_SOFT_TTL_MS;
      }
    } else {
      setSession(null);
      setAccessToken(null);
      accessTokenRef.current = null;
      accessTokenFreshUntilRef.current = 0;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    let failsafeTimer: ReturnType<typeof setTimeout> | null = null;

    const checkSession = async () => {
      try {
        const {
          data: { session },
        } = await supabaseClient.auth.getSession();
        if (mounted) {
          updateSession(
            session?.user ?? null,
            session?.access_token ?? null
          );
          setIsLoading(false);
          if (failsafeTimer) clearTimeout(failsafeTimer);
        }
      } catch (err) {
        console.error("Failed to check session:", err);
        if (mounted) {
          updateSession(null);
          setIsLoading(false);
          if (failsafeTimer) clearTimeout(failsafeTimer);
        }
      }
    };

    // Fail-safe timeout: if getSession() takes too long (hard refresh, network lag),
    // force isLoading to false so the landing page or login view renders immediately.
    failsafeTimer = setTimeout(() => {
      if (mounted) {
        console.warn(
          `[AuthProvider] Auth check timed out after ${AUTH_FAILSAFE_TIMEOUT_MS}ms; forcing loading state off (fail-safe)`
        );
        setIsLoading(false);
      }
    }, AUTH_FAILSAFE_TIMEOUT_MS);

    // Check session immediately to resolve auth state before data fetching
    checkSession();

    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        updateSession(
          session?.user ?? null,
          session?.access_token ?? null
        );
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [updateSession]);

  // -- Auth actions --------------------------------------------------------

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      emailRedirectTo?: string
    ): Promise<SignUpResult> => {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        ...(emailRedirectTo ? { options: { emailRedirectTo } } : {}),
      });

      if (error) {
        // Map common errors to friendly messages
        if (error.message.includes("Password should be at least")) {
          throw new Error("Password must be at least 6 characters long.");
        }
        if (
          error.message.includes("already registered") ||
          error.message.includes("already been registered")
        ) {
          throw new Error(
            "This email is already registered. Try signing in instead."
          );
        }
        if (error.message.includes("valid email")) {
          throw new Error("Please enter a valid email address.");
        }
        throw error;
      }

      // Supabase returns a session only when email verification is disabled.
      // When verification IS enabled, data.session is null.
      if (data.session) {
        return "signed-in";
      }

      // Empty identities array = email was already taken (Supabase doesn't
      // reveal this directly to protect against enumeration).
      if (data.user && data.user.identities?.length === 0) {
        throw new Error(
          "An account with this email already exists. Try signing in instead."
        );
      }

      return "confirm-email";
    },
    []
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      if (error.message === "Invalid login credentials") {
        throw new Error("Invalid email or password. Please try again.");
      }
      if (error.message.includes("Email not confirmed")) {
        throw new Error(
          "Your email is not yet verified. Check your inbox for the confirmation link."
        );
      }
      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
    setSession(null);
    setAccessToken(null);
    accessTokenRef.current = null;
    accessTokenFreshUntilRef.current = 0;
  }, []);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    const debug = process.env.NODE_ENV !== "production";
    const logDebug = (...args: unknown[]) => {
      if (debug) {
        console.debug(...args);
      }
    };

    try {
      if (accessTokenRef.current && Date.now() < accessTokenFreshUntilRef.current) {
        return accessTokenRef.current;
      }

      // Always try to get fresh session from Supabase first
      // Don't rely on cached token, as it may be expired
      logDebug("[getAccessToken] Fetching fresh session from Supabase...");
      let {
        data: { session },
      } = await supabaseClient.auth.getSession();

      if (session?.access_token) {
        logDebug("[getAccessToken] Got valid token from session");
        setAccessToken(session.access_token);
        accessTokenRef.current = session.access_token;
        accessTokenFreshUntilRef.current = Date.now() + ACCESS_TOKEN_SOFT_TTL_MS;
        return session.access_token;
      }

      // If no valid session, try to refresh
      logDebug("[getAccessToken] No session, attempting refresh...");
      const { data: refreshedData, error: refreshError } =
        await supabaseClient.auth.refreshSession();

      if (refreshError) {
        console.error("[getAccessToken] Refresh failed:", refreshError.message);
        setAccessToken(null); // Clear cache on refresh failure
        accessTokenRef.current = null;
        accessTokenFreshUntilRef.current = 0;
        return null;
      }

      if (refreshedData.session?.access_token) {
        logDebug("[getAccessToken] Got new token from refresh");
        setAccessToken(refreshedData.session.access_token);
        accessTokenRef.current = refreshedData.session.access_token;
        accessTokenFreshUntilRef.current = Date.now() + ACCESS_TOKEN_SOFT_TTL_MS;
        return refreshedData.session.access_token;
      }

      logDebug("[getAccessToken] No token after refresh attempt");
      setAccessToken(null); // Clear cache
      accessTokenRef.current = null;
      accessTokenFreshUntilRef.current = 0;
      return null;
    } catch (err) {
      console.error(
        "[getAccessToken] Exception:",
        err instanceof Error ? err.message : String(err)
      );
      setAccessToken(null); // Clear cache on error
      accessTokenRef.current = null;
      accessTokenFreshUntilRef.current = 0;
      return null;
    }
  }, []);

  // -- Periodic sync for offline notes ----------------------------------------
  useEffect(() => {
    if (!session?.user) return;

    // Import syncPendingNotes dynamically to avoid circular dependency
    let syncInterval: NodeJS.Timeout | null = null;
    
    const startPeriodicSync = async () => {
      // Initial sync attempt
      try {
        const { syncPendingNotes } = await import("@/lib/notes-sync");
        await syncPendingNotes(getAccessToken);
      } catch (e) {
        console.debug("Initial sync attempt failed", e);
      }

      // Then set up periodic sync every 30 seconds
      syncInterval = setInterval(async () => {
        try {
          const { syncPendingNotes } = await import("@/lib/notes-sync");
          await syncPendingNotes(getAccessToken);
        } catch (e) {
          console.debug("Periodic sync failed", e);
        }
      }, 30000); // 30 seconds
    };

    startPeriodicSync();

    return () => {
      if (syncInterval) clearInterval(syncInterval);
    };
  }, [session?.user, getAccessToken]);

  // -- Provider ------------------------------------------------------------

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        signUp,
        signIn,
        signOut,
        getAccessToken,
        user: session?.user || null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
