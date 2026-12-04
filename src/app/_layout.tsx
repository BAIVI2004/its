import { Stack } from 'expo-router';
import { SessionProvider } from '@/providers/SessionProvider';

/**
 * Layout raíz de la app (Expo Router).
 *
 * Envuelve todas las rutas con `SessionProvider` para que cualquier pantalla
 * pueda leer el usuario y el token con `useSession()`. Los headers se ocultan
 * acá porque cada grupo de rutas define el suyo.
 */
export default function RootLayout() {
  return (
    <SessionProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SessionProvider>
  );
}