import { StyleSheet, Text } from 'react-native';
import { Card } from '@/components/Card';
import { theme } from '@/constants/theme';
import { ClassSession } from '@/types/attendance';

/** Convierte `YYYY-MM-DD...` en `DD/MM/YYYY` sin pasar por Date (evita desfases de zona horaria). */
function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

type Props = {
  session: ClassSession;
  /** Cuando se recibe, la tarjeta navega (por ejemplo al check-in de la clase). */
  onPress?: () => void;
};

/** Tarjeta de una clase del historial: fecha, estado (abierta/cerrada) y tema. */
export function ClassSessionCard({ session, onPress }: Props) {
  const open = session.status === 'OPEN';

  return (
    <Card onPress={onPress}>
      <Text style={styles.date}>{formatDate(session.date)}</Text>
      <Text style={[styles.badge, { color: open ? theme.colors.primary : theme.colors.muted }]}>
        {open ? 'Abierta' : 'Cerrada'}
      </Text>
      <Text style={styles.topic}>{session.topic ?? 'Sin tema'}</Text>
      {onPress ? <Text style={styles.action}>Ver detalle →</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  date: { fontSize: theme.typography.subtitle, fontWeight: '700', color: theme.colors.text },
  badge: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  topic: { fontSize: theme.typography.body, color: theme.colors.muted, marginTop: theme.spacing.xs },
  action: {
    marginTop: theme.spacing.sm,
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.primary,
  },
});
