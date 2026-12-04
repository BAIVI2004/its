import { StyleSheet, Text } from 'react-native';
import { Card } from '@/components/Card';
import { theme } from '@/constants/theme';
import { CourseOffering } from '@/types/courses';

/** Días de la semana indexados como la API: 1 = lunes … 7 = domingo (0 queda vacío). */
const DAYS = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const SHIFTS: Record<CourseOffering['shift'], string> = {
  MORNING: 'Mañana',
  AFTERNOON: 'Tarde',
  EVENING: 'Noche',
  VIRTUAL: 'Virtual',
  MIXED: 'Mixto',
};

/** Arma el texto de horario ("Lun 18:00–22:00") con lo que el servidor haya informado. */
function formatSchedule(course: CourseOffering): string {
  const day = course.dayOfWeek ? DAYS[course.dayOfWeek] : '';
  const time =
    course.startTime && course.endTime ? `${course.startTime}–${course.endTime}` : '';

  if (day && time) return `${day} ${time}`;
  if (day) return day;
  if (time) return time;
  return 'Horario a confirmar';
}

type Props = { course: CourseOffering; onPress: () => void };

/** Tarjeta de una materia: nombre, código, comisión, turno, carrera, horario y aula. */
export function CourseOfferingCard({ course, onPress }: Props) {
  return (
    <Card onPress={onPress}>
      <Text style={styles.name}>{course.subject.name}</Text>
      <Text style={styles.meta}>
        {course.subject.code} · Comisión {course.commission} · {SHIFTS[course.shift]}
      </Text>
      {course.subject.career ? (
        <Text style={styles.meta}>{course.subject.career.name}</Text>
      ) : null}
      <Text style={styles.schedule}>{formatSchedule(course)}</Text>
      <Text style={styles.meta}>
        {course.classroom ? `Aula ${course.classroom} · ` : ''}
        {course.academicYear.name}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  name: {
    fontSize: theme.typography.subtitle,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  meta: { fontSize: theme.typography.body, color: theme.colors.muted },
  schedule: {
    fontSize: theme.typography.body,
    color: theme.colors.primary,
    fontWeight: '600',
    marginVertical: theme.spacing.xs,
  },
});
