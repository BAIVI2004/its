/** URL base del backend. Viene de `EXPO_PUBLIC_API_URL` (archivo `.env`). */
const API_URL = process.env.EXPO_PUBLIC_API_URL;

/** Tiempo máximo de espera por request antes de abortar. */
const DEFAULT_TIMEOUT_MS = 15000;

/** Error de la API con el `status` HTTP (0 = no hubo respuesta: red, timeout o configuración). */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/** Opciones de `apiRequest`. `token` agrega el header `Authorization: Bearer`. */
type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  timeoutMs?: number;
};

/**
 * Cliente HTTP único de la app.
 *
 * El backend GITS responde con un sobre `{ success, data, timestamp }` en los
 * casos exitosos y `{ success, statusCode, error, message, timestamp }` en los
 * errores, por eso se devuelve `json.data` y se lanza `ApiError` con el status.
 */
export async function apiRequest<T>(path: string, options: Options = {}): Promise<T> {
  const { method = 'GET', body, token, timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  if (!API_URL) {
    throw new ApiError(
      'Falta configurar EXPO_PUBLIC_API_URL. Copiá .env.example a .env y reiniciá el servidor.',
      0,
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    const aborted = e instanceof Error && e.name === 'AbortError';
    throw new ApiError(
      aborted
        ? 'El servidor tardó demasiado en responder. Intentá de nuevo.'
        : 'No se pudo conectar con el servidor. Revisá tu conexión.',
      0,
    );
  } finally {
    clearTimeout(timer);
  }

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const rawMessage = json?.message;
    const message = Array.isArray(rawMessage) ? rawMessage.join(', ') : rawMessage;
    throw new ApiError(message ?? 'Error del servidor', res.status);
  }

  return json?.data as T;
}
