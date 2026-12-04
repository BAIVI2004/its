import { StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { FeedbackState } from '@/components/FeedbackState';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useCheckInWindow } from '@/hooks/useCheckInWindow';
import {
  attemptLabel,
  describeAttempt,
  readCounters,
} from '@/features/attendance/checkin.utils';
import { DEFAULT_CHECK_IN } from '@/types/checkin';
import { theme } from '@/constants/theme';

/**
 * Ventana de autoregistro (check-in) de una clase.
 *
 * El docente abre la ventana y muestra un QR rotativo; cada estudiante lo
 * escanea desde su app (`POST /students/me/check-in`). Acá solo se muestra y se
 * controla la ventana: la lectura del QR del lado del alumno no forma parte de
 * esta app.
 */
export default function CheckInScreen() {
  const { id, name, sessionId, date } = useLocalSearchParams<{
    id: string;
    name?: string;
    sessionId?: string;
    date?: string;
  }>();

  const {
    windowData,
    qr,
    attempts,
    isLoading,
    isOpening,
    isClosing,
    error,
    isOpen,
    secondsToRefresh,
    open,
    close,
    refreshQr,
    reload,
  } = useCheckInWindow(sessionId);

  const header = <Stack.Screen options={{ title: 'Check-in de la clase' }} />;

  if (!sessionId) {
    return (
      <>
        {header}
        <FeedbackState
          title="No hay una clase seleccionada"
          description="Abrí esta pantalla desde una clase abierta (Tomar asistencia o Historial de clases)."
          actionLabel="Volver"
          onAction={() => router.back()}
        />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        {header}
        <FeedbackState loading title="Consultando la ventana de check-in..." />
      </>
    );
  }

  const counters = readCounters(windowData);
  const visibleAttempts = [...attempts].reverse().slice(0, 5);
  const rotationSeconds = windowData?.rotationSeconds ?? DEFAULT_CHECK_IN.rotationSeconds;

  return (
    <>
      {header}
      <Screen scroll>
        <SectionHeader
          title={isOpen ? 'QR de autoregistro' : 'Abrir autoregistro'}
          subtitle={name ? `${name}${date ? ` · ${date}` : ''}` : 'Clase seleccionada'}
        />

        {error !== '' ? (
          <Card style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
            <AppButton title="Reintentar" variant="ghost" onPress={reload} />
          </Card>
        ) : null}

        {!isOpen ? (
          <>
            <Text style={styles.lead}>
              Abrí una ventana de check-in para que los estudiantes registren su presencia
              escaneando el QR de esta clase. La ventana vence sola y el token del QR cambia cada{' '}
              {DEFAULT_CHECK_IN.rotationSeconds} segundos.
            </Text>

            <Card>
              <Text style={styles.cardTitle}>Configuración de la práctica</Text>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Duración</Text>
                <Text style={styles.rowValue}>{DEFAULT_CHECK_IN.durationMinutes} minutos</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Rotación del QR</Text>
                <Text style={styles.rowValue}>{DEFAULT_CHECK_IN.rotationSeconds} segundos</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Tarde a partir de</Text>
                <Text style={styles.rowValue}>{DEFAULT_CHECK_IN.lateAfterMinutes} minutos</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Modo</Text>
                <Text style={styles.rowValue}>QR</Text>
              </View>
            </Card>

            <AppButton
              title="Abrir ventana de check-in"
              onPress={open}
              loading={isOpening}
              disabled={isOpening}
            />

            <Text style={styles.note}>
              Si ya había una ventana abierta para esta clase, el servidor la reemplaza. Abrir una
              ventana no marca asistencia: cada estudiante debe escanear el QR desde su cuenta.
            </Text>
          </>
        ) : (
          <>
            <Card>
              <Text style={styles.cardTitle}>Escaneá este QR para registrar tu asistencia</Text>

              <View style={styles.qrBox}>
                {qr?.token ? (
                  <QRCode value={qr.token} size={232} backgroundColor="#FFFFFF" color="#0F172A" />
                ) : (
                  <Text style={styles.qrPlaceholder}>Obteniendo token…</Text>
                )}
              </View>

              <Text style={styles.countdown}>
                {secondsToRefresh === null
                  ? 'El QR se actualiza automáticamente'
                  : secondsToRefresh > 0
                    ? `Nuevo QR en ${secondsToRefresh} s`
                    : 'Actualizando QR…'}
              </Text>

              {qr?.token ? (
                <Text style={styles.token} selectable>
                  {qr.token}
                </Text>
              ) : null}
            </Card>

            <Card>
              <Text style={styles.cardTitle}>Registros de la ventana</Text>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Aceptados</Text>
                <Text style={styles.rowValue}>{counters.accepted ?? '—'}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Rechazados</Text>
                <Text style={styles.rowValue}>{counters.rejected ?? '—'}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Rotación</Text>
                <Text style={styles.rowValue}>{rotationSeconds} s</Text>
              </View>

              {visibleAttempts.length > 0 ? (
                <View style={styles.attempts}>
                  {visibleAttempts.map((attempt, index) => (
                    <View key={attempt.id ?? `${index}`} style={styles.attemptRow}>
                      <Text style={styles.attemptName} numberOfLines={1}>
                        {describeAttempt(attempt)}
                      </Text>
                      <Text
                        style={[
                          styles.attemptStatus,
                          attempt.status === 'ACCEPTED' && styles.attemptAccepted,
                          attempt.status === 'REJECTED' && styles.attemptRejected,
                        ]}
                      >
                        {attemptLabel(attempt.status)}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.note}>
                  Todavía no hay registros. Los intentos aparecen a medida que los estudiantes
                  escanean el QR.
                </Text>
              )}
            </Card>

            <View style={styles.actions}>
              <AppButton title="Actualizar QR ahora" variant="secondary" onPress={refreshQr} />
              <AppButton
                title="Verificar un QR con la cámara"
                variant="secondary"
                onPress={() =>
                  // Se envía sessionId para comparar el QR leído con la ventana vigente.
                  router.push({
                    pathname: '/course-offerings/[id]/qr-scanner',
                    params: { id, name, sessionId },
                  })
                }
              />
              <AppButton
                title="Cerrar ventana"
                variant="danger"
                onPress={close}
                loading={isClosing}
                disabled={isClosing}
              />
            </View>

            <Text style={styles.note}>
              Cerrar la ventana no cierra la clase. Al cerrar la clase desde la pantalla de
              asistencia, la ventana se cierra automáticamente.
            </Text>
          </>
        )}

        <Text style={styles.note}>
          {id ? `Dictado ${id} · ` : ''}El QR solo es válido durante la ventana y con la sesión del
          docente abierta.
        </Text>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  lead: {
    fontSize: theme.typography.body,
    color: theme.colors.text,
    lineHeight: 21,
    marginBottom: theme.spacing.md,
  },
  cardTitle: {
    fontSize: theme.typography.subtitle,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  rowLabel: { fontSize: 14, color: theme.colors.muted },
  rowValue: { fontSize: 14, color: theme.colors.text, fontWeight: '600' },
  qrBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 264,
  },
  qrPlaceholder: { color: theme.colors.muted },
  countdown: {
    marginTop: theme.spacing.sm,
    textAlign: 'center',
    color: theme.colors.primary,
    fontWeight: '600',
  },
  token: {
    marginTop: theme.spacing.xs,
    textAlign: 'center',
    fontSize: 11,
    color: theme.colors.muted,
  },
  attempts: { marginTop: theme.spacing.sm, gap: theme.spacing.xs },
  attemptRow: { flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.sm },
  attemptName: { flex: 1, fontSize: 14, color: theme.colors.text },
  attemptStatus: { fontSize: 13, fontWeight: '600', color: theme.colors.muted },
  attemptAccepted: { color: theme.colors.success },
  attemptRejected: { color: theme.colors.danger },
  actions: { gap: theme.spacing.sm, marginTop: theme.spacing.sm, marginBottom: theme.spacing.sm },
  errorCard: { borderColor: theme.colors.danger },
  errorText: { color: theme.colors.danger, fontWeight: '600', marginBottom: theme.spacing.xs },
  note: {
    fontSize: 13,
    color: theme.colors.muted,
    lineHeight: 19,
    marginTop: theme.spacing.sm,
  },
});
