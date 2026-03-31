import { createContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';

import { loginRequest, meRequest, registerRequest } from '../services/auth';
import { clearToken, getRoleMode, getToken, saveRoleMode, saveToken } from '../services/secure-storage';
import { connectSocket, disconnectSocket } from '../services/socket';
import type { UiRoleMode, User } from '../types';

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  uiRoleMode: UiRoleMode;
  isAuthenticated: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: {
    name: string;
    phone: string;
    email: string;
    password: string;
    role?: 'customer' | 'provider';
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  switchRoleMode: (mode: UiRoleMode) => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uiRoleMode, setUiRoleMode] = useState<UiRoleMode>('customer');

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [storedToken, storedMode] = await Promise.all([getToken(), getRoleMode()]);

        if (storedMode === 'provider') {
          setUiRoleMode('provider');
        }

        if (!storedToken) {
          return;
        }

        setToken(storedToken);
        connectSocket(storedToken);
        const profile = await meRequest();
        setUser(profile);
      } catch {
        await clearToken();
        disconnectSocket();
        setToken(null);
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
      token,
      loading,
      uiRoleMode,
      isAuthenticated: Boolean(user && token),
      login: async (payload) => {
        const response = await loginRequest(payload);
        await saveToken(response.token);
        connectSocket(response.token);
        setToken(response.token);
        setUser(response.user);
      },
      register: async (payload) => {
        const response = await registerRequest(payload);
        await saveToken(response.token);
        connectSocket(response.token);
        setToken(response.token);
        setUser(response.user);
      },
      logout: async () => {
        await clearToken();
        disconnectSocket();
        setToken(null);
        setUser(null);
      },
      refreshProfile: async () => {
        const profile = await meRequest();
        setUser(profile);
      },
      switchRoleMode: async (mode) => {
        setUiRoleMode(mode);
        await saveRoleMode(mode);
      },
    }),
    [loading, token, uiRoleMode, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
