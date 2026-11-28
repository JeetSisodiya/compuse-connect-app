import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { api } from '@/lib/api';
import { persistentStorage } from '@/lib/persistentStorage';
import { STORAGE_KEYS } from '@/lib/storage';
import type { AuthUser, LoginResponse } from '@/types/auth';

type AuthContextValue = {
  user: AuthUser | null;
  ready: boolean;
  login: (username: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await persistentStorage.getItem(STORAGE_KEYS.user);
        if (raw && !cancelled) {
          setUser(JSON.parse(raw) as AuthUser);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const { data } = await api.post<LoginResponse>('/api/token/', {
      username,
      password,
    });
    await Promise.all([
      persistentStorage.setItem(STORAGE_KEYS.access, data.access),
      persistentStorage.setItem(STORAGE_KEYS.refresh, data.refresh),
      persistentStorage.setItem(STORAGE_KEYS.user, JSON.stringify(data.user)),
    ]);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await Promise.all([
      persistentStorage.removeItem(STORAGE_KEYS.access),
      persistentStorage.removeItem(STORAGE_KEYS.refresh),
      persistentStorage.removeItem(STORAGE_KEYS.user),
    ]);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, logout }),
    [user, ready, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
