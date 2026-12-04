import { ActivityIndicator, View } from 'react-native';
import { Redirect, Stack } from 'expo-router';
import { homeFor } from '@/features/auth/homeRoute';
import { useSession } from '@/hooks/useSession';
import { theme } from '@/constants/theme';

/** Guardia del área del alumno: solo entra un usuario con rol STUDENT. */
export default function StudentLayout() {
  const { user, isLoading } = useSession();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }
  if (!user) return <Redirect href="/login" />;
  if (user.role !== 'STUDENT') return <Redirect href={homeFor(user.role)} />;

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
