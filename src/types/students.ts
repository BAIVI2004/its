/**
 * Estudiante inscripto tal como lo devuelve
 * `GET /course-offerings/:id/students` (StudentResponseDto).
 */
export type EnrolledStudent = {
  id: string;
  firstName: string;
  lastName: string;
  documentNumber: string;
  studentNumber: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
};
