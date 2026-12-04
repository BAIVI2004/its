import { ActivityIndicator, View } from 'react-native';
import { Redirect, Stack } from 'expo-router';
import { homeFor } from '@/features/auth/homeRoute';
import { useSession } from '@/hooks/useSession';
import { theme } from '@/constants/theme';

/**
 * Guardia y navegación del grupo `(teacher)`.
 *
 * - Mientras se restaura la sesión muestra un spinner.
 * - Sin usuario redirige a `/login`; con otro rol, a su propia pantalla.
 * - Es un Stack CON encabezado: cada pantalla que se abre encima de las
 *   pestañas muestra la flecha de "volver" (y el gesto/botón atrás del
 *   teléfono funciona). Solo las pestañas ocultan este encabezado porque
 *   ya tienen el suyo.
 */
export default function TeacherLayout() {
  const { user, isLoading } = useSession();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }
  if (!user) return <Redirect href="/login" />;
  if (user.role !== 'TEACHER') return <Redirect href={homeFor(user.role)} />;

  return (
    <Stack
      screenOptions={{
        headerBackTitle: 'Atrás',
        headerTintColor: theme.colors.primary,
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTitleStyle: { color: theme.colors.text },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
