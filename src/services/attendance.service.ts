import { apiRequest } from './api.client';
import { AttendanceRecord, AttendanceRecordInput, ClassSession } from '@/types/attendance';

/** `POST /course-offerings/:id/class-sessions` — crea la clase del día (409 si ya existe). */
export const createClassSession = (
  courseOfferingId: string,
  body: { date: string; topic: string; notes?: string },
  token: string,
) =>
  apiRequest<ClassSession>(`/course-offerings/${courseOfferingId}/class-sessions`, {
    method: 'POST',
    body,
    token,
  });

/** `POST /class-sessions/:id/attendance/bulk` — guarda la asistencia de todos de una vez. */
export const markBulkAttendance = (
  sessionId: string,
  records: AttendanceRecordInput[],
  token: string,
) =>
  apiRequest<unknown>(`/class-sessions/${sessionId}/attendance/bulk`, {
    method: 'POST',
    body: { records },
    token,
  });

/** `PATCH /class-sessions/:id/close` — cierra la clase (también cierra su ventana de check-in). */
export const closeClassSession = (sessionId: string, token: string) =>
  apiRequest<ClassSession>(`/class-sessions/${sessionId}/close`, { method: 'PATCH', token });

/** `GET /course-offerings/:id/class-sessions` — historial de clases del dictado. */
export const getClassSessions = (courseOfferingId: string, token: string) =>
  apiRequest<ClassSession[]>(`/course-offerings/${courseOfferingId}/class-sessions`, { token });

/**
 * Lista la asistencia ya cargada de una clase (`GET /class-sessions/:id/attendance`).
 *
 * ENDPOINT SIN CONFIRMAR: no figuraba en el material original. Si el servidor
 * responde 404 la pantalla de detalle sigue funcionando sin esa lista.
 * Acepta tanto un arreglo directo como un objeto con `items`/`records`/`attendance`.
 */
export async function getClassAttendance(
  sessionId: string,
  token: string,
): Promise<AttendanceRecord[]> {
  const data = await apiRequest<unknown>(`/class-sessions/${sessionId}/attendance`, { token });
  return normalizeRecords(data);
}

function normalizeRecords(data: unknown): AttendanceRecord[] {
  let list: unknown = data;
  if (!Array.isArray(list) && list && typeof list === 'object') {
    const rec = list as Record<string, unknown>;
    list = rec.items ?? rec.records ?? rec.attendance ?? rec.attendances ?? [];
  }
  if (!Array.isArray(list)) return [];
  return list
    .filter((r): r is Record<string, unknown> => !!r && typeof r === 'object')
    .map((r) => ({
      id: typeof r.id === 'string' ? r.id : undefined,
      studentId: String(r.studentId ?? (r.student as { id?: string } | undefined)?.id ?? ''),
      status: (r.status as AttendanceRecord['status']) ?? 'ABSENT',
      observation: (r.observation as string | null | undefined) ?? null,
      method: (r.method as string | null | undefined) ?? null,
      student: r.student as AttendanceRecord['student'],
    }));
}
