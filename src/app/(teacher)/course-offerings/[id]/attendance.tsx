import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AttendanceStatusSelector } from '@/components/AttendanceStatusSelector';
import { FeedbackState } from '@/components/FeedbackState';
import { useCourseStudents } from '@/hooks/useCourseStudents';
import { useSession } from '@/hooks/useSession';
import { ApiError } from '@/services/api.client';
import {
  closeClassSession,
  createClassSession,
  getClassSessions,
  markBulkAttendance,
} from '@/services/attendance.service';
import { STATUS_LABELS, type AttendanceStatus, type ClassSession } from '@/types/attendance';
import { theme } from '@/constants/theme';

function todayLocal() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Toma de asistencia de una clase.
 *
 * Flujo (contra la API real):
 *  1. Si llega `sessionId` (desde el detalle de una clase abierta) se retoma esa
 *     clase; si no, se pide el tema y se crea con `POST /course-offerings/:id/class-sessions`.
 *     Si el servidor responde 409 (ya hay clase hoy) se retoma la de hoy.
 *  2. Se marca el estado de cada estudiante (por defecto Presente) y, si hace
 *     falta, una observación. Hay atajos para marcar a todos de una vez.
 *  3. "Guardar y cerrar" envía todo con `POST /class-sessions/:id/attendance/bulk`
 *     y cierra la clase con `PATCH /class-sessions/:id/close`.
 */
