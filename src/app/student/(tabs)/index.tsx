import { FlatList, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { FeedbackState } from '@/components/FeedbackState';
import { useSession } from '@/hooks/useSession';
import { useOpenCheckIns, useStudentCourses } from '@/hooks/useStudentData';
import { theme } from '@/constants/theme';

const SHIFTS: Record<string, string> = {
  MORNING: 'Mañana',
  AFTERNOON: 'Tarde',
  EVENING: 'Noche',
  VIRTUAL: 'Virtual',
  MIXED: 'Mixto',
};

/**
 * Inicio del alumno: saludo, aviso de clases con check-in abierto
 * (`GET /students/me/check-in/open`), acceso al escáner y sus materias
 * (`GET /students/me/enrollments`).
 */
export default function StudentHome() {
  const { user } = useSession();
  const courses = useStudentCourses();
  const open = useOpenCheckIns();

  const reload = () => {
    void courses.reload();
    void open.reload();
  };

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={courses.data}
      keyExtractor={(c) => c.id}
      refreshing={courses.isLoading}
      onRefresh={reload}
      ListHeaderComponent={
        <>
          <Text style={styles.hello}>Hola{user?.profile ? `, ${user.profile.firstName}` : ''} 👋</Text>

          {open.data.length > 0 ? (
            <Card style={styles.openCard}>
              <Text style={styles.openTitle}>Check-in abierto ahora</Text>
              {open.data.map((o) => (
                <Text key={o.id} style={styles.openLine}>
                  • {o.courseName ?? 'Clase'}
                  {o.topic ? ` — ${o.topic}` : ''}
                </Text>
              ))}
            </Card>
          ) : (
            <Text style={styles.sub}>
              Cuando el docente muestre el QR de la clase, registrá tu asistencia.
            </Text>
          )}

          <AppButton
            title="Registrar asistencia con QR"
            onPress={() => router.push('/student/scan')}
            style={styles.cta}
          />
          <AppButton
            title="Mis notas y condición"
            variant="secondary"
            onPress={() => router.push('/student/grades')}
            style={styles.cta}
          />
          <Text style={styles.section}>Mis materias</Text>
        </>
      }
      ListEmptyComponent={
        courses.isLoading ? (
          <FeedbackState loading title="Cargando materias..." />
        ) : courses.error ? (
          <FeedbackState
            title="No se pudieron cargar tus materias"
            description={courses.error}
            actionLabel="Reintentar"
            onAction={courses.reload}
          />
        ) : (
          <Text style={styles.muted}>No estás inscripto a ninguna cursada.</Text>
        )
      }
      renderItem={({ item }) => (
        <Card>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.muted}>
            {[
              item.code,
              item.commission ? `Comisión ${item.commission}` : null,
              item.shift ? (SHIFTS[item.shift] ?? item.shift) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </Text>
          {item.schedule ? <Text style={styles.schedule}>{item.schedule}</Text> : null}
          {item.teacherName ? <Text style={styles.muted}>Docente: {item.teacherName}</Text> : null}
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md },
  hello: { fontSize: theme.typography.title, fontWeight: '700', color: theme.colors.text },
  sub: { color: theme.colors.muted, marginVertical: theme.spacing.sm },
  openCard: { borderColor: theme.colors.success, borderWidth: 2, marginTop: theme.spacing.sm },
  openTitle: { fontWeight: '700', color: theme.colors.success, marginBottom: theme.spacing.xs },
  openLine: { color: theme.colors.text },
  cta: { marginBottom: theme.spacing.sm },
  section: {
    fontSize: theme.typography.subtitle,
    fontWeight: '700',
    color: theme.colors.text,
    marginVertical: theme.spacing.sm,
  },
  name: { fontSize: theme.typography.subtitle, fontWeight: '600', color: theme.colors.text },
  schedule: { color: theme.colors.primary, fontWeight: '600', marginVertical: 2 },
  muted: { color: theme.colors.muted },
});
