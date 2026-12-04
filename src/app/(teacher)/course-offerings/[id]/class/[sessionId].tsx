import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { FeedbackState } from '@/components/FeedbackState';
import { Screen } from '@/components/Screen';
import { StatusBadge } from '@/components/StatusBadge';
import { useClassSessions } from '@/hooks/useClassSessions';
import { useCourseStudents } from '@/hooks/useCourseStudents';
import { useClassAttendance } from '@/hooks/useStudentData';
import { STATUS_LABELS, type AttendanceStatus } from '@/types/attendance';
import { theme } from '@/constants/theme';

function formatDate(iso?: string) {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

/**
 * Detalle de una clase: estado, tema, resumen de asistencia y accesos a
 * check-in QR y edición de la asistencia.
 *
 * El estado y el tema salen de la lista de clases (endpoint conocido). La
 * asistencia cargada se pide a `GET /class-sessions/:id/attendance`, endpoint
 * sin confirmar: si falla se avisa pero el resto de la pantalla funciona.
 */
export default function ClassDetail() {
  const { id, sessionId, date, topic } = useLocalSearchParams<{
    id: string;
    sessionId: string;
    date?: string;
    topic?: string;
  }>();

  const { sessions } = useClassSessions(id);
  const { students } = useCourseStudents(id);
  const attendance = useClassAttendance(sessionId);

  const session = sessions.find((s) => s.id === sessionId);
  const isOpen = session ? session.status === 'OPEN' : true;

  const nameById = useMemo(() => {
    const map = new Map<string, string>();
    students.forEach((s) => map.set(s.id, `${s.lastName}, ${s.firstName}`));
    return map;
  }, [students]);

  const counts = useMemo(() => {
    const c: Record<AttendanceStatus, number> = { PRESENT: 0, ABSENT: 0, LATE: 0, JUSTIFIED: 0 };
    attendance.data.forEach((r) => {
      if (r.status in c) c[r.status] += 1;
    });
    return c;
  }, [attendance.data]);

  return (
    <>
      <Stack.Screen options={{ title: `Clase ${formatDate(session?.date ?? date)}` }} />
      <Screen scroll>
        <Card>
          <Text style={styles.topic}>{session?.topic ?? (topic || 'Sin tema')}</Text>
          <Text style={[styles.state, { color: isOpen ? theme.colors.primary : theme.colors.muted }]}>
            {isOpen ? 'Clase abierta' : 'Clase cerrada'}
          </Text>
          {session?.notes ? <Text style={styles.notes}>{session.notes}</Text> : null}
        </Card>

        <View style={styles.actions}>
          {isOpen ? (
            <>
              <AppButton
                title="Tomar / editar asistencia"
                onPress={() =>
                  router.push({
                    pathname: '/course-offerings/[id]/attendance',
                    params: { id, sessionId, date: session?.date ?? date, topic: session?.topic ?? topic },
                  })
                }
              />
              <AppButton
                title="Check-in por QR"
                variant="secondary"
                onPress={() =>
                  router.push({
                    pathname: '/course-offerings/[id]/checkin',
                    params: { id, sessionId, date: session?.date ?? date },
                  })
                }
              />
            </>
          ) : null}
        </View>

        <Text style={styles.section}>Asistencia registrada</Text>

        {attendance.isLoading ? (
          <Text style={styles.muted}>Cargando asistencia…</Text>
        ) : attendance.error ? (
          <FeedbackState
            title="No se pudo leer la asistencia"
            description={
              attendance.status === 404
                ? 'El servidor no expone el listado de asistencia de la clase.'
                : attendance.error
            }
            actionLabel="Reintentar"
            onAction={attendance.reload}
          />
        ) : attendance.data.length === 0 ? (
          <Text style={styles.muted}>Todavía no hay asistencia cargada para esta clase.</Text>
        ) : (
          <>
            <View style={styles.summary}>
              {(Object.keys(counts) as AttendanceStatus[]).map((st) => (
                <View key={st} style={styles.summaryItem}>
                  <Text style={styles.summaryNumber}>{counts[st]}</Text>
                  <Text style={styles.summaryLabel}>{STATUS_LABELS[st]}</Text>
                </View>
              ))}
            </View>
            {attendance.data.map((r) => {
              const fallback = r.student
                ? `${r.student.lastName ?? ''}, ${r.student.firstName ?? ''}`
                : r.studentId;
              return (
                <Card key={r.id ?? r.studentId}>
                  <Text style={styles.student}>{nameById.get(r.studentId) ?? fallback}</Text>
                  <StatusBadge status={r.status} />
                  {r.observation ? <Text style={styles.notes}>{r.observation}</Text> : null}
                </Card>
              );
            })}
          </>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  topic: { fontSize: theme.typography.subtitle, fontWeight: '700', color: theme.colors.text },
  state: { fontWeight: '600', marginTop: theme.spacing.xs },
  notes: { color: theme.colors.muted, marginTop: theme.spacing.xs },
  actions: { gap: theme.spacing.sm, marginVertical: theme.spacing.md },
  section: {
    fontSize: theme.typography.subtitle,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  muted: { color: theme.colors.muted },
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
  student: { fontSize: theme.typography.body, fontWeight: '600', color: theme.colors.text, marginBottom: 4 },
});
