import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { theme } from '@/constants/theme';

type Props = PropsWithChildren<{
  /** Cuando se recibe, la tarjeta completa es presionable (navegación). */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}>;

/**
 * Contenedor visual reutilizable para materia o estudiante.
 *
 * Si recibe `onPress` se comporta como botón accesible; si no, es solo layout.
 */
export function Card({ children, onPress, style }: Props) {
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  pressed: { opacity: 0.9 },
});
