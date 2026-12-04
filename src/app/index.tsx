import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { homeFor } from '@/features/auth/homeRoute';
import { useSession } from '@/hooks/useSession';
import { theme } from '@/constants/theme';

/**
 * Ruta `/`: decide a dónde ir. Mientras se restaura la sesión muestra un spinner;
 * sin usuario va al login y con usuario a la pantalla de su rol.
 */
export default function Index() {
  const { user, isLoading } = useSession();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }
  return <Redirect href={user ? homeFor(user.role) : '/login'} />;
}
