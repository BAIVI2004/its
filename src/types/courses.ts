/** Turno de cursada. */
export type Shift = 'MORNING' | 'AFTERNOON' | 'EVENING' | 'VIRTUAL' | 'MIXED';

/** Materia del plan de estudios. */
export type Subject = {
  id: string;
  name: string;
  code: string;
  year: number;
  semester?: number;
  career?: { id: string; name: string };
};

/**
 * Dictado de una materia: la instancia que el profesor ve y sobre la que se
 * toma asistencia. Refleja `CourseOfferingResponseDto` del backend GITS.
 */
export type CourseOffering = {
  id: string;
  commission: string;
  shift: Shift;
  /** 1 = lunes … 7 = domingo. */
  dayOfWeek: number | null;
  /** Hora de inicio en formato `HH:mm`. */
  startTime: string | null;
  /** Hora de fin en formato `HH:mm`. */
  endTime: string | null;
  classroom: string | null;
  maxCapacity: number | null;
  isActive: boolean;
  subject: Subject;
  academicYear: { id: string; year: number; name: string };
};
