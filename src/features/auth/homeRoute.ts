import type { Role } from '@/types/auth';

/**
 * Pantalla de inicio según el rol: docentes a sus materias, alumnos a su panel.
 * Cualquier otro rol vuelve al login (la app no lo admite).
 */
export function homeFor(role: Role | undefined) {
  if (role === 'TEACHER') return '/courses' as const;
  if (role === 'STUDENT') return '/student' as const;
  return '/login' as const;
}
