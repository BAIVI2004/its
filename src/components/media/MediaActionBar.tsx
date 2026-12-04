import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/AppButton';
import { theme } from '@/constants/theme';

type Props = {
  onTakePhoto: () => void;
  onPickFromLibrary: () => void;
  onDiscard: () => void;
  onOptimize?: () => void;
  busy?: boolean;
  optimizing?: boolean;
  hasPhoto?: boolean;
};

/**
 * Barra de acciones del flujo de imágenes.
 *
 * No conoce permisos ni rutas: recibe callbacks y decide qué acciones mostrar
 * según si ya hay una foto seleccionada.
 */
export function MediaActionBar({
  onTakePhoto,
  onPickFromLibrary,
  onDiscard,
  onOptimize,
  busy = false,
  optimizing = false,
  hasPhoto = false,
}: Props) {
  return (
    <View style={styles.container}>
      <AppButton title="Tomar fotografía" onPress={onTakePhoto} loading={busy} disabled={busy} />
      <AppButton
        title="Elegir de galería"
        onPress={onPickFromLibrary}
        variant="secondary"
        disabled={busy}
      />
      {hasPhoto && onOptimize ? (
        <AppButton
          title="Optimizar copia (1024 px)"
          onPress={onOptimize}
          variant="secondary"
          loading={optimizing}
          disabled={optimizing}
        />
      ) : null}
      {hasPhoto ? (
        <AppButton title="Descartar" onPress={onDiscard} variant="ghost" disabled={busy} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: theme.spacing.sm, marginBottom: theme.spacing.md },
});
