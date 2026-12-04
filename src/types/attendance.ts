/** Estados posibles de asistencia de un estudiante en una clase. */
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'JUSTIFIED';

/** Clase concreta de un dictado. `OPEN` permite tomar asistencia y abrir check-in. */
export type ClassSession = {
  id: string;
  courseOfferingId: string;
  date: string;
  topic: string | null;
  notes: string | null;
  status: 'OPEN' | 'CLOSED';
};

/** Registro individual que se envía en la carga masiva de asistencia. */
export type AttendanceRecordInput = {
  studentId: string;
  status: AttendanceStatus;
  observation?: string;
};

/** Etiquetas en español de cada estado de asistencia. */
export const STATUS_LABELS: Record<AttendanceStatus, string> = {
  PRESENT: 'Presente',
  ABSENT: 'Ausente',
  LATE: 'Tarde',
  JUSTIFIED: 'Justificado',
};

/**
 * Registro de asistencia de un estudiante en una clase, tal como lo lista
 * `GET /class-sessions/:id/attendance`. Todos los campos son opcionales porque
 * la forma exacta de la respuesta no está confirmada (ver `normalizeRecords`).
 */
export type AttendanceRecord = {
  id?: string;
  studentId: string;
  status: AttendanceStatus;
  observation?: string | null;
  method?: string | null;
  student?: { firstName?: string; lastName?: string; studentNumber?: string };
};