export default function TakeAttendance() {
  const params = useLocalSearchParams<{
    id: string;
    name?: string;
    sessionId?: string;
    date?: string;
    topic?: string;
  }>();
  const { id, name } = params;
  const { token, signOut } = useSession();
  const { students, isLoading, error: loadError, reload } = useCourseStudents(id);

  const [date] = useState(() => params.date?.slice(0, 10) || todayLocal());
  const [topic, setTopic] = useState(params.topic ?? '');
  const [session, setSession] = useState<ClassSession | null>(
    params.sessionId
      ? {
          id: params.sessionId,
          courseOfferingId: id,
          date,
          topic: params.topic ?? null,
          notes: null,
          status: 'OPEN',
        }
      : null,
  );
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [observations, setObservations] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const statusOf = (studentId: string): AttendanceStatus => statuses[studentId] ?? 'PRESENT';
  const header = <Stack.Screen options={{ title: 'Tomar asistencia' }} />;

  const counts = useMemo(() => {
    const c: Record<AttendanceStatus, number> = { PRESENT: 0, ABSENT: 0, LATE: 0, JUSTIFIED: 0 };
    students.forEach((s) => {
      c[statuses[s.id] ?? 'PRESENT'] += 1;
    });
    return c;
  }, [students, statuses]);

  /** Ejecuta una acción de red con manejo común de errores (401 → cerrar sesión). */
  async function run(action: () => Promise<void>) {
    try {
      setError('');
      setBusy(true);
      await action();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        await signOut();
        return;
      }
      setError(e instanceof Error ? e.message : 'Error de conexión');
    } finally {
      setBusy(false);
    }
  }

  function startClass() {
    if (!token) return;
    run(async () => {
      try {
        setSession(await createClassSession(id, { date, topic: topic.trim() }, token));
      } catch (e) {
        // 409: ya existe la clase de hoy → se retoma en lugar de frenar al docente.
        if (e instanceof ApiError && e.status === 409) {
          const existing = (await getClassSessions(id, token)).find(
            (s) => s.date.slice(0, 10) === date,
          );
          if (existing && existing.status === 'OPEN') {
            setSession(existing);
            setInfo('Ya había una clase abierta para hoy: se retomó.');
            return;
          }
          throw new ApiError(
            'La clase de hoy ya existe y está cerrada. Revisala en el historial de clases.',
            409,
          );
        }
        throw e;
      }
    });
  }

  function saveAndClose() {
    if (!token || !session) return;
    run(async () => {
      if (!saved) {
        await markBulkAttendance(
          session.id,
          students.map((s) => {
            const obs = observations[s.id]?.trim();
            return { studentId: s.id, status: statusOf(s.id), ...(obs ? { observation: obs } : {}) };
          }),
          token,
        );
        setSaved(true);
      }
      await closeClassSession(session.id, token);
      setDone(true);
    });
  }

  function markAll(status: AttendanceStatus) {
    setStatuses(Object.fromEntries(students.map((s) => [s.id, status])));
  }

  function openCheckIn() {
    if (!session) return;
    router.push({
      pathname: '/course-offerings/[id]/checkin',
      params: { id, name, sessionId: session.id, date },
    });
  }

  if (done) {
    return (
      <>
        {header}
        <FeedbackState
          title="Asistencia guardada"
          description={`${name ? `${name} · ` : ''}${date}\n${counts.PRESENT} presentes · ${counts.ABSENT} ausentes · ${counts.LATE} tarde · ${counts.JUSTIFIED} justificados`}
          actionLabel="Volver a la materia"
          onAction={() => router.dismissTo({ pathname: '/course-offerings/[id]', params: { id, name } })}
        />
      </>
    );
  }
  if (isLoading && students.length === 0) {
    return <>{header}<FeedbackState loading title="Cargando estudiantes..." /></>;
  }
  if (loadError) {
    return (
      <>
        {header}
        <FeedbackState
          title="No se pudieron cargar los estudiantes"
          description={loadError}
          actionLabel="Reintentar"
          onAction={reload}
        />
      </>
    );
  }
  if (students.length === 0) {
    return <>{header}<FeedbackState title="Sin estudiantes inscriptos" /></>;
  }

  if (!session) {
    const canStart = topic.trim() !== '' && !busy;
    return (
      <>
        {header}
        <View style={styles.form}>
          <Text style={styles.label}>Fecha: {date}</Text>
          <Text style={styles.label}>Tema de la clase</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Navegación con Expo Router"
            value={topic}
            onChangeText={setTopic}
          />
          {error !== '' && <Text style={styles.error}>{error}</Text>}
          <AppButton
            title={busy ? 'Iniciando...' : 'Iniciar clase'}
            onPress={startClass}
            loading={busy}
            disabled={!canStart}
          />
        </View>
      </>
    );
  }

  return (
    <>
      {header}
      <View style={styles.flex}>
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.content}
          data={students}
          extraData={{ statuses, observations }}
          keyExtractor={(s) => s.id}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View>
              <Text style={styles.topic}>Tema: {session.topic || 'Sin tema'}</Text>
              {info !== '' && <Text style={styles.info}>{info}</Text>}
              <View style={styles.quick}>
                <AppButton
                  title="Todos presentes"
                  variant="secondary"
                  onPress={() => markAll('PRESENT')}
                  disabled={saved}
                  style={styles.flex}
                />
                <AppButton
                  title="Todos ausentes"
                  variant="secondary"
                  onPress={() => markAll('ABSENT')}
                  disabled={saved}
                  style={styles.flex}
                />
              </View>
            </View>
          }
          renderItem={({ item }) => {
            const st = statusOf(item.id);
            return (
              <View style={styles.card}>
                <Text style={styles.name}>
                  {item.lastName}, {item.firstName}
                </Text>
                <AttendanceStatusSelector
                  value={st}
                  disabled={saved}
                  onChange={(s) => setStatuses((prev) => ({ ...prev, [item.id]: s }))}
                />
                {st !== 'PRESENT' && (
                  <TextInput
                    style={styles.obs}
                    placeholder={`Observación (${STATUS_LABELS[st].toLowerCase()}, opcional)`}
                    editable={!saved}
                    value={observations[item.id] ?? ''}
                    onChangeText={(t) => setObservations((prev) => ({ ...prev, [item.id]: t }))}
                  />
                )}
              </View>
            );
          }}
        />
        <View style={styles.footer}>
          <Text style={styles.summary}>
            {counts.PRESENT} presentes · {counts.ABSENT} ausentes · {counts.LATE} tarde ·{' '}
            {counts.JUSTIFIED} justif.
          </Text>
          {error !== '' && <Text style={styles.error}>{error}</Text>}
          <View style={styles.actions}>
            <AppButton
              title="Mostrar QR de check-in"
              variant="secondary"
              onPress={openCheckIn}
              disabled={busy}
            />
            <AppButton
              title={busy ? 'Guardando...' : saved ? 'Reintentar cierre' : 'Guardar y cerrar clase'}
              onPress={saveAndClose}
              loading={busy}
              disabled={busy}
            />
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { flex: 1, padding: theme.spacing.lg, backgroundColor: theme.colors.background },
  list: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md },
  label: { fontSize: theme.typography.body, color: theme.colors.text, marginBottom: theme.spacing.xs },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  topic: {
    fontSize: theme.typography.subtitle,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  info: { color: theme.colors.primary, marginBottom: theme.spacing.sm },
  quick: { flexDirection: 'row', gap: theme.spacing.sm, marginBottom: theme.spacing.md },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  name: { fontSize: theme.typography.body, fontWeight: '600', color: theme.colors.text },
  obs: {
    marginTop: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.background,
  },
  footer: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  summary: { textAlign: 'center', color: theme.colors.muted, marginBottom: theme.spacing.sm, fontSize: 13 },
  actions: { gap: theme.spacing.sm },
  error: { color: theme.colors.danger, marginBottom: theme.spacing.sm },
});
