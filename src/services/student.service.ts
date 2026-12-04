import { ApiError, apiRequest } from '@/services/api.client';
import type {
  AcademicRecord,
  OpenCheckIn,
  StudentAttendanceSummary,
  StudentCheckInResult,
  StudentCourse,
} from '@/types/student';
import type { AttendanceStatus } from '@/types/attendance';

/**
 * Servicio del alumno: endpoints del grupo "Student portal" del Swagger.
 *
 *   GET  /students/me/enrollments       → materias en las que está inscripto
 *   GET  /students/me/attendance        → { totals, records }
 *   GET  /students/me/academic-history  → cursadas con notas
 *   GET  /students/me/check-in/open     → clases con check-in abierto
 *   POST /students/me/check-in          → { token, classSessionId?, latitude?, longitude?, accuracyMeters? }
 *
 * El Swagger no detalla la forma de `records` ni de `check-in/open` (aparecen
 * como `{}`), por eso esas respuestas se leen con funciones tolerantes.
 */

const DAYS = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown): string | undefined => (typeof v === 'string' && v !== '' ? v : undefined);
const num = (v: unknown): number | null => {
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

/** Devuelve el arreglo de una respuesta, ya sea directa o dentro de `items`/`data`/`records`. */
function asArray(data: unknown, keys: string[] = ['items', 'data', 'records']): Obj[] {
  let list: unknown = data;
  if (isObj(list)) {
    for (const k of keys) {
      if (Array.isArray(list[k as keyof typeof list])) {
        list = list[k as keyof typeof list];
        break;
      }
    }
  }
  return Array.isArray(list) ? list.filter(isObj) : [];
}

function schedule(offering: Obj): string | undefined {
  const day = num(offering.dayOfWeek);
  const start = str(offering.startTime);
  const end = str(offering.endTime);
  const parts = [
    [day ? DAYS[day] : '', start && end ? `${start}–${end}` : ''].filter(Boolean).join(' '),
    str(offering.classroom),
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : undefined;
}

/** Materias del alumno (inscripciones activas). */
export async function getMyCourses(token: string): Promise<StudentCourse[]> {
  const data = await apiRequest<unknown>('/students/me/enrollments', { token });
  return asArray(data).map((row, i) => {
    const offering = isObj(row.courseOffering) ? row.courseOffering : {};
    const subject = isObj(offering.subject) ? offering.subject : {};
    const teacher = isObj(offering.teacher) ? offering.teacher : null;
    return {
      id: str(row.id) ?? String(i),
      courseOfferingId: str(row.courseOfferingId) ?? str(offering.id) ?? '',
      name: str(subject.name) ?? 'Materia',
      code: str(subject.code),
      commission: str(offering.commission),
      shift: str(offering.shift),
      teacherName: teacher
        ? [str(teacher.firstName), str(teacher.lastName)].filter(Boolean).join(' ') || undefined
        : undefined,
      schedule: schedule(offering),
      condition: str(row.condition),
      courseAverage: num(row.courseAverage),
    };
  });
}

/** Historial de asistencia propio (opcionalmente de una sola cursada). */
export async function getMyAttendance(
  token: string,
  courseOfferingId?: string,
): Promise<StudentAttendanceSummary> {
  const query = courseOfferingId ? `?courseOfferingId=${encodeURIComponent(courseOfferingId)}` : '';
  const data = await apiRequest<unknown>(`/students/me/attendance${query}`, { token });
  const root = isObj(data) ? data : {};
  const t = isObj(root.totals) ? root.totals : {};
  const totals: Record<AttendanceStatus, number> = {
    PRESENT: num(t.PRESENT) ?? 0,
    ABSENT: num(t.ABSENT) ?? 0,
    LATE: num(t.LATE) ?? 0,
    JUSTIFIED: num(t.JUSTIFIED) ?? 0,
  };
  const items = asArray(root.records ?? data).map((row, i) => {
    const session = isObj(row.classSession) ? row.classSession : {};
    const offering = isObj(session.courseOffering)
      ? session.courseOffering
      : isObj(row.courseOffering)
        ? row.courseOffering
        : {};
    const subject = isObj(offering.subject) ? offering.subject : {};
    return {
      id: str(row.id) ?? String(i),
      date: str(session.date) ?? str(row.date) ?? str(row.createdAt),
      courseName: str(subject.name) ?? str(row.subjectName) ?? str(row.courseName),
      topic: str(session.topic) ?? str(row.topic) ?? null,
      status: str(row.status) ?? 'ABSENT',
    };
  });
  return { totals, items };
}

/** Clases con check-in abierto para este alumno. */
export async function getOpenCheckIns(token: string): Promise<OpenCheckIn[]> {
  const data = await apiRequest<unknown>('/students/me/check-in/open', { token });
  return asArray(data).map((row, i) => {
    const session = isObj(row.classSession) ? row.classSession : row;
    const offering = isObj(row.courseOffering)
      ? row.courseOffering
      : isObj(session.courseOffering)
        ? session.courseOffering
        : {};
    const subject = isObj(offering.subject) ? offering.subject : {};
    return {
      id: str(row.id) ?? String(i),
      classSessionId: str(row.classSessionId) ?? str(session.id),
      courseName: str(subject.name) ?? str(row.subjectName) ?? str(row.courseName),
      topic: str(session.topic) ?? str(row.topic) ?? null,
    };
  });
}

/** Historial académico: cursadas con evaluaciones y notas publicadas. */
export async function getAcademicHistory(token: string): Promise<AcademicRecord[]> {
  const data = await apiRequest<unknown>('/students/me/academic-history', { token });
  return asArray(data).map((row, i) => {
    const subject = isObj(row.subject) ? row.subject : {};
    const year = isObj(row.academicYear) ? row.academicYear : {};
    const evaluations = (Array.isArray(row.evaluations) ? row.evaluations : [])
      .filter(isObj)
      .map((ev, j) => {
        const grade = isObj(ev.grade) ? ev.grade : null;
        return {
          id: str(ev.id) ?? String(j),
          name: str(ev.name) ?? 'Evaluación',
          kind: str(ev.kind),
          maxScore: num(ev.maxScore) ?? undefined,
          score: grade ? num(grade.score) : null,
          isAbsent: grade ? grade.isAbsent === true : false,
        };
      });
    return {
      id: str(row.enrollmentId) ?? String(i),
      subjectName: str(subject.name) ?? 'Materia',
      year: num(year.year) ?? undefined,
      commission: str(row.commission),
      condition: str(row.condition),
      finalGrade: num(row.finalGrade),
      courseAverage: num(row.courseAverage),
      evaluations,
    };
  });
}

/**
 * Registra la asistencia con el texto del QR (`POST /students/me/check-in`).
 * La API acepta además ubicación (`latitude`, `longitude`, `accuracyMeters`) para
 * los modos GEO y QR_GEO; esta versión envía solo el token (modo QR).
 * Si el servidor rechaza el intento (4xx, salvo 401) se devuelve `accepted: false`
 * con el mensaje del servidor.
 */
export async function checkInWithQr(
  qrToken: string,
  token: string,
  classSessionId?: string,
): Promise<StudentCheckInResult> {
  try {
    const data = await apiRequest<unknown>('/students/me/check-in', {
      method: 'POST',
      body: { token: qrToken, ...(classSessionId ? { classSessionId } : {}) },
      token,
    });
    const rec = isObj(data) ? data : {};
    const status = str(rec.status);
    const rejected = status === 'REJECTED';
    return {
      accepted: !rejected,
      status,
      message: rejected
        ? (str(rec.reason) ?? 'El servidor rechazó el registro.')
        : '¡Asistencia registrada!',
    };
  } catch (e) {
    if (e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 401) {
      return { accepted: false, message: e.message };
    }
    throw e;
  }
}
