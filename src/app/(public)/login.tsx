import { AppButton } from '@/components/AppButton';
import { Screen } from '@/components/Screen';
import { theme } from '@/constants/theme';
import { homeFor } from '@/features/auth/homeRoute';
import { useSession } from '@/hooks/useSession';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';

/**
 * Pantalla de inicio de sesión.
 *
 * Valida lo mínimo en el cliente (email no vacío y contraseña de 6+ caracteres)
 * y delega en `signIn`. Si ya hay usuario, redirige según el rol.
 * Admite los roles TEACHER y STUDENT y redirige a la pantalla de cada uno;
 * otros roles reciben un mensaje de error.
 */
export default function LoginScreen() {
  const { user, signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Redirect href={homeFor(user.role)} />;

  const canSubmit = email.trim() !== '' && password.length >= 6 && !submitting;

  async function handleSubmit() {
    try {
      setError('');
      setSubmitting(true);
      await signIn({ email: email.trim(), password });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error de conexión');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen edges={['top', 'bottom']} padded={false} contentContainerStyle={styles.container}>
      <Text style={styles.brand}>ITS</Text>
      <Text style={styles.title}>Iniciar sesión</Text>
      <Text style={styles.subtitle}>Docentes y estudiantes del ITS</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {error !== '' && <Text style={styles.error}>{error}</Text>}
      <AppButton
        title="Ingresar"
        onPress={handleSubmit}
        loading={submitting}
        disabled={!canSubmit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', padding: theme.spacing.lg },
  title: {
    fontSize: theme.typography.title,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  brand: { fontSize: 40, fontWeight: '800', color: theme.colors.primary, marginBottom: theme.spacing.xs },
  subtitle: { color: theme.colors.muted, marginBottom: theme.spacing.lg, marginTop: -theme.spacing.md },
  error: { color: theme.colors.danger, marginBottom: theme.spacing.sm },
});
