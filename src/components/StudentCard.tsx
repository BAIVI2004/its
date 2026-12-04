import { StyleSheet, Text } from 'react-native';
import { Card } from '@/components/Card';
import { theme } from '@/constants/theme';
import { EnrolledStudent } from '@/types/students';

type Props = { student: EnrolledStudent };

/** Tarjeta de un estudiante: apellido y nombre, legajo y DNI. */
export function StudentCard({ student }: Props) {
  return (
    <Card>
      <Text style={styles.name}>
        {student.lastName}, {student.firstName}
      </Text>
      <Text style={styles.meta}>
        {student.studentNumber} · DNI {student.documentNumber}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: theme.typography.subtitle, fontWeight: '600', color: theme.colors.text },
  meta: { fontSize: theme.typography.body, color: theme.colors.muted, marginTop: theme.spacing.xs },
});
