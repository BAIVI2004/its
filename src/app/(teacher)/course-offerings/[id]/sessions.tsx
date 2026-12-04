import { FlatList, StyleSheet } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { ClassSessionCard } from '@/components/ClassSessionCard';
import { FeedbackState } from '@/components/FeedbackState';
import { useClassSessions } from '@/hooks/useClassSessions';
import { theme } from '@/constants/theme';

/**
 * Historial de clases de una materia, de la más reciente a la más antigua.
 * Solo las clases abiertas son presionables: llevan al check-in por QR.
 */
export default function ClassSessionsHistory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sessions, isLoading, error, reload } = useClassSessions(id);

  const header = <Stack.Screen options={{ title: 'Historial de clases' }} />;

  if (isLoading && sessions.length === 0) {
    return <>{header}<FeedbackState loading title="Cargando clases..." /></>;
  }
  if (error) {
    return (
      <>
        {header}
        <FeedbackState
          title="No se pudo cargar el historial"
          description={error}
          actionLabel="Reintentar"
          onAction={reload}
        />
      </>
    );
  }
  if (sessions.length === 0) {
    return <>{header}<FeedbackState title="Todavía no hay clases registradas" /></>;
  }

  return (
    <>
      {header}
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={[...sessions].reverse()}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        onRefresh={reload}
        renderItem={({ item }) => (
          <ClassSessionCard
            session={item}
            onPress={() =>
              router.push({
                pathname: '/course-offerings/[id]/class/[sessionId]',
                params: { id, sessionId: item.id, date: item.date, topic: item.topic ?? '' },
              })
            }
          />
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md },
});
