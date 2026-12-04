import { useContext } from 'react';
import { SessionContext } from '@/providers/SessionProvider';

/** Acceso tipado a la sesión. Falla con un error claro si se usa fuera del `SessionProvider`. */
export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession debe usarse dentro de SessionProvider');
  return ctx;
}