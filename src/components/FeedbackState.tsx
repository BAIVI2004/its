import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/constants/theme';

type Props = {
  title: string;
  description?: string;
  loading?: boolean;
  actionLabel?: string;
  onAction?: () => void;
};

/**
 * Estado a pantalla completa para carga, error o lista vacía.
 * Con `actionLabel` y `onAction` muestra además un botón (por ejemplo "Reintentar").
 */
export function FeedbackState({ title, description, loading, actionLabel, onAction }: Props) {
  return (
    <View style={styles.container}>
      {loading && <ActivityIndicator color={theme.colors.primary} style={styles.spinner} />}
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable style={styles.button} onPress={onAction}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: theme.spacing.lg, backgroundColor: theme.colors.background },
  spinner: { marginBottom: theme.spacing.md },
  title: { fontSize: theme.typography.subtitle, fontWeight: '600', color: theme.colors.text, textAlign: 'center' },
  description: { fontSize: theme.typography.body, color: theme.colors.muted, textAlign: 'center', marginTop: theme.spacing.xs },
  button: { marginTop: theme.spacing.md, backgroundColor: theme.colors.primary, borderRadius: theme.radius.md, paddingVertical: theme.spacing.sm, paddingHorizontal: theme.spacing.lg },
  buttonText: { color: theme.colors.onPrimary, fontWeight: '600' },
});