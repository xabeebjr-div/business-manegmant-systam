import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AuthResult, LoginInput, RegisterInput, SafeUser } from '@mba/shared';
import { api, ApiError, TOKEN_KEY } from '../lib/api';

interface AuthState {
  user: SafeUser | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));

  const me = useQuery({
    queryKey: ['me', token],
    queryFn: async () => (await api.get<{ data: SafeUser }>('/auth/me')).data,
    enabled: !!token,
    retry: false,
  });

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    qc.clear();
  }, [qc]);

  // An expired or invalid token sends the person back to the login page.
  useEffect(() => {
    if (me.error instanceof ApiError && me.error.status === 401) logout();
  }, [me.error, logout]);

  const startSession = useCallback(
    (result: AuthResult) => {
      localStorage.setItem(TOKEN_KEY, result.token);
      qc.setQueryData(['me', result.token], result.user);
      setToken(result.token);
    },
    [qc],
  );

  const value = useMemo<AuthState>(
    () => ({
      user: token ? (me.data ?? null) : null,
      loading: !!token && me.isLoading,
      login: async (input) => startSession((await api.post<{ data: AuthResult }>('/auth/login', input)).data),
      register: async (input) => startSession((await api.post<{ data: AuthResult }>('/auth/register', input)).data),
      logout,
    }),
    [token, me.data, me.isLoading, startSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
