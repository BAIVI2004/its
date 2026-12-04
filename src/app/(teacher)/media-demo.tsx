import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { MediaActionBar } from '@/components/media/MediaActionBar';
import { PhotoPreview } from '@/components/media/PhotoPreview';
import { useMediaCapture } from '@/features/media/useMediaCapture';
import { formatBytes, reductionLabel } from '@/features/media/media.utils';
import { theme } from '@/constants/theme';

/**
 * Ejercicios 1 y 3 de la clase 14.
 *
 * Ejercicio 1: cámara del sistema y galería con preview y descarte.
 * Ejercicio 3: copia JPEG de 1024 px de ancho y comparación de bytes.
 */
export default function MediaDemoScreen() {
  const {
    photo,
    loading,
    error,
    optimization,
    optimizing,
    openGallery,
    openSystemCamera,
    receivePhoto,
    optimizeCurrent,
    discard,
  } = useMediaCapture();

  // Si llegamos desde la cámara propia (camera-preview), la foto viene en los
  // parámetros de la ruta: se carga una sola vez para poder optimizarla acá.
  const { uri, width, height } = useLocalSearchParams<{
    uri?: string;
    width?: string;
    height?: string;
  }>();

  useEffect(() => {
    if (!uri) return;
    receivePhoto({
      uri,
      width: Number(width) || 0,
      height: Number(height) || 0,
      source: 'custom-camera',
      mimeType: 'image/jpeg',
    });
    // receivePhoto cambia en cada render; solo importa reaccionar a un uri nuevo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uri]);

  return (
    <>
      <Stack.Screen options={{ title: 'Cámara y galería' }} />
      <Screen scroll>
        <SectionHeader
          title="Captura y galería"
          subtitle="ImagePicker para el sistema · ImageManipulator para preparar el archivo"
        />

        <Text style={styles.lead}>
          Tomá una fotografía de un objeto de práctica o elegí una imagen de la galería. La app
          normaliza el resultado, muestra sus metadatos y permite descartarlo sin guardar nada.
        </Text>

        <MediaActionBar
          onTakePhoto={openSystemCamera}
          onPickFromLibrary={openGallery}
          onDiscard={discard}
          onOptimize={optimizeCurrent}
          busy={loading}
          optimizing={optimizing}
          hasPhoto={photo !== null}
        />

        {error ? (
          <Card style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorHint}>
              Revisá el permiso de cámara en los ajustes del dispositivo o volvé a intentar.
            </Text>
          </Card>
        ) : null}

        {photo ? (
          <PhotoPreview photo={photo} title="Imagen obtenida" />
        ) : (
          <Card>
            <Text style={styles.hint}>
              Todavía no hay imagen. Cancelar el selector o la cámara no es un error: se conserva el
              estado anterior.
            </Text>
          </Card>
        )}

        {optimization ? (
          <Card>
            <Text style={styles.cardTitle}>Comparación después de optimizar</Text>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Original</Text>
              <Text style={styles.rowValue}>
                {formatBytes(optimization.originalSizeBytes)} · {optimization.original.width} ×{' '}
                {optimization.original.height} px
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Copia JPEG</Text>
              <Text style={styles.rowValue}>
                {formatBytes(optimization.optimized.sizeBytes)} · {optimization.optimized.width} ×{' '}
                {optimization.optimized.height} px
              </Text>
            </View>
            <Text style={styles.reduction}>{reductionLabel(optimization.reductionPercent)}</Text>
            <Text style={styles.note}>
              La copia se guarda en la caché de la app: no reemplaza el original ni se publica en
              ningún servidor.
            </Text>
          </Card>
        ) : null}

        {optimization ? (
          <PhotoPreview photo={optimization.optimized} title="Copia optimizada" />
        ) : null}

        <Text style={styles.note}>
          Criterio elegido: 1024 px de ancho y calidad 0.75 alcanzan para revisar una imagen en
          pantalla sin conservar la resolución completa de la cámara. Para evidencia documental
          conviene menos compresión.
        </Text>

        <Text style={styles.note}>
          Privacidad: usá objetos, afiches sin datos personales o material de prueba. La asistencia
          no necesita fotografías de personas.
        </Text>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  lead: {
    fontSize: theme.typography.body,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    lineHeight: 21,
  },
  hint: { fontSize: theme.typography.body, color: theme.colors.muted },
  errorCard: { borderColor: theme.colors.danger },
  errorText: { color: theme.colors.danger, fontWeight: '600' },
  errorHint: { color: theme.colors.muted, marginTop: theme.spacing.xs, fontSize: 14 },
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
  rowValue: { fontSize: 14, color: theme.colors.text, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  reduction: {
    marginTop: theme.spacing.sm,
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  note: {
    fontSize: 13,
    color: theme.colors.muted,
    lineHeight: 19,
    marginTop: theme.spacing.sm,
  },
});
