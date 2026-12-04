import { useState } from 'react';
import { Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { parseCheckInToken } from '@/features/attendance/checkin.utils';
import { useQrScanner } from '@/features/attendance/useQrScanner';
import { useSession } from '@/hooks/useSession';
import { ApiError } from '@/services/api.client';
import { checkInWithQr } from '@/services/student.service';
import type { StudentCheckInResult } from '@/types/student';
import { theme } from '@/constants/theme';

/**
 * Registro de asistencia del alumno.
 *
 * Lee el QR que muestra el docente (`GITS1.<ventana>.<paso>.<firma>`), valida el
 * formato en el cliente y lo envía a `POST /students/me/check-in`. El servidor
 * decide si lo acepta (QR vigente, ventana abierta, no repetido). También se
 * puede pegar el texto del QR a mano si la cámara no funciona.
 */
export default function StudentScan() {
  const { token, signOut } = useSession();
  const [permission, requestPermission] = useCameraPermissions();
  const { enabled, onScanned, reset } = useQrScanner();
  const [manual, setManual] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<StudentCheckInResult | null>(null);

  async function submit(raw: string) {
    if (!token) return;
    if (!parseCheckInToken(raw)) {
      setResult({ accepted: false, message: 'Ese código no es un QR de asistencia de GITS.' });
      return;
    }
    try {
      setSending(true);
      setResult(await checkInWithQr(raw.trim(), token));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        await signOut();
        return;
      }
      setResult({
        accepted: false,
        message: e instanceof Error ? e.message : 'Error de conexión',
      });
    } finally {
      setSending(false);
    }
  }

  function again() {
    setResult(null);
    setManual('');
    reset();
  }

  if (!permission) return <Screen><Text style={styles.hint}>Verificando permiso de cámara…</Text></Screen>;

  return (
    <Screen scroll>
      <SectionHeader title="Registrar asistencia" subtitle="Apuntá la cámara al QR que muestra el docente." />

      {!permission.granted ? (
        <Card>
          <Text style={styles.hint}>Necesitamos la cámara solo para leer el QR.</Text>
          <AppButton
            title={permission.canAskAgain ? 'Permitir cámara' : 'Abrir ajustes'}
            onPress={() => (permission.canAskAgain ? void requestPermission() : void Linking.openSettings())}
          />
        </Card>
      ) : !result ? (
        <View style={styles.cameraBox}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={
              enabled && !sending
                ? (r) => {
                    onScanned(r.data);
                    void submit(r.data);
                  }
                : undefined
            }
          />
        </View>
      ) : null}

      {sending ? <Text style={styles.hint}>Registrando asistencia…</Text> : null}

      {result ? (
        <Card style={[styles.result, { borderColor: result.accepted ? theme.colors.success : theme.colors.danger }]}>
          <Text style={[styles.resultTitle, { color: result.accepted ? theme.colors.success : theme.colors.danger }]}>
            {result.accepted ? '¡Listo!' : 'No se pudo registrar'}
          </Text>
          <Text style={styles.resultBody}>{result.message}</Text>
          <AppButton
            title={result.accepted ? 'Escanear otro' : 'Intentar de nuevo'}
            variant="secondary"
            onPress={again}
          />
        </Card>
      ) : (
        <>
          <Text style={styles.label}>¿La cámara no lee? Pegá el código:</Text>
          <TextInput
            style={styles.input}
            placeholder="GITS1.…"
            autoCapitalize="none"
            autoCorrect={false}
            value={manual}
            onChangeText={setManual}
          />
          <AppButton
            title="Registrar con este código"
            onPress={() => submit(manual)}
            disabled={manual.trim() === '' || sending}
            loading={sending}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: { color: theme.colors.muted, marginBottom: theme.spacing.sm },
  cameraBox: {
    height: 300,
    overflow: 'hidden',
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
    backgroundColor: '#0F172A',
  },
  camera: { flex: 1 },
  label: { color: theme.colors.text, marginBottom: theme.spacing.xs },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  result: { borderWidth: 2 },
  resultTitle: { fontSize: theme.typography.title, fontWeight: '700', marginBottom: theme.spacing.xs },
  resultBody: { fontSize: theme.typography.body, color: theme.colors.text, marginBottom: theme.spacing.md },
});
