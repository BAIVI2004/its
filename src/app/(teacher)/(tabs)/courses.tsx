import { FlatList, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { CourseOfferingCard } from '@/components/CourseOfferingCard';
import { FeedbackState } from '@/components/FeedbackState';
import { useSession } from '@/hooks/useSession';
import { useTeacherCourses } from '@/hooks/useTeacherCourses';
import { theme } from '@/constants/theme';

/** Pestaña "Materias": lista de dictados del docente con pull-to-refresh. */
export default function TeacherCourses() {
  const { user } = useSession();
  const { courses, isLoading, error, reload } = useTeacherCourses();

  if (isLoading && courses.length === 0) {
    return <FeedbackState loading title="Cargando materias..." />;
  }
  if (error) {
    return (
      <FeedbackState
        title="No se pudieron cargar las materias"
        description={error}
        actionLabel="Reintentar"
        onAction={reload}
      />
    );
  }
  if (courses.length === 0) {
    return <FeedbackState title="No tenés materias asignadas" />;
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={courses}
      keyExtractor={(item) => item.id}
      refreshing={isLoading}
      onRefresh={reload}
      ListHeaderComponent={
        <Text style={styles.hello}>
          Hola{user?.profile ? `, ${user.profile.firstName}` : ''} 👋 Elegí una materia para tomar asistencia.
        </Text>
      }
      renderItem={({ item }) => (
        <CourseOfferingCard
          course={item}
          onPress={() =>
            router.push({
              pathname: '/course-offerings/[id]',
              params: { id: item.id, name: item.subject.name, commission: item.commission },
            })
          }
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md },
  hello: { fontSize: theme.typography.body, color: theme.colors.muted, marginBottom: theme.spacing.md },
});
