import { useEffect, useState } from 'react';
import { useSession } from '@/hooks/useSession';
import { ApiError } from '@/services/api.client';
import { getClassSessions } from '@/services/attendance.service';
import { ClassSession } from '@/types/attendance';

/**
 * Carga el historial de clases de un dictado.
 *
 * Devuelve `{ sessions, isLoading, error, reload }`. Si el servidor responde 401
 * (token vencido) cierra la sesión automáticamente.
 */
export function useClassSessions(courseOfferingId: string) {
  const { token, signOut } = useSession();
  const [sessions, setSessions] = useState<ClassSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    if (!token) return;
    try {
      setError('');
      setIsLoading(true);
      setSessions(await getClassSessions(courseOfferingId, token));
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

  return { sessions, isLoading, error, reload: load };
}