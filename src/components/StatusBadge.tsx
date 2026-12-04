import { StyleSheet, Text } from 'react-native';
import { theme } from '@/constants/theme';
import { STATUS_LABELS, type AttendanceStatus } from '@/types/attendance';

const COLORS: Record<AttendanceStatus, { bg: string; fg: string }> = {
  PRESENT: { bg: '#DCFCE7', fg: theme.colors.success },
  ABSENT: { bg: '#FEE2E2', fg: theme.colors.danger },
  LATE: { bg: theme.colors.primarySoft, fg: theme.colors.primary },
  JUSTIFIED: { bg: '#E2E8F0', fg: '#334155' },
};

/** Etiqueta de color con el estado de asistencia. Acepta estados desconocidos del servidor. */
export function StatusBadge({ status }: { status: string }) {
  const known = status in COLORS ? (status as AttendanceStatus) : null;
  const colors = known ? COLORS[known] : { bg: '#E2E8F0', fg: '#334155' };
  return (
    <Text style={[styles.badge, { backgroundColor: colors.bg, color: colors.fg }]}>
      {known ? STATUS_LABELS[known] : status}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    fontSize: 13,
    fontWeight: '700',
  },
});
