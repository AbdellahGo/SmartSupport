import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ApiError,
  registerUnauthorizedHandler,
  setCsrfToken,
} from '../api/apiClient';
import {
  fetchCurrentSession,
  loginWithCredentials,
  logoutSession,
  registerClientAccount,
} from '../api/authApi';
import type { LoginPayload, PublicUser, RegisterPayload } from '../types/api';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

export interface AuthContextValue {
  user: PublicUser | null;
  csrfToken: string | null;
  status: AuthStatus;
  sessionError: string | null;
  login: (payload: LoginPayload) => Promise<PublicUser>;
  register: (payload: RegisterPayload) => Promise<PublicUser>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [csrfToken, setCsrfTokenState] = useState<string | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [sessionError, setSessionError] = useState<string | null>(null);

  const clearInMemorySession = useCallback(() => {
    setUser(null);
    setCsrfTokenState(null);
    setCsrfToken(null);
    setSessionError(null);
    setStatus('unauthenticated');
    queryClient.clear();
  }, [queryClient]);

  const applyAuthenticatedSession = useCallback(
    (nextUser: PublicUser, nextCsrfToken: string) => {
      setUser(nextUser);
      setCsrfTokenState(nextCsrfToken);
      setCsrfToken(nextCsrfToken);
      setSessionError(null);
      setStatus('authenticated');
    },
    []
  );

  const refreshSession = useCallback(async () => {
    setStatus('loading');
    setSessionError(null);

    try {
      const session = await fetchCurrentSession();
      applyAuthenticatedSession(session.user, session.csrfToken);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearInMemorySession();
        return;
      }

      setUser(null);
      setCsrfTokenState(null);
      setCsrfToken(null);
      setSessionError(
        error instanceof Error
          ? error.message
          : 'Impossible de vérifier votre session pour le moment.'
      );
      setStatus('error');
    }
  }, [applyAuthenticatedSession, clearInMemorySession]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearInMemorySession();
    });
    return () => {
      registerUnauthorizedHandler(null);
    };
  }, [clearInMemorySession]);

  const login = useCallback(
    async (payload: LoginPayload): Promise<PublicUser> => {
      const session = await loginWithCredentials(payload);
      queryClient.clear();
      applyAuthenticatedSession(session.user, session.csrfToken);
      return session.user;
    },
    [applyAuthenticatedSession, queryClient]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<PublicUser> => {
      const session = await registerClientAccount(payload);
      queryClient.clear();
      applyAuthenticatedSession(session.user, session.csrfToken);
      return session.user;
    },
    [applyAuthenticatedSession, queryClient]
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutSession();
      clearInMemorySession();
    } catch (error) {
      // A 401 means the server session is already gone, so clearing local state is accurate.
      if (error instanceof ApiError && error.status === 401) {
        clearInMemorySession();
        return;
      }
      throw error;
    }
  }, [clearInMemorySession]);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      csrfToken,
      status,
      sessionError,
      login,
      register,
      logout,
      refreshSession,
    }),
    [user, csrfToken, status, sessionError, login, register, logout, refreshSession]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.');
  }
  return context;
}
