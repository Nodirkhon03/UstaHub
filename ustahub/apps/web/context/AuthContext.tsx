import { createContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';

import { loginRequest, meRequest, registerRequest } from '../services/auth';
import { clearToken, getToken, setToken } from '../services/storage';
import type { User } from '../types';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: {
    name: string;
    phone: string;
    email: string;
    password: string;
    role?: 'customer' | 'provider';
  }) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const token = getToken();
        if (!token) {
          return;
        }

        setUser(await meRequest());
      } catch {
        clearToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: async (payload) => {
        const response = await loginRequest(payload);
        setToken(response.token);
        setUser(response.user);
      },
      register: async (payload) => {
        const response = await registerRequest(payload);
        setToken(response.token);
        setUser(response.user);
      },
      logout: () => {
        clearToken();
        setUser(null);
      },
      refresh: async () => {
        setUser(await meRequest());
      },
    }),
    [loading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
