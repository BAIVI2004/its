/**
 * Contratos del autoregistro de asistencia ("check-in") del backend GITS.
 *
 * El docente abre una ventana para una clase y muestra un QR rotativo; cada
 * estudiante lo escanea desde su propia app (`POST /students/me/check-in`).
 *
 * Las respuestas de lectura de ventana no están tipadas en el Swagger, por eso
 * los campos son opcionales y se normalizan en `checkin.service.ts`.
 */
export type CheckInMode = 'QR' | 'GEO' | 'QR_GEO';

export type CheckInCounters = {
  accepted?: number;
  rejected?: number;
  total?: number;
  pending?: number;
};

export type CheckInWindow = {
  id?: string;
  windowId?: string;
  classSessionId?: string;
  mode?: CheckInMode;
  status?: 'OPEN' | 'CLOSED' | string;
  openedAt?: string;
  expiresAt?: string;
  closedAt?: string;
  /** Cada cuántos segundos cambia el token del QR. */
  rotationSeconds?: number;
  durationMinutes?: number;
  lateAfterMinutes?: number;
  counters?: CheckInCounters;
  accepted?: number;
  rejected?: number;
  total?: number;
  acceptedCount?: number;
  rejectedCount?: number;
  totalCount?: number;
  /** Algunas respuestas anidan la ventana y los contadores por separado. */
  window?: CheckInWindow | null;
};

export type CheckInQrToken = {
  /** Contenido exacto que debe codificarse en el QR: `GITS1.<windowId>.<step>.<firma>`. */
  token: string;
  expiresAt?: string;
};

export type CheckInAttemptStatus = 'ACCEPTED' | 'REJECTED' | string;

export type CheckInAttempt = {
  id?: string;
  studentId?: string;
  studentName?: string;
  student?: { firstName?: string; lastName?: string; studentNumber?: string };
  status?: CheckInAttemptStatus;
  reason?: string | null;
  method?: string;
  at?: string;
  createdAt?: string;
};

export type OpenCheckInWindowInput = {
  mode: CheckInMode;
  durationMinutes?: number;
  rotationSeconds?: number;
  lateAfterMinutes?: number;
  latitude?: number;
  longitude?: number;
  radiusMeters?: number;
};

/** Valores que usa la pantalla por defecto (la API acepta 1–240 min y 5–300 s). */
export const DEFAULT_CHECK_IN: Required<
  Pick<OpenCheckInWindowInput, 'mode' | 'durationMinutes' | 'rotationSeconds' | 'lateAfterMinutes'>
> = {
  mode: 'QR',
  durationMinutes: 15,
  rotationSeconds: 30,
  lateAfterMinutes: 10,
};
