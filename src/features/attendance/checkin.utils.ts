import type { CheckInAttempt, CheckInWindow } from '@/types/checkin';

/**
 * Los tokens de autoregistro del GITS tienen la forma
 * `GITS1.<windowId>.<step>.<firma>` (ver StudentCheckInDto en el Swagger).
 */
export type ParsedCheckInToken = {
  raw: string;
  windowId: string;
  step: string;
};

export function parseCheckInToken(value: string): ParsedCheckInToken | null {
  const raw = value.trim();
  const parts = raw.split('.');
  if (parts.length < 4) return null;

  const [prefix, windowId, step] = parts;
  if (prefix !== 'GITS1' || !windowId || !step) return null;

  return { raw, windowId, step };
}

/** Id de la ventana, tolerando respuestas anidadas. */
export function readWindowId(window: CheckInWindow | null | undefined): string | null {
  if (!window) return null;
  if (typeof window.id === 'string') return window.id;
  if (typeof window.windowId === 'string') return window.windowId;
  return window.window ? readWindowId(window.window) : null;
}

export type CheckInCountersView = {
  accepted: number | null;
  rejected: number | null;
  total: number | null;
};

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Los contadores pueden venir en la ventana, en `counters` o aplanados. */
export function readCounters(window: CheckInWindow | null): CheckInCountersView {
  const counters = window?.counters ?? {};
  return {
    accepted: asNumber(counters.accepted ?? window?.accepted ?? window?.acceptedCount),
    rejected: asNumber(counters.rejected ?? window?.rejected ?? window?.rejectedCount),
    total: asNumber(counters.total ?? window?.total ?? window?.totalCount),
  };
}

/** Nombre legible de un intento de check-in. */
export function describeAttempt(attempt: CheckInAttempt): string {
  const student = attempt.student;
  const fromParts =
    student?.lastName && student?.firstName
      ? `${student.lastName}, ${student.firstName}`
      : student?.firstName;
  return attempt.studentName ?? fromParts ?? attempt.studentId ?? 'Estudiante';
}

/** Etiqueta del estado de un intento. */
export function attemptLabel(status: string | undefined): string {
  if (status === 'ACCEPTED') return 'Aceptado';
  if (status === 'REJECTED') return 'Rechazado';
  return status ?? 'Sin estado';
}

/** Segundos restantes para que rote el QR (nunca negativo). */
export function secondsUntil(iso: string | undefined, now: number): number | null {
  if (!iso) return null;
  const target = Date.parse(iso);
  if (Number.isNaN(target)) return null;
  return Math.max(0, Math.ceil((target - now) / 1000));
}
