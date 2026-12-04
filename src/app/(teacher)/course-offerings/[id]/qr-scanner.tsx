import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { AppButton } from '@/components/AppButton';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { useSession } from '@/hooks/useSession';
import { useQrScanner } from '@/features/attendance/useQrScanner';
import { parseCheckInToken, readWindowId } from '@/features/attendance/checkin.utils';
import { getCheckInQrToken, getCheckInWindow } from '@/services/checkin.service';
import { theme } from '@/constants/theme';

/** Datos de la ventana vigente contra los que se compara el QR leído. */
type Reference = {
  windowId: string | null;
  step: string | null;
};

/** Resultado de la verificación: `tone` define el color de la tarjeta. */
type Verdict = {
  tone: 'ok' | 'warn' | 'bad' | 'info';
  title: string;
  description: string;
};

/**
 * Verificación del QR de autoregistro con la cámara.
 *
 * La cámara lee el token (`GITS1.<windowId>.<step>.<firma>`) y la pantalla
 * comprueba si corresponde a la ventana vigente de la clase. El registro real
 * lo hace el estudiante con `POST /students/me/check-in` desde su propia app.
 */
export default function QrScannerScreen() {
  const { id, name, sessionId } = useLocalSearchParams<{
    id: string;
    name?: string;
    sessionId?: string;
  }>();
  const { token } = useSession();
  const [permission, requestPermission] = useCameraPermissions();
  const { value, enabled, onScanned, reset } = useQrScanner();

  const [reference, setReference] = useState<Reference | null>(null);
  const [isLoadingReference, setIsLoadingReference] = useState(false);
  const [referenceError, setReferenceError] = useState('');

  const loadReference = useCallback(async () => {
    if (!sessionId || !token) return;

    setIsLoadingReference(true);
    setReferenceError('');
    try {
      const [window, qr] = await Promise.all([
        getCheckInWindow(sessionId, token),
        getCheckInQrToken(sessionId, token).catch(() => null),
      ]);
      setReference({
        windowId: readWindowId(window),
        step: qr ? (parseCheckInToken(qr.token)?.step ?? null) : null,
      });
    } catch (e) {
      setReferenceError(
        e instanceof Error ? e.message : 'No se pudo leer la ventana de check-in.',
      );
    } finally {
      setIsLoadingReference(false);
    }
  }, [sessionId, token]);

  useEffect(() => {
    void loadReference();
  }, [loadReference]);

  // Al leer un QR, se refresca la referencia para comparar contra el token vigente
  // y no contra uno que ya rotó mientras la pantalla estaba abierta.
  useEffect(() => {
    if (!value || !sessionId) return;
    void loadReference();
  }, [value, sessionId, loadReference]);

  function scanAgain() {
    reset();
    void loadReference();
  }

  const parsed = value ? parseCheckInToken(value) : null;

  function buildVerdict(): Verdict {
    if (!parsed) {
      return {
        tone: 'bad',
        title: 'No es un token de check-in del GITS',
        description:
          'El contenido leído no tiene el formato GITS1.<ventana>.<paso>.<firma>. Puede ser un QR de otra aplicación o un texto cualquiera.',
      };
    }

    if (!sessionId) {
      return {
        tone: 'info',
        title: 'Token con formato válido',
        description:
          'No hay una clase de referencia para compararlo. Abrí esta pantalla desde una ventana de check-in abierta para verificar que el QR corresponde a la clase.',
      };
    }

    if (referenceError) {
      return {
        tone: 'warn',
        title: 'No se pudo verificar contra el servidor',
        description: referenceError,
      };
    }

    if (!reference || (!reference.windowId && !reference.step)) {
      return {
        tone: 'warn',
        title: 'No hay una ventana abierta en esta clase',
        description:
          'El token tiene formato válido, pero no existe una ventana vigente con la cual compararlo. Abrí el check-in de la clase primero.',
      };
    }

    if (reference.windowId && parsed.windowId !== reference.windowId) {
      return {
        tone: 'bad',
        title: 'El token pertenece a otra ventana',
        description:
          'No coincide con la ventana abierta de esta clase. Puede ser un QR de otra materia, de otra clase o de una ventana anterior.',
      };
    }

    if (!reference.step) {
      return {
        tone: 'ok',
        title: 'Corresponde a la ventana abierta',
        description:
          'El identificador de ventana coincide con la clase. No se pudo comparar el paso (el servidor no devolvió un token de referencia).',
      };
    }

    if (parsed.step === reference.step) {
      return {
        tone: 'ok',
        title: 'Token vigente',
        description: 'Coincide con el QR que la ventana está mostrando en este momento.',
      };
    }

    return {
      tone: 'warn',
      title: 'Token de esta clase, pero ya rotó',
      description:
        'Corresponde a la ventana abierta, pero a un paso anterior. El servidor acepta el paso previo durante la transición; si el QR se comparte por captura, deja de servir.',
    };
  }

  const header = <Stack.Screen options={{ title: 'Verificar QR' }} />;

  if (!permission) {
    return (
      <>
        {header}
        <Screen>
          <View style={styles.center}>
            <ActivityIndicator color={theme.colors.primary} />
            <Text style={styles.hint}>Verificando permiso de cámara…</Text>
          </View>
        </Screen>
      </>
    );
  }

  if (!permission.granted) {
    return (
      <>
        {header}
        <Screen>
          <SectionHeader title="Permiso de cámara" subtitle="Se usa solo para leer códigos QR." />
          <Text style={styles.body}>
            Sin autorización no es posible abrir la cámara. Podés volver a la ventana de check-in y
            continuar sin verificar el QR.
          </Text>
          <AppButton
            title={permission.canAskAgain ? 'Permitir cámara' : 'Abrir ajustes'}
            onPress={() => {
              // Si el sistema ya no deja volver a preguntar, solo los ajustes
              // de la app pueden habilitar la cámara.
              if (permission.canAskAgain) {
                void requestPermission();
              } else {
                void Linking.openSettings();
              }
            }}
          />
        </Screen>
      </>
    );
  }

  const verdict = value ? buildVerdict() : null;

  return (
    <>
      {header}
      <Screen scroll>
        <SectionHeader
          title={name ? `QR de ${name}` : 'Verificar QR de check-in'}
          subtitle="La cámara lee; el servidor define cuál es el token vigente."
        />

        {sessionId ? (
          <Card>
            <Text style={styles.cardTitle}>Referencia de la clase</Text>
            {isLoadingReference ? (
              <Text style={styles.hint}>Consultando la ventana…</Text>
            ) : (
              <>
                <Text style={styles.metaLine}>
                  Ventana: {reference?.windowId ?? 'sin ventana abierta'}
                </Text>
                <Text style={styles.metaLine}>Paso vigente: {reference?.step ?? '—'}</Text>
              </>
            )}
            {referenceError ? <Text style={styles.error}>{referenceError}</Text> : null}
            <AppButton
              title="Actualizar referencia"
              variant="ghost"
              onPress={loadReference}
              loading={isLoadingReference}
            />
          </Card>
        ) : (
          <Text style={styles.body}>
            Sin clase de referencia solo se valida el formato del token. Abrí esta pantalla desde
            la ventana de check-in para compararlo con el QR vigente.
          </Text>
        )}

        <View style={styles.cameraBox}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={enabled ? (result) => onScanned(result.data) : undefined}
          />
        </View>

        {!value ? (
          <Text style={styles.hint}>Apuntá la cámara hacia el QR de autoregistro.</Text>
        ) : null}

        {value && isLoadingReference ? (
          <Card>
            <Text style={styles.hint}>Comparando el token con la ventana vigente…</Text>
          </Card>
        ) : null}

        {value && !isLoadingReference && verdict ? (
          <Card
            style={[
              styles.verdictCard,
              verdict.tone === 'ok' && styles.verdictOk,
              verdict.tone === 'warn' && styles.verdictWarn,
              verdict.tone === 'bad' && styles.verdictBad,
            ]}
          >
            <Text
              style={[
                styles.verdictTitle,
                verdict.tone === 'ok' && styles.textOk,
                verdict.tone === 'warn' && styles.textWarn,
                verdict.tone === 'bad' && styles.textBad,
              ]}
            >
              {verdict.title}
            </Text>
            <Text style={styles.verdictBody}>{verdict.description}</Text>
            <Text style={styles.rawValue} selectable>
              {value}
            </Text>
            <AppButton title="Escanear nuevamente" variant="secondary" onPress={scanAgain} />
          </Card>
        ) : null}

        <Text style={styles.note}>
          {id ? `Dictado ${id}. ` : ''}El autoregistro lo completa cada estudiante desde su cuenta:
          esta pantalla solo verifica que el QR mostrado sea el vigente.
        </Text>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.sm },
  cameraBox: {
    height: 260,
    overflow: 'hidden',
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
    backgroundColor: '#0F172A',
  },
  camera: { flex: 1 },
  hint: { color: theme.colors.muted, marginBottom: theme.spacing.sm },
  body: {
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
  metaLine: { fontSize: 14, color: theme.colors.muted, marginBottom: 2 },
  error: { color: theme.colors.danger, marginTop: theme.spacing.xs },
  verdictCard: { borderWidth: 2 },
  verdictOk: { borderColor: theme.colors.success },
  verdictWarn: { borderColor: theme.colors.primary },
  verdictBad: { borderColor: theme.colors.danger },
  verdictTitle: { fontSize: theme.typography.subtitle, fontWeight: '700', marginBottom: theme.spacing.xs },
  textOk: { color: theme.colors.success },
  textWarn: { color: theme.colors.primary },
  textBad: { color: theme.colors.danger },
  verdictBody: { fontSize: 14, color: theme.colors.text, lineHeight: 20 },
  rawValue: {
    fontSize: 11,
    color: theme.colors.muted,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  note: { fontSize: 13, color: theme.colors.muted, lineHeight: 19, marginTop: theme.spacing.md },
});
