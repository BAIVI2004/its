import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Card } from '@/components/Card';
import { formatBytes, sourceLabel } from '@/features/media/media.utils';
import { theme } from '@/constants/theme';
import type { LocalPhoto, OptimizedPhoto } from '@/features/media/media.types';

type Props = {
  photo: LocalPhoto | OptimizedPhoto;
  title?: string;
  children?: ReactNode;
};

/**
 * Vista previa de una imagen local con sus metadatos.
 *
 * Es un componente de presentación: no abre cámara ni procesa archivos, solo
 * muestra el contrato que recibe por props.
 */
export function PhotoPreview({ photo, title, children }: Props) {
  const sizeBytes = 'sizeBytes' in photo ? photo.sizeBytes : photo.fileSize ?? null;
  const origin = 'source' in photo ? sourceLabel(photo.source) : 'Copia optimizada';
  const mimeType = 'mimeType' in photo ? photo.mimeType : undefined;
  const fileName = 'fileName' in photo ? photo.fileName : undefined;

  return (
    <Card>
      {title ? <Text style={styles.title}>{title}</Text> : null}

      <Image
        source={{ uri: photo.uri }}
        style={styles.image}
        contentFit="contain"
        transition={150}
        accessibilityLabel={`Vista previa de la imagen (${photo.width} por ${photo.height} píxeles)`}
      />

      <View style={styles.meta}>
        <Text style={styles.metaLine}>Origen: {origin}</Text>
        <Text style={styles.metaLine}>
          Dimensiones: {photo.width} × {photo.height} px
        </Text>
        <Text style={styles.metaLine}>Tamaño: {formatBytes(sizeBytes)}</Text>
        {mimeType ? <Text style={styles.metaLine}>Tipo: {mimeType}</Text> : null}
        {fileName ? <Text style={styles.metaLine}>Archivo: {fileName}</Text> : null}
      </View>

      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: theme.typography.subtitle,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  image: {
    width: '100%',
    height: 260,
    borderRadius: theme.radius.md,
    backgroundColor: '#EAF5FC',
  },
  meta: { marginTop: theme.spacing.sm, gap: 2 },
  metaLine: { fontSize: 14, color: theme.colors.muted },
});
