import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/Card';
import { FeedbackState } from '@/components/FeedbackState';
import { StatusBadge } from '@/components/StatusBadge';
import { useStudentAttendance } from '@/hooks/useStudentData';
import { STATUS_LABELS, type AttendanceStatus } from '@/types/attendance';
import { theme } from '@/constants/theme';

function formatDate(iso?: string) {
  if (!iso) return 'Sin fecha';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

/** "Mi asistencia": totales por estado y registros (`GET /students/me/attendance`). */
export default function StudentHistory() {
  const { data, isLoading, error, reload } = useStudentAttendance();

  if (isLoading && data.items.length === 0 && !error) {
    return <FeedbackState loading title="Cargando asistencia..." />;
  }
  if (error) {
    return (
      <FeedbackState
        title="No se pudo cargar tu asistencia"
        description={error}
        actionLabel="Reintentar"
        onAction={reload}
      />
    );
  }

  const sorted = [...data.items].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={sorted}
      keyExtractor={(i) => i.id}
      refreshing={isLoading}
      onRefresh={reload}
      ListHeaderComponent={
        <View style={styles.summary}>
          {(Object.keys(data.totals) as AttendanceStatus[]).map((st) => (
            <View key={st} style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{data.totals[st]}</Text>
              <Text style={styles.summaryLabel}>{STATUS_LABELS[st]}</Text>
            </View>
          ))}
        </View>
      }
      ListEmptyComponent={<Text style={styles.meta}>Todavía no tenés asistencias registradas.</Text>}
      renderItem={({ item }) => (
        <Card>
          <Text style={styles.course}>{item.courseName ?? 'Clase'}</Text>
          <Text style={styles.meta}>
            {formatDate(item.date)}
            {item.topic ? ` · ${item.topic}` : ''}
          </Text>
          <StatusBadge status={item.status} />
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md },
  summary: { flexDirection: 'row', gap: theme.spacing.sm, marginBottom: theme.spacing.md },
  summaryItem: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  summaryNumber: { fontSize: 22, fontWeight: '700', color: theme.colors.text },
  summaryLabel: { fontSize: 11, color: theme.colors.muted },
  course: { fontSize: theme.typography.subtitle, fontWeight: '600', color: theme.colors.text },
  meta: { color: theme.colors.muted, marginVertical: theme.spacing.xs },
});
