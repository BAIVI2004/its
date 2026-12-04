import { apiRequest } from '@/services/api.client';
import type {
  CheckInAttempt,
  CheckInQrToken,
  CheckInWindow,
  OpenCheckInWindowInput,
} from '@/types/checkin';

/**
 * Normaliza la ventana: el backend puede devolver la ventana sola, `null`,
 * o `{ window, counters }`. Se aceptan las tres formas.
 */
function normalizeWindow(data: unknown): CheckInWindow | null {
  if (!data || typeof data !== 'object') return null;

  const record = data as Record<string, unknown>;
  const nested = record.window;

  if (nested === null) return null;
  if (nested && typeof nested === 'object') {
    const window = nested as CheckInWindow;
    return {
      ...window,
      counters: (record.counters as CheckInWindow['counters']) ?? window.counters,
    };
  }

  return record as CheckInWindow;
}

/** El listado de intentos puede venir como array o dentro de un envoltorio. */
function normalizeAttempts(data: unknown): CheckInAttempt[] {
  if (Array.isArray(data)) return data as CheckInAttempt[];
  if (!data || typeof data !== 'object') return [];

  const record = data as Record<string, unknown>;
  for (const key of ['items', 'checkIns', 'checkins', 'attempts', 'records']) {
    const value = record[key];
    if (Array.isArray(value)) return value as CheckInAttempt[];
  }
  return [];
}

/** `GET /class-sessions/:id/check-in-window` — ventana abierta o `null`. */
export async function getCheckInWindow(
  classSessionId: string,
  token: string,
): Promise<CheckInWindow | null> {
  const data = await apiRequest<unknown>(
    `/class-sessions/${classSessionId}/check-in-window`,
    { token },
  );
  return normalizeWindow(data);
}

/** `POST /class-sessions/:id/check-in-window` — abre (o reemplaza) la ventana. */
export async function openCheckInWindow(
  classSessionId: string,
  body: OpenCheckInWindowInput,
  token: string,
): Promise<CheckInWindow | null> {
  const data = await apiRequest<unknown>(
    `/class-sessions/${classSessionId}/check-in-window`,
    { method: 'POST', body, token },
  );
  return normalizeWindow(data);
}

/** `PATCH /class-sessions/:id/check-in-window/close` — cierra la ventana. */
export async function closeCheckInWindow(
  classSessionId: string,
  token: string,
): Promise<CheckInWindow | null> {
  const data = await apiRequest<unknown>(
    `/class-sessions/${classSessionId}/check-in-window/close`,
    { method: 'PATCH', token },
  );
  return normalizeWindow(data);
}

/**
 * `GET /class-sessions/:id/check-in-window/qr` — token vigente del QR.
 *
 * El servidor rota el token cada `rotationSeconds`; hay que volver a pedirlo al
 * vencer (acepta además el token del paso anterior durante la transición).
 */
export async function getCheckInQrToken(
  classSessionId: string,
  token: string,
): Promise<CheckInQrToken> {
  const data = await apiRequest<unknown>(
    `/class-sessions/${classSessionId}/check-in-window/qr`,
    { token },
  );

  if (typeof data === 'string') return { token: data };

  const record = (data ?? {}) as Record<string, unknown>;
  const value = record.token ?? record.qr ?? record.value;

  if (typeof value !== 'string' || value === '') {
    throw new Error('El servidor no devolvió un token de QR válido.');
  }

  const expiresAt = typeof record.expiresAt === 'string' ? record.expiresAt : undefined;
  return { token: value, expiresAt };
}

/** `GET /class-sessions/:id/check-in-window/check-ins` — intentos registrados. */
export async function listCheckIns(
  classSessionId: string,
  token: string,
): Promise<CheckInAttempt[]> {
  const data = await apiRequest<unknown>(
    `/class-sessions/${classSessionId}/check-in-window/check-ins`,
    { token },
  );
  return normalizeAttempts(data);
}
