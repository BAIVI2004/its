import { useEffect, useState } from 'react';
import { useSession } from '@/hooks/useSession';
import { ApiError } from '@/services/api.client';
import { getCourseStudents } from '@/services/courses.service';
import { EnrolledStudent } from '@/types/students';

/**
 * Carga los estudiantes inscriptos en un dictado.
 *
 * Devuelve `{ students, isLoading, error, reload }`. Si el servidor responde 401
 * (token vencido) cierra la sesión automáticamente.
 */
export function useCourseStudents(courseOfferingId: string) {
  const { token, signOut } = useSession();
  const [students, setStudents] = useState<EnrolledStudent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    if (!token) return;
    try {
      setError('');
      setIsLoading(true);
      setStudents(await getCourseStudents(courseOfferingId, token));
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
  }, [token, courseOfferingId]);

  return { students, isLoading, error, reload: load };
}