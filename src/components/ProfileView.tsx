import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { useSession } from '@/hooks/useSession';
import { theme } from '@/constants/theme';

const ROLE_LABELS: Record<string, string> = {
  TEACHER: 'Docente',
  STUDENT: 'Estudiante',
  ADMIN: 'Administrador',
  ACADEMIC: 'Académico',
};

/** Pestaña "Perfil" compartida por docentes y alumnos: datos de la cuenta y cierre de sesión. */
export function ProfileView() {
  const { user, signOut } = useSession();
  if (!user) return null;

  const fullName = user.profile
    ? `${user.profile.firstName} ${user.profile.lastName}`
    : user.email;

  return (
    <Screen scroll>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{fullName.slice(0, 1).toUpperCase()}</Text>
      </View>
      <Text style={styles.name}>{fullName}</Text>
      <Text style={styles.role}>{ROLE_LABELS[user.role] ?? user.role}</Text>

      <Card>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user.email}</Text>
      </Card>

      <AppButton title="Cerrar sesión" variant="danger" onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignSelf: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.md,
  },
  avatarText: { color: theme.colors.onPrimary, fontSize: 34, fontWeight: '700' },
  name: {
    textAlign: 'center',
    fontSize: theme.typography.subtitle,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: theme.spacing.sm,
  },
  role: { textAlign: 'center', color: theme.colors.muted, marginBottom: theme.spacing.lg },
  label: { fontSize: 13, color: theme.colors.muted },
  value: { fontSize: theme.typography.body, color: theme.colors.text, marginTop: 2 },
});
