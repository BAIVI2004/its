import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Card } from '@/components/Card';
import { FeedbackState } from '@/components/FeedbackState';
import { useAcademicHistory } from '@/hooks/useStudentData';
import { theme } from '@/constants/theme';

const CONDITIONS: Record<string, string> = {
  IN_PROGRESS: 'En curso',
  REGULAR: 'Regular',
  NOT_REGULAR: 'No regular',
  PROMOTED: 'Promocionado',
};

/** Notas y condición por cursada (`GET /students/me/academic-history`). Tiene botón de volver. */
export default function Grades() {
  const { data, isLoading, error, reload } = useAcademicHistory();
  const header = <Stack.Screen options={{ title: 'Mis notas' }} />;

  if (isLoading && data.length === 0) {
    return <>{header}<FeedbackState loading title="Cargando notas..." /></>;
  }
  if (error) {
    return (
      <>
        {header}
        <FeedbackState
          title="No se pudieron cargar tus notas"
          description={error}
          actionLabel="Reintentar"
          onAction={reload}
        />
      </>
    );
  }
  if (data.length === 0) {
    return <>{header}<FeedbackState title="Todavía no hay cursadas en tu historial" /></>;
  }

  return (
    <>
      {header}
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={data}
        keyExtractor={(r) => r.id}
        refreshing={isLoading}
        onRefresh={reload}
        renderItem={({ item }) => (
          <Card>
            <Text style={styles.name}>{item.subjectName}</Text>
            <Text style={styles.meta}>
              {[item.year, item.commission ? `Comisión ${item.commission}` : null]
                .filter(Boolean)
                .join(' · ')}
            </Text>
            <Text style={styles.condition}>
              {CONDITIONS[item.condition ?? ''] ?? item.condition ?? 'Sin condición'}
              {item.finalGrade != null ? ` · Nota final ${item.finalGrade}` : ''}
              {item.courseAverage != null ? ` · Promedio ${item.courseAverage}` : ''}
            </Text>
            {item.evaluations.map((ev) => (
              <View key={ev.id} style={styles.evalRow}>
                <Text style={styles.evalName}>{ev.name}</Text>
                <Text style={styles.evalScore}>
                  {ev.isAbsent ? 'Ausente' : ev.score != null ? `${ev.score}${ev.maxScore ? ` / ${ev.maxScore}` : ''}` : '—'}
                </Text>
              </View>
            ))}
          </Card>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md },
  name: { fontSize: theme.typography.subtitle, fontWeight: '700', color: theme.colors.text },
  meta: { color: theme.colors.muted },
  condition: { color: theme.colors.primary, fontWeight: '600', marginVertical: theme.spacing.xs },
  evalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  evalName: { color: theme.colors.text, flex: 1 },
  evalScore: { color: theme.colors.text, fontWeight: '600' },
});
