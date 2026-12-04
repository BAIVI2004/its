import { FlatList, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { FeedbackState } from '@/components/FeedbackState';
import { StudentCard } from '@/components/StudentCard';
import { useCourseStudents } from '@/hooks/useCourseStudents';
import { theme } from '@/constants/theme';

/** Lista de estudiantes inscriptos en la materia (solo lectura). */
export default function CourseStudents() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { students, isLoading, error, reload } = useCourseStudents(id);

  const header = <Stack.Screen options={{ title: 'Estudiantes' }} />;

  if (isLoading && students.length === 0) {
    return <>{header}<FeedbackState loading title="Cargando estudiantes..." /></>;
  }
  if (error) {
    return (
      <>
        {header}
        <FeedbackState
          title="No se pudieron cargar los estudiantes"
          description={error}
          actionLabel="Reintentar"
          onAction={reload}
        />
      </>
    );
  }
  if (students.length === 0) {
    return <>{header}<FeedbackState title="Sin estudiantes inscriptos" /></>;
  }

  return (
    <>
      {header}
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={students}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        onRefresh={reload}
        renderItem={({ item }) => <StudentCard student={item} />}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md },
});