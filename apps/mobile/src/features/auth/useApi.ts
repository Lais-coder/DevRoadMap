import { useCallback } from 'react';

import {
  ApiError,
  apiRequest,
  type RequestOptions,
} from '../../services/api/apiClient';
import { useAuth } from './AuthProvider';

export type Api = <T>(
  path: string,
  options?: Omit<RequestOptions, 'token'>,
) => Promise<T>;

/** Client da API com o token da sessão. Sessão inválida volta para o login. */
export function useApi(): Api {
  const { token, signOut } = useAuth();
  return useCallback(
    async <T,>(path: string, options?: Omit<RequestOptions, 'token'>) => {
      try {
        return await apiRequest<T>(path, { ...options, token });
      } catch (error) {
        if (error instanceof ApiError && error.isAuthError) {
          void signOut(error.message);
        }
        throw error;
      }
    },
    [signOut, token],
  );
}
