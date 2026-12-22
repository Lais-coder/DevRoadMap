/**
 * Client HTTP da API do DevRoadmap.
 *
 * A URL base vem de EXPO_PUBLIC_API_URL. Ela é embutida no app, então nunca
 * coloque segredos em variáveis EXPO_PUBLIC_*.
 * - Web e simulador iOS: http://localhost:3333/api (padrão)
 * - Emulador Android: http://10.0.2.2:3333/api
 * - Celular físico: http://<IP-do-computador-na-rede>:3333/api
 */
const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3333/api'
).replace(/\/+$/, '');

const NETWORK_ERROR_MESSAGE =
  'Não foi possível conectar ao servidor. Verifique sua conexão e se a API está rodando.';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** Sessão inválida/expirada (401) ou conta desativada/sem permissão (403). */
  get isAuthError() {
    return this.status === 401 || this.status === 403;
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
}

/** A API do Nest devolve `message` como texto ou como lista de erros de validação. */
function extractMessage(payload: unknown, status: number) {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const { message } = payload as { message: unknown };
    if (Array.isArray(message) && message.length > 0) {
      return message.map(String).join('\n');
    }
    if (typeof message === 'string' && message) {
      return message;
    }
  }
  return status >= 500
    ? 'O servidor encontrou um erro. Tente novamente em instantes.'
    : 'Não foi possível concluir a solicitação.';
}

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0);
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      // A API usa `null` nos campos vazios; no app, eles são `undefined`.
      payload = JSON.parse(text, (_key, value) => value ?? undefined);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(extractMessage(payload, response.status), response.status);
  }

  return payload as T;
}
