import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as authApi from '../services/auth';
import { AuthContext, type AuthContextValue } from './authContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<authApi.AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    try {
      window.sessionStorage.removeItem('growlink.session');
    } catch {
      /* Storage may be disabled. */
    }
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((accessToken: string, authUser: authApi.AuthUser) => {
    try {
      window.sessionStorage.setItem('growlink.session', JSON.stringify({ accessToken }));
    } catch {
      throw new Error('This browser cannot keep a sign-in session. Enable session storage and try again.');
    }
    setToken(accessToken);
    setUser(authUser);
  }, []);

  useEffect(() => {
    let active = true;
    let stored: { accessToken?: string } | null = null;
    try {
      stored = JSON.parse(window.sessionStorage.getItem('growlink.session') || 'null');
    } catch {
      clearSession();
    }
    if (!stored?.accessToken) {
      setIsLoading(false);
      return () => {
        active = false;
      };
    }
    setToken(stored.accessToken);
    void authApi
      .getCurrentUser(stored.accessToken)
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) clearSession();
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      async signIn(email, password) {
        const response = await authApi.login(email, password);
        persistSession(response.accessToken, response.user);
      },
      async signInWithGoogle(credential) {
        const response = await authApi.loginWithGoogle(credential);
        persistSession(response.accessToken, response.user);
      },
      signUp: authApi.register,
      async signOut() {
        if (token) await authApi.logout(token).catch(() => undefined);
        clearSession();
      },
    }),
    [clearSession, isLoading, persistSession, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
