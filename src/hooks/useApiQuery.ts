import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@/hooks/useSession';
import { ApiError } from '@/services/api.client';

/**
 * Hook genérico de lectura: ejecuta `fetcher(token)` al montar (y cuando cambia
 * `deps`), expone `data / isLoading / error / reload` y cierra la sesión si el
 * servidor responde 401. Evita repetir el mismo try/catch en cada hook.
 */
export function useApiQuery<T>(
  fetcher: (token: string) => Promise<T>,
  deps: unknown[],
  initial: T,
) {
  const { token, signOut } = useSession();
  const [data, setData] = useState<T>(initial);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setError('');
      setStatus(null);
      setIsLoading(true);
      setData(await fetcher(token));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        await signOut();
        return;
      }
      if (e instanceof ApiError) setStatus(e.status);
      setError(e instanceof Error ? e.message : 'Error de conexión');
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, ...deps]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, isLoading, error, status, reload: load };
}
