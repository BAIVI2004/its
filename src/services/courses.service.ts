import { apiRequest } from './api.client';
import { CourseOffering } from '@/types/courses';
import { EnrolledStudent } from '@/types/students';

/** `GET /teachers/me/course-offerings` — materias asignadas al docente logueado. */
export const getMyCourseOfferings = (token: string) =>
  apiRequest<CourseOffering[]>('/teachers/me/course-offerings', { token });

/** `GET /course-offerings/:id/students` — estudiantes inscriptos en un dictado. */
export const getCourseStudents = (courseOfferingId: string, token: string) =>
  apiRequest<EnrolledStudent[]>(`/course-offerings/${courseOfferingId}/students`, { token });