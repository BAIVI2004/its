import { useRef, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { AppButton } from '@/components/AppButton';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { PhotoPreview } from '@/components/media/PhotoPreview';
import { fromCameraCapture } from '@/features/media/media.service';
import type { LocalPhoto } from '@/features/media/media.types';
import { theme } from '@/constants/theme';

/** Cámara a usar: trasera o frontal. */
type Facing = 'back' | 'front';

/**
 * Ejercicio 2 de la clase 14: cámara embebida con CameraView.
 *
 * Ciclo de vida controlado:
 * permiso -> onCameraReady habilita la captura -> takePictureAsync desde la ref
 * -> la preview se desmonta mientras se muestra el resultado -> "Repetir"
 * remonta la cámara y vuelve a esperar onCameraReady.
 */
export default function CameraPreviewScreen() {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [facing, setFacing] = useState<Facing>('back');
  const [photo, setPhoto] = useState<LocalPhoto | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function capture() {
    if (!ready || busy || !cameraRef.current) return;

    setBusy(true);
    setError(null);
    try {
      const result = await cameraRef.current.takePictureAsync({ quality: 0.8, base64: false });
      if (result?.uri) setPhoto(fromCameraCapture(result));
    } catch {
      setError('No se pudo capturar la fotografía.');
    } finally {
      setBusy(false);
    }
  }

  function repeat() {
    // setReady(false) obliga a esperar un nuevo onCameraReady al remontar.
    setReady(false);
    setPhoto(null);
    setError(null);
  }

  function flipCamera() {
    setReady(false);
    setError(null);
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  }

  if (!permission) {
    return (
      <>
        <Stack.Screen options={{ title: 'Cámara propia' }} />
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
        <Stack.Screen options={{ title: 'Cámara propia' }} />
        <Screen>
          <SectionHeader
            title="Permiso de cámara"
            subtitle="La cámara se usa solo para tomar una fotografía de práctica."
          />
          <Text style={styles.body}>
            {permission.canAskAgain
              ? 'La app necesita tu autorización para mostrar la vista previa y capturar la imagen. Podés rechazarla y seguir usando el resto de la app.'
              : 'El permiso quedó bloqueado en el sistema. Habilitalo desde los ajustes de la aplicación y volvé a intentar.'}
          </Text>
          <AppButton
            title={permission.canAskAgain ? 'Solicitar permiso' : 'Abrir ajustes'}
            onPress={() => {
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

  if (photo) {
    return (
      <>
        <Stack.Screen options={{ title: 'Cámara propia' }} />
        <Screen scroll>
          <SectionHeader title="Fotografía capturada" subtitle="Revisá el encuadre antes de usarla." />
          <PhotoPreview photo={photo} />
          <View style={styles.actions}>
            <AppButton title="Repetir fotografía" onPress={repeat} />
            <AppButton
              title="Ir a galería y optimización"
              variant="secondary"
              onPress={() =>
                // Se envía la foto por parámetros para que media-demo la reciba y
                // pueda optimizarla (antes se perdía al cambiar de pantalla).
                router.push({
                  pathname: '/media-demo',
                  params: {
                    uri: photo.uri,
                    width: String(photo.width),
                    height: String(photo.height),
                  },
                })
              }
            />
          </View>
          <Text style={styles.note}>
            Mientras se muestra esta vista previa, CameraView está desmontada: no queda una cámara
            activa en segundo plano.
          </Text>
        </Screen>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Cámara propia' }} />
      <Screen>
        <View style={styles.cameraBox}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
            onCameraReady={() => setReady(true)}
          />
          {busy ? (
            <View style={styles.overlay}>
              <ActivityIndicator color={theme.colors.onPrimary} />
              <Text style={styles.overlayText}>Capturando…</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.hint}>
          {ready ? 'Encuadrá el objeto y tomá la foto.' : 'Preparando la cámara…'}
        </Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.actions}>
          <AppButton
            title="Tomar foto"
            onPress={capture}
            loading={busy}
            disabled={!ready || busy}
          />
          <AppButton
            title={`Cambiar a cámara ${facing === 'back' ? 'frontal' : 'trasera'}`}
            variant="secondary"
            onPress={flipCamera}
            disabled={busy}
          />
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.sm },
  cameraBox: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: '#0F172A',
  },
  camera: { flex: 1 },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  overlayText: { color: theme.colors.onPrimary, fontWeight: '600' },
  hint: { color: theme.colors.muted, marginTop: theme.spacing.sm, marginBottom: theme.spacing.sm },
  body: { fontSize: theme.typography.body, color: theme.colors.text, marginBottom: theme.spacing.md, lineHeight: 21 },
  error: { color: theme.colors.danger, marginBottom: theme.spacing.sm },
  actions: { gap: theme.spacing.sm, marginTop: theme.spacing.sm },
  note: { fontSize: 13, color: theme.colors.muted, lineHeight: 19, marginTop: theme.spacing.md },
});
