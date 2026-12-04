import type { AttendanceStatus } from '@/types/attendance';

/**
 * Tipos del lado del alumno, según el Swagger "Student portal" de la API.
 * Los campos opcionales son los que el servidor puede devolver vacíos.
 */

/** Inscripción activa del alumno a una cursada (`GET /students/me/enrollments`). */
export type StudentCourse = {
  /** id de la inscripción */
  id: string;
  courseOfferingId: string;
  name: string;
  code?: string;
  commission?: string;
  shift?: string;
  teacherName?: string;
  /** Ej: "Mar 19:00–22:00 · Lab 2" */
  schedule?: string;
  condition?: string;
  courseAverage?: number | null;
};

/** Una fila del historial de asistencia (`GET /students/me/attendance` → `records`). */
export type StudentAttendanceItem = {
  id: string;
  date?: string;
  courseName?: string;
  topic?: string | null;
  status: AttendanceStatus | string;
};

/** Respuesta completa del historial: totales por estado + registros. */
export type StudentAttendanceSummary = {
  totals: Record<AttendanceStatus, number>;
  items: StudentAttendanceItem[];
};

/** Clase con check-in abierto (`GET /students/me/check-in/open`). */
export type OpenCheckIn = {
  id: string;
  classSessionId?: string;
  courseName?: string;
  topic?: string | null;
};

/** Evaluación con su nota dentro de la cursada. */
export type StudentEvaluation = {
  id: string;
  name: string;
  kind?: string;
  maxScore?: number;
  score?: number | null;
  isAbsent?: boolean;
};

/** Cursada del historial académico (`GET /students/me/academic-history`). */
export type AcademicRecord = {
  id: string;
  subjectName: string;
  year?: number;
  commission?: string;
  condition?: string;
  finalGrade?: number | null;
  courseAverage?: number | null;
  evaluations: StudentEvaluation[];
};

/** Resultado de intentar registrarse con un QR. */
export type StudentCheckInResult = {
  accepted: boolean;
  status?: string;
  message: string;
};
