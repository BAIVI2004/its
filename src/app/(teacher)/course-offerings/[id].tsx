import { StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { Screen } from '@/components/Screen';
import { theme } from '@/constants/theme';

/**
 * Menú de una materia (dictado).
 *
 * Recibe `id`, `name` y `commission` por parámetros de ruta y ofrece las
 * acciones: tomar asistencia, ver historial de clases, ver estudiantes y
 * verificar un QR de check-in.
 */
export default function CourseDetail() {
  const { id, name, commission } = useLocalSearchParams<{
    id: string;
    name?: string;
    commission?: string;
  }>();

  return (
    <>
      <Stack.Screen options={{ title: name ?? 'Materia' }} />
      <Screen scroll>
        <Text style={styles.title}>{name}</Text>
        <Text style={styles.meta}>Comisión {commission}</Text>

        <View style={styles.actions}>
          <AppButton
            title="Tomar asistencia"
            onPress={() =>
              router.push({ pathname: '/course-offerings/[id]/attendance', params: { id, name } })
            }
          />

          <AppButton
            title="Historial de clases"
            variant="secondary"
            onPress={() =>
              router.push({ pathname: '/course-offerings/[id]/sessions', params: { id } })
            }
          />

          <AppButton
            title="Ver estudiantes"
            variant="secondary"
            onPress={() =>
              router.push({ pathname: '/course-offerings/[id]/students', params: { id, name } })
            }
          />

          <AppButton
            title="Verificar QR de check-in"
            variant="secondary"
            onPress={() =>
              router.push({ pathname: '/course-offerings/[id]/qr-scanner', params: { id, name } })
            }
          />
        </View>

        <Text style={styles.note}>
          El QR de autoregistro se genera por clase: abrí la ventana desde “Tomar asistencia” o
          desde una clase abierta del historial. Esta verificación sirve para comprobar que el QR
          mostrado es el vigente.
        </Text>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: theme.typography.title, fontWeight: '700', color: theme.colors.text },
  meta: {
    fontSize: theme.typography.body,
    color: theme.colors.muted,
    marginBottom: theme.spacing.lg,
  },
  actions: { gap: theme.spacing.sm },
  note: {
    marginTop: theme.spacing.lg,
    fontSize: 13,
    color: theme.colors.muted,
    lineHeight: 19,
  },
});
