import { createContext, PropsWithChildren, useEffect, useState } from 'react';
import { getMe, login } from '@/services/auth.service';
import { deleteToken, getToken, saveToken } from '@/services/storage';
import { LoginCredentials, User } from '@/types/auth';

type SessionContextValue = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signOut: () => Promise<void>;
};

/** Contexto con la sesión actual. Se consume mediante el hook `useSession`. */
/** La app solo atiende a docentes y estudiantes. */
function isSupportedRole(role: string) {
  return role === 'TEACHER' || role === 'STUDENT';
}

export const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Mantiene la sesión del docente.
 *
 * Al montarse intenta restaurarla: lee el token guardado, consulta `/auth/me`
 * y valida que el rol sea TEACHER; si algo falla, borra el token. Mientras
 * tanto `isLoading` es true para que las rutas no redirijan antes de tiempo.
 * `signIn` guarda el token de forma segura y `signOut` lo elimina.
 */
export function SessionProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await getToken();
        if (!stored) return;
        const me = await getMe(stored);
        if (!isSupportedRole(me.role)) throw new Error('Rol no permitido');
        setToken(stored);
        setUser(me);
      } catch {
        await deleteToken();
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function signIn(credentials: LoginCredentials) {
    const { accessToken, user } = await login(credentials);
    if (!isSupportedRole(user.role)) {
      throw new Error('Esta app es para docentes y estudiantes. Tu rol no tiene acceso.');
    }
    await saveToken(accessToken);
    setToken(accessToken);
    setUser(user);
  }

  async function signOut() {
    await deleteToken();
    setToken(null);
    setUser(null);
  }

  return (
    <SessionContext.Provider value={{ user, token, isLoading, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}