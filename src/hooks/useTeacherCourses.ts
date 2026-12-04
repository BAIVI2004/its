import { useEffect, useState } from 'react';
import { useSession } from '@/hooks/useSession';
import { ApiError } from '@/services/api.client';
import { getMyCourseOfferings } from '@/services/courses.service';
import { CourseOffering } from '@/types/courses';

/**
 * Carga las materias del docente logueado.
 *
 * Devuelve `{ courses, isLoading, error, reload }`. Si el servidor responde 401
 * (token vencido) cierra la sesión automáticamente.
 */
export function useTeacherCourses() {
  const { token, signOut } = useSession();
  const [courses, setCourses] = useState<CourseOffering[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    if (!token) return;
    try {
      setError('');
      setIsLoading(true);
      setCourses(await getMyCourseOfferings(token));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        await signOut();
        return;
      }
      setError(e instanceof Error ? e.message : 'Error de conexión');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  return { courses, isLoading, error, reload: load };
}