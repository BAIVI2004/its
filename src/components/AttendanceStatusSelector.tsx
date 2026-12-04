import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/constants/theme';
import { AttendanceStatus } from '@/types/attendance';

/** Estados de asistencia disponibles y el color con el que se resalta cada uno. */
const OPTIONS: { status: AttendanceStatus; label: string; color: string; text: string }[] = [
  { status: 'PRESENT', label: 'Presente', color: theme.colors.secondary, text: theme.colors.text },
  { status: 'ABSENT', label: 'Ausente', color: theme.colors.danger, text: theme.colors.onPrimary },
  { status: 'LATE', label: 'Tarde', color: theme.colors.primary, text: theme.colors.onPrimary },
  { status: 'JUSTIFIED', label: 'Justif.', color: theme.colors.muted, text: theme.colors.onPrimary },
];

type Props = {
  value: AttendanceStatus;
  onChange: (status: AttendanceStatus) => void;
  disabled?: boolean;
};

/** Selector de una sola opción (Presente / Ausente / Tarde / Justificado) para un estudiante. */
export function AttendanceStatusSelector({ value, onChange, disabled }: Props) {
  return (
    <View
      style={[styles.row, disabled && styles.disabled]}
      pointerEvents={disabled ? 'none' : 'auto'}
    >
      {OPTIONS.map((o) => {
        const selected = o.status === value;
        return (
          <Pressable
            key={o.status}
            style={[styles.chip, selected && { backgroundColor: o.color, borderColor: o.color }]}
            onPress={() => onChange(o.status)}
          >
            <Text style={[styles.label, selected && { color: o.text, fontWeight: '700' }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: theme.spacing.xs, marginTop: theme.spacing.sm },
  disabled: { opacity: 0.6 },
  chip: { flex: 1, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.sm, paddingVertical: theme.spacing.xs, alignItems: 'center' },
  label: { fontSize: 13, color: theme.colors.muted },
});