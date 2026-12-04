import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { theme } from '@/constants/theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

type VariantStyle = {
  container: ViewStyle;
  label: { color: string; fontWeight: '600' };
};

const VARIANTS: Record<AppButtonVariant, VariantStyle> = {
  primary: {
    container: { backgroundColor: theme.colors.primary },
    label: { color: theme.colors.onPrimary, fontWeight: '600' },
  },
  secondary: {
    container: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.primary },
    label: { color: theme.colors.primary, fontWeight: '600' },
  },
  danger: {
    container: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.danger },
    label: { color: theme.colors.danger, fontWeight: '600' },
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    label: { color: theme.colors.muted, fontWeight: '600' },
  },
};

type Props = {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Botón base de la app.
 *
 * Concentra variantes visuales, estado de carga y accesibilidad para que las
 * pantallas no repitan estilos de Pressable + Text.
 */
export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: Props) {
  const isDisabled = disabled || loading;
  const variantStyle = VARIANTS[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyle.container,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.label.color} />
      ) : (
        <Text style={[styles.label, variantStyle.label]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: theme.typography.body },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
});
