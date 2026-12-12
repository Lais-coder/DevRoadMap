import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { ApiError, apiRequest } from '../../services/api/apiClient';
import type { AuthUser, LoginResponse } from './authTypes';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from './tokenStorage';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  token: string | null;
  /** Aviso para a tela de login (ex.: sessão expirada, conta desativada). */
  notice: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: (notice?: string) => Promise<void>;
  clearNotice: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const signOut = useCallback(async (nextNotice?: string) => {
    try {
      await clearStoredToken();
    } finally {
      setToken(null);
      setUser(null);
      setNotice(nextNotice ?? null);
      setStatus('signedOut');
    }
  }, []);

  // Restaura a sessão salva ao abrir o app, validando o token na API.
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const storedToken = await getStoredToken();
        if (!storedToken) {
          if (!cancelled) setStatus('signedOut');
          return;
        }

        const me = await apiRequest<AuthUser>('/auth/me', {
          token: storedToken,
        });
        if (cancelled) return;
        setToken(storedToken);
        setUser(me);
        setStatus('signedIn');
      } catch (error) {
        if (cancelled) return;
        if (error instanceof ApiError && error.isAuthError) {
          // Token expirado, usuário removido ou conta desativada.
          await clearStoredToken().catch(() => undefined);
          setNotice(error.message);
        } else if (error instanceof ApiError) {
          // Sem conexão: mantém o token salvo para tentar de novo depois.
          setNotice(error.message);
        }
        setStatus('signedOut');
      }
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const response = await apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { email: email.trim(), password },
    });
    await setStoredToken(response.accessToken);
    setToken(response.accessToken);
    setUser(response.user);
    setNotice(null);
    setStatus('signedIn');
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, token, notice, signIn, signOut, clearNotice }),
    [status, user, token, notice, signIn, signOut, clearNotice],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de <AuthProvider>.');
  }
  return context;
}
