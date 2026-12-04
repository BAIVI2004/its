import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@/constants/theme';

type Edge = 'top' | 'right' | 'bottom' | 'left';

type Props = PropsWithChildren<{
  /** Usa ScrollView cuando el contenido puede superar la altura de pantalla. */
  scroll?: boolean;
  padded?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Zona fija al pie (por ejemplo, acciones de guardado). */
  footer?: ReactNode;
}>;

/**
 * Fondo, área segura y padding común a todas las pantallas.
 *
 * El header del Stack ya resuelve el inset superior, por eso el valor por
 * defecto solo considera laterales e inferior.
 */
export function Screen({
  children,
  scroll = false,
  padded = true,
  edges = ['left', 'right', 'bottom'],
  style,
  contentContainerStyle,
  footer,
}: Props) {
  return (
    <SafeAreaView edges={edges} style={[styles.container, style]}>
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[padded && styles.padded, styles.scrollContent, contentContainerStyle]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, padded && styles.padded, contentContainerStyle]}>{children}</View>
      )}
      {footer}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  flex: { flex: 1 },
  padded: { padding: theme.spacing.md },
  scrollContent: { paddingBottom: theme.spacing.lg },
});
