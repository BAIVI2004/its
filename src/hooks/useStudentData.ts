import { useApiQuery } from '@/hooks/useApiQuery';
import {
  getAcademicHistory,
  getMyAttendance,
  getMyCourses,
  getOpenCheckIns,
} from '@/services/student.service';
import { getClassAttendance } from '@/services/attendance.service';
import type { StudentAttendanceSummary } from '@/types/student';

const EMPTY_SUMMARY: StudentAttendanceSummary = {
  totals: { PRESENT: 0, ABSENT: 0, LATE: 0, JUSTIFIED: 0 },
  items: [],
};

/** Materias (inscripciones activas) del alumno logueado. */
export const useStudentCourses = () => useApiQuery(getMyCourses, [], []);

/** Historial de asistencia del alumno (totales + registros). */
export const useStudentAttendance = () =>
  useApiQuery((token) => getMyAttendance(token), [], EMPTY_SUMMARY);

/** Clases con check-in abierto ahora mismo. */
export const useOpenCheckIns = () => useApiQuery(getOpenCheckIns, [], []);

/** Notas y condición por cursada. */
export const useAcademicHistory = () => useApiQuery(getAcademicHistory, [], []);

/** Asistencia cargada de una clase (vista docente). */
export const useClassAttendance = (sessionId: string) =>
  useApiQuery((token) => getClassAttendance(sessionId, token), [sessionId], []);
